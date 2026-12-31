import {
  ComputeBudgetProgram,
  Connection,
  Keypair,
  LAMPORTS_PER_SOL,
  PublicKey,
  StakeProgram,
  SystemProgram,
  Transaction,
} from '@solana/web3.js';
import {
  TOKEN_2022_PROGRAM_ID,
  TOKEN_PROGRAM_ID,
  createAssociatedTokenAccountInstruction,
  createBurnInstruction,
  createCloseAccountInstruction,
  createHarvestWithheldTokensToMintInstruction,
  createInitializeMint2Instruction,
  createMintToInstruction,
  createRevokeInstruction,
  getAssociatedTokenAddressSync,
  getMinimumBalanceForRentExemptMint,
  MINT_SIZE,
} from '@solana/spl-token';
import type { WalletContextState } from '@solana/wallet-adapter-react';
import {
  MAX_ACCOUNTS_PER_TX,
  PROTECTED_MINTS,
  REFERRAL_MAX_EUR,
  REFERRAL_PERCENT,
  RENT_PER_ACCOUNT_LAMPORTS,
  eurToSolarWatts,
} from '../config';
import {
  OPENBOOK_V1_PROGRAM_ID,
  OPEN_ORDERS_ACCOUNT_SIZE,
  SERUM_V3_PROGRAM_ID,
  chunkSweepAccounts,
  createCloseOpenOrdersInstruction,
  createMetaplexBurnNftInstruction,
  findMasterEditionPda,
  findMetadataPda,
  isSupportedMasterEdition,
  parseEmptyOpenOrders,
  parseMetaplexMetadata,
} from './solanaExtensions';
import type { LeaderboardEntry } from './profile';
import { HIGH_VALUE_PROTECT_USD, fetchTokenMarketData } from './jupiter';

export interface ScannedTokenAccount {
  address: string;
  mint: string;
  owner: string;
  amountRaw: bigint;
  uiAmount: number;
  decimals: number;
  lamports: number;
  programId: 'token' | 'token-2022';
  kind?: 'token' | 'nft' | 'openorders' | 'stake';
  nftMetadata?: string;
  nftMasterEdition?: string;
  nftCollectionMetadata?: string;
  openOrdersMarket?: string;
  openOrdersProgramId?: string;
  isEmpty: boolean;
  isProtected: boolean;
  isHighValueProtected?: boolean;
  isFrozen?: boolean;
  hasWithheldFee?: boolean;
  hasExternalCloseAuthority?: boolean;
  delegate?: string | null;
  delegatedAmountRaw?: bigint;
  delegatedUiAmount?: number;
  usdPrice?: number;
  usdValue?: number;
  logoUri?: string;
  symbol?: string;
  name?: string;
  isDemo?: boolean;
}

export function isValidSolanaAddress(address: string): boolean {
  try {
    const pk = new PublicKey(address.trim());
    return PublicKey.isOnCurve(pk.toBytes()) || Boolean(pk.toBase58());
  } catch {
    return false;
  }
}

export function shortenAddress(address: string, chars = 4): string {
  if (!address || address.length <= chars * 2 + 3) return address;
  return `${address.slice(0, chars)}...${address.slice(-chars)}`;
}

export function formatSol(lamportsOrSol: number, isLamports = false): string {
  const sol = isLamports ? lamportsOrSol / LAMPORTS_PER_SOL : lamportsOrSol;
  if (sol === 0) return '0.00000';
  if (sol < 0.0001) return sol.toFixed(6);
  return sol.toFixed(5);
}

export async function getTreasuryBalanceSol(
  connection: Connection,
  treasuryAddress: string
): Promise<number> {
  try {
    const lamports = await connection.getBalance(new PublicKey(treasuryAddress), 'confirmed');
    return lamports / LAMPORTS_PER_SOL;
  } catch {
    return 0;
  }
}

/**
 * Fetches real incoming sweep transactions on the public Treasury wallet
 * and aggregates them per sender wallet for the Leaderboard & PNG Certificates.
 */
export async function fetchOnChainTreasurySweeps(
  connection: Connection,
  treasuryAddress: string,
  solPriceEur: number,
  limit = 20
): Promise<LeaderboardEntry[]> {
  try {
    const treasuryPk = new PublicKey(treasuryAddress);
    const sigInfos = await connection.getSignaturesForAddress(treasuryPk, {
      limit,
    });
    const validSigs = sigInfos.filter((s) => !s.err).map((s) => s.signature);
    if (validSigs.length === 0) return [];

    const parsedTxs = await connection.getParsedTransactions(validSigs, {
      maxSupportedTransactionVersion: 0,
    });

    const grouped = new Map<string, LeaderboardEntry>();

    for (let i = 0; i < parsedTxs.length; i++) {
      const tx = parsedTxs[i];
      if (!tx || !tx.meta || tx.meta.err) continue;

      const keys = tx.transaction.message.accountKeys.map((k) =>
        k.pubkey.toBase58()
      );
      const treasuryIdx = keys.indexOf(treasuryAddress);
      if (treasuryIdx < 0) continue;

      const deltaLamports =
        tx.meta.postBalances[treasuryIdx] - tx.meta.preBalances[treasuryIdx];
      // Skip outgoing transfers (e.g. funding Gas Relayer) or zero-change TXs
      if (deltaLamports <= 0) continue;

      const instructions = tx.transaction.message.instructions;
      let closeCount = 0;
      let owner: string | null = null;

      for (const ix of instructions) {
        if ('parsed' in ix && ix.parsed && typeof ix.parsed === 'object') {
          const parsedIx = ix.parsed as {
            type?: string;
            info?: { owner?: string; source?: string };
          };
          if (parsedIx.type === 'closeAccount') {
            closeCount++;
            if (!owner && parsedIx.info?.owner) {
              owner = parsedIx.info.owner;
            }
          } else if (parsedIx.type === 'transfer' && !owner && parsedIx.info?.source) {
            owner = parsedIx.info.source;
          }
        }
      }

      if (!owner) owner = keys[0];
      const solarSol = deltaLamports / LAMPORTS_PER_SOL;
      const watts = eurToSolarWatts(solarSol * solPriceEur);
      const sig = validSigs[i];
      const ts = (tx.blockTime ?? Math.floor(Date.now() / 1000)) * 1000;

      const existing = grouped.get(owner);
      if (existing) {
        existing.totalSol += solarSol;
        existing.solarSol = (existing.solarSol ?? 0) + solarSol;
        existing.wattsFunded += watts;
        existing.accountsSwept += closeCount;
        existing.txSignatures = [...(existing.txSignatures ?? []), sig];
        if (ts > existing.timestamp) existing.timestamp = ts;
      } else {
        grouped.set(owner, {
          id: `onchain-${owner}`,
          username: shortenAddress(owner, 4),
          walletShort: shortenAddress(owner, 4),
          walletFull: owner,
          wattsFunded: watts,
          accountsSwept: closeCount,
          totalSol: solarSol,
          solarSol,
          splitPercent: 100,
          txSignatures: [sig],
          isDemo: false,
          isOnChain: true,
          timestamp: ts,
        });
      }
    }

    return Array.from(grouped.values()).sort(
      (a, b) => b.wattsFunded - a.wattsFunded
    );
  } catch (err) {
    console.error('fetchOnChainTreasurySweeps error:', err);
    return [];
  }
}

