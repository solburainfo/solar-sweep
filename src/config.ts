export type NetworkId = 'devnet' | 'mainnet';

/**
 * Public Solana Treasury wallet address for Solar Farm #1 (50 kW).
 * Receives voluntary SOL rent splits and direct Solana donations (SOL, USDC, SPL tokens).
 */
export const TREASURY_ADDRESS = '93erY3rMx8d2AesBVrt8wLf42hsdnErBx27WWroVzxVL';
export const EVM_TREASURY_ADDRESS = '0xbca0663bb95f3591c0025e2ddc6ba807cb0e2f4a';
export const BTC_SEGWIT_TREASURY_ADDRESS =
  'bc1qnsqa4gt5dwvwlj4072hh0svm86s33cp0vgvt6e';
export const BTC_TAPROOT_TREASURY_ADDRESS =
  'bc1ptwu3wkt876e9egnngstjt72zqhu6x9qx0q50wrpgsf45y6rrzmeq4mlnua';

export type DonationChainId = 'solana' | 'evm' | 'btc_segwit' | 'btc_taproot';

export interface DonationWalletInfo {
  id: DonationChainId;
  label: string;
  shortLabel: string;
  networksNote: string;
  address: string;
  explorerName: string;
  explorerUrl: string;
}

export const DONATION_WALLETS: DonationWalletInfo[] = [
  {
    id: 'solana',
    label: 'Solana',
    shortLabel: 'SOL / SPL',
    networksNote: 'SOL • USDC • USDT • SPL tokens',
    address: TREASURY_ADDRESS,
    explorerName: 'Solscan',
    explorerUrl: `https://solscan.io/account/${TREASURY_ADDRESS}`,
  },
  {
    id: 'evm',
    label: 'Ethereum & EVM',
    shortLabel: 'ETH / EVM',
    networksNote:
      'Ethereum • Base • Polygon • BNB Chain • Arbitrum • Optimism • HyperEVM',
    address: EVM_TREASURY_ADDRESS,
    explorerName: 'Blockscan',
    explorerUrl: `https://blockscan.com/address/${EVM_TREASURY_ADDRESS}`,
  },
  {
    id: 'btc_segwit',
    label: 'Bitcoin (SegWit)',
    shortLabel: 'BTC (bc1q)',
    networksNote: 'Bitcoin Native SegWit (bc1q)',
    address: BTC_SEGWIT_TREASURY_ADDRESS,
    explorerName: 'Mempool',
    explorerUrl: `https://mempool.space/address/${BTC_SEGWIT_TREASURY_ADDRESS}`,
  },
  {
    id: 'btc_taproot',
    label: 'Bitcoin (Taproot)',
    shortLabel: 'BTC (bc1p)',
    networksNote: 'Bitcoin Taproot (bc1p)',
    address: BTC_TAPROOT_TREASURY_ADDRESS,
    explorerName: 'Mempool',
    explorerUrl: `https://mempool.space/address/${BTC_TAPROOT_TREASURY_ADDRESS}`,
  },
];

export const PHASE1_TARGET_EUR = 6_000; // Goal 1: Company registration & permits
export const PHASE2_TARGET_EUR = 70_000; // Goal 2: 50 kW turnkey solar plant
export const SOLAR_FARM_TARGET_EUR = PHASE1_TARGET_EUR + PHASE2_TARGET_EUR; // €76,000 cumulative
export const DEPLOYED_MILESTONE_EUR = 0; // Set to 6_000 once Goal 1 is spent with public proof
export const SOLAR_PLANT_LIVE = false; // Set to true only once the 50 kW plant is purchased & connected
export const SOLAR_FARM_CAPACITY_WATTS = 50_000; // 50 kW
export const EUR_PER_WATT = PHASE2_TARGET_EUR / SOLAR_FARM_CAPACITY_WATTS; // 1.40 €/W

export type ProjectStage = 'phase1_launch' | 'phase2_pending' | 'live';

export function getProjectStage(rawTotalEur: number): ProjectStage {
  if (SOLAR_PLANT_LIVE) return 'live';
  const totalEur = Math.max(0, rawTotalEur + DEPLOYED_MILESTONE_EUR);
  return totalEur < PHASE1_TARGET_EUR ? 'phase1_launch' : 'phase2_pending';
}

export function eurToSolarWatts(eur: number): number {
  return Math.max(0, eur) / EUR_PER_WATT;
}

export interface FundingPhaseStatus {
  raisedEur: number;
  targetEur: number;
  remainingEur: number;
  pct: number;
  done: boolean;
}

export interface FundingMilestones {
  totalEur: number;
  overallTargetEur: number;
  overallPct: number;
  activePhase: 1 | 2 | 'complete';
  phase1: FundingPhaseStatus;
  phase2: FundingPhaseStatus & { wattsFunded: number };
}

