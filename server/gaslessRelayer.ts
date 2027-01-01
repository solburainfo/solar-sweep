import {
  ComputeBudgetProgram,
  Connection,
  Keypair,
  LAMPORTS_PER_SOL,
  PublicKey,
  SystemProgram,
  Transaction,
} from '@solana/web3.js';
import {
  TOKEN_2022_PROGRAM_ID,
  TOKEN_PROGRAM_ID,
  createBurnInstruction,
  createCloseAccountInstruction,
  createHarvestWithheldTokensToMintInstruction,
} from '@solana/spl-token';
import {
  OPENBOOK_V1_PROGRAM_ID,
  OPEN_ORDERS_ACCOUNT_SIZE,
  SERUM_V3_PROGRAM_ID,
  createCloseOpenOrdersInstruction,
  createMetaplexBurnNftInstruction,
  findMasterEditionPda,
  findMetadataPda,
  isSupportedMasterEdition,
  parseEmptyOpenOrders,
  parseMetaplexMetadata,
} from '../src/lib/solanaExtensions';

const BASE58_ALPHABET =
  '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
const BASE58_MAP = new Map<string, number>(
  Array.from(BASE58_ALPHABET).map((ch, idx) => [ch, idx])
);

function decodeBase58(input: string): Uint8Array {
  if (!input) return new Uint8Array(0);
  const bytes: number[] = [0];
  for (let i = 0; i < input.length; i++) {
    const val = BASE58_MAP.get(input[i]);
    if (val === undefined) {
      throw new Error(`Invalid base58 character at index ${i}`);
    }
    let carry = val;
    for (let j = 0; j < bytes.length; j++) {
      carry += bytes[j] * 58;
      bytes[j] = carry & 0xff;
      carry >>= 8;
    }
    while (carry > 0) {
      bytes.push(carry & 0xff);
      carry >>= 8;
    }
  }
  for (let i = 0; i < input.length && input[i] === '1'; i++) {
    bytes.push(0);
  }
  return Uint8Array.from(bytes.reverse());
}

const MIN_TREASURY_SPLIT_LAMPORTS = 100_000; // 0.0001 SOL minimum to Treasury (≥10× gas cost)
const GAS_REIMBURSE_LAMPORTS = 20_000; // 0.00002 SOL auto-reimbursed to Relayer per sweep (self-sustaining!)
const MIN_RELAYER_BALANCE_LAMPORTS = 50_000; // 0.00005 SOL minimum in relayer to co-sign
const SYSTEM_ACCOUNT_RENT_EXEMPT_LAMPORTS = 890_880; // Solana rent-exempt minimum for 0-byte account
const MAX_LEFTOVER_SOL_CAP_LAMPORTS = 50_000_000; // 0.05 SOL safety cap for opt-in native SOL dust sweep
const REFERRAL_PERCENT = 5; // 5% of Solar Farm share
const REFERRAL_MAX_EUR = 5; // Strictly capped at €5 max per sweep
const MAX_ACCOUNTS_PER_TX = 8;

// Fee & abuse-mitigation guardrails
export const BASE_TX_FEE_TWO_SIGNERS_LAMPORTS = 10_000; // 2 signatures x 5,000 lamports
export const MAX_RELAYER_PRIORITY_FEE_LAMPORTS = 8_000; // Strictly keeps total fee <= 18,000 < 20,000 lamports
export const TARGET_CU_PRICE_MICROLAMPORTS = 50_000;
const WALLET_RATE_LIMIT_MAX = 3;
const WALLET_RATE_LIMIT_WINDOW_MS = 10 * 60_000; // 3 requests / 10 min per wallet
const IP_RATE_LIMIT_MAX = 12;
const IP_RATE_LIMIT_WINDOW_MS = 10 * 60_000; // 12 requests / 10 min per IP
const MAX_DAILY_FAILED_TXS = 25; // Global 24h cap (<= 0.00045 SOL max failed-tx loss/day)
export const MAX_WALLET_DAILY_FAILED_TXS = 2; // Per-wallet 24h failed relayer-TX cap before global pause
export const WALLET_FAILED_TX_MAX_PAGES = 5;
const FAILED_TX_CACHE_TTL_MS = 60_000;

const walletRateBuckets = new Map<string, number[]>();
const ipRateBuckets = new Map<string, number[]>();
const failedTxCache = new Map<
  string,
  { count: number; failedSignatures: Set<string>; fetchedAt: number }
>();
const walletFailedTxCache = new Map<
  string,
  { count: number; fetchedAt: number }
>();

