import { useState } from 'react';
import {
  Gift,
  ChevronDown,
  ChevronUp,
  Copy,
  Check,
  X,
  AlertTriangle,
  QrCode,
} from 'lucide-react';
import { REFERRAL_MAX_EUR, REFERRAL_PERCENT, TREASURY_ADDRESS } from '../config';
import type { TranslationDict } from '../i18n';
import { isValidSolanaAddress, shortenAddress } from '../lib/solana';

interface ReferralCardProps {
  t: TranslationDict;
  connectedAddress: string | null;
  referrerAddress: string;
  onChangeReferrer: (addr: string) => void;
  onOpenReferralCard: (link: string, address: string) => void;
}

export function ReferralCard({
  t,
  connectedAddress,
  referrerAddress,
  onChangeReferrer,
  onOpenReferralCard,
}: ReferralCardProps) {
  const [open, setOpen] = useState(false);
  const [manualMyAddr, setManualMyAddr] = useState('');
  const [refDraft, setRefDraft] = useState(referrerAddress);
  const [copied, setCopied] = useState(false);

  const myRefAddress =
    connectedAddress ||
    (isValidSolanaAddress(manualMyAddr) ? manualMyAddr.trim() : '');
  const myRefLink =
    myRefAddress && typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}?ref=${myRefAddress}`
      : '';

  const trimmedStoredRef = referrerAddress.trim();
  const isSelfReferral =
    Boolean(trimmedStoredRef) &&
    Boolean(connectedAddress) &&
    trimmedStoredRef === connectedAddress;
  const isTreasuryReferral =
    Boolean(trimmedStoredRef) && trimmedStoredRef === TREASURY_ADDRESS;
  const isValidActiveRef =
    Boolean(trimmedStoredRef) &&
    isValidSolanaAddress(trimmedStoredRef) &&
    !isSelfReferral &&
    !isTreasuryReferral;

  const handleCopyMyLink = async () => {
    if (!myRefLink) return;
    try {
      await navigator.clipboard.writeText(myRefLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleApplyRef = () => {
    const cleaned = refDraft.trim();
    if (!cleaned) {
      onChangeReferrer('');
      return;
    }
    onChangeReferrer(cleaned);
  };

  return (
    <div className="rounded-3xl border border-slate-800 bg-[#0D1322] p-5 shadow-xl shadow-black/25">
      <button
        type="button"
        onClick={() => {
          setRefDraft(referrerAddress);
          setOpen((prev) => !prev);
        }}
        className="flex w-full items-center justify-between gap-2 text-left"
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-300">
            <Gift className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="truncate text-sm font-bold text-white">
                {t.referralTitle}
              </h2>
              <span className="shrink-0 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                {REFERRAL_PERCENT}% • max €{REFERRAL_MAX_EUR}
              </span>
            </div>
            <p className="truncate text-[11px] text-slate-400">
              {isValidActiveRef
                ? `${t.referralActiveShort}: ${shortenAddress(trimmedStoredRef, 4)}`
                : t.referralSubtitle}
            </p>
          </div>
        </div>
        {open ? (
          <ChevronUp className="h-4 w-4 shrink-0 text-slate-400" />
        ) : (
          <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
        )}
      </button>

      {open && (
        <div className="mt-4 space-y-4">
          {/* Section A: Generate your referral link */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-3.5">
            <div className="text-[11px] font-bold text-slate-200">
              {t.referralYourLinkLabel}
            </div>
            <p className="mt-0.5 text-[11px] leading-relaxed text-slate-400">
              {t.referralYourLinkDesc}
            </p>

            {!connectedAddress && (
              <input
                type="text"
                value={manualMyAddr}
                onChange={(e) => setManualMyAddr(e.target.value)}
                placeholder={t.referralMyAddrPlaceholder}
                className="mt-2 h-9 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 font-mono text-xs text-slate-100 placeholder:font-sans placeholder:text-slate-500 focus:border-amber-500/60 focus:outline-none"
              />
            )}

            {myRefLink ? (
              <div className="mt-2 space-y-2">
                <div className="flex items-center gap-2">
                  <div
                    className="notranslate min-w-0 flex-1 truncate rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 font-mono text-[11px] text-amber-300"
                    translate="no"
                  >
                    {myRefLink}
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyMyLink}
                    className="inline-flex h-9 shrink-0 items-center gap-1 rounded-xl bg-amber-500 px-3 text-xs font-bold text-slate-950 transition hover:bg-amber-400"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        {t.copied}
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        {t.copy}
                      </>
                    )}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenReferralCard(myRefLink, myRefAddress)}
                  className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-xl border border-amber-500/35 bg-amber-500/10 px-3 text-xs font-bold text-amber-300 transition hover:bg-amber-500/20"
                >
                  <QrCode className="h-3.5 w-3.5" />
                  <span>{t.referralPngBtn}</span>
                </button>
              </div>
            ) : (
              <div className="mt-2 text-[11px] text-slate-500">
                {t.referralConnectHint}
              </div>
            )}
          </div>

          {/* Section B: Active / manual referral code */}
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-300">
              {t.referralCodeInputLabel}
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={refDraft}
                onChange={(e) => setRefDraft(e.target.value)}
                placeholder={t.referralCodePlaceholder}
                className="h-9 min-w-0 flex-1 rounded-xl border border-slate-700/80 bg-slate-950/80 px-3 font-mono text-xs text-slate-100 placeholder:font-sans placeholder:text-slate-500 focus:border-amber-500/60 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleApplyRef}
                className="h-9 rounded-xl border border-slate-700 bg-slate-800 px-3 text-xs font-bold text-white transition hover:bg-slate-700"
              >
                {t.referralApplyBtn}
              </button>
              {trimmedStoredRef && (
                <button
                  type="button"
                  onClick={() => {
                    setRefDraft('');
                    onChangeReferrer('');
                  }}
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-800 bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-white"
                  aria-label="Clear referral"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {isSelfReferral && (
              <div className="mt-2 flex items-center gap-1.5 text-[11px] text-amber-300">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                <span>{t.referralSelfError}</span>
              </div>
            )}

            {isValidActiveRef && (
              <div className="mt-2 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1.5 text-[11px] text-emerald-300">
                {t.referralActiveBadge}:{' '}
                <span className="font-mono font-bold">
                  {shortenAddress(trimmedStoredRef, 6)}
                </span>
              </div>
            )}

            {trimmedStoredRef && !isValidSolanaAddress(trimmedStoredRef) && (
              <div className="mt-2 text-[11px] text-red-300">
                {t.invalidAddressError}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
