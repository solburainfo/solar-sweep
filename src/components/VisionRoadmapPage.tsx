import {
  ArrowLeft,
  BatteryCharging,
  CheckCircle2,
  Compass,
  ExternalLink,
  FileCheck2,
  Scale,
  ShieldCheck,
  Sun,
  TrendingUp,
  AlertCircle,
  Zap,
  Building2,
} from 'lucide-react';
import {
  SOLAR_FARM_CAPACITY_WATTS,
  TREASURY_ADDRESS,
  computeFundingMilestones,
  getSolscanAccountUrl,
  type NetworkId,
} from '../config';
import type { Lang, TranslationDict } from '../i18n';
import { getVisionTranslations } from '../locales/vision';
import { shortenAddress } from '../lib/solana';
import type { MultiChainBalances } from '../lib/multichain';
import { DirectDonationsCard } from './DirectDonationsCard';

interface VisionRoadmapPageProps {
  t: TranslationDict;
  lang: Lang;
  network: NetworkId;
  treasuryBalanceSol: number;
  demoBonusSol: number;
  solPriceEur: number;
  extraTreasuryEur?: number;
  multiChain?: MultiChainBalances | null;
  onNavigateSweep: () => void;
}

export function VisionRoadmapPage({
  t,
  lang,
  network,
  treasuryBalanceSol,
  demoBonusSol,
  solPriceEur,
  extraTreasuryEur = 0,
  multiChain = null,
  onNavigateSweep,
}: VisionRoadmapPageProps) {
  const v = getVisionTranslations(lang);
  const totalSol = treasuryBalanceSol + demoBonusSol;
  const milestones = computeFundingMilestones(
    totalSol * solPriceEur + extraTreasuryEur
  );
  const targetKw = (SOLAR_FARM_CAPACITY_WATTS / 1000).toFixed(0);

  const formatEur = (val: number, decimals = 2) =>
    val.toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });

  const phase1VisualPct =
    milestones.phase1.raisedEur > 0 ? Math.max(milestones.phase1.pct, 1.5) : 0;
  const phase2VisualPct =
    milestones.phase2.raisedEur > 0 ? Math.max(milestones.phase2.pct, 1.5) : 0;

  return (
    <div className="space-y-8">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-800 bg-gradient-to-br from-[#0F172A] via-[#111827] to-[#0B1120] p-6 sm:p-10 shadow-2xl shadow-black/40">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-amber-500/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl" />

        <div className="relative max-w-4xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-300">
            <Compass className="h-3.5 w-3.5" />
            <span>{v.eyebrow}</span>
          </div>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-[2.7rem] lg:leading-[1.12]">
            {v.title}
          </h1>
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-slate-300 sm:text-base">
            {v.subtitle}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onNavigateSweep}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-emerald-500 px-4 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-amber-500/20 transition hover:brightness-110"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>{v.backToSweep}</span>
            </button>

            <a
              href={getSolscanAccountUrl(TREASURY_ADDRESS, network)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-slate-600 hover:bg-slate-800"
            >
              <span className="text-slate-400">{t.treasuryAddressLabel}:</span>
              <span className="notranslate font-mono text-amber-300" translate="no">
                {shortenAddress(TREASURY_ADDRESS, 6)}
              </span>
              <ExternalLink className="h-3.5 w-3.5 text-amber-300" />
            </a>
          </div>
        </div>
      </section>

      {/* 4-Phase Master Roadmap */}
      <section className="space-y-4">
        <div className="flex items-center gap-2.5">
          <Sun className="h-5 w-5 text-amber-400" />
          <h2 className="text-xl font-extrabold text-white sm:text-2xl">
            {v.roadmapHeading}
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {/* Phase 1 */}
          <div
            className={`rounded-2xl border p-5 transition ${
              milestones.phase1.done
                ? 'border-emerald-500/40 bg-emerald-950/15'
                : 'border-amber-500/40 bg-amber-950/15 shadow-lg shadow-amber-500/5'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                    milestones.phase1.done
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-amber-500/20 text-amber-300'
                  }`}
                >
                  {milestones.phase1.done ? (
                    <CheckCircle2 className="h-5 w-5" />
                  ) : (
                    <Building2 className="h-5 w-5" />
                  )}
                </div>
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    {v.phaseLabel} 1
                  </div>
                  <h3 className="text-base font-extrabold text-white">
                    {v.p1Title}
                  </h3>
                </div>
              </div>
              <span
                className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                  milestones.phase1.done
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-amber-500/20 text-amber-300'
                }`}
              >
                {milestones.phase1.done ? t.goalStatusDone : t.goalStatusActive}
              </span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">{v.p1Desc}</p>

            <div className="mt-4 rounded-xl border border-slate-800/80 bg-slate-950/60 p-3">
              <div className="flex items-baseline justify-between gap-2 font-mono text-xs">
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
              <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-800 p-0.5">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${
                    milestones.phase1.done
                      ? 'bg-emerald-400'
                      : 'bg-gradient-to-r from-amber-500 to-yellow-300'
                  }`}
                  style={{ width: `${phase1VisualPct}%` }}
                />
              </div>
            </div>
          </div>

          {/* Phase 2 */}
          <div
            className={`rounded-2xl border p-5 transition ${
              milestones.activePhase === 2 || milestones.phase2.done
                ? 'border-emerald-500/40 bg-emerald-950/15 shadow-lg shadow-emerald-500/5'
                : 'border-slate-800 bg-slate-900/60'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                    milestones.phase1.done
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {milestones.phase2.done ? (
                    <CheckCircle2 className="h-5 w-5" />
                  ) : (
                    <Zap className="h-5 w-5" />
                  )}
                </div>
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    {v.phaseLabel} 2
                  </div>
                  <h3 className="text-base font-extrabold text-white">
                    {v.p2Title}
                  </h3>
                </div>
              </div>
              <span
                className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                  milestones.phase2.done || milestones.activePhase === 2
                    ? 'bg-emerald-500/20 text-emerald-300'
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
            <p className="mt-3 text-sm leading-relaxed text-slate-300">{v.p2Desc}</p>

            <div className="mt-4 rounded-xl border border-slate-800/80 bg-slate-950/60 p-3">
              <div className="flex items-baseline justify-between gap-2 font-mono text-xs">
                <span>
                  <strong className="text-white">
                    €{formatEur(milestones.phase2.raisedEur)}
                  </strong>{' '}
                  <span className="text-slate-400">
                    / €{formatEur(milestones.phase2.targetEur, 0)}
                  </span>
                </span>
                <span className="text-[11px] text-slate-400">
                  {milestones.phase2.wattsFunded.toFixed(2)} W / {targetKw} kW
                </span>
              </div>
              <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-800 p-0.5">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-300 transition-all duration-700"
                  style={{ width: `${phase2VisualPct}%` }}
                />
              </div>
            </div>
          </div>

          {/* Phase 3 */}
          <div className="rounded-2xl border border-sky-500/30 bg-sky-950/15 p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-500/20 text-sky-300">
                  <TrendingUp className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    {v.phaseLabel} 3
                  </div>
                  <h3 className="text-base font-extrabold text-white">
                    {v.p3Title}
                  </h3>
                </div>
              </div>
              <span className="shrink-0 rounded-full bg-sky-500/20 px-2.5 py-0.5 text-[10px] font-bold text-sky-300">
                {v.p3Badge}
              </span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">{v.p3Desc}</p>
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-sky-500/20 bg-slate-950/50 px-3 py-2 text-xs text-sky-200">
              <BatteryCharging className="h-4 w-4 shrink-0 text-sky-300" />
              <span>Solar (kW) + BESS (kWh)</span>
            </div>
          </div>

          {/* Phase 4 */}
          <div className="rounded-2xl border border-violet-500/30 bg-violet-950/15 p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-500/20 text-violet-300">
                  <Scale className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    {v.phaseLabel} 4
                  </div>
                  <h3 className="text-base font-extrabold text-white">
                    {v.p4Title}
                  </h3>
                </div>
              </div>
              <span className="shrink-0 rounded-full bg-violet-500/20 px-2.5 py-0.5 text-[10px] font-bold text-violet-300">
                {v.p4Badge}
              </span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">{v.p4Desc}</p>
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-violet-500/20 bg-slate-950/50 px-3 py-2 text-xs text-violet-200">
              <FileCheck2 className="h-4 w-4 shrink-0 text-violet-300" />
              <span>MiCA • EU ECSP • MiFID II</span>
            </div>
          </div>
        </div>
      </section>

      {/* Growth Flywheel */}
      <section className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6">
        <h2 className="text-lg font-extrabold text-white sm:text-xl">
          {v.flywheelTitle}
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { title: v.fly1Title, desc: v.fly1Desc, color: 'text-amber-300 border-amber-500/25 bg-amber-950/15' },
            { title: v.fly2Title, desc: v.fly2Desc, color: 'text-emerald-300 border-emerald-500/25 bg-emerald-950/15' },
            { title: v.fly3Title, desc: v.fly3Desc, color: 'text-sky-300 border-sky-500/25 bg-sky-950/15' },
            { title: v.fly4Title, desc: v.fly4Desc, color: 'text-violet-300 border-violet-500/25 bg-violet-950/15' },
          ].map((item) => (
            <div
              key={item.title}
              className={`rounded-2xl border p-4 ${item.color}`}
            >
              <div className="text-sm font-extrabold text-white">{item.title}</div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Direct Multi-Chain Crypto Donations */}
      <DirectDonationsCard
        lang={lang}
        network={network}
        treasuryBalanceSol={treasuryBalanceSol}
        multiChain={multiChain}
      />

      {/* EU Legal Transparency & Compliance */}
      <section className="rounded-3xl border border-emerald-500/25 bg-slate-900/80 p-6 sm:p-7">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-white sm:text-xl">
              {v.legalTitle}
            </h2>
            <p className="mt-1 text-sm text-slate-300">{v.legalLead}</p>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {[
            { icon: ShieldCheck, title: v.legalB1Title, desc: v.legalB1Desc },
            { icon: AlertCircle, title: v.legalB2Title, desc: v.legalB2Desc },
            { icon: FileCheck2, title: v.legalB3Title, desc: v.legalB3Desc },
            { icon: Scale, title: v.legalB4Title, desc: v.legalB4Desc },
          ].map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4"
            >
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <Icon className="h-4 w-4 shrink-0 text-emerald-400" />
                <span>{title}</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                {desc}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