export async function fetchSolPriceEur(fallback: number): Promise<number> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(
      'https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=eur',
      { signal: controller.signal }
    );
    clearTimeout(timer);
    if (!res.ok) return fallback;
    const data = (await res.json()) as { solana?: { eur?: number } };
    const price = data?.solana?.eur;
    return typeof price === 'number' && price > 1 ? price : fallback;
  } catch {
    return fallback;
  }
}

export async function scanWalletTokens(
  connection: Connection,
  ownerAddress: string
): Promise<ScannedTokenAccount[]> {
  const ownerPk = new PublicKey(ownerAddress.trim());

  const [
    classicSettled,
    token2022Settled,
    openBookSettled,
    serumSettled,
    stakeSettled,
    epochSettled,
  ] = await Promise.allSettled([
    connection.getParsedTokenAccountsByOwner(ownerPk, { programId: TOKEN_PROGRAM_ID }),
    connection.getParsedTokenAccountsByOwner(ownerPk, { programId: TOKEN_2022_PROGRAM_ID }),
    connection.getProgramAccounts(OPENBOOK_V1_PROGRAM_ID, {
      filters: [
        { dataSize: OPEN_ORDERS_ACCOUNT_SIZE },
        { memcmp: { offset: 45, bytes: ownerPk.toBase58() } },
      ],
      dataSlice: { offset: 0, length: 109 },
    }),
    connection.getProgramAccounts(SERUM_V3_PROGRAM_ID, {
      filters: [
        { dataSize: OPEN_ORDERS_ACCOUNT_SIZE },
        { memcmp: { offset: 45, bytes: ownerPk.toBase58() } },
      ],
      dataSlice: { offset: 0, length: 109 },
    }),
    connection.getParsedProgramAccounts(StakeProgram.programId, {
      filters: [{ memcmp: { offset: 44, bytes: ownerPk.toBase58() } }],
    }),
    connection.getEpochInfo('confirmed'),
  ]);

  if (
    classicSettled.status === 'rejected' &&
    token2022Settled.status === 'rejected'
  ) {
    throw classicSettled.reason ?? token2022Settled.reason;
  }

  type ParsedTokenBatch =
    Awaited<ReturnType<Connection['getParsedTokenAccountsByOwner']>>['value'];

  const results: ScannedTokenAccount[] = [];

  const parseBatch = (
    items: ParsedTokenBatch,
    programKind: 'token' | 'token-2022'
  ) => {
    for (const item of items) {
      const parsed = item.account.data.parsed as {
        info?: {
          mint?: string;
          owner?: string;
          closeAuthority?: string;
          delegate?: string;
          delegatedAmount?: {
            amount?: string;
            decimals?: number;
            uiAmount?: number | null;
          };
          state?: string;
          extensions?: Array<{
            extension?: string;
            state?: { withheldAmount?: number | string };
          }>;
          tokenAmount?: {
            amount?: string;
            decimals?: number;
            uiAmount?: number | null;
          };
        };
      };
      const info = parsed?.info;
      if (!info?.mint || !info?.tokenAmount) continue;

      const amountRaw = BigInt(info.tokenAmount.amount ?? '0');
      const decimals = info.tokenAmount.decimals ?? 0;
      const uiAmount = info.tokenAmount.uiAmount ?? 0;
      const isEmpty = amountRaw === 0n;
      const protectedMeta = PROTECTED_MINTS[info.mint];

      const accountOwner = info.owner ?? ownerAddress;
      const hasExternalCloseAuthority = Boolean(
        info.closeAuthority && info.closeAuthority !== accountOwner
      );

      // Token-2022 accounts with withheld transfer fees are unlocked via permissionless
      // HarvestWithheldTokensToMint in the same TX. Only frozen accounts or accounts
      // whose closeAuthority differs from the owner cannot be closed by the owner.
      const hasWithheldFee =
        programKind === 'token-2022' &&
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
      const isFrozen = info.state === 'frozen' || hasExternalCloseAuthority;
      const delegate =
        typeof info.delegate === 'string' && info.delegate.length > 0
          ? info.delegate
          : null;
      const delegatedAmountRaw = delegate
        ? BigInt(info.delegatedAmount?.amount ?? '0')
        : 0n;
      const delegatedUiAmount = delegate
        ? info.delegatedAmount?.uiAmount ?? 0
        : 0;

      results.push({
        address: item.pubkey.toBase58(),
        mint: info.mint,
        owner: accountOwner,
        amountRaw,
        uiAmount,
        decimals,
        lamports: item.account.lamports || RENT_PER_ACCOUNT_LAMPORTS,
        programId: programKind,
        isEmpty,
        isProtected: Boolean(protectedMeta),
        isFrozen,
        hasWithheldFee,
        hasExternalCloseAuthority,
        delegate,
        delegatedAmountRaw,
        delegatedUiAmount,
        symbol: protectedMeta?.symbol,
        name: protectedMeta?.name,
      });
    }
  };

  if (classicSettled.status === 'fulfilled') {
    parseBatch(classicSettled.value.value, 'token');
  }
  if (token2022Settled.status === 'fulfilled') {
    parseBatch(token2022Settled.value.value, 'token-2022');
  }

  // Detect standard Metaplex MasterEdition NFTs (burn unlocks ~0.01 SOL combined rent)
  const nftCandidates = results.filter(
    (acc) =>
      acc.programId === 'token' &&
      acc.decimals === 0 &&
      acc.amountRaw === 1n &&
      !acc.isFrozen &&
      !acc.isProtected
  );

  for (let i = 0; i < nftCandidates.length; i += 40) {
    const batch = nftCandidates.slice(i, i + 40);
    try {
      const pdas = batch.flatMap((acc) => {
        const mintPk = new PublicKey(acc.mint);
        return [findMetadataPda(mintPk), findMasterEditionPda(mintPk)];
      });
      const infos = await connection.getMultipleAccountsInfo(pdas, 'confirmed');
      for (let j = 0; j < batch.length; j++) {
        const metaInfo = infos[j * 2];
        const edInfo = infos[j * 2 + 1];
        if (!metaInfo || !edInfo) continue;
        if (!isSupportedMasterEdition(edInfo.data)) continue;
        const parsedMeta = parseMetaplexMetadata(metaInfo.data);
        if (!parsedMeta) continue;
        // Skip Programmable NFTs (tokenStandard === 4) & ProgrammableNonFungibleEdition (5)
        if (parsedMeta.tokenStandard === 4 || parsedMeta.tokenStandard === 5) continue;

        const target = batch[j];
        target.kind = 'nft';
        target.nftMetadata = pdas[j * 2].toBase58();
        target.nftMasterEdition = pdas[j * 2 + 1].toBase58();
        if (parsedMeta.verifiedCollectionMint) {
          target.nftCollectionMetadata = findMetadataPda(
            parsedMeta.verifiedCollectionMint
          ).toBase58();
        }
        target.lamports = target.lamports + metaInfo.lamports + edInfo.lamports;
        if (parsedMeta.symbol) target.symbol = parsedMeta.symbol;
        if (parsedMeta.name) target.name = parsedMeta.name;
      }
    } catch {
      // Ignore metadata enrichment glitches so scanning still succeeds
    }
  }

  // Append strictly empty OpenBook v1 & Serum v3 OpenOrders accounts (~0.0233 SOL each)
  const appendOpenOrders = (
    settled: PromiseSettledResult<
      Awaited<ReturnType<Connection['getProgramAccounts']>>
    >,
    programId: PublicKey,
    dexLabel: string
  ) => {
    if (settled.status !== 'fulfilled') return;
    for (const item of settled.value) {
      const data = item.account.data;
      if (!(data instanceof Uint8Array)) continue;
      const parsedOo = parseEmptyOpenOrders(data);
      if (!parsedOo) continue;
      results.push({
        address: item.pubkey.toBase58(),
        mint: parsedOo.market.toBase58(),
        owner: ownerAddress,
        amountRaw: 0n,
        uiAmount: 0,
        decimals: 0,
        lamports: item.account.lamports || 23_357_760,
        programId: 'token',
        kind: 'openorders',
        openOrdersMarket: parsedOo.market.toBase58(),
        openOrdersProgramId: programId.toBase58(),
        isEmpty: true,
        isProtected: false,
        symbol: dexLabel,
        name: 'Empty OpenOrders',
      });
    }
  };

  appendOpenOrders(openBookSettled, OPENBOOK_V1_PROGRAM_ID, 'OpenBook DEX');
  appendOpenOrders(serumSettled, SERUM_V3_PROGRAM_ID, 'Serum DEX');

  // Append strictly withdrawable native Solana Stake accounts (initialized or fully deactivated)
  if (stakeSettled.status === 'fulfilled' && epochSettled.status === 'fulfilled') {
    const currentEpoch = BigInt(epochSettled.value.epoch);
    const nowUnix = BigInt(Math.floor(Date.now() / 1000));
    const U64_MAX = BigInt('18446744073709551615');

    for (const item of stakeSettled.value) {
      const dataObj = item.account.data;
      if (!dataObj || typeof dataObj !== 'object' || !('parsed' in dataObj)) continue;
      const parsedStake = dataObj.parsed as {
        type?: string;
        info?: {
          meta?: {
            authorized?: { withdrawer?: string };
            lockup?: { epoch?: number; unixTimestamp?: number };
          };
          stake?: {
            delegation?: { deactivationEpoch?: string };
          };
        };
      };
      const meta = parsedStake?.info?.meta;
      if (meta?.authorized?.withdrawer !== ownerAddress) continue;

      const lockupEpoch = BigInt(meta.lockup?.epoch ?? 0);
      const lockupTs = BigInt(meta.lockup?.unixTimestamp ?? 0);
      if (lockupEpoch > currentEpoch || lockupTs > nowUnix) continue;

      const isInitialized = parsedStake.type === 'initialized';
      let isDeactivated = false;
      if (parsedStake.type === 'delegated') {
        const deactStr = parsedStake.info?.stake?.delegation?.deactivationEpoch;
        if (deactStr) {
          try {
            const deactEpoch = BigInt(deactStr);
            isDeactivated = deactEpoch < U64_MAX && deactEpoch < currentEpoch;
          } catch {
            isDeactivated = false;
          }
        }
      }

      if (!isInitialized && !isDeactivated) continue;
      if (item.account.lamports <= 0) continue;

      results.push({
        address: item.pubkey.toBase58(),
        mint: StakeProgram.programId.toBase58(),
        owner: ownerAddress,
        amountRaw: 0n,
        uiAmount: 0,
        decimals: 9,
        lamports: item.account.lamports,
        programId: 'token',
        kind: 'stake',
        isEmpty: true,
        isProtected: false,
        symbol: 'SOL STAKE',
        name: isDeactivated ? 'Deactivated Stake Account' : 'Inactive Stake Account',
      });
    }
  }

  // Enrich non-empty token accounts with live Jupiter Price v3 & DexScreener logos
  // and auto-protect any token holding worth >= $1.00
  const marketMints = results
    .filter(
      (a) =>
        !a.isEmpty &&
        a.kind !== 'nft' &&
        a.kind !== 'openorders' &&
        a.kind !== 'stake'
    )
    .map((a) => a.mint);
  if (marketMints.length > 0) {
    try {
      const marketMap = await fetchTokenMarketData(marketMints);
      for (const acc of results) {
        const info = marketMap.get(acc.mint);
        if (!info) continue;
        if (info.logoUri && !acc.logoUri) acc.logoUri = info.logoUri;
        if (info.symbol && !acc.symbol) acc.symbol = info.symbol;
        if (info.name && !acc.name) acc.name = info.name;
        if (typeof info.usdPrice === 'number' && info.usdPrice > 0) {
          acc.usdPrice = info.usdPrice;
          if (!acc.isEmpty && acc.uiAmount > 0) {
            acc.usdValue = info.usdPrice * acc.uiAmount;
            if (
              acc.kind !== 'nft' &&
              acc.kind !== 'openorders' &&
              acc.kind !== 'stake' &&
              acc.usdValue >= HIGH_VALUE_PROTECT_USD
            ) {
              acc.isProtected = true;
              acc.isHighValueProtected = true;
            }
          }
        }
      }
    } catch {
      // Ignore market enrichment glitches so scanning still succeeds
    }
  }

  // Sort: Empty (Stake / OpenOrders / empty tokens, highest SOL first) → dust tokens → Spam NFTs → protected → frozen last
  results.sort((a, b) => {
    if (Boolean(a.isFrozen) !== Boolean(b.isFrozen)) return a.isFrozen ? 1 : -1;
    if (a.isProtected !== b.isProtected) return a.isProtected ? 1 : -1;
    const rank = (x: ScannedTokenAccount) =>
      x.kind === 'stake'
        ? 0
        : x.kind === 'openorders'
          ? 0
          : x.isEmpty
            ? 1
            : x.kind === 'nft'
              ? 3
              : 2;
    const ra = rank(a);
    const rb = rank(b);
    if (ra !== rb) return ra - rb;
    return b.lamports - a.lamports;
  });

  return results;
}

