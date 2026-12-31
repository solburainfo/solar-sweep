import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  Smartphone,
  X,
} from 'lucide-react';
import type { Lang } from '../i18n';
import {
  getMobileWalletDeepLinks,
  isExternalMobileBrowser,
} from '../lib/mobileWallet';

interface CopyDict {
  title: string;
  desc: string;
  moreWallets: string;
  fewerWallets: string;
  copyLink: string;
  copied: string;
  mwaFallback: string;
}

const EN: CopyDict = {
  title: 'Express Mobile Connect',
  desc: 'Open directly in your Solana wallet app for instant 1-tap connect (0.2s, zero waiting).',
  moreWallets: 'More wallets',
  fewerWallets: 'Fewer wallets',
  copyLink: 'Copy link for Jupiter Mobile / Exodus / others',
  copied: 'Link copied!',
  mwaFallback: 'Or use standard Mobile Wallet Adapter (slower in Chrome)',
};

const HR: CopyDict = {
  title: 'Brzo spajanje na mobitelu',
  desc: 'Otvori direktno u svom Solana novčaniku za trenutno spajanje (0,2 s) bez čekanja.',
  moreWallets: 'Više novčanika',
  fewerWallets: 'Manje novčanika',
  copyLink: 'Kopiraj link za Jupiter Mobile / Exodus / ostale',
  copied: 'Link kopiran!',
  mwaFallback: 'Ili koristi standardni MWA (sporije u Chromeu)',
};

const DE: CopyDict = {
  title: 'Schnellverbindung Mobil',
  desc: 'Direkt in deiner Solana-Wallet öffnen für sofortige 1-Tipp-Verbindung ohne Wartezeit.',
  moreWallets: 'Weitere Wallets',
  fewerWallets: 'Weniger Wallets',
  copyLink: 'Link für Jupiter Mobile / Exodus / andere kopieren',
  copied: 'Link kopiert!',
  mwaFallback: 'Oder Standard-Mobile-Wallet-Adapter nutzen',
};

const ES: CopyDict = {
  title: 'Conexión móvil rápida',
  desc: 'Abre directamente en tu wallet de Solana para conectar en 1 toque sin esperas.',
  moreWallets: 'Más wallets',
  fewerWallets: 'Menos wallets',
  copyLink: 'Copiar enlace para Jupiter Mobile / Exodus / otras',
  copied: '¡Enlace copiado!',
  mwaFallback: 'O usar Mobile Wallet Adapter estándar',
};

const FR: CopyDict = {
  title: 'Connexion mobile express',
  desc: 'Ouvrez directement dans votre wallet Solana pour une connexion instantanée en 1 geste.',
  moreWallets: 'Plus de wallets',
  fewerWallets: 'Moins de wallets',
  copyLink: 'Copier le lien (Jupiter Mobile / Exodus / autres)',
  copied: 'Lien copié !',
  mwaFallback: 'Ou utiliser Mobile Wallet Adapter standard',
};

const DICT: Partial<Record<Lang, CopyDict>> = {
  en: EN,
  hr: HR,
  de: DE,
  es: ES,
  fr: FR,
};

interface MobileWalletConnectBarProps {
  lang: Lang;
  compact?: boolean;
  forceShow?: boolean;
}

