import { useState } from 'react';
import {
  Search,
  Sparkles,
  AlertTriangle,
  ExternalLink,
  Shield,
  Flame,
  CheckCircle2,
  Loader2,
  Trash2,
  Settings2,
  Lock,
  Image,
  Layers,
  X,
  ShieldCheck,
  ShieldAlert,
  Share2,
} from 'lucide-react';
import { LAMPORTS_PER_SOL } from '@solana/web3.js';
import {
  getSolscanAccountUrl,
  getSolscanTokenUrl,
  type NetworkId,
} from '../config';
import type { Lang, TranslationDict } from '../i18n';
import { getExtrasTranslations } from '../locales/extras';
import { getV11Translations } from '../locales/v11';
import {
  formatSol,
  shortenAddress,
  type ScannedTokenAccount,
} from '../lib/solana';

interface WalletScannerProps {
  t: TranslationDict;
  lang: Lang;
  network: NetworkId;
  addressInput: string;
  onAddressInputChange: (val: string) => void;
  onScan: (addr?: string) => void;
  onLoadDemo: () => void;
  onExitDemo: () => void;
  isScanning: boolean;
  scanError: string | null;
  accounts: ScannedTokenAccount[];
  selectedAddresses: Set<string>;
  onToggleSelect: (address: string) => void;
  onSelectEmptyOnly: () => void;
  onSelectAllUnprotected: () => void;
  onClearSelection: () => void;
  isDemoMode: boolean;
  scannedAddress: string | null;
  connectedAddress: string | null;
  solPriceEur: number;
  customMainnetRpc: string;
  onSaveCustomMainnetRpc: (url: string) => void;
  safetyMode: 'safe' | 'pro';
  onChangeSafetyMode: (mode: 'safe' | 'pro') => void;
  onRevokeApprovals: (targets: ScannedTokenAccount[]) => void;
  isRevoking: boolean;
  revokeError: string | null;
  revokeSuccessSig: string | null;
}

