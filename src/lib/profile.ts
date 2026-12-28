export type SocialPlatform = 'x' | 'tiktok' | 'instagram';

export interface UserProfile {
  username: string;
  xHandle: string;
  tiktokHandle: string;
  instagramHandle: string;
}

export interface LeaderboardEntry {
  id: string;
  username: string;
  walletShort: string;
  walletFull?: string;
  wattsFunded: number;
  accountsSwept: number;
  totalSol: number;
  solarSol?: number;
  splitPercent?: number;
  txSignatures?: string[];
  xHandle?: string;
  tiktokHandle?: string;
  instagramHandle?: string;
  isDemo?: boolean;
  isOnChain?: boolean;
  timestamp: number;
}

const PROFILE_STORAGE_KEY = 'solar_sweep_profile_v1';
const LEADERBOARD_STORAGE_KEY = 'solar_sweep_leaderboard_v1';

export const EMPTY_PROFILE: UserProfile = {
  username: '',
  xHandle: '',
  tiktokHandle: '',
  instagramHandle: '',
};

export const SEED_LEADERBOARD: LeaderboardEntry[] = [];

/**
 * Strips protocol, domain prefixes (x.com, twitter.com, tiktok.com/@, instagram.com),
 * leading '@', query strings, and trailing slashes so users can paste either a handle or full URL.
 */
export function normalizeSocialHandle(raw: string): string {
  let cleaned = raw.trim();
  if (!cleaned) return '';

  // Remove query/hash fragments
  cleaned = cleaned.split('?')[0].split('#')[0];

  // Extract path after known social domains if a full URL was pasted
  cleaned = cleaned.replace(
    /^(?:https?:\/\/)?(?:www\.)?(?:x\.com|twitter\.com|tiktok\.com|instagram\.com)\//i,
    ''
  );

  // Take first path segment, strip leading '@' and whitespace
  cleaned = cleaned.split('/')[0].replace(/^@+/, '').trim();

  // Keep only safe handle characters
  return cleaned.replace(/[^a-zA-Z0-9._-]/g, '');
}

export function getSocialUrl(platform: SocialPlatform, rawHandle: string): string {
  const handle = normalizeSocialHandle(rawHandle);
  if (!handle) return '#';
  switch (platform) {
    case 'x':
      return `https://x.com/${handle}`;
    case 'tiktok':
      return `https://www.tiktok.com/@${handle}`;
    case 'instagram':
      return `https://www.instagram.com/${handle}`;
  }
}

export function loadProfile(): UserProfile {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return EMPTY_PROFILE;
    const parsed = JSON.parse(raw) as Partial<UserProfile>;
    return {
      username: typeof parsed.username === 'string' ? parsed.username : '',
      xHandle: typeof parsed.xHandle === 'string' ? parsed.xHandle : '',
      tiktokHandle:
        typeof parsed.tiktokHandle === 'string' ? parsed.tiktokHandle : '',
      instagramHandle:
        typeof parsed.instagramHandle === 'string' ? parsed.instagramHandle : '',
    };
  } catch {
    return EMPTY_PROFILE;
  }
}

export function saveProfile(profile: UserProfile): void {
  try {
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // ignore storage errors
  }
}

