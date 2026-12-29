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
    <section className="enterprise-card relative overflow-hidden rounded-3xl p-4 sm:p-7 lg:p-8">
      <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-amber-500/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl" />

      <div className="relative grid gap-8 lg:grid-cols-12 lg:items-center">
        {/* Hero copy */}
        <div className="lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-300">
            <Zap className="h-3.5 w-3.5" />
            <span>{t.heroEyebrow}</span>
          </div>
          <h1 className="mt-4 text-[1.65rem] font-extrabold leading-[1.15] tracking-tight text-white sm:text-4xl lg:text-[2.6rem] lg:leading-[1.1]">
            {t.heroTitle}
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            {t.heroSubtitle}
          </p>

          {/* Trust pills */}
          <div className="mt-5 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
              <Code2 className="h-3.5 w-3.5" />
              {t.trustNoContract}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-800/70 px-3 py-1 text-xs font-medium text-slate-200">
              <ShieldCheck className="h-3.5 w-3.5 text-amber-400" />
              {t.trustStandardSpl}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-800/70 px-3 py-1 text-xs font-medium text-slate-200">
              <HeartHandshake className="h-3.5 w-3.5 text-sky-400" />
              {t.trustVoluntary}
            </span>
          </div>

          {onOpenVision && visionCtaLabel && (
            <div className="mt-5">
              <button
                type="button"
                onClick={onOpenVision}
                className="inline-flex items-center gap-2 rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-2 text-xs font-bold text-amber-300 transition hover:border-amber-400/60 hover:bg-amber-500/20"
              >
                <span>{visionCtaLabel}</span>
              </button>
            </div>
          )}
        </div>

        {/* Progress Card */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-slate-700/70 bg-slate-950/70 p-5 backdrop-blur">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  {t.fundedLabel}
                </div>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="font-mono text-2xl font-extrabold text-white sm:text-3xl">
                    €{formatEur(milestones.totalEur)}
                  </span>
                  <span className="font-mono text-sm text-slate-400">
                    / €{formatEur(milestones.overallTargetEur, 0)}
                  </span>
                </div>
                <div className="mt-0.5 font-mono text-xs text-slate-400">
                  {totalSol.toFixed(4)} SOL • {t.solPriceLabel}: €{solPriceEur.toFixed(0)}
                  {demoBonusSol > 0 && (
                    <span className="ml-1.5 rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] text-amber-300">
                      {t.demoIncludedNote}
                    </span>
                  )}
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  {t.goalActiveTag}
                </div>
                {milestones.activePhase === 1 ? (
                  <>
                    <div className="mt-1 font-mono text-xl font-bold text-amber-400">
                      1/2
                    </div>
                    <div className="font-mono text-xs text-amber-300/80">
                      {milestones.phase1.pct.toFixed(2)}%
                    </div>
                  </>
                ) : (
                  <>
                    <div className="mt-1 font-mono text-xl font-bold text-emerald-400">
                      {milestones.activePhase === 'complete' ? '✓ 2/2' : '2/2'}
                    </div>
                    <div className="font-mono text-xs text-emerald-300/80">
                      {milestones.phase2.wattsFunded.toFixed(2)} W / {targetKw} kW
                      {!SOLAR_PLANT_LIVE && ' (pending)'}
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Sequential 2-Phase Milestone Waterfall */}
            <div className="mt-4 space-y-2.5">
              {/* Goal 1: €6,000 Company & Permits */}
              <div
                className={`rounded-xl border p-3 transition ${
                  milestones.phase1.done
                    ? 'border-emerald-500/40 bg-emerald-950/20'
                    : 'border-amber-500/40 bg-amber-950/15 shadow-lg shadow-amber-500/5'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    {milestones.phase1.done ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                    ) : (
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-500/20 font-mono text-[11px] font-bold text-amber-300">
                        1
                      </span>
                    )}
                    <span className="truncate text-xs font-bold text-white">
                      {t.goal1Title}
                    </span>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      milestones.phase1.done
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : 'bg-amber-500/20 text-amber-300'
                    }`}
                  >
                    {milestones.phase1.done ? t.goalStatusDone : t.goalStatusActive}
                  </span>
                </div>
                <div className="mt-2 flex items-baseline justify-between gap-2 font-mono text-xs">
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
                <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-800/90 p-0.5">
                  <div
                    className={`h-full w-full origin-left rounded-full transition-transform duration-700 will-change-transform ${
                      milestones.phase1.done
                        ? 'bg-emerald-400'
                        : 'bg-gradient-to-r from-amber-500 to-yellow-300'
                    }`}
                    style={{ transform: `scaleX(${phase1VisualPct / 100})` }}
                  />
                </div>
              </div>

              {/* Goal 2: €70,000 / 50 kW Solar Plant */}
              <div
                className={`rounded-xl border p-3 transition ${
                  milestones.activePhase === 2 || milestones.phase2.done
                    ? 'border-emerald-500/40 bg-emerald-950/20 shadow-lg shadow-emerald-500/5'
                    : 'border-slate-800 bg-slate-900/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    {milestones.phase2.done ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                    ) : milestones.activePhase === 2 ? (
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 font-mono text-[11px] font-bold text-emerald-300">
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
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      milestones.phase2.done
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : milestones.activePhase === 2
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {milestones.phase2.done
                      ? t.goalStatusDone
                      : milestones.activePhase === 2
                        ? t.goalStatusActive
                        : t.goalStatusNext}
                  </span>
                </div>
                <div className="mt-2 flex items-baseline justify-between gap-2 font-mono text-xs">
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
                <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-800/90 p-0.5">
                  <div
                    className="h-full w-full origin-left rounded-full bg-gradient-to-r from-emerald-500 to-teal-300 transition-transform duration-700 will-change-transform"
                    style={{ transform: `scaleX(${phase2VisualPct / 100})` }}
                  />
                </div>
              </div>
            </div>

            <p className="mt-3 text-[11px] leading-relaxed text-slate-400">
              {t.sameWalletWaterfallNote}
            </p>

            {/* Public Treasury address */}
            <div className="mt-4 space-y-2.5 rounded-xl border border-white/[0.07] bg-slate-900/75 p-3">
              <div className="flex items-center justify-between gap-2">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  {t.treasuryAddressLabel}
                </div>
                <div
                  className="notranslate truncate font-mono text-xs font-semibold text-slate-200 tabular-nums"
                  translate="no"
                >
                  {shortenAddress(TREASURY_ADDRESS, 8)}
                </div>
              </div>
              <div className="grid grid-cols-3 gap-1.5 sm:flex sm:items-center">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex h-8 flex-1 items-center justify-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 text-[11px] font-semibold text-slate-200 transition hover:bg-slate-700"
                >
                  {copied ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-400" />
                      <span className="truncate">{t.copied}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      <span className="truncate">{t.copy}</span>
                    </>
                  )}
                </button>
                <a
                  href={getSolscanAccountUrl(TREASURY_ADDRESS, network)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-8 flex-1 items-center justify-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 text-[11px] font-semibold text-amber-300 transition hover:bg-slate-700"
                >
                  <span className="truncate">{t.solscan}</span>
                  <ExternalLink className="h-3 w-3 shrink-0" />
                </a>
                {onJumpToDonations && quickDonationsLabel && (
                  <button
                    type="button"
                    onClick={onJumpToDonations}
                    className="inline-flex h-8 flex-1 items-center justify-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2.5 text-[11px] font-semibold text-emerald-300 transition hover:bg-emerald-500/25"
                  >
                    <span className="notranslate truncate" translate="no">
                      {quickDonationsLabel}
                    </span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
