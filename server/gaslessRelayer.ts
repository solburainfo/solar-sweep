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
  if (!Number.isFinite(splitPercent) || splitPercent < 10 || splitPercent > 100) {
    return {
      ok: false,
      status: 400,
      errorCode: 'INVALID_SPLIT',
      error: 'Split percent must be between 10 and 100.',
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

  const requestedSet = new Set(uniqueAddresses);
  const connection = new Connection(params.rpcUrl, 'confirmed');

  // Check relayer balance first
  const relayerLamports = await connection.getBalance(relayer.publicKey, 'confirmed');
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
          state?: string;
          extensions?: Array<{
            state?: { withheldAmount?: number | string };
          }>;
          tokenAmount?: { amount?: string; decimals?: number };
        };
      };
      const info = parsed?.info;
      if (!info?.mint || !info?.tokenAmount) continue;

      const hasWithheldFee = Boolean(
        info.extensions?.some((ext) => {
          const w = ext.state?.withheldAmount;
          return w !== undefined && Number(w) > 0;
        })
      );
      if (info.state === 'frozen' || hasWithheldFee) {
        continue;
      }

      verified.push({
        address: addr,
        mint: new PublicKey(info.mint),
        amountRaw: BigInt(info.tokenAmount.amount ?? '0'),
        decimals: info.tokenAmount.decimals ?? 0,
        lamports: item.account.lamports,
        programId,
        kind: 'token',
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

  const { blockhash, lastValidBlockHeight } =
    await connection.getLatestBlockhash('confirmed');

  const tx = new Transaction();
  tx.recentBlockhash = blockhash;
  // Server's dedicated relayer pays ONLY the tiny Solana network fee (~0.00001 SOL)
  tx.feePayer = relayer.publicKey;

  const cuLimit = Math.min(300_000, 35_000 + verified.length * 22_000);
  tx.add(
    ComputeBudgetProgram.setComputeUnitLimit({ units: cuLimit }),
    ComputeBudgetProgram.setComputeUnitPrice({ microLamports: 50_000 })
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
    // Reimburse Relayer gas from Solar share, pay optional referral, forward remainder to Treasury
    tx.add(
      SystemProgram.transfer({
        fromPubkey: ownerPk,
        toPubkey: relayer.publicKey,
        lamports: GAS_REIMBURSE_LAMPORTS,
      })
    );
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
