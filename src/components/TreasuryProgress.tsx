import { useState } from 'react';
import {
  Zap,
  ShieldCheck,
  Code2,
  HeartHandshake,
  Copy,
  Check,
  ExternalLink,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import {
  SOLAR_FARM_CAPACITY_WATTS,
  SOLAR_PLANT_LIVE,
  TREASURY_ADDRESS,
  computeFundingMilestones,
  getSolscanAccountUrl,
  type NetworkId,
} from '../config';
import type { TranslationDict } from '../i18n';
import { shortenAddress } from '../lib/solana';

interface HeroBannerProps {
  t: TranslationDict;
  visionCtaLabel?: string;
  onOpenVision?: () => void;
}

export function HeroBanner({
  t,
  visionCtaLabel,
  onOpenVision,
}: HeroBannerProps) {
  return (
    <section className="enterprise-card relative overflow-hidden rounded-3xl px-5 py-5 sm:px-7 sm:py-6">
      <div className="pointer-events-none absolute -left-20 -top-24 h-56 w-56 rounded-full bg-[#9945FF]/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-20 h-56 w-56 rounded-full bg-[#14F195]/12 blur-3xl" />

      <div className="relative flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
        <div className="min-w-0 flex-1">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#9945FF]/35 bg-[#9945FF]/12 px-3 py-1 text-xs font-semibold text-purple-200">
            <Zap className="h-3.5 w-3.5 text-[#14F195]" />
            <span>{t.heroEyebrow}</span>
          </div>
          <h1 className="mt-3 text-2xl font-extrabold leading-[1.12] tracking-tight text-white sm:text-4xl lg:text-[2.5rem]">
            {t.heroTitle}
          </h1>
          <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-slate-300/95 sm:text-[15px]">
            {t.heroSubtitle}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#14F195]/30 bg-[#14F195]/10 px-3 py-1 text-xs font-semibold text-[#14F195]">
              <Code2 className="h-3.5 w-3.5" />
              {t.trustNoContract}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#00D1FF]/30 bg-[#00D1FF]/10 px-3 py-1 text-xs font-semibold text-cyan-200">
              <ShieldCheck className="h-3.5 w-3.5 text-[#00D1FF]" />
              {t.trustStandardSpl}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#9945FF]/30 bg-[#9945FF]/10 px-3 py-1 text-xs font-semibold text-purple-200">
              <HeartHandshake className="h-3.5 w-3.5 text-purple-300" />
              {t.trustVoluntary}
            </span>
          </div>
        </div>

        {onOpenVision && visionCtaLabel && (
          <div className="shrink-0 lg:self-center">
            <button
              type="button"
              onClick={onOpenVision}
              className="inline-flex items-center gap-2 rounded-xl border border-[#9945FF]/40 bg-[#9945FF]/10 px-4 py-2.5 text-xs font-bold text-purple-200 transition hover:border-[#14F195]/50 hover:bg-[#9945FF]/20 hover:text-white"
            >
              <span>{visionCtaLabel}</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

interface TreasuryProgressProps {
  t: TranslationDict;
  network: NetworkId;
  treasuryBalanceSol: number;
  demoBonusSol: number;
  solPriceEur: number;
  extraTreasuryEur?: number;
  visionCtaLabel?: string;
  onOpenVision?: () => void;
  quickDonationsLabel?: string;
  onJumpToDonations?: () => void;
}

export function TreasuryProgress({
  t,
  network,
  treasuryBalanceSol,
  demoBonusSol,
  solPriceEur,
  extraTreasuryEur = 0,
  visionCtaLabel,
  onOpenVision,
  quickDonationsLabel,
  onJumpToDonations,
}: TreasuryProgressProps) {
  const [copied, setCopied] = useState(false);

  const totalSol = treasuryBalanceSol + demoBonusSol;
  const milestones = computeFundingMilestones(
    totalSol * solPriceEur + extraTreasuryEur
  );
  const targetKw = (SOLAR_FARM_CAPACITY_WATTS / 1000).toFixed(0);
  const phase1VisualPct =
    milestones.phase1.raisedEur > 0 ? Math.max(milestones.phase1.pct, 1.5) : 0;
  const phase2VisualPct =
    milestones.phase2.raisedEur > 0 ? Math.max(milestones.phase2.pct, 1.5) : 0;
  const formatEur = (val: number, decimals = 2) =>
    val.toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(TREASURY_ADDRESS);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <section className="enterprise-card relative overflow-hidden rounded-3xl p-4 sm:p-6">
      <div className="pointer-events-none absolute -right-24 -top-24 h-56 w-56 rounded-full bg-[#00D1FF]/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 h-56 w-56 rounded-full bg-[#9945FF]/10 blur-3xl" />

      <div className="relative space-y-5">
        {/* Top row: Total Treasury + active milestone + actions */}
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              {t.fundedLabel}
            </div>
            <div className="mt-1 flex flex-wrap items-baseline gap-2.5">
              <span className="solana-gradient-text font-mono text-3xl font-extrabold tabular-nums sm:text-4xl">
                €{formatEur(milestones.totalEur)}
              </span>
              <span className="font-mono text-sm text-slate-400 tabular-nums">
                / €{formatEur(milestones.overallTargetEur, 0)}
              </span>
              <span className="rounded-full border border-[#9945FF]/35 bg-[#9945FF]/12 px-2.5 py-0.5 font-mono text-xs font-bold text-purple-200">
                {milestones.activePhase === 1
                  ? `${t.goalActiveTag} 1/2 • ${milestones.phase1.pct.toFixed(2)}%`
                  : milestones.activePhase === 'complete'
                    ? `${t.goalActiveTag} ✓ 2/2`
                    : `${t.goalActiveTag} 2/2 • ${milestones.phase2.wattsFunded.toFixed(2)} W / ${targetKw} kW`}
              </span>
            </div>
            <div className="mt-1 font-mono text-xs text-slate-400 tabular-nums">
              {totalSol.toFixed(4)} SOL • {t.solPriceLabel}: €{solPriceEur.toFixed(0)}
              {demoBonusSol > 0 && (
                <span className="ml-2 rounded bg-[#9945FF]/20 px-1.5 py-0.5 text-[10px] text-purple-200">
                  {t.demoIncludedNote}
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#090b16] px-3 py-2">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                {t.treasuryAddressLabel}
              </span>
              <span
                className="notranslate font-mono text-xs font-semibold text-slate-200 tabular-nums"
                translate="no"
              >
                {shortenAddress(TREASURY_ADDRESS, 6)}
              </span>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/[0.1] bg-[#0d1020] px-3 text-xs font-semibold text-slate-200 transition hover:border-[#14F195]/40 hover:text-white"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#14F195]" />
                  <span>{t.copied}</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>{t.copy}</span>
                </>
              )}
            </button>
            <a
              href={getSolscanAccountUrl(TREASURY_ADDRESS, network)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#00D1FF]/35 bg-[#00D1FF]/10 px-3 text-xs font-semibold text-cyan-200 transition hover:bg-[#00D1FF]/20"
            >
              <span>{t.solscan}</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            {onJumpToDonations && quickDonationsLabel && (
              <button
                type="button"
                onClick={onJumpToDonations}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#14F195]/35 bg-[#14F195]/10 px-3 text-xs font-semibold text-[#14F195] transition hover:bg-[#14F195]/20"
              >
                <span className="notranslate" translate="no">
                  {quickDonationsLabel}
                </span>
              </button>
            )}
            {onOpenVision && visionCtaLabel && (
              <button
                type="button"
                onClick={onOpenVision}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#9945FF]/35 bg-[#9945FF]/10 px-3 text-xs font-semibold text-purple-200 transition hover:bg-[#9945FF]/20"
              >
                <span>{visionCtaLabel}</span>
              </button>
            )}
          </div>
        </div>

        {/* 2-Column Sequential Milestone Waterfall */}
        <div className="grid gap-3 md:grid-cols-2">
          {/* Goal 1: €6,000 Company & Permits */}
          <div
            className={`rounded-2xl border p-4 transition ${
              milestones.phase1.done
                ? 'border-[#14F195]/35 bg-[#14F195]/[0.06]'
                : 'border-[#9945FF]/35 bg-[#090b16]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                {milestones.phase1.done ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#14F195]" />
                ) : (
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#9945FF]/25 font-mono text-[11px] font-bold text-purple-200">
                    1
                  </span>
                )}
                <span className="truncate text-xs font-bold text-white">
                  {t.goal1Title}
                </span>
              </div>
              <span
                className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                  milestones.phase1.done
                    ? 'bg-[#14F195]/15 text-[#14F195]'
                    : 'bg-[#9945FF]/20 text-purple-200'
                }`}
              >
                {milestones.phase1.done ? t.goalStatusDone : t.goalStatusActive}
              </span>
            </div>
            <div className="mt-2.5 flex items-baseline justify-between gap-2 font-mono text-xs">
              <span>
                <strong className="text-white">
                  €{formatEur(milestones.phase1.raisedEur)}
                </strong>{' '}
                <span className="text-slate-400">
                  / €{formatEur(milestones.phase1.targetEur, 0)}
                </span>
              </span>
              <span className="text-[11px] text-slate-400">
                {milestones.phase1.done
                  ? '100%'
                  : `${t.goalRemainingPrefix} €${formatEur(milestones.phase1.remainingEur)}`}
              </span>
            </div>
            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-800/80 p-0.5">
              <div
                className={`h-full w-full origin-left rounded-full transition-transform duration-700 will-change-transform ${
                  milestones.phase1.done
                    ? 'bg-[#14F195]'
                    : 'bg-gradient-to-r from-[#9945FF] to-[#00D1FF]'
                }`}
                style={{ transform: `scaleX(${phase1VisualPct / 100})` }}
              />
            </div>
          </div>

          {/* Goal 2: €70,000 / 50 kW Solar Plant */}
          <div
            className={`rounded-2xl border p-4 transition ${
              milestones.activePhase === 2 || milestones.phase2.done
                ? 'border-[#14F195]/35 bg-[#14F195]/[0.06]'
                : 'border-white/[0.07] bg-[#090b16]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                {milestones.phase2.done ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#14F195]" />
                ) : milestones.activePhase === 2 ? (
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#14F195]/20 font-mono text-[11px] font-bold text-[#14F195]">
                    2
                  </span>
                ) : (
                  <Clock className="h-4 w-4 shrink-0 text-slate-500" />
                )}
                <span
                  className={`truncate text-xs font-bold ${
                    milestones.phase1.done ? 'text-white' : 'text-slate-300'
                  }`}
                >
                  {t.goal2Title}
                </span>
              </div>
              <span
                className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                  milestones.phase2.done
                    ? 'bg-[#14F195]/20 text-[#14F195]'
                    : milestones.activePhase === 2
                      ? 'bg-[#00D1FF]/15 text-cyan-200'
                      : 'bg-slate-800/90 text-slate-400'
                }`}
              >
                {milestones.phase2.done
                  ? t.goalStatusDone
                  : milestones.activePhase === 2
                    ? t.goalStatusActive
                    : t.goalStatusNext}
              </span>
            </div>
            <div className="mt-2.5 flex items-baseline justify-between gap-2 font-mono text-xs">
              <span>
                <strong
                  className={
                    milestones.phase1.done ? 'text-white' : 'text-slate-300'
                  }
                >
                  €{formatEur(milestones.phase2.raisedEur)}
                </strong>{' '}
                <span className="text-slate-500">
                  / €{formatEur(milestones.phase2.targetEur, 0)}
                </span>
              </span>
              <span className="text-[11px] text-slate-400">
                {milestones.phase2.wattsFunded.toFixed(2)} W / {targetKw} kW
                {!SOLAR_PLANT_LIVE && ' (pending)'}
              </span>
            </div>
            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-800/80 p-0.5">
              <div
                className="h-full w-full origin-left rounded-full bg-gradient-to-r from-[#00D1FF] to-[#14F195] transition-transform duration-700 will-change-transform"
                style={{ transform: `scaleX(${phase2VisualPct / 100})` }}
              />
            </div>
          </div>
        </div>

        <p className="text-[11px] leading-relaxed text-slate-400">
          {t.sameWalletWaterfallNote}
        </p>
      </div>
    </section>
  );
}
