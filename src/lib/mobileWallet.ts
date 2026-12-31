interface InjectedWindow extends Window {
  phantom?: { solana?: unknown };
  solflare?: unknown;
  backpack?: unknown;
  okxwallet?: { solana?: unknown };
  trustwallet?: { solana?: unknown };
  bitkeep?: { solana?: unknown };
  coinbaseSolana?: unknown;
  solana?: unknown;
}

export interface MobileWalletDeepLink {
  id:
    | 'phantom'
    | 'solflare'
    | 'backpack'
    | 'trustwallet'
    | 'okx'
    | 'bitget'
    | 'coinbase';
  name: string;
  href: string;
  accentClass: string;
}

export function isMobileBrowser(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile/i.test(
    navigator.userAgent || ''
  );
}

export function hasInjectedSolanaWallet(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as InjectedWindow;
  return Boolean(
    w.phantom?.solana ||
      w.solflare ||
      w.backpack ||
      w.okxwallet?.solana ||
      w.trustwallet?.solana ||
      w.bitkeep?.solana ||
      w.coinbaseSolana ||
      w.solana
  );
}

/**
 * True when visitor is on a mobile Chrome/Safari browser (NOT inside an injected wallet browser).
 * In this environment, MWA background handshakes often stall when Android/iOS sleeps the browser tab.
 */
export function isExternalMobileBrowser(): boolean {
  return isMobileBrowser() && !hasInjectedSolanaWallet();
}

function resolveTargetAndOrigin(targetUrl?: string): {
  url: string;
  origin: string;
} {
  const fallbackUrl = 'https://solbura.com/';
  const rawUrl =
    targetUrl?.trim() ||
    (typeof window !== 'undefined' && window.location?.href
      ? window.location.href
      : fallbackUrl);
  try {
    const parsed = new URL(rawUrl);
    return { url: parsed.toString(), origin: parsed.origin };
  } catch {
    return { url: fallbackUrl, origin: 'https://solbura.com' };
  }
}

export function getPhantomBrowseUrl(targetUrl?: string): string {
  const { url, origin } = resolveTargetAndOrigin(targetUrl);
  return `https://phantom.app/ul/browse/${encodeURIComponent(url)}?ref=${encodeURIComponent(origin)}`;
}

export function getSolflareBrowseUrl(targetUrl?: string): string {
  const { url, origin } = resolveTargetAndOrigin(targetUrl);
  return `https://solflare.com/ul/v1/browse/${encodeURIComponent(url)}?ref=${encodeURIComponent(origin)}`;
}

export function getBackpackBrowseUrl(targetUrl?: string): string {
  const { url, origin } = resolveTargetAndOrigin(targetUrl);
  return `https://backpack.app/ul/v1/browse/${encodeURIComponent(url)}?ref=${encodeURIComponent(origin)}`;
}

export function getTrustWalletBrowseUrl(targetUrl?: string): string {
  const { url } = resolveTargetAndOrigin(targetUrl);
  return `https://link.trustwallet.com/open_url?coin_id=501&url=${encodeURIComponent(url)}`;
}

export function getOkxBrowseUrl(targetUrl?: string): string {
  const { url } = resolveTargetAndOrigin(targetUrl);
  const inner = `okx://wallet/dapp/url?dappUrl=${encodeURIComponent(url)}`;
  return `https://www.okx.com/download?deeplink=${encodeURIComponent(inner)}`;
}

export function getBitgetBrowseUrl(targetUrl?: string): string {
  const { url } = resolveTargetAndOrigin(targetUrl);
  return `https://bkcode.vip?action=dapp&url=${encodeURIComponent(url)}`;
}

export function getCoinbaseBrowseUrl(targetUrl?: string): string {
  const { url } = resolveTargetAndOrigin(targetUrl);
  return `https://go.cb-w.com/dapp?cb_url=${encodeURIComponent(url)}`;
}

export function getMobileWalletDeepLinks(
  targetUrl?: string
): MobileWalletDeepLink[] {
  return [
    {
      id: 'phantom',
      name: 'Phantom',
      href: getPhantomBrowseUrl(targetUrl),
      accentClass:
        'border-[#9945FF]/55 bg-[#9945FF]/22 text-white hover:bg-[#9945FF]/32',
    },
    {
      id: 'solflare',
      name: 'Solflare',
      href: getSolflareBrowseUrl(targetUrl),
      accentClass:
        'border-[#14F195]/45 bg-[#14F195]/14 text-[#14F195] hover:bg-[#14F195]/24',
    },
    {
      id: 'backpack',
      name: 'Backpack',
      href: getBackpackBrowseUrl(targetUrl),
      accentClass:
        'border-rose-500/40 bg-rose-500/14 text-rose-200 hover:bg-rose-500/24',
    },
    {
      id: 'trustwallet',
      name: 'Trust Wallet',
      href: getTrustWalletBrowseUrl(targetUrl),
      accentClass:
        'border-[#00D1FF]/40 bg-[#00D1FF]/14 text-cyan-200 hover:bg-[#00D1FF]/24',
    },
    {
      id: 'okx',
      name: 'OKX Wallet',
      href: getOkxBrowseUrl(targetUrl),
      accentClass:
        'border-white/20 bg-white/[0.08] text-slate-100 hover:bg-white/[0.14]',
    },
    {
      id: 'bitget',
      name: 'Bitget Wallet',
      href: getBitgetBrowseUrl(targetUrl),
      accentClass:
        'border-teal-400/40 bg-teal-400/12 text-teal-200 hover:bg-teal-400/22',
    },
    {
      id: 'coinbase',
      name: 'Coinbase',
      href: getCoinbaseBrowseUrl(targetUrl),
      accentClass:
        'border-blue-400/40 bg-blue-500/14 text-blue-200 hover:bg-blue-500/24',
    },
  ];
}
