import {
  Zap,
  ShieldCheck,
  Loader2,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Wallet,
  Sparkles,
  Download,
  Cpu,
} from 'lucide-react';
import { LAMPORTS_PER_SOL } from '@solana/web3.js';
import {
  MAX_ACCOUNTS_PER_TX,
  eurToSolarWatts,
  getSolscanTxUrl,
  type NetworkId,
  type ProjectStage,
} from '../config';
import type { Lang, TranslationDict } from '../i18n';
import { getExtrasTranslations } from '../locales/extras';
import { getV11Translations } from '../locales/v11';
import { getV12Translations } from '../locales/v12';
import { formatSol, type ScannedTokenAccount } from '../lib/solana';
import { chunkSweepAccounts } from '../lib/solanaExtensions';
import { MobileWalletConnectBar } from './MobileWalletConnectBar';

export interface GaslessStatus {
  enabled: boolean;
  ready: boolean;
  relayerAddress: string | null;
  relayerBalanceSol: number;
}

interface SplitAndSweepPanelProps {
  t: TranslationDict;
  lang: Lang;
  projectStage: ProjectStage;
  network: NetworkId;
  selectedAccounts: ScannedTokenAccount[];
  splitPercent: number;
  onChangeSplitPercent: (pct: number) => void;
  solPriceEur: number;
  isDemoMode: boolean;
  connectedAddress: string | null;
  scannedAddress: string | null;
  isSweeping: boolean;
  txSignatures: string[];
  sweepError: string | null;
  onSweep: () => void;
  onRequestConnect: () => void;
  relayerStatus?: GaslessStatus | null;
  sweepStatusText?: string | null;
  sweepableLeftoverLamports?: number;
  includeLeftoverSol?: boolean;
  onToggleLeftoverSol?: (checked: boolean) => void;
  effectiveReferrer?: string | null;
  referralLamports?: number;
  ledgerMode?: boolean;
  onToggleLedgerMode?: (enabled: boolean) => void;
  maxAccountsPerTx?: number;
  canExportCsv?: boolean;
  onExportTaxCsv?: () => void;
  historyCount?: number;
}