export function checkSlidingWindowRateLimit(
  bucketMap: Map<string, number[]>,
  key: string,
  maxRequests: number,
  windowMs: number,
  now = Date.now()
): { allowed: boolean; retryAfterSec: number } {
  const cutoff = now - windowMs;
  if (bucketMap.size > 5000) {
    for (const [k, tsList] of bucketMap.entries()) {
      const pruned = tsList.filter((t) => t > cutoff);
      if (pruned.length === 0) bucketMap.delete(k);
      else bucketMap.set(k, pruned);
    }
  }

  const existing = (bucketMap.get(key) ?? []).filter((t) => t > cutoff);
  if (existing.length >= maxRequests) {
    const oldest = existing[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    bucketMap.set(key, existing);
    return { allowed: false, retryAfterSec };
  }

  existing.push(now);
  bucketMap.set(key, existing);
  return { allowed: true, retryAfterSec: 0 };
}

/**
 * Dynamically tightens CU limit using simulation `unitsConsumed` (+20% + 4k CU buffer)
 * and caps the priority fee price so total relayer cost (base + priority) stays strictly
 * under GAS_REIMBURSE_LAMPORTS (10,000 + <= 8,000 = <= 18,000 < 20,000 lamports).
 */
export function computeSafeComputeBudget(params: {
  unitsConsumed?: number | null;
  fallbackUnits: number;
}): { cuLimit: number; cuPriceMicroLamports: number; maxPriorityFeeLamports: number } {
  const rawCuLimit =
    typeof params.unitsConsumed === 'number' &&
    Number.isFinite(params.unitsConsumed) &&
    params.unitsConsumed > 0
      ? Math.max(12_000, Math.ceil(params.unitsConsumed * 1.2) + 4_000)
      : Math.max(15_000, Math.ceil(params.fallbackUnits));

  const cuLimit = Math.min(250_000, rawCuLimit);
  const maxAffordablePrice = Math.floor(
    (MAX_RELAYER_PRIORITY_FEE_LAMPORTS * 1_000_000) / cuLimit
  );
  const cuPriceMicroLamports = Math.max(
    1_000,
    Math.min(TARGET_CU_PRICE_MICROLAMPORTS, maxAffordablePrice)
  );
  const maxPriorityFeeLamports = Math.ceil(
    (cuLimit * cuPriceMicroLamports) / 1_000_000
  );

  return { cuLimit, cuPriceMicroLamports, maxPriorityFeeLamports };
}

export const DAILY_FAILED_TX_PAGE_LIMIT = 1000;
export const DAILY_FAILED_TX_MAX_PAGES = 10;

export interface RelayerFailedSignaturesResult {
  count: number;
  failedSignatures: Set<string>;
}

/**
 * Stateless global 24h failed-TX scanner reading on-chain signatures for the relayer pubkey.
 * Paginates via `before` cursor until the 24h cutoff is reached (or the failure cap is hit),
 * so >100 TXs/24h never evicts earlier failures from the daily loss cap.
 */
export async function getRelayerDailyFailedSignatures(
  connection: Pick<Connection, 'getSignaturesForAddress'>,
  relayerPk: PublicKey,
  options?: {
    pageLimit?: number;
    maxPages?: number;
    nowMs?: number;
    bypassCache?: boolean;
  }
): Promise<RelayerFailedSignaturesResult> {
  const cacheKey = relayerPk.toBase58();
  const now = options?.nowMs ?? Date.now();
  const cached = failedTxCache.get(cacheKey);
  if (
    !options?.bypassCache &&
    cached &&
    now - cached.fetchedAt < FAILED_TX_CACHE_TTL_MS
  ) {
    return {
      count: cached.count,
      failedSignatures: cached.failedSignatures,
    };
  }

  const pageLimit = Math.max(
    1,
    Math.min(1000, options?.pageLimit ?? DAILY_FAILED_TX_PAGE_LIMIT)
  );
  const maxPages = Math.max(1, options?.maxPages ?? DAILY_FAILED_TX_MAX_PAGES);

  try {
    const cutoffSec = Math.floor(now / 1000) - 86_400;
    let count = 0;
    const failedSignatures = new Set<string>();
    let before: string | undefined;

    for (let page = 0; page < maxPages; page++) {
      const sigs = await connection.getSignaturesForAddress(
        relayerPk,
        before ? { limit: pageLimit, before } : { limit: pageLimit }
      );
      if (sigs.length === 0) break;

      let reachedCutoff = false;
      for (const s of sigs) {
        if (typeof s.blockTime === 'number' && s.blockTime < cutoffSec) {
          reachedCutoff = true;
          break;
        }
        if (s.err !== null) {
          count++;
          failedSignatures.add(s.signature);
          if (count >= MAX_DAILY_FAILED_TXS) {
            break;
          }
        }
      }

      if (reachedCutoff || count >= MAX_DAILY_FAILED_TXS || sigs.length < pageLimit) {
        break;
      }

      const lastSig = sigs[sigs.length - 1]?.signature;
      if (!lastSig || lastSig === before) break;
      before = lastSig;
    }

    if (!options?.bypassCache) {
      failedTxCache.set(cacheKey, { count, failedSignatures, fetchedAt: now });
    }
    return { count, failedSignatures };
  } catch {
    return {
      count: cached?.count ?? 0,
      failedSignatures: cached?.failedSignatures ?? new Set<string>(),
    };
  }
}

export async function getRelayerDailyFailedTxCount(
  connection: Pick<Connection, 'getSignaturesForAddress'>,
  relayerPk: PublicKey,
  options?: {
    pageLimit?: number;
    maxPages?: number;
    nowMs?: number;
    bypassCache?: boolean;
  }
): Promise<number> {
  const res = await getRelayerDailyFailedSignatures(connection, relayerPk, options);
  return res.count;
}

/**
 * Stateless per-wallet 24h failed relayer-TX counter.
 * Counts ONLY failed signatures that also appear in `relayerFailedSignatures`, so unrelated
 * failed DEX swaps on an honest user's wallet never trigger a cooldown.
 */
export async function getWalletDailyRelayerFailedTxCount(
  connection: Pick<Connection, 'getSignaturesForAddress'>,
  ownerPk: PublicKey,
  relayerFailedSignatures: ReadonlySet<string>,
  options?: {
    pageLimit?: number;
    maxPages?: number;
    nowMs?: number;
    bypassCache?: boolean;
  }
): Promise<number> {
  if (relayerFailedSignatures.size === 0) return 0;

  const cacheKey = ownerPk.toBase58();
  const now = options?.nowMs ?? Date.now();
  if (walletFailedTxCache.size > 5000) {
    const pruneBefore = now - FAILED_TX_CACHE_TTL_MS;
    for (const [k, v] of walletFailedTxCache.entries()) {
      if (v.fetchedAt < pruneBefore) walletFailedTxCache.delete(k);
    }
  }
  const cached = walletFailedTxCache.get(cacheKey);
  if (
    !options?.bypassCache &&
    cached &&
    now - cached.fetchedAt < FAILED_TX_CACHE_TTL_MS
  ) {
    return cached.count;
  }

  const pageLimit = Math.max(
    1,
    Math.min(1000, options?.pageLimit ?? DAILY_FAILED_TX_PAGE_LIMIT)
  );
  const maxPages = Math.max(1, options?.maxPages ?? WALLET_FAILED_TX_MAX_PAGES);

  try {
    const cutoffSec = Math.floor(now / 1000) - 86_400;
    let count = 0;
    let before: string | undefined;

    for (let page = 0; page < maxPages; page++) {
      const sigs = await connection.getSignaturesForAddress(
        ownerPk,
        before ? { limit: pageLimit, before } : { limit: pageLimit }
      );
      if (sigs.length === 0) break;

      let reachedCutoff = false;
      for (const s of sigs) {
        if (typeof s.blockTime === 'number' && s.blockTime < cutoffSec) {
          reachedCutoff = true;
          break;
        }
        if (s.err !== null && relayerFailedSignatures.has(s.signature)) {
          count++;
          if (count >= MAX_WALLET_DAILY_FAILED_TXS) {
            break;
          }
        }
      }

      if (
        reachedCutoff ||
        count >= MAX_WALLET_DAILY_FAILED_TXS ||
        sigs.length < pageLimit
      ) {
        break;
      }

      const lastSig = sigs[sigs.length - 1]?.signature;
      if (!lastSig || lastSig === before) break;
      before = lastSig;
    }

    if (!options?.bypassCache) {
      walletFailedTxCache.set(cacheKey, { count, fetchedAt: now });
    }
    return count;
  } catch {
    return cached?.count ?? 0;
  }
}

let cachedSolPriceEur = 140;
let cachedSolPriceAt = 0;

async function getServerSolPriceEur(): Promise<number> {
  const now = Date.now();
  if (now - cachedSolPriceAt < 5 * 60_000 && cachedSolPriceAt > 0) {
    return cachedSolPriceEur;
  }
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3000);
    const res = await fetch(
      'https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=eur',
      { signal: controller.signal }
    );
    clearTimeout(timer);
    if (res.ok) {
      const data = (await res.json()) as { solana?: { eur?: number } };
      const p = data?.solana?.eur;
      if (typeof p === 'number' && p > 1) {
        cachedSolPriceEur = p;
        cachedSolPriceAt = now;
      }
    }
  } catch {
    // Keep cached fallback price
  }
  return cachedSolPriceEur;
}

