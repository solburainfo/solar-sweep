export const WSOL_MINT = 'So11111111111111111111111111111111111111112';

const JUPITER_PRICE_V3_URL = 'https://lite-api.jup.ag/price/v3';
const JUPITER_QUOTE_V1_URL = 'https://lite-api.jup.ag/swap/v1/quote';
const JUPITER_SWAP_V1_URL = 'https://lite-api.jup.ag/swap/v1/swap';
const DEXSCREENER_TOKENS_URL = 'https://api.dexscreener.com/tokens/v1/solana';

const FETCH_TIMEOUT_MS = 5000;
export const HIGH_VALUE_PROTECT_USD = 1.0;

export interface TokenMarketInfo {
  usdPrice?: number;
  logoUri?: string;
  symbol?: string;
  name?: string;
}

export interface JupiterQuoteResult {
  inputMint: string;
  inAmount: string;
  outputMint: string;
  outAmount: string;
  priceImpactPct?: string;
  otherAmountThreshold?: string;
  routePlan?: unknown[];
  [key: string]: unknown;
}

async function fetchJsonWithTimeout<T>(
  url: string,
  options: RequestInit = {},
  timeoutMs = FETCH_TIMEOUT_MS
): Promise<T | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Fetches live USD token prices (Jupiter Price v3, batches of 50) and token logos/symbols
 * (DexScreener Solana token endpoint, batches of 30). Never throws so core RPC scanning
 * always succeeds even if a third-party price feed is unavailable.
 */
export async function fetchTokenMarketData(
  mints: string[]
): Promise<Map<string, TokenMarketInfo>> {
  const result = new Map<string, TokenMarketInfo>();
  const uniqueMints = Array.from(
    new Set(mints.map((m) => m.trim()).filter((m) => m.length >= 32))
  );
  if (uniqueMints.length === 0) return result;

  const ensureEntry = (mint: string): TokenMarketInfo => {
    let entry = result.get(mint);
    if (!entry) {
      entry = {};
      result.set(mint, entry);
    }
    return entry;
  };

  // Jupiter Price v3 (batches of 50)
  const jupPromises: Promise<void>[] = [];
  for (let i = 0; i < uniqueMints.length; i += 50) {
    const chunk = uniqueMints.slice(i, i + 50);
    const url = `${JUPITER_PRICE_V3_URL}?ids=${encodeURIComponent(chunk.join(','))}`;
    jupPromises.push(
      fetchJsonWithTimeout<Record<string, { usdPrice?: number }>>(url).then(
        (data) => {
          if (!data || typeof data !== 'object') return;
          for (const [mint, info] of Object.entries(data)) {
            if (typeof info?.usdPrice === 'number' && Number.isFinite(info.usdPrice) && info.usdPrice > 0) {
              ensureEntry(mint).usdPrice = info.usdPrice;
            }
          }
        }
      )
    );
  }

  // DexScreener logos & metadata (batches of 30)
  const dexPromises: Promise<void>[] = [];
  for (let i = 0; i < uniqueMints.length; i += 30) {
    const chunk = uniqueMints.slice(i, i + 30);
    const url = `${DEXSCREENER_TOKENS_URL}/${chunk.join(',')}`;
    dexPromises.push(
      fetchJsonWithTimeout<
        Array<{
          baseToken?: { address?: string; name?: string; symbol?: string };
          priceUsd?: string;
          info?: { imageUrl?: string };
        }>
      >(url).then((pairs) => {
        if (!Array.isArray(pairs)) return;
        for (const pair of pairs) {
          const addr = pair?.baseToken?.address;
          if (!addr) continue;
          const entry = ensureEntry(addr);
          if (!entry.logoUri && pair.info?.imageUrl) {
            entry.logoUri = pair.info.imageUrl;
          }
          if (!entry.symbol && pair.baseToken?.symbol) {
            entry.symbol = pair.baseToken.symbol;
          }
          if (!entry.name && pair.baseToken?.name) {
            entry.name = pair.baseToken.name;
          }
          if (entry.usdPrice === undefined && pair.priceUsd) {
            const p = Number(pair.priceUsd);
            if (Number.isFinite(p) && p > 0) {
              entry.usdPrice = p;
            }
          }
        }
      })
    );
  }

  await Promise.allSettled([...jupPromises, ...dexPromises]);
  return result;
}

/**
 * Builds the exact Jupiter v1 quote URL for Dust-to-SOL swaps (0% Solbura platform fee).
 */
export function buildJupiterQuoteUrl(params: {
  inputMint: string;
  amountRaw: bigint | string;
  slippageBps?: number;
}): string {
  const slippageBps = Math.max(10, Math.min(1000, params.slippageBps ?? 150));
  const qs = new URLSearchParams({
    inputMint: params.inputMint,
    outputMint: WSOL_MINT,
    amount: String(params.amountRaw),
    slippageBps: String(slippageBps),
    onlyDirectRoutes: 'false',
  });
  return `${JUPITER_QUOTE_V1_URL}?${qs.toString()}`;
}

export async function fetchJupiterDustQuote(params: {
  inputMint: string;
  amountRaw: bigint | string;
  slippageBps?: number;
}): Promise<JupiterQuoteResult> {
  if (params.inputMint === WSOL_MINT) {
    throw new Error('Token is already Wrapped SOL.');
  }
  const url = buildJupiterQuoteUrl(params);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(url, { signal: controller.signal });
    const data = (await res.json()) as JupiterQuoteResult & { error?: string };
    if (!res.ok || !data?.outAmount) {
      throw new Error(data?.error || `No Jupiter liquidity route found (HTTP ${res.status}).`);
    }
    return data;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Requests a client-signed Jupiter VersionedTransaction swapping dust token -> native SOL.
 * Always keeps 0% Solbura fee and wraps/unwraps SOL automatically.
 */
export async function fetchJupiterSwapTx(params: {
  quoteResponse: JupiterQuoteResult;
  userPublicKey: string;
}): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    const res = await fetch(JUPITER_SWAP_V1_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        quoteResponse: params.quoteResponse,
        userPublicKey: params.userPublicKey,
        wrapAndUnwrapSol: true,
        dynamicComputeUnitLimit: true,
        prioritizationFeeLamports: 'auto',
      }),
      signal: controller.signal,
    });
    const data = (await res.json()) as {
      swapTransaction?: string;
      error?: string;
    };
    if (!res.ok || !data?.swapTransaction) {
      throw new Error(data?.error || `Failed to build Jupiter swap transaction (HTTP ${res.status}).`);
    }
    return data.swapTransaction;
  } finally {
    clearTimeout(timer);
  }
}
