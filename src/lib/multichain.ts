import {
  BTC_SEGWIT_TREASURY_ADDRESS,
  BTC_TAPROOT_TREASURY_ADDRESS,
  EVM_TREASURY_ADDRESS,
} from '../config';

export interface MultiChainBalances {
  btcSegwit: number;
  btcTaproot: number;
  ethMainnet: number;
  ethBase: number;
  btcPriceEur: number;
  ethPriceEur: number;
  totalExtraEur: number;
}

const DEFAULT_BTC_PRICE_EUR = 85_000;
const DEFAULT_ETH_PRICE_EUR = 2_500;

async function fetchJsonWithTimeout(
  url: string,
  init?: RequestInit,
  timeoutMs = 4000
): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...init, signal: controller.signal });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchBtcBalance(address: string): Promise<number> {
  const data = (await fetchJsonWithTimeout(
    `https://mempool.space/api/address/${address}`
  )) as {
    chain_stats?: { funded_txo_sum?: number; spent_txo_sum?: number };
  } | null;
  if (!data?.chain_stats) return 0;
  const funded = Number(data.chain_stats.funded_txo_sum ?? 0);
  const spent = Number(data.chain_stats.spent_txo_sum ?? 0);
  return Math.max(0, (funded - spent) / 1e8);
}

async function fetchEvmNativeBalance(
  rpcUrl: string,
  address: string
): Promise<number> {
  const data = (await fetchJsonWithTimeout(rpcUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method: 'eth_getBalance',
      params: [address, 'latest'],
    }),
  })) as { result?: string } | null;
  if (!data?.result || typeof data.result !== 'string') return 0;
  try {
    return Number(BigInt(data.result)) / 1e18;
  } catch {
    return 0;
  }
}

async function fetchBtcEthPricesEur(): Promise<{
  btcPriceEur: number;
  ethPriceEur: number;
}> {
  const data = (await fetchJsonWithTimeout(
    'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum&vs_currencies=eur'
  )) as {
    bitcoin?: { eur?: number };
    ethereum?: { eur?: number };
  } | null;
  const btcPrice = data?.bitcoin?.eur;
  const ethPrice = data?.ethereum?.eur;
  return {
    btcPriceEur:
      typeof btcPrice === 'number' && btcPrice > 1 ? btcPrice : DEFAULT_BTC_PRICE_EUR,
    ethPriceEur:
      typeof ethPrice === 'number' && ethPrice > 1 ? ethPrice : DEFAULT_ETH_PRICE_EUR,
  };
}

export async function fetchMultiChainTreasuryBalances(): Promise<MultiChainBalances> {
  const [btcSegRes, btcTapRes, ethMainRes, ethBaseRes, pricesRes] =
    await Promise.allSettled([
      fetchBtcBalance(BTC_SEGWIT_TREASURY_ADDRESS),
      fetchBtcBalance(BTC_TAPROOT_TREASURY_ADDRESS),
      fetchEvmNativeBalance(
        'https://ethereum-rpc.publicnode.com',
        EVM_TREASURY_ADDRESS
      ),
      fetchEvmNativeBalance(
        'https://base-rpc.publicnode.com',
        EVM_TREASURY_ADDRESS
      ),
      fetchBtcEthPricesEur(),
    ]);

  const btcSegwit = btcSegRes.status === 'fulfilled' ? btcSegRes.value : 0;
  const btcTaproot = btcTapRes.status === 'fulfilled' ? btcTapRes.value : 0;
  const ethMainnet = ethMainRes.status === 'fulfilled' ? ethMainRes.value : 0;
  const ethBase = ethBaseRes.status === 'fulfilled' ? ethBaseRes.value : 0;
  const { btcPriceEur, ethPriceEur } =
    pricesRes.status === 'fulfilled'
      ? pricesRes.value
      : {
          btcPriceEur: DEFAULT_BTC_PRICE_EUR,
          ethPriceEur: DEFAULT_ETH_PRICE_EUR,
        };

  const totalExtraEur = Math.max(
    0,
    (btcSegwit + btcTaproot) * btcPriceEur + (ethMainnet + ethBase) * ethPriceEur
  );

  return {
    btcSegwit,
    btcTaproot,
    ethMainnet,
    ethBase,
    btcPriceEur,
    ethPriceEur,
    totalExtraEur,
  };
}