export interface RelayerStatusResponse {
  enabled: boolean;
  ready: boolean;
  relayerAddress: string | null;
  relayerBalanceSol: number;
  minRequiredSol: number;
}

export interface PrepareGaslessResult {
  ok: true;
  transactionBase64: string;
  lastValidBlockHeight: number;
  relayerAddress: string;
  solarLamports: number;
  userLamports: number;
  referralLamports: number;
  accountsCount: number;
}

export interface PrepareGaslessError {
  ok: false;
  status: number;
  errorCode: string;
  error: string;
  relayerAddress?: string;
  relayerBalanceSol?: number;
  retryAfterSec?: number;
}

export function parseRelayerKeypair(raw?: string): Keypair | null {
  if (!raw || !raw.trim()) return null;
  const trimmed = raw.trim();
  try {
    if (trimmed.startsWith('[')) {
      const arr = JSON.parse(trimmed) as unknown;
      if (!Array.isArray(arr) || arr.length !== 64) return null;
      return Keypair.fromSecretKey(Uint8Array.from(arr as number[]));
    }
    // Also support standard Phantom base58 secret key format
    const decoded = decodeBase58(trimmed);
    if (decoded.length !== 64) return null;
    return Keypair.fromSecretKey(decoded);
  } catch {
    return null;
  }
}