/**
 * Reliable HTTP-polling confirmation helper.
 * Avoids WebSocket failures when routing Mainnet JSON-RPC through an HTTP-only proxy
 * (`/api/solana-mainnet`), preventing false "block height exceeded" errors after a TX lands.
 */
export async function confirmTransactionHttp(
  connection: Connection,
  signature: string,
  lastValidBlockHeight: number,
  timeoutMs = 60_000,
  rawTransaction?: Uint8Array
): Promise<void> {
  const startedAt = Date.now();
  let pollCount = 0;

  while (Date.now() - startedAt < timeoutMs) {
    pollCount++;

    try {
      const { value } = await connection.getSignatureStatuses([signature], {
        searchTransactionHistory: true,
      });
      const status = value[0];

      if (status) {
        if (status.err) {
          throw new Error(
            `Transaction failed on-chain: ${JSON.stringify(status.err)}`
          );
        }
        if (
          status.confirmationStatus === 'confirmed' ||
          status.confirmationStatus === 'finalized'
        ) {
          return;
        }
      }
    } catch (err) {
      if (err instanceof Error && err.message.startsWith('Transaction failed on-chain')) {
        throw err;
      }
      // Transient RPC error — keep polling
    }

    // Rebroadcast signed raw transaction every ~2.4s until it lands (100% idempotent)
    if (rawTransaction && pollCount % 2 === 0) {
      connection
        .sendRawTransaction(rawTransaction, {
          skipPreflight: true,
          maxRetries: 0,
        })
        .catch(() => {
          // Ignore transient rebroadcast errors (e.g. already processed)
        });
    }

    if (pollCount % 4 === 0) {
      try {
        const currentBlockHeight = await connection.getBlockHeight('confirmed');
        if (currentBlockHeight > lastValidBlockHeight) {
          // One final status check in case the TX landed right before expiry
          const { value } = await connection.getSignatureStatuses([signature], {
            searchTransactionHistory: true,
          });
          const finalStatus = value[0];
          if (
            finalStatus &&
            !finalStatus.err &&
            (finalStatus.confirmationStatus === 'confirmed' ||
              finalStatus.confirmationStatus === 'finalized')
          ) {
            return;
          }
          if (finalStatus?.err) {
            throw new Error(
              `Transaction failed on-chain: ${JSON.stringify(finalStatus.err)}`
            );
          }
          throw new Error(
            `Signature ${signature} expired: block height exceeded.`
          );
        }
      } catch (err) {
        if (
          err instanceof Error &&
          (err.message.includes('expired') ||
            err.message.startsWith('Transaction failed on-chain'))
        ) {
          throw err;
        }
      }
    }

    await new Promise((resolve) => setTimeout(resolve, 1200));
  }

  // Final check before timing out
  const { value } = await connection.getSignatureStatuses([signature], {
    searchTransactionHistory: true,
  });
  const finalStatus = value[0];
  if (
    finalStatus &&
    !finalStatus.err &&
    (finalStatus.confirmationStatus === 'confirmed' ||
      finalStatus.confirmationStatus === 'finalized')
  ) {
    return;
  }
  throw new Error(
    `Confirmation timeout for signature ${signature}. Please verify on Solscan.`
  );
}

