import { useEffect, useMemo, useState } from 'react';
import {
  Trophy,
  ExternalLink,
  Search,
  X,
  Link2,
  Check,
  Sparkles,
  Award,
  RefreshCw,
} from 'lucide-react';
import { EUR_PER_WATT, type ProjectStage } from '../config';
import type { Lang, TranslationDict } from '../i18n';
import { getExtrasTranslations } from '../locales/extras';
import {
  getSocialUrl,
  normalizeSocialHandle,
  type LeaderboardEntry,
  type UserProfile,
} from '../lib/profile';

type CompetitionFilter = 'all' | 'x' | 'tiktok' | 'instagram';

interface LeaderboardProps {
  t: TranslationDict;
  lang: Lang;
  solPriceEur: number;
  projectStage: ProjectStage;
  entries: LeaderboardEntry[];
  currentProfile: UserProfile;
  connectedWalletShort?: string | null;
  onOpenCertificate: (entry: LeaderboardEntry) => void;
  onSyncOnChain?: () => void;
  isSyncingOnChain?: boolean;
}

export function Leaderboard({
  t,
  lang,
  solPriceEur,
  projectStage,
  entries,
  currentProfile,
  connectedWalletShort,
  onOpenCertificate,
  onSyncOnChain,
  isSyncingOnChain = false,
}: LeaderboardProps) {
  const extras = getExtrasTranslations(lang);
  const getEntryEur = (entry: LeaderboardEntry) => {
    const sol = entry.solarSol ?? entry.totalSol;
    if (solPriceEur > 0 && sol > 0) return sol * solPriceEur;
    return entry.wattsFunded * EUR_PER_WATT;
  };
  const [filter, setFilter] = useState<CompetitionFilter>('all');
  const [searchQuery, setSearchQuery] = useState(() => {
    if (typeof window === 'undefined') return '';
    return new URLSearchParams(window.location.search).get('find') ?? '';
  });
  const [linkCopied, setLinkCopied] = useState(false);

  // Scroll smoothly into view if page was opened with ?find=...
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const findParam = new URLSearchParams(window.location.search).get('find');
    if (findParam) {
      const el = document.getElementById('leaderboard');
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const profileUsernameNorm = currentProfile.username.trim().toLowerCase();
  const profileXNorm = normalizeSocialHandle(currentProfile.xHandle).toLowerCase();
  const profileTkNorm = normalizeSocialHandle(currentProfile.tiktokHandle).toLowerCase();
  const profileIgNorm = normalizeSocialHandle(currentProfile.instagramHandle).toLowerCase();

  const isCurrentUser = (entry: LeaderboardEntry): boolean => {
    if (
      connectedWalletShort &&
      entry.walletShort &&
      entry.walletShort === connectedWalletShort
    ) {
      return true;
    }
    if (
      profileUsernameNorm &&
      entry.username.trim().toLowerCase() === profileUsernameNorm
    ) {
      return true;
    }
    if (
      profileXNorm &&
      entry.xHandle &&
      normalizeSocialHandle(entry.xHandle).toLowerCase() === profileXNorm
    ) {
      return true;
    }
    if (
      profileTkNorm &&
      entry.tiktokHandle &&
      normalizeSocialHandle(entry.tiktokHandle).toLowerCase() === profileTkNorm
    ) {
      return true;
    }
    if (
      profileIgNorm &&
      entry.instagramHandle &&
      normalizeSocialHandle(entry.instagramHandle).toLowerCase() === profileIgNorm
    ) {
      return true;
    }
    return false;
  };

  // Rank within the active competition tab
  const rankedByFilter = useMemo(() => {
    const filtered = entries.filter((entry) => {
      if (filter === 'x') return Boolean(entry.xHandle && normalizeSocialHandle(entry.xHandle));
      if (filter === 'tiktok')
        return Boolean(entry.tiktokHandle && normalizeSocialHandle(entry.tiktokHandle));
      if (filter === 'instagram')
        return Boolean(
          entry.instagramHandle && normalizeSocialHandle(entry.instagramHandle)
        );
      return true;
    });
    return filtered
      .sort((a, b) => b.wattsFunded - a.wattsFunded)
      .map((entry, idx) => ({ entry, rank: idx + 1 }));
  }, [entries, filter]);

  const myMatch = useMemo(() => {
    const idx = rankedByFilter.findIndex((item) => isCurrentUser(item.entry));
    if (idx < 0) return null;
    const current = rankedByFilter[idx];
    const above = idx > 0 ? rankedByFilter[idx - 1] : null;
    const gapToNext = above ? above.entry.wattsFunded - current.entry.wattsFunded : 0;
    const gapToNextEur = above
      ? getEntryEur(above.entry) - getEntryEur(current.entry)
      : 0;
    return { ...current, gapToNext, gapToNextEur, above };
  }, [
    rankedByFilter,
    connectedWalletShort,
    profileUsernameNorm,
    profileXNorm,
    profileTkNorm,
    profileIgNorm,
  ]);

  const normalizedQuery = searchQuery.trim().replace(/^@+/, '').toLowerCase();

  const visibleRows = useMemo(() => {
    if (!normalizedQuery) return rankedByFilter;
    return rankedByFilter.filter(({ entry }) => {
      const hay = [
        entry.username,
        entry.walletShort,
        entry.xHandle ? normalizeSocialHandle(entry.xHandle) : '',
        entry.tiktokHandle ? normalizeSocialHandle(entry.tiktokHandle) : '',
        entry.instagramHandle ? normalizeSocialHandle(entry.instagramHandle) : '',
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(normalizedQuery);
    });
  }, [rankedByFilter, normalizedQuery]);

  const handleCopyRankLink = async (entry: LeaderboardEntry) => {
    const identifier =
      (filter === 'x' && entry.xHandle
        ? normalizeSocialHandle(entry.xHandle)
        : filter === 'tiktok' && entry.tiktokHandle
          ? normalizeSocialHandle(entry.tiktokHandle)
          : filter === 'instagram' && entry.instagramHandle
            ? normalizeSocialHandle(entry.instagramHandle)
            : '') ||
      entry.username.trim() ||
      entry.walletShort;
    const url = `${window.location.origin}${window.location.pathname}?find=${encodeURIComponent(
      identifier
    )}#leaderboard`;
    try {
      await navigator.clipboard.writeText(url);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const rankStyle = (rank: number) => {
    if (rank === 1) return 'border-amber-400/50 bg-amber-500/20 text-amber-300';
    if (rank === 2) return 'border-slate-400/50 bg-slate-500/20 text-slate-200';
    if (rank === 3) return 'border-orange-500/50 bg-orange-500/20 text-orange-300';
    return 'border-slate-800 bg-slate-900 text-slate-400';
  };

  const tabs: { id: CompetitionFilter; label: string }[] = [
    { id: 'all', label: t.lbTabAll },
    { id: 'x', label: t.lbTabX },
    { id: 'tiktok', label: t.lbTabTikTok },
    { id: 'instagram', label: t.lbTabInstagram },
  ];

  return (
    <section
      id="leaderboard"
      className="enterprise-card scroll-mt-24 rounded-3xl p-4 sm:p-7"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
            <Trophy className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white sm:text-xl">
              {t.leaderboardTitle}
            </h2>
            <p className="text-xs text-slate-400">{t.leaderboardSubtitle}</p>
          </div>
        </div>

        {/* Search input */}
        <div className="relative w-full lg:w-80">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.lbSearchPlaceholder}
            className="h-10 w-full rounded-xl border border-slate-700/80 bg-slate-950/80 pl-9 pr-9 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500/60 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Platform Competition Tabs + Sync button */}
      <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="no-scrollbar flex flex-nowrap gap-2 overflow-x-auto pb-0.5">
          {tabs.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`shrink-0 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                  active
                    ? 'border-amber-500/60 bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/25'
                    : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {onSyncOnChain && (
          <button
            type="button"
            onClick={onSyncOnChain}
            disabled={isSyncingOnChain}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/20 disabled:opacity-60"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isSyncingOnChain ? 'animate-spin' : ''}`}
            />
            <span>{isSyncingOnChain ? t.lbSyncing : t.lbSyncOnChainBtn}</span>
          </button>
        )}
      </div>

      {/* "My Rank" highlight banner */}
      {myMatch && (
        <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-emerald-500/35 bg-gradient-to-r from-emerald-500/10 via-slate-950/60 to-amber-500/10 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-emerald-400/40 bg-emerald-500/20 font-mono text-base font-extrabold text-emerald-300">
              #{myMatch.rank}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-white">
                <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                <span>
                  {t.lbMyRankLabel}: #{myMatch.rank} ({myMatch.entry.username})
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-300">
                {myMatch.rank === 1
                  ? t.lbLeadingMessage
                  : projectStage === 'live'
                    ? `${t.lbGapPrefix} ${myMatch.gapToNext.toFixed(2)} W ${t.lbGapMid} #${
                        myMatch.rank - 1
                      }`
                    : `${t.lbGapPrefix} €${myMatch.gapToNextEur.toFixed(2)} ${t.lbGapMid} #${
                        myMatch.rank - 1
                      }`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleCopyRankLink(myMatch.entry)}
            className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/15 px-3.5 text-xs font-bold text-amber-300 transition hover:bg-amber-500/25"
          >
            {linkCopied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-300" />
                {t.lbLinkCopied}
              </>
            ) : (
              <>
                <Link2 className="h-3.5 w-3.5" />
                {t.lbCopyRankLink}
              </>
            )}
          </button>
        </div>
      )}

      {/* Mobile Rank Cards (zero horizontal scroll) */}
      <div className="mt-4 space-y-2.5 md:hidden">
        {visibleRows.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-950/40 px-4 py-8 text-center text-xs text-slate-400">
            {t.lbNoMatches}
          </div>
        ) : (
          visibleRows.map(({ entry, rank }) => {
            const xNorm = entry.xHandle
              ? normalizeSocialHandle(entry.xHandle)
              : '';
            const tkNorm = entry.tiktokHandle
              ? normalizeSocialHandle(entry.tiktokHandle)
              : '';
            const igNorm = entry.instagramHandle
              ? normalizeSocialHandle(entry.instagramHandle)
              : '';
            const isMe = isCurrentUser(entry);
            return (
              <div
                key={`m-${entry.id}`}
                className={`rounded-2xl border p-3.5 transition ${
                  isMe
                    ? 'border-emerald-500/45 bg-emerald-500/10'
                    : 'border-white/[0.08] bg-slate-950/60'
                }`}
              >
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border font-mono text-xs font-extrabold ${rankStyle(
                        rank
                      )}`}
                    >
                      #{rank}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1">
                        <span className="truncate text-sm font-bold text-white">
                          {entry.username}
                        </span>
                        {entry.isOnChain && (
                          <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[9px] font-bold text-emerald-300">
                            {t.lbOnChainBadge}
                          </span>
                        )}
                        {!entry.isDemo && projectStage === 'phase1_launch' && (
                          <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[9px] font-bold text-amber-300">
                            {extras.phase1Badge}
                          </span>
                        )}
                        {!entry.isDemo && projectStage === 'phase2_pending' && (
                          <span className="rounded bg-sky-500/20 px-1.5 py-0.5 text-[9px] font-bold text-sky-300">
                            {extras.pendingBadge}
                          </span>
                        )}
                      </div>
                      <div
                        className="notranslate font-mono text-[11px] text-slate-500"
                        translate="no"
                      >
                        {entry.walletShort} • {entry.accountsSwept}x
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0 text-right font-mono tabular-nums">
                    {projectStage === 'phase1_launch' ? (
                      <>
                        <div className="text-sm font-extrabold text-amber-300">
                          +€{getEntryEur(entry).toFixed(2)}
                        </div>
                        <div
                          className="notranslate text-[10px] text-slate-500"
                          translate="no"
                        >
                          {(entry.solarSol ?? entry.totalSol).toFixed(4)} SOL
                        </div>
                      </>
                    ) : projectStage === 'phase2_pending' ? (
                      <>
                        <div className="text-sm font-extrabold text-emerald-400">
                          +€{getEntryEur(entry).toFixed(2)}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          ~{entry.wattsFunded.toFixed(2)} W
                        </div>
                      </>
                    ) : (
                      <div className="text-sm font-extrabold text-emerald-400">
                        +{entry.wattsFunded.toFixed(2)} W
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {xNorm && (
                      <a
                        href={getSocialUrl('x', xNorm)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-slate-200"
                      >
                        X @{xNorm}
                      </a>
                    )}
                    {tkNorm && (
                      <a
                        href={getSocialUrl('tiktok', tkNorm)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-md border border-pink-500/30 bg-pink-500/10 px-2 py-0.5 text-[10px] font-semibold text-pink-200"
                      >
                        TT @{tkNorm}
                      </a>
                    )}
                    {igNorm && (
                      <a
                        href={getSocialUrl('instagram', igNorm)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-md border border-purple-500/30 bg-purple-500/10 px-2 py-0.5 text-[10px] font-semibold text-purple-200"
                      >
                        IG @{igNorm}
                      </a>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenCertificate(entry)}
                    className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/15 px-3 text-[11px] font-bold text-amber-300"
                  >
                    <Award className="h-3.5 w-3.5" />
                    <span>{t.lbCertificateBtn}</span>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Desktop Table */}
      <div className="mt-4 hidden overflow-x-auto rounded-2xl border border-slate-800 md:block">
        <table className="w-full min-w-[700px] border-collapse text-left text-sm">
          <thead className="bg-slate-900/90 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            <tr>
              <th className="w-16 px-4 py-3">#</th>
              <th className="px-4 py-3">{t.lbColSupporter}</th>
              <th className="px-4 py-3">{t.lbColSocials}</th>
              <th className="px-4 py-3 text-right">{t.lbColSwept}</th>
              <th className="px-4 py-3 text-right">{t.lbColWatts}</th>
              <th className="px-4 py-3 text-right">{t.lbColCertificate}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80 bg-slate-950/40">
            {visibleRows.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-8 text-center text-xs text-slate-400"
                >
                  {t.lbNoMatches}
                </td>
              </tr>
            ) : (
              visibleRows.map(({ entry, rank }) => {
                const xNorm = entry.xHandle
                  ? normalizeSocialHandle(entry.xHandle)
                  : '';
                const tkNorm = entry.tiktokHandle
                  ? normalizeSocialHandle(entry.tiktokHandle)
                  : '';
                const igNorm = entry.instagramHandle
                  ? normalizeSocialHandle(entry.instagramHandle)
                  : '';
                const isMe = isCurrentUser(entry);
                const isSearchHighlight = Boolean(normalizedQuery);

                return (
                  <tr
                    key={entry.id}
                    className={`transition ${
                      isMe
                        ? 'bg-emerald-500/10 ring-1 ring-inset ring-emerald-500/40 hover:bg-emerald-500/15'
                        : isSearchHighlight
                          ? 'bg-amber-500/10 ring-1 ring-inset ring-amber-500/35 hover:bg-amber-500/15'
                          : 'hover:bg-slate-900/60'
                    }`}
                  >
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex h-7 w-7 items-center justify-center rounded-lg border font-mono text-xs font-bold ${rankStyle(
                          rank
                        )}`}
                      >
                        {rank}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-bold text-white">
                          {entry.username}
                        </span>
                        {isMe && (
                          <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
                            {t.lbYouBadge}
                          </span>
                        )}
                        {entry.isOnChain && (
                          <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
                            {t.lbOnChainBadge}
                          </span>
                        )}
                        {!entry.isDemo && projectStage === 'phase1_launch' && (
                          <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
                            {extras.phase1Badge}
                          </span>
                        )}
                        {!entry.isDemo && projectStage === 'phase2_pending' && (
                          <span className="rounded bg-sky-500/20 px-1.5 py-0.5 text-[10px] font-bold text-sky-300">
                            {extras.pendingBadge}
                          </span>
                        )}
                        {entry.isDemo && (
                          <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">
                            DEMO
                          </span>
                        )}
                      </div>
                      <div
                        className="notranslate font-mono text-[11px] text-slate-500"
                        translate="no"
                      >
                        {entry.walletShort}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        {xNorm && (
                          <a
                            href={getSocialUrl('x', xNorm)}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800 px-2 py-0.5 text-[11px] font-semibold text-slate-200 hover:border-slate-500"
                          >
                            X @{xNorm}
                            <ExternalLink className="h-2.5 w-2.5" />
                          </a>
                        )}
                        {tkNorm && (
                          <a
                            href={getSocialUrl('tiktok', tkNorm)}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-md border border-pink-500/30 bg-pink-500/10 px-2 py-0.5 text-[11px] font-semibold text-pink-200 hover:bg-pink-500/20"
                          >
                            TikTok @{tkNorm}
                            <ExternalLink className="h-2.5 w-2.5" />
                          </a>
                        )}
                        {igNorm && (
                          <a
                            href={getSocialUrl('instagram', igNorm)}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-md border border-purple-500/30 bg-purple-500/10 px-2 py-0.5 text-[11px] font-semibold text-purple-200 hover:bg-purple-500/20"
                          >
                            IG @{igNorm}
                            <ExternalLink className="h-2.5 w-2.5" />
                          </a>
                        )}
                        {!xNorm && !tkNorm && !igNorm && (
                          <span className="text-xs text-slate-600">—</span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs text-slate-300">
                      {entry.accountsSwept}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {projectStage === 'phase1_launch' ? (
                        <div>
                          <div className="font-mono text-sm font-extrabold text-amber-300">
                            +€{getEntryEur(entry).toFixed(2)}
                          </div>
                          <div
                            className="notranslate font-mono text-[10px] text-slate-500"
                            translate="no"
                          >
                            {(entry.solarSol ?? entry.totalSol).toFixed(4)} SOL
                          </div>
                        </div>
                      ) : projectStage === 'phase2_pending' ? (
                        <div>
                          <div className="font-mono text-sm font-extrabold text-emerald-400">
                            +€{getEntryEur(entry).toFixed(2)}
                          </div>
                          <div className="font-mono text-[10px] text-slate-500">
                            ~{entry.wattsFunded.toFixed(2)} W ({extras.pendingBadge.toLowerCase()})
                          </div>
                        </div>
                      ) : (
                        <div className="font-mono text-sm font-extrabold text-emerald-400">
                          +{entry.wattsFunded.toFixed(2)} W
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => onOpenCertificate(entry)}
                        className="inline-flex items-center gap-1 rounded-lg border border-amber-500/35 bg-amber-500/10 px-2.5 py-1 text-[11px] font-bold text-amber-300 transition hover:bg-amber-500/25"
                        title={t.shareDownload}
                      >
                        <Award className="h-3.5 w-3.5" />
                        <span>{t.lbCertificateBtn}</span>
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <p className="mt-3 text-[11px] text-slate-500">{t.leaderboardLocalNote}</p>
    </section>
  );
}
