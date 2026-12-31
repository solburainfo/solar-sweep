interface InjectedWindow extends Window {
  phantom?: { solana?: unknown };
  solflare?: unknown;
  backpack?: unknown;
  okxwallet?: { solana?: unknown };
  solana?: unknown;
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
      w.solana
  );
}

/**
 * True when visitor is on a mobile Chrome/Safari browser (NOT inside Phantom/Solflare/Backpack in-app browser).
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