export async function sendAndConfirmTransactionHttp(params: {
  connection: Connection;
  tx: Transaction;
  lastValidBlockHeight: number;
  signTransaction?: WalletContextState['signTransaction'];
  sendTransaction: WalletContextState['sendTransaction'];
  useCustomRpcBroadcast?: boolean;
}): Promise<string> {
  const {
    connection,
    tx,
    lastValidBlockHeight,
    signTransaction,
    sendTransaction,
    useCustomRpcBroadcast = false,
  } = params;

  // When the user supplied a dedicated staked RPC (e.g. Helius/QuickNode),
  // sign locally and rebroadcast raw TX directly over that RPC.
  if (useCustomRpcBroadcast && signTransaction) {
    const signed = await signTransaction(tx);
    const rawTx = signed.serialize();
    const signature = await connection.sendRawTransaction(rawTx, {
      skipPreflight: false,
      preflightCommitment: 'confirmed',
      maxRetries: 0,
    });
    await confirmTransactionHttp(
      connection,
      signature,
      lastValidBlockHeight,
      60_000,
      rawTx
    );
    return signature;
  }

  // Default: broadcast through the wallet's own staked SWQoS RPC (signAndSendTransaction),
  // then confirm reliably over HTTP polling.
  const signature = await sendTransaction(tx, connection, {
    preflightCommitment: 'confirmed',
    maxRetries: 5,
  });
  await confirmTransactionHttp(connection, signature, lastValidBlockHeight);
  return signature;
}