export function computeFundingMilestones(rawTotalEur: number): FundingMilestones {
  const totalEur = Math.max(0, rawTotalEur + DEPLOYED_MILESTONE_EUR);

  const phase1RaisedEur = Math.min(totalEur, PHASE1_TARGET_EUR);
  const phase1Done = totalEur >= PHASE1_TARGET_EUR;
  const phase1: FundingPhaseStatus = {
    raisedEur: phase1RaisedEur,
    targetEur: PHASE1_TARGET_EUR,
    remainingEur: Math.max(0, PHASE1_TARGET_EUR - phase1RaisedEur),
    pct: Math.min(100, (phase1RaisedEur / PHASE1_TARGET_EUR) * 100),
    done: phase1Done,
  };

  const phase2RaisedEur = Math.max(
    0,
    Math.min(totalEur - PHASE1_TARGET_EUR, PHASE2_TARGET_EUR)
  );
  const phase2Done = totalEur >= PHASE1_TARGET_EUR + PHASE2_TARGET_EUR;
  const phase2 = {
    raisedEur: phase2RaisedEur,
    targetEur: PHASE2_TARGET_EUR,
    remainingEur: Math.max(0, PHASE2_TARGET_EUR - phase2RaisedEur),
    pct: Math.min(100, (phase2RaisedEur / PHASE2_TARGET_EUR) * 100),
    wattsFunded: Math.min(SOLAR_FARM_CAPACITY_WATTS, eurToSolarWatts(phase2RaisedEur)),
    done: phase2Done,
  };

  const activePhase: 1 | 2 | 'complete' = !phase1.done
    ? 1
    : !phase2.done
      ? 2
      : 'complete';

  return {
    totalEur,
    overallTargetEur: SOLAR_FARM_TARGET_EUR,
    overallPct: Math.min(100, (totalEur / SOLAR_FARM_TARGET_EUR) * 100),
    activePhase,
    phase1,
    phase2,
  };
}
export const ANNUAL_KWH_PER_KW = 1_300; // Avg Croatia solar yield (kWh / kW / year)
export const CO2_KG_PER_KWH = 0.25; // Approximate EU/HR grid emission factor

export const RENT_PER_ACCOUNT_LAMPORTS = 2_039_280; // ~0.00203928 SOL per SPL token account
export const DEFAULT_SOL_PRICE_EUR = 140; // Fallback if live price API is unreachable
export const MAX_ACCOUNTS_PER_TX = 8; // Safe under Solana's 1232-byte TX limit with Burn + Close

export const CUSTOM_RPC_STORAGE_KEY = 'solar_sweep_custom_mainnet_rpc';
export const REFERRER_STORAGE_KEY = 'solar_sweep_referrer_v1';
export const REFERRAL_PERCENT = 5; // 5% of Solar Farm share paid atomically on-chain
export const REFERRAL_MAX_EUR = 5; // Strictly capped at €5 max per sweep

export const RPC_ENDPOINTS: Record<NetworkId, string> = {
  devnet: 'https://api.devnet.solana.com',
  mainnet: 'https://api.mainnet-beta.solana.com',
};

/**
 * Resolves an absolute RPC URL for `@solana/web3.js` Connection.
 * Uses the local Vite / Vercel `/api/solana-mainnet` proxy by default on Mainnet
 * so public Solana RPC does not reject browser Origin headers with HTTP 403.
 */
export function getRpcEndpoint(
  network: NetworkId,
  customMainnetRpc?: string
): string {
  if (network === 'devnet') {
    return RPC_ENDPOINTS.devnet;
  }

  const trimmed = customMainnetRpc?.trim();
  if (trimmed && (trimmed.startsWith('http://') || trimmed.startsWith('https://'))) {
    return trimmed;
  }

  if (typeof window !== 'undefined' && window.location?.origin) {
    // Include mainnet-beta URL in query so @solana/wallet-standard-util resolves
    // `solana:mainnet` instead of `solana:localnet` when running on localhost.
    return `${window.location.origin}/api/solana-mainnet?cluster=${RPC_ENDPOINTS.mainnet}`;
  }

  return RPC_ENDPOINTS.mainnet;
}

export function getSolscanAccountUrl(address: string, network: NetworkId): string {
  const cluster = network === 'devnet' ? '?cluster=devnet' : '';
  return `https://solscan.io/account/${address}${cluster}`;
}

export function getSolscanTxUrl(signature: string, network: NetworkId): string {
  const cluster = network === 'devnet' ? '?cluster=devnet' : '';
  return `https://solscan.io/tx/${signature}${cluster}`;
}

export function getSolscanTokenUrl(mint: string, network: NetworkId): string {
  const cluster = network === 'devnet' ? '?cluster=devnet' : '';
  return `https://solscan.io/token/${mint}${cluster}`;
}

/**
 * Well-known valuable Mainnet tokens that are marked "Protected"
 * and NEVER auto-selected for burning.
 */
export const PROTECTED_MINTS: Record<string, { symbol: string; name: string }> = {
  EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v: { symbol: 'USDC', name: 'USD Coin' },
  Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB: { symbol: 'USDT', name: 'Tether USD' },
  So11111111111111111111111111111111111111112: { symbol: 'WSOL', name: 'Wrapped SOL' },
  JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN: { symbol: 'JUP', name: 'Jupiter' },
  DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263: { symbol: 'BONK', name: 'Bonk' },
  '4k3Dyjzvzp8eMZWUXbBCjEvwSkkk59S5iCNLY3QrkX6R': { symbol: 'RAY', name: 'Raydium' },
  jtojtomepa8beP8AuQc6eXt5FriJwfFMwQx2v2f9mCL: { symbol: 'JTO', name: 'Jito' },
  HZ1JovNiVvGrGNiiYvEozEVgZ58xaU3RKwX8eACQBCt3: { symbol: 'PYTH', name: 'Pyth Network' },
  mSoLzYCxHdYgdzU16g5QSh3i5K3z3KZK7ytfqcJm7So: { symbol: 'mSOL', name: 'Marinade SOL' },
  J1toso1uCk3RLmjorhTtrVwY9HJ7X8V9yYac6Y7kGCPn: { symbol: 'JitoSOL', name: 'Jito Staked SOL' },
};