export function SplitAndSweepPanel({
  t,
  lang,
  projectStage,
  network,
  selectedAccounts,
  splitPercent,
  onChangeSplitPercent,
  solPriceEur,
  isDemoMode,
  connectedAddress,
  scannedAddress,
  isSweeping,
  txSignatures,
  sweepError,
  onSweep,
  onRequestConnect,
  relayerStatus,
  sweepStatusText,
  sweepableLeftoverLamports = 0,
  includeLeftoverSol = false,
  onToggleLeftoverSol,
  effectiveReferrer = null,
  referralLamports = 0,
  ledgerMode = false,
  onToggleLedgerMode,
  maxAccountsPerTx = MAX_ACCOUNTS_PER_TX,
  canExportCsv = false,
  onExportTaxCsv,
  historyCount = 0,
}: SplitAndSweepPanelProps) {
  const totalLamports = selectedAccounts.reduce((sum, a) => sum + a.lamports, 0);
  const totalSol = totalLamports / LAMPORTS_PER_SOL;
  const baseSolarLamports = Math.floor((totalLamports * splitPercent) / 100);
  const userLamports = totalLamports - baseSolarLamports;
  const extraSolarLamports =
    includeLeftoverSol && sweepableLeftoverLamports > 0
      ? sweepableLeftoverLamports
      : 0;
  const solarLamports = baseSolarLamports + extraSolarLamports;
  const appliedReferralLamports =
    effectiveReferrer && referralLamports > 0 ? referralLamports : 0;
  const netSolarLamports = Math.max(0, solarLamports - appliedReferralLamports);
  const solarSol = netSolarLamports / LAMPORTS_PER_SOL;
  const referralSol = appliedReferralLamports / LAMPORTS_PER_SOL;
  const referralEur = referralSol * solPriceEur;
  const userSol = userLamports / LAMPORTS_PER_SOL;
  const solarEur = solarSol * solPriceEur;
  const userEur = userSol * solPriceEur;
  const extras = getExtrasTranslations(lang);
  const v11 = getV11Translations(lang);
  const v12 = getV12Translations(lang);
  const wattsFunded = eurToSolarWatts(solarEur); // 1 W ≈ 1.40 € for 50 kW / €70,000 target
  const txCount = chunkSweepAccounts(selectedAccounts, maxAccountsPerTx).length;
  const hasBurnInstructions = selectedAccounts.some(
    (a) =>
      !a.isEmpty &&
      a.kind !== 'nft' &&
      a.kind !== 'openorders' &&
      a.kind !== 'stake'
  );
  const hasNftSelected = selectedAccounts.some((a) => a.kind === 'nft');
  const hasOpenOrdersSelected = selectedAccounts.some(
    (a) => a.kind === 'openorders'
  );
  const hasStakeSelected = selectedAccounts.some((a) => a.kind === 'stake');
  const hasTokenCloseSelected = selectedAccounts.some(
    (a) => !a.kind || a.kind === 'token'
  );

  const isWrongWallet =
    !isDemoMode &&
    Boolean(connectedAddress) &&
    Boolean(scannedAddress) &&
    connectedAddress !== scannedAddress;

  const sliderBackground = `linear-gradient(to right, #9945ff 0%, #00d1ff ${
    splitPercent * 0.55
  }%, #14f195 ${splitPercent}%, #1e293b ${splitPercent}%, #1e293b 100%)`;

  const renderPrimaryButton = () => {
    if (selectedAccounts.length === 0) {
      return (
        <button
          type="button"
          disabled
          className="flex h-12 w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-slate-800 px-4 text-sm font-bold text-slate-400"
        >
          {t.ctaSelectFirst}
        </button>
      );
    }

    if (isDemoMode) {
      return (
        <button
          type="button"
          onClick={onSweep}
          disabled={isSweeping}
          className="solana-cta flex h-12 w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-extrabold text-[#05060b] disabled:opacity-70"
        >
          {isSweeping ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              {t.ctaSweeping}
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              {t.ctaSimulate}
            </>
          )}
        </button>
      );
    }

    if (!connectedAddress) {
      return (
        <button
          type="button"
          onClick={onRequestConnect}
          className="solana-cta flex h-12 w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-extrabold text-[#05060b]"
        >
          <Wallet className="h-4 w-4" />
          {t.ctaConnect}
        </button>
      );
    }

    if (isWrongWallet) {
      return (
        <button
          type="button"
          disabled
          className="flex h-12 w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 text-center text-xs font-semibold text-amber-300"
        >
          {t.ctaWrongWallet}
        </button>
      );
    }

    return (
      <button
        type="button"
        onClick={onSweep}
        disabled={isSweeping}
        className="solana-cta flex h-12 w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-extrabold text-[#05060b] disabled:opacity-70"
      >
        {isSweeping ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            {sweepStatusText || t.ctaSweeping}
          </>
        ) : (
          <>
            <Zap className="h-4 w-4" />
            {t.ctaSweep}
          </>
        )}
      </button>
    );
  };

  return (
    <aside id="sweep-panel" className="min-w-0 max-w-full scroll-mt-24 lg:sticky lg:top-24">
      <div className="enterprise-card min-w-0 max-w-full rounded-3xl p-4 sm:p-6">
        <h2 className="text-lg font-bold text-white sm:text-xl">
          {t.panelTitle}
        </h2>

        {/* Preset Split Buttons (0% Free, 25%, 50%, 100%) */}
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-1.5">
          {[
            { pct: 0, label: v12.preset0Label, sub: v12.preset0Sub },
            { pct: 25, label: t.splitPreset25, sub: t.splitPreset25Sub },
            { pct: 50, label: t.splitPreset50, sub: t.splitPreset50Sub },
            { pct: 100, label: t.splitPreset100, sub: t.splitPreset100Sub },
          ].map((preset) => {
            const active = splitPercent === preset.pct;
            return (
              <button
                key={preset.pct}
                type="button"
                onClick={() => onChangeSplitPercent(preset.pct)}
                className={`rounded-xl border px-1.5 py-2 text-center transition ${
                  active
                    ? preset.pct === 0
                      ? 'border-[#14F195]/70 bg-[#14F195]/15 text-[#14F195] ring-1 ring-[#14F195]/35'
                      : 'border-[#9945FF]/70 bg-[#9945FF]/15 text-white ring-1 ring-[#9945FF]/35'
                    : 'border-white/[0.08] bg-[#090b16] text-slate-300 hover:border-white/15'
                }`}
              >
                <div className="text-[11px] font-extrabold leading-tight">
                  {preset.label}
                </div>
                <div className="mt-0.5 text-[9px] text-slate-400">
                  {preset.sub}
                </div>
              </button>
            );
          })}
        </div>

        {/* Custom Slider */}
        <div className="mt-4">
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-xs">
            <label htmlFor="solar-split-slider" className="min-w-0 text-slate-400">
              {t.customSplitLabel}
            </label>
            <span className="shrink-0 font-mono font-bold text-[#14F195]">
              {splitPercent}% Solar / {100 - splitPercent}% You
            </span>
          </div>
          <input
            id="solar-split-slider"
            type="range"
            min={0}
            max={100}
            step={5}
            value={splitPercent}
            aria-label={t.customSplitLabel}
            aria-valuetext={`${splitPercent}% Solar / ${100 - splitPercent}% You`}
            onChange={(e) => onChangeSplitPercent(Number(e.target.value))}
            className="solar-slider mt-2 w-full cursor-pointer"
            style={{ background: sliderBackground }}
          />
          <div className="mt-1.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 font-mono text-[11px] tabular-nums">
            <span className="text-emerald-400">
              Solar: {formatSol(solarSol)} SOL
            </span>
            <span className="text-sky-300">
              Wallet: +{formatSol(userSol)} SOL
            </span>
            {appliedReferralLamports > 0 && (
              <span className="text-amber-300">
                Ref: {formatSol(referralSol)} SOL
              </span>
            )}
          </div>
          {splitPercent === 0 && (
            <div className="mt-2 rounded-lg border border-[#14F195]/30 bg-[#14F195]/10 px-2.5 py-1.5 text-center text-[11px] font-semibold text-[#14F195]">
              {v12.zeroFeeBadge}
            </div>
          )}
        </div>

        {/* Optional opt-in leftover native SOL dust checkbox */}
        {!isDemoMode && sweepableLeftoverLamports > 0 && onToggleLeftoverSol && (
          <label className="mt-4 flex cursor-pointer items-start gap-2.5 rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-3 text-xs text-slate-200 transition hover:bg-emerald-500/10">
            <input
              type="checkbox"
              checked={includeLeftoverSol}
              onChange={(e) => onToggleLeftoverSol(e.target.checked)}
              className="mt-0.5 h-4 w-4 cursor-pointer rounded border-slate-600 bg-slate-900 accent-emerald-500"
            />
            <div className="leading-snug">
              <div className="font-semibold text-emerald-300">
                {t.leftoverSolCheckboxPrefix} (+
                {formatSol(sweepableLeftoverLamports, true)} SOL)
              </div>
              <div className="mt-0.5 text-[11px] text-slate-400">
                {t.leftoverSolCheckboxHint}
              </div>
            </div>
          </label>
        )}

        {/* Live Math Breakdown */}
        <div className="mt-5 space-y-2.5 rounded-2xl border border-slate-800 bg-slate-950/70 p-4 text-sm">
          <div className="flex items-center justify-between text-slate-400">
            <span>{t.summaryAccounts}</span>
            <span className="font-mono font-semibold text-white">
              {selectedAccounts.length}
            </span>
          </div>
          <div className="flex items-center justify-between text-slate-400">
            <span>{t.summaryTotalUnlocked}</span>
            <span className="font-mono font-semibold text-white">
              {formatSol(totalSol)} SOL
            </span>
          </div>
          <div className="my-2 border-t border-slate-800" />
          <div className="flex items-center justify-between">
            <span className="text-slate-300">{t.summaryBackToYou}</span>
            <div className="text-right">
              <div className="font-mono font-bold text-sky-300">
                +{formatSol(userSol)} SOL
              </div>
              <div className="font-mono text-[11px] text-slate-500">
                €{userEur.toFixed(2)}
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-300">{t.summaryToSolar}</span>
            <div className="text-right">
              <div className="font-mono font-bold text-emerald-400">
                {formatSol(solarSol)} SOL
              </div>
              <div className="font-mono text-[11px] text-slate-500">
                €{solarEur.toFixed(2)}
              </div>
            </div>
          </div>
          {appliedReferralLamports > 0 && (
            <div className="flex items-center justify-between">
              <span className="text-amber-300/90">{t.summaryReferralReward}</span>
              <div className="text-right">
                <div className="font-mono font-bold text-amber-300">
                  {formatSol(referralSol)} SOL
                </div>
                <div className="font-mono text-[11px] text-slate-500">
                  €{referralEur.toFixed(2)}
                </div>
              </div>
            </div>
          )}
          <div
            className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 ${
              projectStage === 'phase1_launch'
                ? 'border-[#9945FF]/30 bg-[#9945FF]/10'
                : 'border-[#14F195]/25 bg-[#14F195]/10'
            }`}
          >
            <span
              className={`text-xs font-semibold ${
                projectStage === 'phase1_launch'
                  ? 'text-purple-200'
                  : 'text-[#14F195]'
              }`}
            >
              {projectStage === 'phase1_launch'
                ? extras.phase1SupportLabel
                : projectStage === 'phase2_pending'
                  ? extras.phase2PendingLabel
                  : t.summaryWattsEquivalent}
            </span>
            {projectStage === 'phase1_launch' ? (
              <span className="flex shrink-0 items-center gap-1.5 font-mono text-sm font-extrabold text-[#14F195]">
                <span>+€{solarEur.toFixed(2)}</span>
                <span className="rounded bg-[#9945FF]/25 px-1.5 py-0.5 text-[9px] font-bold text-purple-200">
                  {extras.phase1Badge}
                </span>
              </span>
            ) : projectStage === 'phase2_pending' ? (
              <span className="shrink-0 font-mono text-xs font-extrabold text-emerald-300">
                ~{wattsFunded.toFixed(2)} W ({extras.pendingBadge.toLowerCase()})
              </span>
            ) : (
              <span className="shrink-0 font-mono text-sm font-extrabold text-emerald-300">
                +{wattsFunded.toFixed(2)} W
              </span>
            )}
          </div>
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>{t.summaryTxCount}</span>
            <span className="font-mono">
              {txCount} (max {maxAccountsPerTx}/tx)
            </span>
          </div>
        </div>

        {/* Ledger Hardware Mode toggle */}
        {onToggleLedgerMode && (
          <label className="mt-3 flex cursor-pointer items-start gap-2.5 rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-xs text-slate-300 transition hover:border-slate-700">
            <input
              type="checkbox"
              checked={ledgerMode}
              onChange={(e) => onToggleLedgerMode(e.target.checked)}
              className="mt-0.5 h-4 w-4 cursor-pointer rounded border-slate-600 bg-slate-900 accent-sky-500"
            />
            <div className="leading-snug">
              <div className="flex items-center gap-1.5 font-semibold text-sky-300">
                <Cpu className="h-3.5 w-3.5" />
                <span>{v11.ledgerModeLabel}</span>
              </div>
              <div className="mt-0.5 text-[11px] text-slate-500">
                {v11.ledgerModeHint}
              </div>
            </div>
          </label>
        )}

        {/* Instruction Inspector */}
        <div className="mt-4 rounded-2xl border border-slate-800/90 bg-slate-900/40 p-3.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-200">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            <span>{t.inspectorTitle}</span>
          </div>
          <ul className="mt-2 space-y-1 text-[11px] text-slate-400">
            {hasBurnInstructions && (
              <li className="font-mono text-orange-300/90">• {t.inspectorBurn}</li>
            )}
            {hasTokenCloseSelected && (
              <li className="font-mono text-emerald-300/90">• {t.inspectorClose}</li>
            )}
            {hasNftSelected && (
              <li className="font-mono text-purple-300/90">• {extras.inspectorNftBurn}</li>
            )}
            {hasOpenOrdersSelected && (
              <li className="font-mono text-cyan-300/90">• {extras.inspectorOpenOrders}</li>
            )}
            {hasStakeSelected && (
              <li className="font-mono text-[#14F195]">• {v12.inspectorStake}</li>
            )}
            {splitPercent > 0 && splitPercent < 100 && (
              <li className="font-mono text-amber-300/90">• {t.inspectorTransfer}</li>
            )}
            {appliedReferralLamports > 0 && (
              <li className="font-mono text-amber-200/90">• {t.inspectorReferral}</li>
            )}
          </ul>
          <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
            {t.inspectorNote}
          </p>
        </div>

        {/* Primary CTA */}
        <div className="mt-5">{renderPrimaryButton()}</div>

        {!isDemoMode && !connectedAddress && (
          <MobileWalletConnectBar lang={lang} compact />
        )}

        {/* Gasless Relayer Status Pill (Mainnet — only shown when active/ready) */}
        {network === 'mainnet' && relayerStatus?.enabled && relayerStatus.ready && (
          <div className="mt-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-center text-[11px] font-semibold text-emerald-300">
            {t.gaslessReadyBadge}
          </div>
        )}

        {!isDemoMode && !connectedAddress && scannedAddress && (
          <p className="mt-2.5 text-center text-[11px] text-slate-400">
            {t.ctaReadOnlyHint}
          </p>
        )}

        {/* Errors */}
        {sweepError && (
          <div className="mt-3 flex items-start gap-2 rounded-xl border border-red-500/35 bg-red-500/10 p-3 text-xs text-red-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
            <span>
              {t.txErrorPrefix} {sweepError}
            </span>
          </div>
        )}

        {/* Confirmed TX links */}
        {txSignatures.length > 0 && (
          <div className="mt-3 space-y-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-200">
            <div className="flex items-center gap-1.5 font-bold">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              <span>{t.txSuccessPrefix}</span>
            </div>
            {txSignatures.map((sig, i) => (
              <a
                key={sig}
                href={getSolscanTxUrl(sig, network)}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between font-mono text-[11px] text-emerald-300 underline decoration-emerald-500/40 hover:text-white"
              >
                <span>
                  TX #{i + 1}: {sig.slice(0, 10)}...{sig.slice(-6)}
                </span>
                <ExternalLink className="h-3 w-3" />
              </a>
            ))}
            {canExportCsv && onExportTaxCsv && (
              <button
                type="button"
                onClick={onExportTaxCsv}
                className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-[11px] font-bold text-emerald-200 transition hover:bg-emerald-500/25"
              >
                <Download className="h-3.5 w-3.5" />
                {v11.taxExportButton}
                {isDemoMode && (
                  <span className="rounded bg-amber-500/20 px-1 py-0.5 text-[9px] text-amber-300">
                    {v11.taxExportDemoLabel}
                  </span>
                )}
              </button>
            )}
          </div>
        )}

        {/* Persistent 1-Click CSV Tax Export button when history exists */}
        {txSignatures.length === 0 && canExportCsv && onExportTaxCsv && (
          <div className="mt-3">
            <button
              type="button"
              onClick={onExportTaxCsv}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/[0.1] bg-[#090b16] px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-[#14F195]/40 hover:text-[#14F195]"
            >
              <Download className="h-3.5 w-3.5 text-[#14F195]" />
              <span>
                {v11.taxExportButton} ({historyCount})
              </span>
              {isDemoMode && (
                <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[9px] font-bold text-amber-300">
                  {v11.taxExportDemoLabel}
                </span>
              )}
            </button>
            <p className="mt-1 text-center text-[10px] text-slate-500">
              {v11.taxExportHint}
            </p>
          </div>
        )}
      </div>
    </aside>
  );
}