/**
 * Pre-flight simulation before asking the user to sign.
 * Surfaces exact on-chain errors (e.g. frozen account, withheld transfer fee)
 * immediately instead of waiting 60s for a block height timeout.
 */
export async function simulateSweepTransaction(
  connection: Connection,
  tx: Transaction
): Promise<string | null> {
  try {
    const res = await connection.simulateTransaction(tx);
    if (!res.value.err) return null;

    const logs = res.value.logs ?? [];
    const errorLog = logs.find(
      (line) =>
        line.includes('Error:') ||
        line.includes('failed:') ||
        line.includes('Frozen') ||
        line.includes('withheld')
    );
    if (errorLog) {
      return errorLog.replace(/^Program log:\s*/i, '').trim();
    }
    return JSON.stringify(res.value.err);
  } catch {
    // Do not block signing if simulation RPC call itself had a transient glitch
    return null;
  }
}

/**
 * Computes the exact atomic referral reward in lamports:
 * 5% of the Solar Farm share, strictly capped at €5 max per sweep.
 */
export function computeReferralLamports(
  solarLamports: number,
  solPriceEur: number
): number {
  if (solarLamports <= 0) return 0;
  const pctLamports = Math.floor((solarLamports * REFERRAL_PERCENT) / 100);
  const safePriceEur = Math.max(1, solPriceEur);
  const capLamports = Math.floor((REFERRAL_MAX_EUR / safePriceEur) * LAMPORTS_PER_SOL);
  return Math.max(0, Math.min(pctLamports, capLamports));
}