export async function getRelayerStatus(
  rpcUrl: string,
  relayerSecret?: string
): Promise<RelayerStatusResponse> {
  const relayer = parseRelayerKeypair(relayerSecret);
  if (!relayer) {
    return {
      enabled: false,
      ready: false,
      relayerAddress: null,
      relayerBalanceSol: 0,
      minRequiredSol: MIN_TREASURY_SPLIT_LAMPORTS / LAMPORTS_PER_SOL,
    };
  }

  try {
    const connection = new Connection(rpcUrl, 'confirmed');
    const lamports = await connection.getBalance(relayer.publicKey, 'confirmed');
    return {
      enabled: true,
      ready: lamports >= MIN_RELAYER_BALANCE_LAMPORTS,
      relayerAddress: relayer.publicKey.toBase58(),
      relayerBalanceSol: lamports / LAMPORTS_PER_SOL,
      minRequiredSol: MIN_TREASURY_SPLIT_LAMPORTS / LAMPORTS_PER_SOL,
    };
  } catch {
    return {
      enabled: true,
      ready: false,
      relayerAddress: relayer.publicKey.toBase58(),
      relayerBalanceSol: 0,
      minRequiredSol: MIN_TREASURY_SPLIT_LAMPORTS / LAMPORTS_PER_SOL,
    };
  }
}