export function WalletScanner({
  t,
  lang,
  network,
  addressInput,
  onAddressInputChange,
  onScan,
  onLoadDemo,
  onExitDemo,
  isScanning,
  scanError,
  accounts,
  selectedAddresses,
  onToggleSelect,
  onSelectEmptyOnly,
  onSelectAllUnprotected,
  onClearSelection,
  isDemoMode,
  scannedAddress,
  connectedAddress,
  solPriceEur,
  customMainnetRpc,
  onSaveCustomMainnetRpc,
  safetyMode,
  onChangeSafetyMode,
  onRevokeApprovals,
  isRevoking,
  revokeError,
  revokeSuccessSig,
}: WalletScannerProps) {
  const extras = getExtrasTranslations(lang);
  const v11 = getV11Translations(lang);
  const [rpcOpen, setRpcOpen] = useState(false);
  const [rpcDraft, setRpcDraft] = useState(customMainnetRpc);
  const [rpcSavedNotice, setRpcSavedNotice] = useState(false);
  const totalLockedLamports = accounts.reduce((sum, a) => sum + a.lamports, 0);
  const totalLockedSol = totalLockedLamports / LAMPORTS_PER_SOL;
  const visibleAccounts =
    safetyMode === 'safe'
      ? accounts.filter((a) => a.isEmpty || a.kind === 'openorders')
      : accounts;
  const hiddenInSafeModeCount =
    safetyMode === 'safe' ? accounts.length - visibleAccounts.length : 0;
  const delegatedAccounts = accounts.filter((a) => Boolean(a.delegate));
  const hasNftAccounts = visibleAccounts.some((a) => a.kind === 'nft');

  const hasNonZeroSelected = accounts.some(
    (a) => selectedAddresses.has(a.address) && !a.isEmpty
  );

  const isConnectedMatch =
    Boolean(connectedAddress) &&
    Boolean(scannedAddress) &&
    connectedAddress === scannedAddress;

  const shareUrl =
    !isDemoMode && connectedAddress
      ? `https://solbura.com/?ref=${encodeURIComponent(connectedAddress)}`
      : 'https://solbura.com';
  const shareOnXText = `Found ${formatSol(totalLockedSol)} SOL locked across ${accounts.length} Solana accounts using @Solbura_ Read-Only Scan (no wallet connect needed).\n\n0% fee · 0-SOL gasless · 0 custom contracts · MIT Open Source\n${shareUrl}`;
  const shareOnXHref = `https://x.com/intent/tweet?text=${encodeURIComponent(shareOnXText)}`;

  return (
    <div className="enterprise-card rounded-3xl p-4 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white sm:text-xl">
            {t.scannerTitle}
          </h2>
          <p className="mt-1 text-sm text-slate-400">{t.scannerDesc}</p>
        </div>

        {isDemoMode ? (
          <button
            type="button"
            onClick={onExitDemo}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-2 text-xs font-bold text-rose-200 transition hover:bg-rose-500/25"
          >
            <X className="h-3.5 w-3.5" />
            {extras.exitDemoButton}
          </button>
        ) : (
          <button
            type="button"
            onClick={onLoadDemo}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#9945FF]/40 bg-[#9945FF]/12 px-3.5 py-2 text-xs font-bold text-purple-200 transition hover:border-[#9945FF]/65 hover:bg-[#9945FF]/22"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#14F195]" />
            {t.tryDemoButton}
          </button>
        )}
      </div>

      {/* Address Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onScan();
        }}
        className="mt-4 flex flex-col gap-2.5 sm:flex-row"
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={addressInput}
            onChange={(e) => onAddressInputChange(e.target.value)}
            placeholder={t.addressPlaceholder}
            className="h-11 w-full rounded-xl border border-white/[0.1] bg-[#090b16] pl-10 pr-4 font-mono text-sm text-slate-100 placeholder:font-sans placeholder:text-slate-500 focus:border-[#14F195]/60 focus:outline-none focus:ring-2 focus:ring-[#14F195]/20"
          />
        </div>
        <button
          type="submit"
          disabled={isScanning}
          className="solana-cta inline-flex h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-extrabold text-[#05060b] disabled:opacity-60"
        >
          {isScanning ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              {t.scanning}
            </>
          ) : (
            t.scanButton
          )}
        </button>
      </form>

      {/* Active mode badge */}
      {(isDemoMode || isConnectedMatch) && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {isDemoMode && (
            <>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-500/15 px-3 py-1 text-[11px] font-bold text-amber-300">
                <Sparkles className="h-3 w-3" />
                {t.demoActiveBadge}
              </span>
              <button
                type="button"
                onClick={onExitDemo}
                className="inline-flex items-center gap-1 rounded-full border border-rose-500/40 bg-rose-500/15 px-3 py-1 text-[11px] font-bold text-rose-200 transition hover:bg-rose-500/25"
              >
                <X className="h-3 w-3" />
                {extras.exitDemoButton}
              </button>
            </>
          )}
          {!isDemoMode && isConnectedMatch && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3 py-1 text-[11px] font-bold text-emerald-300">
              <CheckCircle2 className="h-3 w-3" />
              {t.connectedWalletBadge}: {shortenAddress(connectedAddress!, 5)}
            </span>
          )}
        </div>
      )}

      {/* Optional Mainnet RPC Settings */}
      {network === 'mainnet' && (
        <div className="mt-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setRpcDraft(customMainnetRpc);
                setRpcSavedNotice(false);
                setRpcOpen((prev) => !prev);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 transition hover:text-amber-300"
            >
              <Settings2 className="h-3.5 w-3.5" />
              <span>{t.rpcSettingsToggle}</span>
            </button>
            <span className="font-mono text-[11px] text-slate-500">
              {customMainnetRpc.trim()
                ? t.rpcSettingsUsingCustom
                : t.rpcSettingsUsingProxy}
            </span>
          </div>

          {rpcOpen && (
            <div className="mt-2.5 rounded-2xl border border-slate-800 bg-slate-950/70 p-3.5">
              <label className="block text-xs font-semibold text-slate-300">
                {t.rpcSettingsLabel}
              </label>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                <input
                  type="url"
                  value={rpcDraft}
                  onChange={(e) => {
                    setRpcDraft(e.target.value);
                    setRpcSavedNotice(false);
                  }}
                  placeholder={t.rpcSettingsPlaceholder}
                  className="h-9 flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 font-mono text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500/60 focus:outline-none"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onSaveCustomMainnetRpc(rpcDraft.trim());
                      setRpcSavedNotice(true);
                    }}
                    className="h-9 rounded-lg bg-[#14F195] px-3 text-xs font-extrabold text-[#05060b] transition hover:brightness-110"
                  >
                    {t.rpcSettingsSave}
                  </button>
                  {customMainnetRpc.trim() && (
                    <button
                      type="button"
                      onClick={() => {
                        setRpcDraft('');
                        onSaveCustomMainnetRpc('');
                        setRpcSavedNotice(true);
                      }}
                      className="h-9 rounded-lg border border-slate-700 bg-slate-800 px-3 text-xs font-semibold text-slate-300 transition hover:bg-slate-700"
                    >
                      {t.rpcSettingsReset}
                    </button>
                  )}
                </div>
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
                {t.rpcSettingsHint}
                {rpcSavedNotice && (
                  <span className="ml-2 font-semibold text-emerald-400">
                    {t.rpcSettingsSaved}
                  </span>
                )}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Error */}
      {scanError && (
        <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-red-500/35 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          <AlertTriangle className="h-4 w-4 shrink-0 text-red-400" />
          <span>{scanError}</span>
        </div>
      )}

      {/* Summary & Bulk actions */}
      {accounts.length > 0 && (
        <>
          <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-white/[0.08] bg-[#090b16]/90 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-sm text-slate-300">
              {t.foundSummaryPrefix}{' '}
              <span className="font-mono font-bold text-white">{accounts.length}</span>{' '}
              {t.foundSummaryMid}{' '}
              <span className="font-mono font-bold text-[#14F195]">
                {formatSol(totalLockedSol)} SOL
              </span>{' '}
              <span className="text-slate-400">
                (€{(totalLockedSol * solPriceEur).toFixed(2)})
              </span>{' '}
              {t.foundSummarySuffix}.
            </div>
            <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
              {totalLockedSol > 0 && (
                <a
                  href={shareOnXHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="col-span-2 inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#00D1FF]/35 bg-[#00D1FF]/10 px-2.5 py-2 text-xs font-bold text-cyan-200 transition hover:bg-[#00D1FF]/20 sm:col-span-1 sm:py-1.5"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  <span>Share on X</span>
                </a>
              )}
              <button
                type="button"
                onClick={onSelectEmptyOnly}
                className="rounded-lg border border-[#14F195]/30 bg-[#14F195]/10 px-2.5 py-2 text-xs font-semibold text-[#14F195] transition hover:bg-[#14F195]/20 sm:py-1.5"
              >
                {t.selectEmpty}
              </button>
              <button
                type="button"
                onClick={onSelectAllUnprotected}
                className="rounded-lg border border-[#9945FF]/35 bg-[#9945FF]/12 px-2.5 py-2 text-xs font-semibold text-purple-200 transition hover:bg-[#9945FF]/22 sm:py-1.5"
              >
                {t.selectUnprotected}
              </button>
              <button
                type="button"
                onClick={onClearSelection}
                className="col-span-2 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-2 text-xs font-semibold text-slate-300 transition hover:bg-slate-700 sm:col-span-1 sm:py-1.5"
              >
                {t.clearSelection}
              </button>
            </div>
          </div>

          {/* Active Token Approvals (SPL Revoke Delegates) */}
          {delegatedAccounts.length > 0 ? (
            <div className="mt-4 rounded-2xl border border-amber-500/35 bg-amber-500/8 p-4">
              <div className="flex flex-wrap items-start justify-between gap-2.5">
                <div className="flex items-start gap-2.5">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                  <div>
                    <div className="text-sm font-bold text-amber-200">
                      {v11.revokePanelTitle} ({delegatedAccounts.length})
                    </div>
                    <p className="mt-0.5 text-xs text-amber-100/75">
                      {v11.revokePanelDesc}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onRevokeApprovals(delegatedAccounts)}
                  disabled={isRevoking}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-extrabold text-slate-950 transition hover:bg-amber-400 disabled:opacity-60"
                >
                  {isRevoking ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      {v11.revokingLabel}
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="h-3.5 w-3.5" />
                      {v11.revokeAllButton}
                    </>
                  )}
                </button>
              </div>
              <div className="mt-3 space-y-2">
                {delegatedAccounts.map((acc) => (
                  <div
                    key={`rev-${acc.address}`}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800/80 bg-slate-950/75 px-3 py-2 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 font-semibold text-white">
                        <span>{acc.symbol ?? shortenAddress(acc.mint, 4)}</span>
                        <span className="font-mono text-[11px] font-normal text-amber-300">
                          {v11.allowanceLabel}:{' '}
                          {(acc.delegatedUiAmount ?? 0).toLocaleString('en-US', {
                            maximumFractionDigits: 4,
                          })}
                        </span>
                      </div>
                      <div className="mt-0.5 flex items-center gap-1.5 font-mono text-[11px] text-slate-400">
                        <span>
                          {v11.delegateSpenderLabel}:{' '}
                          {shortenAddress(acc.delegate ?? '', 6)}
                        </span>
                        {!acc.isDemo && acc.delegate && (
                          <a
                            href={getSolscanAccountUrl(acc.delegate, network)}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center text-slate-500 hover:text-amber-300"
                          >
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRevokeApprovals([acc])}
                      disabled={isRevoking}
                      className="rounded-lg border border-amber-500/40 bg-amber-500/15 px-2.5 py-1 text-[11px] font-bold text-amber-200 transition hover:bg-amber-500/25 disabled:opacity-60"
                    >
                      {v11.revokeOneButton}
                    </button>
                  </div>
                ))}
              </div>
              {revokeError && (
                <div className="mt-2.5 flex items-center gap-1.5 text-xs text-red-300">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-red-400" />
                  <span>{revokeError}</span>
                </div>
              )}
            </div>
          ) : (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                {v11.noApprovalsBadge}
              </span>
              {revokeSuccessSig && (
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-300">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {v11.revokeSuccess}
                </span>
              )}
            </div>
          )}

          {/* Safe Mode vs Pro Mode segmented bar */}
          <div className="mt-4 flex flex-col gap-2.5 rounded-2xl border border-slate-800 bg-slate-950/60 p-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="inline-flex rounded-xl border border-slate-800 bg-slate-900/90 p-1">
              <button
                type="button"
                onClick={() => onChangeSafetyMode('safe')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  safetyMode === 'safe'
                    ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                {v11.safeModeLabel}
                <span className="hidden rounded bg-emerald-500/20 px-1.5 py-0.5 text-[9px] sm:inline">
                  {v11.safeModeBadge}
                </span>
              </button>
              <button
                type="button"
                onClick={() => onChangeSafetyMode('pro')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  safetyMode === 'pro'
                    ? 'bg-amber-500/20 text-amber-300 ring-1 ring-amber-500/40'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Flame className="h-3.5 w-3.5" />
                {v11.proModeLabel}
              </button>
            </div>
            <p className="text-[11px] leading-snug text-slate-400 sm:text-right">
              {safetyMode === 'safe' ? v11.safeModeHint : v11.proModeHint}
            </p>
          </div>

          {hiddenInSafeModeCount > 0 && (
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sky-500/25 bg-sky-500/8 px-3.5 py-2 text-xs text-sky-200">
              <span>
                {v11.safeModeHiddenNotice.replace(
                  '{count}',
                  String(hiddenInSafeModeCount)
                )}
              </span>
              <button
                type="button"
                onClick={() => onChangeSafetyMode('pro')}
                className="font-bold text-amber-300 underline decoration-amber-400/50 hover:text-amber-200"
              >
                {v11.switchToProButton}
              </button>
            </div>
          )}

          {/* Non-zero burn warning */}
          {hasNonZeroSelected && (
            <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-orange-500/40 bg-orange-500/10 px-4 py-3 text-xs leading-relaxed text-orange-200">
              <Flame className="mt-0.5 h-4 w-4 shrink-0 text-orange-400" />
              <div>
                <div className="font-bold text-orange-300">{t.burnWarningTitle}</div>
                <div className="mt-0.5">{t.burnWarningBody}</div>
              </div>
            </div>
          )}

          {/* Manual NFT safety hint */}
          {hasNftAccounts && (
            <div className="mt-3 flex items-center gap-2 rounded-xl border border-purple-500/30 bg-purple-950/20 px-3.5 py-2.5 text-xs text-purple-200">
              <Image className="h-4 w-4 shrink-0 text-purple-400" />
              <span>{extras.nftManualHint}</span>
            </div>
          )}

          {/* Mobile native cards (zero horizontal scroll) */}
          <div className="mt-4 space-y-2.5 md:hidden">
            {visibleAccounts.map((acc) => {
              const checked = selectedAddresses.has(acc.address);
              const disabled = Boolean(acc.isFrozen);
              return (
                <div
                  key={`m-${acc.address}`}
                  onClick={() => {
                    if (!disabled) onToggleSelect(acc.address);
                  }}
                  className={`rounded-2xl border p-3.5 transition ${
                    disabled
                      ? 'cursor-not-allowed border-slate-800 bg-slate-950/40 opacity-55'
                      : checked
                        ? 'border-[#14F195]/45 bg-[#14F195]/[0.08] shadow-sm shadow-[#14F195]/10'
                        : 'border-white/[0.08] bg-[#090b16]/80 active:bg-slate-900'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <input
                        type="checkbox"
                        checked={checked && !disabled}
                        disabled={disabled}
                        onChange={() => {}}
                        className="h-4 w-4 shrink-0 rounded border-slate-600 bg-slate-900 accent-[#14F195]"
                      />
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
                          acc.isFrozen
                            ? 'bg-slate-700/40 text-slate-400'
                            : acc.kind === 'nft'
                              ? 'bg-purple-500/15 text-purple-300'
                              : acc.kind === 'openorders'
                                ? 'bg-cyan-500/15 text-cyan-300'
                                : acc.isProtected
                                  ? 'bg-sky-500/15 text-sky-300'
                                  : acc.isEmpty
                                    ? 'bg-emerald-500/15 text-emerald-300'
                                    : 'bg-orange-500/15 text-orange-300'
                        }`}
                      >
                        {acc.isFrozen ? (
                          <Lock className="h-4 w-4" />
                        ) : acc.kind === 'nft' ? (
                          <Image className="h-4 w-4" />
                        ) : acc.kind === 'openorders' ? (
                          <Layers className="h-4 w-4" />
                        ) : acc.isProtected ? (
                          <Shield className="h-4 w-4" />
                        ) : acc.isEmpty ? (
                          <Trash2 className="h-4 w-4" />
                        ) : (
                          <Flame className="h-4 w-4" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-sm font-bold text-white">
                          <span className="truncate">
                            {acc.symbol ?? shortenAddress(acc.mint, 4)}
                          </span>
                          {acc.programId === 'token-2022' && (
                            <span className="shrink-0 rounded bg-purple-500/20 px-1.5 py-0.5 text-[9px] font-semibold text-purple-300">
                              2022
                            </span>
                          )}
                        </div>
                        <div
                          className="notranslate truncate font-mono text-[11px] text-slate-400"
                          translate="no"
                        >
                          {acc.name ?? shortenAddress(acc.mint, 5)}
                        </div>
                      </div>
                    </div>

                    <div className="shrink-0 text-right font-mono">
                      <div className="text-xs font-extrabold text-[#14F195] tabular-nums">
                        {formatSol(acc.lamports, true)} SOL
                      </div>
                      <div className="text-[10px] text-slate-400 tabular-nums">
                        {acc.isEmpty
                          ? '0'
                          : acc.uiAmount.toLocaleString('en-US', {
                              maximumFractionDigits: 4,
                            })}
                      </div>
                    </div>
                  </div>

                  <div className="mt-2.5 flex items-center justify-between gap-2 pl-6">
                    {acc.isFrozen ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-slate-600 bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-slate-300">
                        <Lock className="h-3 w-3" />
                        {t.statusFrozen}
                      </span>
                    ) : acc.kind === 'nft' ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-purple-500/35 bg-purple-500/10 px-2 py-0.5 text-[10px] font-semibold text-purple-300">
                        <Image className="h-3 w-3" />
                        {extras.statusNftBurn}
                      </span>
                    ) : acc.kind === 'openorders' ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-cyan-500/35 bg-cyan-500/10 px-2 py-0.5 text-[10px] font-semibold text-cyan-300">
                        <Layers className="h-3 w-3" />
                        {extras.statusOpenOrders}
                      </span>
                    ) : acc.isProtected ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 text-[10px] font-semibold text-sky-300">
                        <Shield className="h-3 w-3" />
                        {t.statusProtected}
                      </span>
                    ) : acc.isEmpty ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                        {t.statusEmpty}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full border border-orange-500/30 bg-orange-500/10 px-2 py-0.5 text-[10px] font-semibold text-orange-300">
                        {t.statusBurnClose}
                      </span>
                    )}

                    {!acc.isDemo && (
                      <a
                        href={
                          acc.kind === 'openorders'
                            ? getSolscanAccountUrl(acc.address, network)
                            : getSolscanTokenUrl(acc.mint, network)
                        }
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900 px-2 py-1 text-[10px] font-semibold text-slate-400 hover:text-amber-300"
                      >
                        Solscan
                        <ExternalLink className="h-2.5 w-2.5" />
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop token list */}
          <div className="mt-4 hidden overflow-x-auto rounded-2xl border border-slate-800 md:block">
            <table className="w-full min-w-[540px] border-collapse text-left text-sm">
              <thead className="bg-slate-900/90 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="w-10 px-3 py-3"></th>
                  <th className="px-3 py-3">{t.colToken}</th>
                  <th className="px-3 py-3 text-right">{t.colBalance}</th>
                  <th className="px-3 py-3 text-right">{t.colRent}</th>
                  <th className="px-3 py-3 text-right">{t.colStatus}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 bg-slate-950/40">
                {visibleAccounts.map((acc) => {
                  const checked = selectedAddresses.has(acc.address);
                  const disabled = Boolean(acc.isFrozen);
                  return (
                    <tr
                      key={acc.address}
                      onClick={() => {
                        if (!disabled) onToggleSelect(acc.address);
                      }}
                      className={`transition ${
                        disabled
                          ? 'cursor-not-allowed opacity-55'
                          : checked
                            ? 'cursor-pointer bg-[#14F195]/[0.07] hover:bg-[#14F195]/[0.11]'
                            : 'cursor-pointer hover:bg-slate-900/70'
                      } ${acc.isProtected && !disabled ? 'opacity-75' : ''}`}
                    >
                      <td className="px-3 py-3">
                        <input
                          type="checkbox"
                          checked={checked && !disabled}
                          disabled={disabled}
                          onChange={() => {}}
                          className="h-4 w-4 cursor-pointer rounded border-slate-600 bg-slate-900 accent-[#14F195] disabled:cursor-not-allowed"
                        />
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-2">
                          <div
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                              acc.isFrozen
                                ? 'bg-slate-700/40 text-slate-400'
                                : acc.kind === 'nft'
                                  ? 'bg-purple-500/15 text-purple-300'
                                  : acc.kind === 'openorders'
                                    ? 'bg-cyan-500/15 text-cyan-300'
                                    : acc.isProtected
                                      ? 'bg-sky-500/15 text-sky-300'
                                      : acc.isEmpty
                                        ? 'bg-emerald-500/15 text-emerald-300'
                                        : 'bg-orange-500/15 text-orange-300'
                            }`}
                          >
                            {acc.isFrozen ? (
                              <Lock className="h-4 w-4" />
                            ) : acc.kind === 'nft' ? (
                              <Image className="h-4 w-4" />
                            ) : acc.kind === 'openorders' ? (
                              <Layers className="h-4 w-4" />
                            ) : acc.isProtected ? (
                              <Shield className="h-4 w-4" />
                            ) : acc.isEmpty ? (
                              <Trash2 className="h-4 w-4" />
                            ) : (
                              <Flame className="h-4 w-4" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 font-semibold text-white">
                              <span>{acc.symbol ?? shortenAddress(acc.mint, 5)}</span>
                              {acc.programId === 'token-2022' && (
                                <span className="rounded bg-purple-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-purple-300">
                                  {t.statusToken2022}
                                </span>
                              )}
                            </div>
                            <div
                              className="notranslate flex items-center gap-1.5 font-mono text-[11px] text-slate-400"
                              translate="no"
                            >
                              <span className="truncate max-w-[180px]">
                                {acc.name ?? shortenAddress(acc.mint, 6)}
                              </span>
                              {!acc.isDemo && (
                                <a
                                  href={
                                    acc.kind === 'openorders'
                                      ? getSolscanAccountUrl(acc.address, network)
                                      : getSolscanTokenUrl(acc.mint, network)
                                  }
                                  target="_blank"
                                  rel="noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                  className="inline-flex items-center text-slate-500 hover:text-amber-300"
                                  title="View on Solscan"
                                >
                                  <ExternalLink className="h-3 w-3" />
                                </a>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-right font-mono text-xs text-slate-200">
                        {acc.isEmpty
                          ? '0'
                          : acc.uiAmount.toLocaleString('en-US', {
                              maximumFractionDigits: 4,
                            })}
                      </td>
                      <td className="px-3 py-3 text-right font-mono text-xs font-semibold text-[#14F195]">
                        {formatSol(acc.lamports, true)} SOL
                      </td>
                      <td className="px-3 py-3 text-right">
                        {acc.isFrozen ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-slate-600 bg-slate-800 px-2.5 py-0.5 text-[11px] font-semibold text-slate-300">
                            <Lock className="h-3 w-3" />
                            {t.statusFrozen}
                          </span>
                        ) : acc.kind === 'nft' ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-purple-500/35 bg-purple-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-purple-300">
                            <Image className="h-3 w-3" />
                            {extras.statusNftBurn}
                          </span>
                        ) : acc.kind === 'openorders' ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-cyan-500/35 bg-cyan-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-300">
                            <Layers className="h-3 w-3" />
                            {extras.statusOpenOrders}
                          </span>
                        ) : acc.isProtected ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-sky-500/30 bg-sky-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-sky-300">
                            <Shield className="h-3 w-3" />
                            {t.statusProtected}
                          </span>
                        ) : acc.isEmpty ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                            {t.statusEmpty}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full border border-orange-500/30 bg-orange-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-orange-300">
                            {t.statusBurnClose}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Empty state */}
      {!isScanning && accounts.length === 0 && scannedAddress && !scanError && (
        <div className="mt-5 rounded-2xl border border-dashed border-slate-700 bg-slate-950/40 px-4 py-10 text-center text-sm text-slate-400">
          {t.noTokensFound}
        </div>
      )}
    </div>
  );
}