export function buildSweepTransactions(params: {
  owner: PublicKey;
  accounts: ScannedTokenAccount[];
  splitPercent: number;
  treasury: PublicKey;
  blockhash: string;
  includeComputeBudget?: boolean;
  extraSolarLamports?: number;
  referrer?: PublicKey;
  referralLamports?: number;
  maxAccountsPerTx?: number;
}): Transaction[] {
  const {
    owner,
    accounts,
    splitPercent,
    treasury,
    blockhash,
    includeComputeBudget = false,
    extraSolarLamports = 0,
    referrer,
    referralLamports = 0,
    maxAccountsPerTx = MAX_ACCOUNTS_PER_TX,
  } = params;
  const clampedSplit = Math.max(0, Math.min(100, Math.round(splitPercent)));
  const effectiveMaxAccounts = Math.max(
    1,
    Math.min(MAX_ACCOUNTS_PER_TX, Math.floor(maxAccountsPerTx))
  );
  const transactions: Transaction[] = [];

  const chunks = chunkSweepAccounts(accounts, effectiveMaxAccounts);

  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i];
    const tx = new Transaction();
    tx.recentBlockhash = blockhash;
    tx.feePayer = owner;

    // Only attach ComputeBudget instructions when broadcasting directly via a custom RPC.
    // Wallets like Phantom / Jupiter / Solflare inject their own priority-fee instructions,
    // and adding our own can cause DuplicateInstruction or fee conflicts.
    if (includeComputeBudget) {
      const estimatedUnits = chunk.reduce((sum, acc) => {
        if (acc.kind === 'nft') return sum + 50_000;
        if (acc.kind === 'openorders') return sum + 12_000;
        if (acc.kind === 'stake') return sum + 12_000;
        return (
          sum +
          5_000 +
          (acc.amountRaw > 0n ? 5_500 : 0) +
          (acc.hasWithheldFee && acc.programId === 'token-2022' ? 6_500 : 0)
        );
      }, 6_000 + 4_000);
      const cuLimit = Math.min(250_000, Math.max(15_000, estimatedUnits));
      tx.add(
        ComputeBudgetProgram.setComputeUnitLimit({ units: cuLimit }),
        ComputeBudgetProgram.setComputeUnitPrice({ microLamports: 50_000 })
      );
    }

    let chunkLamports = 0;
    let ownerReceivedLamports = 0;
    const isFirstChunk = i === 0;
    const extraForChunk = isFirstChunk && extraSolarLamports > 0 ? extraSolarLamports : 0;
    const refForChunk = isFirstChunk && referrer && referralLamports > 0 ? referralLamports : 0;

    // Pre-calculate NFT rent that Metaplex BurnNft always refunds to `owner`
    const nftRentInChunk = chunk
      .filter((a) => a.kind === 'nft')
      .reduce((sum, a) => sum + a.lamports, 0);

    // For 100% split with referral, pick one non-NFT account to close to owner only if NFT rent isn't enough
    let ownerFallbackIdx = -1;
    if (clampedSplit === 100 && refForChunk > 0 && nftRentInChunk < refForChunk) {
      for (let j = chunk.length - 1; j >= 0; j--) {
        if (chunk[j].kind !== 'nft' && chunk[j].lamports >= refForChunk - nftRentInChunk) {
          ownerFallbackIdx = j;
          break;
        }
      }
    }

    for (let j = 0; j < chunk.length; j++) {
      const acc = chunk[j];
      const accountPk = new PublicKey(acc.address);
      chunkLamports += acc.lamports;

      if (acc.kind === 'nft' && acc.nftMetadata && acc.nftMasterEdition) {
        tx.add(
          createMetaplexBurnNftInstruction({
            metadata: new PublicKey(acc.nftMetadata),
            owner,
            mint: new PublicKey(acc.mint),
            tokenAccount: accountPk,
            masterEdition: new PublicKey(acc.nftMasterEdition),
            collectionMetadata: acc.nftCollectionMetadata
              ? new PublicKey(acc.nftCollectionMetadata)
              : null,
          })
        );
        // Metaplex BurnNft always refunds rent to `owner`
        ownerReceivedLamports += acc.lamports;
        continue;
      }

      const routeToOwner = clampedSplit < 100 || j === ownerFallbackIdx;
      const destination = routeToOwner ? owner : treasury;
      if (routeToOwner) ownerReceivedLamports += acc.lamports;

      if (acc.kind === 'stake') {
        const withdrawTx = StakeProgram.withdraw({
          stakePubkey: accountPk,
          authorizedPubkey: owner,
          toPubkey: destination,
          lamports: acc.lamports,
        });
        tx.add(...withdrawTx.instructions);
        continue;
      }

      if (acc.kind === 'openorders' && acc.openOrdersMarket && acc.openOrdersProgramId) {
        tx.add(
          createCloseOpenOrdersInstruction({
            programId: new PublicKey(acc.openOrdersProgramId),
            openOrders: accountPk,
            owner,
            destination,
            market: new PublicKey(acc.openOrdersMarket),
          })
        );
        continue;
      }

      const programId =
        acc.programId === 'token-2022' ? TOKEN_2022_PROGRAM_ID : TOKEN_PROGRAM_ID;
      const mintPk = new PublicKey(acc.mint);

      // Harvest withheld Token-2022 transfer fees (permissionless) before closing
      if (acc.hasWithheldFee && acc.programId === 'token-2022') {
        tx.add(
          createHarvestWithheldTokensToMintInstruction(
            mintPk,
            [accountPk],
            TOKEN_2022_PROGRAM_ID
          )
        );
      }

      // Burn remaining balance if non-zero (must be empty before CloseAccount)
      if (acc.amountRaw > 0n) {
        tx.add(
          createBurnInstruction(accountPk, mintPk, owner, acc.amountRaw, [], programId)
        );
      }
      tx.add(
        createCloseAccountInstruction(accountPk, destination, owner, [], programId)
      );
    }

    if (clampedSplit === 100) {
      if (ownerReceivedLamports > 0) {
        if (refForChunk > 0 && referrer && ownerReceivedLamports >= refForChunk) {
          tx.add(
            SystemProgram.transfer({
              fromPubkey: owner,
              toPubkey: referrer,
              lamports: refForChunk,
            })
          );
          const treasuryNet = ownerReceivedLamports - refForChunk + extraForChunk;
          if (treasuryNet > 0) {
            tx.add(
              SystemProgram.transfer({
                fromPubkey: owner,
                toPubkey: treasury,
                lamports: treasuryNet,
              })
            );
          }
        } else {
          const treasuryNet = ownerReceivedLamports + extraForChunk;
          if (treasuryNet > 0) {
            tx.add(
              SystemProgram.transfer({
                fromPubkey: owner,
                toPubkey: treasury,
                lamports: treasuryNet,
              })
            );
          }
        }
      } else if (extraForChunk > 0) {
        tx.add(
          SystemProgram.transfer({
            fromPubkey: owner,
            toPubkey: treasury,
            lamports: extraForChunk,
          })
        );
      }
    } else {
      const splitTransferLamports =
        clampedSplit > 0 ? Math.floor((chunkLamports * clampedSplit) / 100) : 0;
      const totalTransferLamports = splitTransferLamports + extraForChunk;

      if (refForChunk > 0 && referrer && totalTransferLamports > refForChunk) {
        tx.add(
          SystemProgram.transfer({
            fromPubkey: owner,
            toPubkey: referrer,
            lamports: refForChunk,
          })
        );
        const treasuryNet = totalTransferLamports - refForChunk;
        if (treasuryNet > 0) {
          tx.add(
            SystemProgram.transfer({
              fromPubkey: owner,
              toPubkey: treasury,
              lamports: treasuryNet,
            })
          );
        }
      } else if (totalTransferLamports > 0) {
        tx.add(
          SystemProgram.transfer({
            fromPubkey: owner,
            toPubkey: treasury,
            lamports: totalTransferLamports,
          })
        );
      }
    }

    transactions.push(tx);
  }

  return transactions;
}

export function buildRevokeTransactions(params: {
  owner: PublicKey;
  accounts: ScannedTokenAccount[];
  blockhash: string;
  maxAccountsPerTx?: number;
  includeComputeBudget?: boolean;
}): Transaction[] {
  const {
    owner,
    accounts,
    blockhash,
    maxAccountsPerTx = MAX_ACCOUNTS_PER_TX,
    includeComputeBudget = false,
  } = params;

  const delegatable = accounts.filter((acc) => Boolean(acc.delegate));
  if (delegatable.length === 0) return [];

  const effectiveMax = Math.max(
    1,
    Math.min(MAX_ACCOUNTS_PER_TX, Math.floor(maxAccountsPerTx))
  );
  const transactions: Transaction[] = [];

  for (let i = 0; i < delegatable.length; i += effectiveMax) {
    const batch = delegatable.slice(i, i + effectiveMax);
    const tx = new Transaction();
    tx.recentBlockhash = blockhash;
    tx.feePayer = owner;

    if (includeComputeBudget) {
      const cuLimit = Math.min(120_000, Math.max(12_000, 6_000 + batch.length * 4_500));
      tx.add(
        ComputeBudgetProgram.setComputeUnitLimit({ units: cuLimit }),
        ComputeBudgetProgram.setComputeUnitPrice({ microLamports: 50_000 })
      );
    }

    for (const acc of batch) {
      const programId =
        acc.programId === 'token-2022' ? TOKEN_2022_PROGRAM_ID : TOKEN_PROGRAM_ID;
      tx.add(createRevokeInstruction(new PublicKey(acc.address), owner, [], programId));
    }

    transactions.push(tx);
  }

  return transactions;
}