export async function prepareGaslessSweep(params: {
  rpcUrl: string;
  relayerSecret?: string;
  treasuryAddress: string;
  ownerAddress: string;
  accountAddresses: string[];
  splitPercent: number;
  includeLeftoverSol?: boolean;
  referrerAddress?: string;
  clientIp?: string;
}): Promise<PrepareGaslessResult | PrepareGaslessError> {
  const relayer = parseRelayerKeypair(params.relayerSecret);
  if (!relayer) {
    return {
      ok: false,
      status: 503,
      errorCode: 'RELAYER_DISABLED',
      error: 'Gasless relayer is not configured on the server.',
    };
  }

  // Validate inputs strictly
  let ownerPk: PublicKey;
  let treasuryPk: PublicKey;
  try {
    ownerPk = new PublicKey(params.ownerAddress);
    treasuryPk = new PublicKey(params.treasuryAddress);
  } catch {
    return {
      ok: false,
      status: 400,
      errorCode: 'INVALID_ADDRESS',
      error: 'Invalid Solana address.',
    };
  }

  const splitPercent = Math.round(Number(params.splitPercent));
  if (!Number.isFinite(splitPercent) || splitPercent < 0 || splitPercent > 100) {
    return {
      ok: false,
      status: 400,
      errorCode: 'INVALID_SPLIT',
      error: 'Split percent must be between 0 and 100.',
    };
  }

  const uniqueAddresses = Array.from(
    new Set(
      (params.accountAddresses ?? []).filter(
        (a): a is string => typeof a === 'string' && a.trim().length > 0
      )
    )
  );
  if (uniqueAddresses.length === 0 || uniqueAddresses.length > MAX_ACCOUNTS_PER_TX) {
    return {
      ok: false,
      status: 400,
      errorCode: 'INVALID_ACCOUNTS',
      error: `Select between 1 and ${MAX_ACCOUNTS_PER_TX} token accounts per gasless transaction.`,
    };
  }

  const ownerStr = ownerPk.toBase58();
  if (params.clientIp && params.clientIp.trim().length > 0) {
    const ipLimit = checkSlidingWindowRateLimit(
      ipRateBuckets,
      params.clientIp.trim(),
      IP_RATE_LIMIT_MAX,
      IP_RATE_LIMIT_WINDOW_MS
    );
    if (!ipLimit.allowed) {
      return {
        ok: false,
        status: 429,
        errorCode: 'RATE_LIMITED',
        error: `Too many gasless requests from this IP. Please retry in ${ipLimit.retryAfterSec}s.`,
        retryAfterSec: ipLimit.retryAfterSec,
      };
    }
  }

  const walletLimit = checkSlidingWindowRateLimit(
    walletRateBuckets,
    ownerStr,
    WALLET_RATE_LIMIT_MAX,
    WALLET_RATE_LIMIT_WINDOW_MS
  );
  if (!walletLimit.allowed) {
    return {
      ok: false,
      status: 429,
      errorCode: 'RATE_LIMITED',
      error: `Rate limit reached for this wallet (${WALLET_RATE_LIMIT_MAX} requests per 10 min). Please retry in ${walletLimit.retryAfterSec}s.`,
      retryAfterSec: walletLimit.retryAfterSec,
    };
  }

  const requestedSet = new Set(uniqueAddresses);
  const connection = new Connection(params.rpcUrl, 'confirmed');

  // Check relayer balance, per-wallet failed-TX cooldown, & global 24h failed-TX loss cap
  const [relayerLamports, relayerFailed] = await Promise.all([
    connection.getBalance(relayer.publicKey, 'confirmed'),
    getRelayerDailyFailedSignatures(connection, relayer.publicKey),
  ]);
  if (relayerLamports < MIN_RELAYER_BALANCE_LAMPORTS) {
    return {
      ok: false,
      status: 503,
      errorCode: 'RELAYER_UNFUNDED',
      error: 'Gasless Relayer wallet needs SOL to cover network fees.',
      relayerAddress: relayer.publicKey.toBase58(),
      relayerBalanceSol: relayerLamports / LAMPORTS_PER_SOL,
    };
  }
  const walletFailedTxs = await getWalletDailyRelayerFailedTxCount(
    connection,
    ownerPk,
    relayerFailed.failedSignatures
  );
  if (walletFailedTxs >= MAX_WALLET_DAILY_FAILED_TXS) {
    return {
      ok: false,
      status: 429,
      errorCode: 'WALLET_FAILED_TX_COOLDOWN',
      error: `This wallet reached the 24h failed gasless transaction limit (${MAX_WALLET_DAILY_FAILED_TXS}). Please retry after 24h or use standard mode.`,
      relayerAddress: relayer.publicKey.toBase58(),
      relayerBalanceSol: relayerLamports / LAMPORTS_PER_SOL,
    };
  }
  if (relayerFailed.count >= MAX_DAILY_FAILED_TXS) {
    return {
      ok: false,
      status: 503,
      errorCode: 'RELAYER_DAILY_CAP_REACHED',
      error:
        'Gasless Relayer temporarily paused after reaching its daily failed-transaction safety cap. Please try again later or use standard mode.',
      relayerAddress: relayer.publicKey.toBase58(),
      relayerBalanceSol: relayerLamports / LAMPORTS_PER_SOL,
    };
  }

  // Independently verify all token accounts on-chain (zero trust in client amounts/mints)
  const [ownerBalanceLamports, classicSettled, token2022Settled] =
    await Promise.all([
      connection.getBalance(ownerPk, 'confirmed'),
      connection
        .getParsedTokenAccountsByOwner(ownerPk, { programId: TOKEN_PROGRAM_ID })
        .catch(() => ({ value: [] })),
      connection
        .getParsedTokenAccountsByOwner(ownerPk, {
          programId: TOKEN_2022_PROGRAM_ID,
        })
        .catch(() => ({ value: [] })),
    ]);

  interface VerifiedAccount {
    address: string;
    mint: PublicKey;
    amountRaw: bigint;
    decimals: number;
    lamports: number;
    programId: PublicKey;
    kind: 'token' | 'nft' | 'openorders';
    hasWithheldFee?: boolean;
    nftMetadata?: PublicKey;
    nftMasterEdition?: PublicKey;
    nftCollectionMetadata?: PublicKey | null;
    openOrdersMarket?: PublicKey;
  }

  const verified: VerifiedAccount[] = [];
  const collect = (
    items: typeof classicSettled.value,
    programId: PublicKey
  ) => {
    for (const item of items) {
      const addr = item.pubkey.toBase58();
      if (!requestedSet.has(addr)) continue;

      const parsed = item.account.data.parsed as {
        info?: {
          mint?: string;
          owner?: string;
          closeAuthority?: string;
          state?: string;
          extensions?: Array<{
            state?: { withheldAmount?: number | string };
          }>;
          tokenAmount?: { amount?: string; decimals?: number };
        };
      };
      const info = parsed?.info;
      if (!info?.mint || !info?.tokenAmount) continue;

      const accountOwner = info.owner ?? ownerStr;
      const hasExternalCloseAuthority = Boolean(
        info.closeAuthority && info.closeAuthority !== accountOwner
      );
      if (info.state === 'frozen' || hasExternalCloseAuthority) {
        continue;
      }

      const hasWithheldFee =
        programId.equals(TOKEN_2022_PROGRAM_ID) &&
        Boolean(
          info.extensions?.some((ext) => {
            const w = ext.state?.withheldAmount;
            try {
              return w !== undefined && BigInt(String(w)) > 0n;
            } catch {
              return false;
            }
          })
        );

      verified.push({
        address: addr,
        mint: new PublicKey(info.mint),
        amountRaw: BigInt(info.tokenAmount.amount ?? '0'),
        decimals: info.tokenAmount.decimals ?? 0,
        lamports: item.account.lamports,
        programId,
        kind: 'token',
        hasWithheldFee,
      });
    }
  };

  collect(classicSettled.value, TOKEN_PROGRAM_ID);
  collect(token2022Settled.value, TOKEN_2022_PROGRAM_ID);

  // Independently verify Metaplex NFT candidates on-chain
  const nftCandidates = verified.filter(
    (v) =>
      v.programId.equals(TOKEN_PROGRAM_ID) &&
      v.decimals === 0 &&
      v.amountRaw === 1n
  );
  if (nftCandidates.length > 0) {
    const pdas = nftCandidates.flatMap((v) => [
      findMetadataPda(v.mint),
      findMasterEditionPda(v.mint),
    ]);
    try {
      const infos = await connection.getMultipleAccountsInfo(pdas, 'confirmed');
      for (let i = 0; i < nftCandidates.length; i++) {
        const metaInfo = infos[i * 2];
        const edInfo = infos[i * 2 + 1];
        if (!metaInfo || !edInfo) continue;
        if (!isSupportedMasterEdition(edInfo.data)) continue;
        const parsedMeta = parseMetaplexMetadata(metaInfo.data);
        if (!parsedMeta) continue;
        if (parsedMeta.tokenStandard === 4 || parsedMeta.tokenStandard === 5) continue;
        const v = nftCandidates[i];
        v.kind = 'nft';
        v.nftMetadata = pdas[i * 2];
        v.nftMasterEdition = pdas[i * 2 + 1];
        v.nftCollectionMetadata = parsedMeta.verifiedCollectionMint
          ? findMetadataPda(parsedMeta.verifiedCollectionMint)
          : null;
        v.lamports = v.lamports + metaInfo.lamports + edInfo.lamports;
      }
    } catch {
      // Leave as standard token if metadata fetch fails
    }
  }

  // Verify any remaining requested addresses as strictly empty OpenBook v1 / Serum v3 OpenOrders
  const matchedSet = new Set(verified.map((v) => v.address));
  const unmatched = uniqueAddresses.filter((addr) => !matchedSet.has(addr));
  if (unmatched.length > 0) {
    try {
      const unmatchedPks = unmatched.map((a) => new PublicKey(a));
      const infos = await connection.getMultipleAccountsInfo(
        unmatchedPks,
        'confirmed'
      );
      for (let i = 0; i < unmatched.length; i++) {
        const info = infos[i];
        if (!info || info.data.length !== OPEN_ORDERS_ACCOUNT_SIZE) continue;
        const isDex =
          info.owner.equals(OPENBOOK_V1_PROGRAM_ID) ||
          info.owner.equals(SERUM_V3_PROGRAM_ID);
        if (!isDex) continue;
        const parsedOo = parseEmptyOpenOrders(info.data);
        if (!parsedOo || !parsedOo.owner.equals(ownerPk)) continue;
        verified.push({
          address: unmatched[i],
          mint: parsedOo.market,
          amountRaw: 0n,
          decimals: 0,
          lamports: info.lamports,
          programId: info.owner,
          kind: 'openorders',
          openOrdersMarket: parsedOo.market,
        });
      }
    } catch {
      // Ignore invalid remaining addresses
    }
  }

  if (verified.length === 0) {
    return {
      ok: false,
      status: 400,
      errorCode: 'NO_VALID_ACCOUNTS',
      error: 'None of the selected token accounts are eligible for closing.',
    };
  }

  const totalLamports = verified.reduce((sum, a) => sum + a.lamports, 0);
  const baseSolarLamports = Math.floor((totalLamports * splitPercent) / 100);
  const userLamports = totalLamports - baseSolarLamports;

  // Optional opt-in native SOL dust donation (capped at <= 0.05 SOL for safety)
  let extraSolarLamports = 0;
  if (
    params.includeLeftoverSol === true &&
    ownerBalanceLamports > 0 &&
    ownerBalanceLamports <= MAX_LEFTOVER_SOL_CAP_LAMPORTS
  ) {
    if (splitPercent === 100) {
      // Relayer pays gas, so user's wallet can empty cleanly to exact 0 lamports
      extraSolarLamports = ownerBalanceLamports;
    } else if (ownerBalanceLamports > 950_000) {
      extraSolarLamports = ownerBalanceLamports - 950_000;
    }
  }

  const solarLamports = baseSolarLamports + extraSolarLamports;

  if (splitPercent === 0 && extraSolarLamports === 0) {
    if (totalLamports < GAS_REIMBURSE_LAMPORTS) {
      return {
        ok: false,
        status: 400,
        errorCode: 'SPLIT_TOO_SMALL',
        error: 'Reclaimed rent is below the 0.00002 SOL gasless relayer network fee.',
      };
    }
    if (
      ownerBalanceLamports + (totalLamports - GAS_REIMBURSE_LAMPORTS) <
      SYSTEM_ACCOUNT_RENT_EXEMPT_LAMPORTS
    ) {
      return {
        ok: false,
        status: 400,
        errorCode: 'USER_SHARE_BELOW_RENT_EXEMPT',
        error:
          'Because your wallet has 0 SOL, receiving a rent refund requires at least ~0.0009 SOL to stay rent-exempt.',
      };
    }
  } else {
    if (solarLamports < MIN_TREASURY_SPLIT_LAMPORTS) {
      return {
        ok: false,
        status: 400,
        errorCode: 'SPLIT_TOO_SMALL',
        error: `Gasless sweep requires at least ${(
          MIN_TREASURY_SPLIT_LAMPORTS / LAMPORTS_PER_SOL
        ).toFixed(4)} SOL routed to Solar Farm #1 to cover network fees.`,
      };
    }

    // On Solana, a 0-SOL wallet receiving less than 890,880 lamports fails rent-exemption!
    if (
      splitPercent < 100 &&
      ownerBalanceLamports - extraSolarLamports + userLamports <
        SYSTEM_ACCOUNT_RENT_EXEMPT_LAMPORTS
    ) {
      return {
        ok: false,
        status: 400,
        errorCode: 'USER_SHARE_BELOW_RENT_EXEMPT',
        error:
          'Because your wallet has 0 SOL, receiving a small SOL share requires at least ~0.0009 SOL to stay rent-exempt. Select more accounts or choose 100% Solar (Hero mode).',
      };
    }
  }

  const { blockhash, lastValidBlockHeight } =
    await connection.getLatestBlockhash('confirmed');

  const tx = new Transaction();
  tx.recentBlockhash = blockhash;
  // Server's dedicated relayer pays ONLY the tiny Solana network fee (~0.00001 SOL)
  tx.feePayer = relayer.publicKey;

  const fallbackCuUnits = verified.reduce((sum, acc) => {
    if (acc.kind === 'nft') return sum + 50_000;
    if (acc.kind === 'openorders') return sum + 12_000;
    return (
      sum +
      5_000 +
      (acc.amountRaw > 0n ? 5_500 : 0) +
      (acc.hasWithheldFee && acc.programId.equals(TOKEN_2022_PROGRAM_ID) ? 6_500 : 0)
    );
  }, 6_000 + 4_000);
  // Generous limit during simulation; tightened immediately from sim.value.unitsConsumed below
  tx.add(
    ComputeBudgetProgram.setComputeUnitLimit({
      units: Math.min(250_000, Math.max(fallbackCuUnits, 150_000)),
    }),
    ComputeBudgetProgram.setComputeUnitPrice({
      microLamports: TARGET_CU_PRICE_MICROLAMPORTS,
    })
  );

  // Server-enforced atomic referral calculation (5% of Solar share, max €5 cap)
  let referrerPk: PublicKey | null = null;
  let referralLamports = 0;
  const rawRef = params.referrerAddress?.trim();
  if (rawRef) {
    try {
      const candidate = new PublicKey(rawRef);
      const isForbidden =
        candidate.equals(ownerPk) ||
        candidate.equals(treasuryPk) ||
        candidate.equals(relayer.publicKey);
      if (!isForbidden) {
        const solPriceEur = await getServerSolPriceEur();
        const pctLamports = Math.floor((solarLamports * REFERRAL_PERCENT) / 100);
        const capLamports = Math.floor(
          (REFERRAL_MAX_EUR / Math.max(1, solPriceEur)) * LAMPORTS_PER_SOL
        );
        const candidateLamports = Math.max(0, Math.min(pctLamports, capLamports));
        // Only attach referral if Treasury still receives safely >= 50,000 lamports after gas + referral
        if (
          candidateLamports > 0 &&
          solarLamports - GAS_REIMBURSE_LAMPORTS - candidateLamports >= 50_000
        ) {
          // Skip micro-transfer to a brand-new 0-SOL referrer wallet so it doesn't fail rent-exemption
          const refBalance = await connection.getBalance(candidate, 'confirmed');
          if (refBalance > 0 || candidateLamports >= SYSTEM_ACCOUNT_RENT_EXEMPT_LAMPORTS) {
            referrerPk = candidate;
            referralLamports = candidateLamports;
          }
        }
      }
    } catch {
      // Invalid referrer address — ignore safely
    }
  }

  // Route rent & automatically reimburse Relayer gas (0.00002 SOL) inside the SAME atomic TX
  // so after a single seed deposit, the Relayer self-refills forever without manual top-ups.
  const totalDeductions = GAS_REIMBURSE_LAMPORTS + referralLamports;
  const nftRentTotal = verified
    .filter((a) => a.kind === 'nft')
    .reduce((sum, a) => sum + a.lamports, 0);

  let ownerFallbackIdx = -1;
  if (splitPercent === 100 && nftRentTotal < totalDeductions) {
    for (let i = verified.length - 1; i >= 0; i--) {
      if (
        verified[i].kind !== 'nft' &&
        verified[i].lamports >= totalDeductions - nftRentTotal
      ) {
        ownerFallbackIdx = i;
        break;
      }
    }
  }

  let ownerReceivedLamports = 0;
  for (let i = 0; i < verified.length; i++) {
    const acc = verified[i];
    const accountPk = new PublicKey(acc.address);

    if (acc.kind === 'nft' && acc.nftMetadata && acc.nftMasterEdition) {
      tx.add(
        createMetaplexBurnNftInstruction({
          metadata: acc.nftMetadata,
          owner: ownerPk,
          mint: acc.mint,
          tokenAccount: accountPk,
          masterEdition: acc.nftMasterEdition,
          collectionMetadata: acc.nftCollectionMetadata ?? null,
        })
      );
      ownerReceivedLamports += acc.lamports;
      continue;
    }

    const routeToOwner = splitPercent < 100 || i === ownerFallbackIdx;
    const destination = routeToOwner ? ownerPk : treasuryPk;
    if (routeToOwner) ownerReceivedLamports += acc.lamports;

    if (acc.kind === 'openorders' && acc.openOrdersMarket) {
      tx.add(
        createCloseOpenOrdersInstruction({
          programId: acc.programId,
          openOrders: accountPk,
          owner: ownerPk,
          destination,
          market: acc.openOrdersMarket,
        })
      );
      continue;
    }

    // Harvest withheld Token-2022 transfer fees (permissionless) before closing
    if (acc.hasWithheldFee && acc.programId.equals(TOKEN_2022_PROGRAM_ID)) {
      tx.add(
        createHarvestWithheldTokensToMintInstruction(
          acc.mint,
          [accountPk],
          TOKEN_2022_PROGRAM_ID
        )
      );
    }

    if (acc.amountRaw > 0n) {
      tx.add(
        createBurnInstruction(
          accountPk,
          acc.mint,
          ownerPk,
          acc.amountRaw,
          [],
          acc.programId
        )
      );
    }
    tx.add(
      createCloseAccountInstruction(
        accountPk,
        destination,
        ownerPk,
        [],
        acc.programId
      )
    );
  }

  if (splitPercent === 100) {
    if (ownerReceivedLamports >= GAS_REIMBURSE_LAMPORTS) {
      const canPayRef =
        Boolean(referrerPk) &&
        referralLamports > 0 &&
        ownerReceivedLamports >= totalDeductions;
      const effectiveRef = canPayRef ? referralLamports : 0;
      if (!canPayRef) referralLamports = 0;

      tx.add(
        SystemProgram.transfer({
          fromPubkey: ownerPk,
          toPubkey: relayer.publicKey,
          lamports: GAS_REIMBURSE_LAMPORTS,
        })
      );
      if (referrerPk && effectiveRef > 0) {
        tx.add(
          SystemProgram.transfer({
            fromPubkey: ownerPk,
            toPubkey: referrerPk,
            lamports: effectiveRef,
          })
        );
      }
      const remainderToTreasury =
        ownerReceivedLamports - GAS_REIMBURSE_LAMPORTS - effectiveRef + extraSolarLamports;
      if (remainderToTreasury > 0) {
        tx.add(
          SystemProgram.transfer({
            fromPubkey: ownerPk,
            toPubkey: treasuryPk,
            lamports: remainderToTreasury,
          })
        );
      }
    } else {
      referralLamports = 0;
      if (extraSolarLamports > 0) {
        tx.add(
          SystemProgram.transfer({
            fromPubkey: ownerPk,
            toPubkey: treasuryPk,
            lamports: extraSolarLamports,
          })
        );
      }
    }
  } else {
    // Reimburse Relayer gas (from reclaimed rent when 0%, or from Solar share when >0%),
    // pay optional referral, forward remainder to Treasury (0 when splitPercent === 0 & no extra)
    tx.add(
      SystemProgram.transfer({
        fromPubkey: ownerPk,
        toPubkey: relayer.publicKey,
        lamports: GAS_REIMBURSE_LAMPORTS,
      })
    );
    if (solarLamports > 0) {
      if (referrerPk && referralLamports > 0) {
        tx.add(
          SystemProgram.transfer({
            fromPubkey: ownerPk,
            toPubkey: referrerPk,
            lamports: referralLamports,
          })
        );
      }
      const treasuryNetLamports =
        solarLamports - GAS_REIMBURSE_LAMPORTS - referralLamports;
      if (treasuryNetLamports > 0) {
        tx.add(
          SystemProgram.transfer({
            fromPubkey: ownerPk,
            toPubkey: treasuryPk,
            lamports: treasuryNetLamports,
          })
        );
      }
    } else {
      referralLamports = 0;
    }
  }

  // Simulate on-chain before co-signing (refuses any failing transaction!)
  const sim = await connection.simulateTransaction(tx);
  if (sim.value.err) {
    const logs = sim.value.logs ?? [];
    const errorLog = logs.find(
      (line) =>
        line.includes('Error:') ||
        line.includes('failed:') ||
        line.includes('Frozen') ||
        line.includes('withheld')
    );
    return {
      ok: false,
      status: 400,
      errorCode: 'SIMULATION_FAILED',
      error: errorLog
        ? errorLog.replace(/^Program log:\s*/i, '').trim()
        : JSON.stringify(sim.value.err),
    };
  }

  // Tighten CU limit & priority fee using simulation unitsConsumed so total relayer cost
  // (2 signatures + priority fee) stays strictly below GAS_REIMBURSE_LAMPORTS (20,000)
  const budget = computeSafeComputeBudget({
    unitsConsumed: sim.value.unitsConsumed,
    fallbackUnits: fallbackCuUnits,
  });
  tx.instructions[0] = ComputeBudgetProgram.setComputeUnitLimit({
    units: budget.cuLimit,
  });
  tx.instructions[1] = ComputeBudgetProgram.setComputeUnitPrice({
    microLamports: budget.cuPriceMicroLamports,
  });

  // Co-sign ONLY as feePayer — any tampering invalidates this Ed25519 signature!
  tx.partialSign(relayer);

  const transactionBase64 = tx
    .serialize({
      requireAllSignatures: false,
      verifySignatures: false,
    })
    .toString('base64');

  return {
    ok: true,
    transactionBase64,
    lastValidBlockHeight,
    relayerAddress: relayer.publicKey.toBase58(),
    solarLamports,
    userLamports,
    referralLamports,
    accountsCount: verified.length,
  };
}