export function loadLeaderboard(): LeaderboardEntry[] {
  try {
    const raw = localStorage.getItem(LEADERBOARD_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as LeaderboardEntry[];
    if (!Array.isArray(parsed)) return [];
    const realOnly = parsed
      .filter((item) => !item.isDemo)
      .sort((a, b) => b.wattsFunded - a.wattsFunded);
    if (realOnly.length !== parsed.length) {
      localStorage.setItem(LEADERBOARD_STORAGE_KEY, JSON.stringify(realOnly));
    }
    return realOnly;
  } catch {
    return [];
  }
}

export function addLeaderboardEntry(
  current: LeaderboardEntry[],
  entry: LeaderboardEntry
): LeaderboardEntry[] {
  const normName = entry.username.trim().toLowerCase();
  const isRealWallet = Boolean(
    entry.walletShort && entry.walletShort !== 'Demo...Wa11'
  );

  const matchIdx = current.findIndex((item) => {
    if (isRealWallet && item.walletShort === entry.walletShort) return true;
    if (normName && item.username.trim().toLowerCase() === normName) {
      return Boolean(item.isDemo) === Boolean(entry.isDemo);
    }
    return false;
  });

  let next: LeaderboardEntry[];
  if (matchIdx >= 0) {
    const existing = current[matchIdx];
    const merged: LeaderboardEntry = {
      ...existing,
      username: entry.username || existing.username,
      walletShort: isRealWallet ? entry.walletShort : existing.walletShort,
      wattsFunded: existing.wattsFunded + entry.wattsFunded,
      accountsSwept: existing.accountsSwept + entry.accountsSwept,
      totalSol: existing.totalSol + entry.totalSol,
      xHandle: entry.xHandle || existing.xHandle,
      tiktokHandle: entry.tiktokHandle || existing.tiktokHandle,
      instagramHandle: entry.instagramHandle || existing.instagramHandle,
      walletFull: entry.walletFull || existing.walletFull,
      solarSol: (existing.solarSol ?? existing.totalSol) + (entry.solarSol ?? entry.totalSol),
      splitPercent: entry.splitPercent ?? existing.splitPercent,
      txSignatures: Array.from(
        new Set([...(existing.txSignatures ?? []), ...(entry.txSignatures ?? [])])
      ),
      isOnChain: existing.isOnChain || entry.isOnChain,
      timestamp: entry.timestamp,
    };
    next = current.map((item, idx) => (idx === matchIdx ? merged : item));
  } else {
    next = [entry, ...current];
  }

  next = next.sort((a, b) => b.wattsFunded - a.wattsFunded).slice(0, 50);

  try {
    localStorage.setItem(LEADERBOARD_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
  return next;
}

/**
 * Merges real verified on-chain sweep entries from the Treasury wallet
 * into the existing leaderboard, preserving any locally saved username/socials
 * and deduplicating by wallet address.
 */
export function mergeOnChainEntries(
  existing: LeaderboardEntry[],
  onChain: LeaderboardEntry[]
): LeaderboardEntry[] {
  const byWallet = new Map<string, LeaderboardEntry>();
  const others: LeaderboardEntry[] = [];

  for (const item of existing) {
    // Strip all demo rows so only verified real sweeps appear
    if (item.isDemo) continue;
    const key = item.walletFull || item.walletShort;
    if (key) byWallet.set(key, item);
  }

  const mergedOnChain: LeaderboardEntry[] = [];
  const usedKeys = new Set<string>();

  for (const chainEntry of onChain) {
    const fullKey = chainEntry.walletFull || chainEntry.walletShort;
    const prev =
      byWallet.get(fullKey) ||
      Array.from(byWallet.values()).find(
        (e) => e.walletShort === chainEntry.walletShort
      );

    if (prev) {
      usedKeys.add(prev.walletFull || prev.walletShort);
    }

    mergedOnChain.push({
      ...chainEntry,
      username:
        prev && prev.username && !prev.username.includes('...')
          ? prev.username
          : chainEntry.username,
      xHandle: prev?.xHandle || chainEntry.xHandle,
      tiktokHandle: prev?.tiktokHandle || chainEntry.tiktokHandle,
      instagramHandle: prev?.instagramHandle || chainEntry.instagramHandle,
      isOnChain: true,
      isDemo: false,
    });
  }

  // Keep any non-demo local entries that weren't returned in the latest window
  for (const [k, item] of byWallet.entries()) {
    if (!usedKeys.has(k)) {
      others.push(item);
    }
  }

  const next = [...mergedOnChain, ...others]
    .sort((a, b) => b.wattsFunded - a.wattsFunded)
    .slice(0, 50);

  try {
    localStorage.setItem(LEADERBOARD_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
  return next;
}