/**
 * Creates 3 disposable SPL test token accounts on Solana Devnet:
 * - 2 with random "meme coin" balances (to test Burn + CloseAccount)
 * - 1 empty account (to test safe CloseAccount only)
 */
export async function createDevnetTestTokens(
  connection: Connection,
  owner: PublicKey,
  sendTransaction: WalletContextState['sendTransaction'],
  count = 3
): Promise<string> {
  const mintRent = await getMinimumBalanceForRentExemptMint(connection);
  const { blockhash, lastValidBlockHeight } = await connection.getLatestBlockhash('confirmed');

  const tx = new Transaction();
  tx.recentBlockhash = blockhash;
  tx.feePayer = owner;

  const mintKeypairs: Keypair[] = [];

  for (let i = 0; i < count; i++) {
    const mintKp = Keypair.generate();
    mintKeypairs.push(mintKp);
    const decimals = 6;
    const ata = getAssociatedTokenAddressSync(mintKp.publicKey, owner, false, TOKEN_PROGRAM_ID);

    tx.add(
      SystemProgram.createAccount({
        fromPubkey: owner,
        newAccountPubkey: mintKp.publicKey,
        space: MINT_SIZE,
        lamports: mintRent,
        programId: TOKEN_PROGRAM_ID,
      }),
      createInitializeMint2Instruction(
        mintKp.publicKey,
        decimals,
        owner,
        null,
        TOKEN_PROGRAM_ID
      ),
      createAssociatedTokenAccountInstruction(
        owner,
        ata,
        owner,
        mintKp.publicKey,
        TOKEN_PROGRAM_ID
      )
    );

    // Leave the last created account empty so user can test both Close-only and Burn+Close
    if (i < count - 1) {
      const amount = BigInt((i + 1) * 42_000) * BigInt(10 ** decimals);
      tx.add(
        createMintToInstruction(mintKp.publicKey, ata, owner, amount, [], TOKEN_PROGRAM_ID)
      );
    }
  }

  tx.partialSign(...mintKeypairs);
  const signature = await sendTransaction(tx, connection, {
    signers: mintKeypairs,
  });
  await confirmTransactionHttp(connection, signature, lastValidBlockHeight);
  return signature;
}

const DEMO_OWNER = 'DemoSo1arSweepWa11et11111111111111111111111';