export function MobileWalletConnectBar({
  lang,
  compact = false,
  forceShow = false,
}: MobileWalletConnectBarProps) {
  const [copied, setCopied] = useState(false);
  const [showAll, setShowAll] = useState(!compact);
  const visible = useMemo(
    () => forceShow || isExternalMobileBrowser(),
    [forceShow]
  );

  if (!visible) return null;

  const c = DICT[lang] ?? EN;
  const currentUrl =
    typeof window !== 'undefined' && window.location?.href
      ? window.location.href
      : 'https://solbura.com/';
  const allWallets = getMobileWalletDeepLinks(currentUrl);
  const shownWallets = showAll ? allWallets : allWallets.slice(0, 4);
  const hiddenCount = Math.max(0, allWallets.length - 4);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div
      className={`min-w-0 max-w-full rounded-2xl border border-[#9945FF]/35 bg-gradient-to-br from-[#9945FF]/12 via-[#090b16] to-[#14F195]/[0.08] ${
        compact ? 'mt-3 p-3' : 'p-3.5 sm:p-4'
      }`}
    >
      <div className="flex items-start gap-2.5">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#9945FF]/20 text-purple-200">
          <Smartphone className="h-4 w-4 text-[#14F195]" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-xs font-extrabold text-white">{c.title}</div>
          <p className="mt-0.5 break-words text-[11px] leading-snug text-slate-300">
            {c.desc}
          </p>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-1.5">
        {shownWallets.map((wallet, idx) => {
          const isLastOdd =
            shownWallets.length % 2 === 1 && idx === shownWallets.length - 1;
          return (
            <a
              key={wallet.id}
              href={wallet.href}
              className={`inline-flex h-9 min-w-0 items-center justify-center gap-1.5 rounded-xl border px-2.5 text-xs font-bold transition ${wallet.accentClass} ${
                isLastOdd ? 'col-span-2' : ''
              }`}
            >
              <span className="truncate">{wallet.name}</span>
              <ExternalLink className="h-3 w-3 shrink-0 opacity-80" />
            </a>
          );
        })}
      </div>

      {compact && hiddenCount > 0 && (
        <button
          type="button"
          onClick={() => setShowAll((prev) => !prev)}
          className="mt-1.5 inline-flex h-8 w-full items-center justify-center gap-1 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 text-[11px] font-semibold text-slate-300 transition hover:bg-white/[0.07]"
        >
          <span>
            {showAll ? c.fewerWallets : `${c.moreWallets} (+${hiddenCount})`}
          </span>
          {showAll ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )}
        </button>
      )}

      <button
        type="button"
        onClick={handleCopy}
        className="mt-2 inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#090b16]/80 px-3 text-[11px] font-semibold text-slate-300 transition hover:border-white/20 hover:text-white"
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-[#14F195]" />
            <span className="text-[#14F195]">{c.copied}</span>
          </>
        ) : (
          <>
            <Copy className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{c.copyLink}</span>
          </>
        )}
      </button>
    </div>
  );
}

interface MobileWalletConnectModalProps {
  open: boolean;
  lang: Lang;
  onClose: () => void;
  onFallbackMwa: () => void;
}

export function MobileWalletConnectModal({
  open,
  lang,
  onClose,
  onFallbackMwa,
}: MobileWalletConnectModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const c = DICT[lang] ?? EN;
  const currentUrl =
    typeof window !== 'undefined' && window.location?.href
      ? window.location.href
      : 'https://solbura.com/';
  const allWallets = getMobileWalletDeepLinks(currentUrl);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-3 backdrop-blur-sm sm:items-center"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={c.title}
    >
      <div
        className="w-full max-w-md rounded-3xl border border-[#9945FF]/40 bg-[#080a14] p-4 shadow-2xl shadow-black/90"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#9945FF]/20 text-purple-200">
              <Smartphone className="h-4 w-4 text-[#14F195]" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-extrabold text-white">{c.title}</div>
              <p className="mt-0.5 text-xs leading-snug text-slate-300">
                {c.desc}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-slate-300 transition hover:bg-white/[0.1] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          {allWallets.map((wallet, idx) => {
            const isLastOdd =
              allWallets.length % 2 === 1 && idx === allWallets.length - 1;
            return (
              <a
                key={wallet.id}
                href={wallet.href}
                className={`inline-flex h-10 min-w-0 items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition ${wallet.accentClass} ${
                  isLastOdd ? 'col-span-2' : ''
                }`}
              >
                <span className="truncate">{wallet.name}</span>
                <ExternalLink className="h-3 w-3 shrink-0 opacity-80" />
              </a>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="mt-2.5 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-xl border border-white/[0.1] bg-[#090b16] px-3 text-xs font-semibold text-slate-200 transition hover:border-white/20 hover:text-white"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-[#14F195]" />
              <span className="text-[#14F195]">{c.copied}</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{c.copyLink}</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onFallbackMwa}
          className="mt-2.5 w-full py-1.5 text-center text-[11px] text-slate-400 underline decoration-slate-600 transition hover:text-slate-200"
        >
          {c.mwaFallback}
        </button>
      </div>
    </div>
  );
}