export const DEMO_TOKENS: ScannedTokenAccount[] = [
  {
    address: 'ATA1Empty1111111111111111111111111111111111',
    mint: 'Mint1EmptyPumpFun11111111111111111111111111',
    owner: DEMO_OWNER,
    amountRaw: 0n,
    uiAmount: 0,
    decimals: 6,
    lamports: RENT_PER_ACCOUNT_LAMPORTS,
    programId: 'token',
    isEmpty: true,
    isProtected: false,
    symbol: 'EMPTY-ATA',
    name: 'Closed Pump.fun Token #1',
    isDemo: true,
  },
  {
    address: 'ATA2Empty1111111111111111111111111111111111',
    mint: 'Mint2EmptyPumpFun11111111111111111111111111',
    owner: DEMO_OWNER,
    amountRaw: 0n,
    uiAmount: 0,
    decimals: 6,
    lamports: RENT_PER_ACCOUNT_LAMPORTS,
    programId: 'token',
    isEmpty: true,
    isProtected: false,
    symbol: 'EMPTY-ATA',
    name: 'Closed Pump.fun Token #2',
    isDemo: true,
  },
  {
    address: 'ATA3Empty1111111111111111111111111111111111',
    mint: 'Mint3EmptyRaydium11111111111111111111111111',
    owner: DEMO_OWNER,
    amountRaw: 0n,
    uiAmount: 0,
    decimals: 9,
    lamports: RENT_PER_ACCOUNT_LAMPORTS,
    programId: 'token',
    isEmpty: true,
    isProtected: false,
    symbol: 'EMPTY-ATA',
    name: 'Old Raydium Pool ATA',
    isDemo: true,
  },
  {
    address: 'ATA4Empty1111111111111111111111111111111111',
    mint: 'Mint4EmptyDust11111111111111111111111111111',
    owner: DEMO_OWNER,
    amountRaw: 0n,
    uiAmount: 0,
    decimals: 6,
    lamports: RENT_PER_ACCOUNT_LAMPORTS,
    programId: 'token',
    isEmpty: true,
    isProtected: false,
    symbol: 'EMPTY-ATA',
    name: 'Sold Meme Account',
    isDemo: true,
  },
  {
    address: 'ATA5Empty1111111111111111111111111111111111',
    mint: 'Mint5EmptyAirdrop11111111111111111111111111',
    owner: DEMO_OWNER,
    amountRaw: 0n,
    uiAmount: 0,
    decimals: 6,
    lamports: RENT_PER_ACCOUNT_LAMPORTS,
    programId: 'token',
    isEmpty: true,
    isProtected: false,
    symbol: 'EMPTY-ATA',
    name: 'Empty Spam Airdrop',
    isDemo: true,
  },
  {
    address: 'ATA6RugPepe11111111111111111111111111111111',
    mint: 'Mint6RugPepe1111111111111111111111111111111',
    owner: DEMO_OWNER,
    amountRaw: 420_069_000_000n,
    uiAmount: 420069,
    decimals: 6,
    lamports: RENT_PER_ACCOUNT_LAMPORTS,
    programId: 'token',
    isEmpty: false,
    isProtected: false,
    symbol: '$RUGPEPE',
    name: 'Rugged Pepe AI',
    isDemo: true,
  },
  {
    address: 'ATA7DeadDoge1111111111111111111111111111111',
    mint: 'Mint7DeadDoge111111111111111111111111111111',
    owner: DEMO_OWNER,
    amountRaw: 1_500_000_000_000n,
    uiAmount: 1500000,
    decimals: 6,
    lamports: RENT_PER_ACCOUNT_LAMPORTS,
    programId: 'token',
    isEmpty: false,
    isProtected: false,
    symbol: '$DEADDOGE',
    name: 'Dead Doge Classic',
    isDemo: true,
  },
  {
    address: 'ATA8MoonCat11111111111111111111111111111111',
    mint: 'Mint8MoonCat1111111111111111111111111111111',
    owner: DEMO_OWNER,
    amountRaw: 88_888_000_000n,
    uiAmount: 88888,
    decimals: 6,
    lamports: RENT_PER_ACCOUNT_LAMPORTS,
    programId: 'token',
    isEmpty: false,
    isProtected: false,
    symbol: '$MOONCAT',
    name: 'MoonCat 2024',
    isDemo: true,
  },
  {
    address: 'ATA9SolInu111111111111111111111111111111111',
    mint: 'Mint9SolInu11111111111111111111111111111111',
    owner: DEMO_OWNER,
    amountRaw: 9_999_000_000_000n,
    uiAmount: 9999000,
    decimals: 6,
    lamports: RENT_PER_ACCOUNT_LAMPORTS,
    programId: 'token',
    isEmpty: false,
    isProtected: false,
    symbol: '$SOLINU',
    name: 'Solana Inu Rug',
    isDemo: true,
  },
  {
    address: 'ATA10SafeElon111111111111111111111111111111',
    mint: 'Mint10SafeElon11111111111111111111111111111',
    owner: DEMO_OWNER,
    amountRaw: 12_345_000_000n,
    uiAmount: 12345,
    decimals: 6,
    lamports: RENT_PER_ACCOUNT_LAMPORTS,
    programId: 'token',
    isEmpty: false,
    isProtected: false,
    symbol: '$SAFELON',
    name: 'SafeElon Mars',
    isDemo: true,
  },
  {
    address: 'ATA11ZeroWif1111111111111111111111111111111',
    mint: 'Mint11ZeroWif111111111111111111111111111111',
    owner: DEMO_OWNER,
    amountRaw: 55_000_000n,
    uiAmount: 55,
    decimals: 6,
    lamports: RENT_PER_ACCOUNT_LAMPORTS,
    programId: 'token',
    isEmpty: false,
    isProtected: false,
    symbol: '$ZEROWIF',
    name: 'CatWifZero',
    isDemo: true,
  },
  {
    address: 'ATA12PumpFail111111111111111111111111111111',
    mint: 'Mint12PumpFail11111111111111111111111111111',
    owner: DEMO_OWNER,
    amountRaw: 777_000_000_000n,
    uiAmount: 777000,
    decimals: 6,
    lamports: RENT_PER_ACCOUNT_LAMPORTS,
    programId: 'token-2022',
    isEmpty: false,
    isProtected: false,
    symbol: '$BAG2022',
    name: 'Token-2022 Dead Bag',
    isDemo: true,
  },
  {
    address: 'ATA13FrogDust111111111111111111111111111111',
    mint: 'Mint13FrogDust11111111111111111111111111111',
    owner: DEMO_OWNER,
    amountRaw: 3_141_590_000n,
    uiAmount: 3141.59,
    decimals: 6,
    lamports: RENT_PER_ACCOUNT_LAMPORTS,
    programId: 'token',
    isEmpty: false,
    isProtected: false,
    usdPrice: 0.000134,
    usdValue: 0.42,
    symbol: '$FROGDUST',
    name: 'Dusty Frog',
    isDemo: true,
  },
  {
    address: 'StakeInactiveDemo11111111111111111111111111',
    mint: StakeProgram.programId.toBase58(),
    owner: DEMO_OWNER,
    amountRaw: 0n,
    uiAmount: 0,
    decimals: 9,
    lamports: 45_000_000,
    programId: 'token',
    kind: 'stake',
    isEmpty: true,
    isProtected: false,
    symbol: 'SOL STAKE',
    name: 'Deactivated Stake Account',
    isDemo: true,
  },
  {
    address: 'OpenBookDemo111111111111111111111111111111',
    mint: 'MarketDemo11111111111111111111111111111111',
    owner: DEMO_OWNER,
    amountRaw: 0n,
    uiAmount: 0,
    decimals: 0,
    lamports: 23_357_760,
    programId: 'token',
    kind: 'openorders',
    isEmpty: true,
    isProtected: false,
    symbol: 'OpenBook DEX',
    name: 'Empty OpenOrders',
    isDemo: true,
  },
  {
    address: 'SpamNftDemo1111111111111111111111111111111',
    mint: 'MintSpamNft1111111111111111111111111111111',
    owner: DEMO_OWNER,
    amountRaw: 1n,
    uiAmount: 1,
    decimals: 0,
    lamports: 10_200_000,
    programId: 'token',
    kind: 'nft',
    isEmpty: false,
    isProtected: false,
    symbol: 'SPAM-NFT',
    name: 'FREE 5000 USDC Voucher (Spam)',
    isDemo: true,
  },
  {
    address: 'ATA14UsdcDemo111111111111111111111111111111',
    mint: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
    owner: DEMO_OWNER,
    amountRaw: 25_500_000n,
    uiAmount: 25.5,
    decimals: 6,
    lamports: RENT_PER_ACCOUNT_LAMPORTS,
    programId: 'token',
    isEmpty: false,
    isProtected: true,
    isHighValueProtected: true,
    usdPrice: 1.0,
    usdValue: 25.5,
    delegate: 'OldDexSpender111111111111111111111111111111',
    delegatedAmountRaw: 1_000_000_000n,
    delegatedUiAmount: 1000,
    symbol: 'USDC',
    name: 'USD Coin',
    isDemo: true,
  },
];
