import { useMemo, useState } from 'react';
import { Check, Copy, ExternalLink, Smartphone } from 'lucide-react';
import type { Lang } from '../i18n';
import {
  getPhantomBrowseUrl,
  getSolflareBrowseUrl,
  isExternalMobileBrowser,
} from '../lib/mobileWallet';

interface CopyDict {
  title: string;
  desc: string;
  openPhantom: string;
  openSolflare: string;
  copyLink: string;
  copied: string;
}

const EN: CopyDict = {
  title: 'Express Mobile Connect',
  desc: 'On Chrome/Safari mobile, open directly in Phantom or Solflare for instant 1-tap connect (no waiting).',
  openPhantom: 'Open in Phantom',
  openSolflare: 'Open in Solflare',
  copyLink: 'Copy link for Backpack / OKX',
  copied: 'Link copied!',
};

const HR: CopyDict = {
  title: 'Brzo spajanje na mobitelu',
  desc: 'U običnom Chromeu/Safariju spajanje zna zapeti — otvori direktno u Phantomu ili Solflareu za trenutno spajanje (0,2 s).',
  openPhantom: 'Otvori u Phantom',
  openSolflare: 'Otvori u Solflare',
  copyLink: 'Kopiraj link za Backpack / OKX',
  copied: 'Link kopiran!',
};

const DE: CopyDict = {
  title: 'Schnellverbindung Mobil',
  desc: 'Direkt in Phantom oder Solflare öffnen für sofortige 1-Tipp-Verbindung ohne Wartezeit.',
  openPhantom: 'In Phantom öffnen',
  openSolflare: 'In Solflare öffnen',
  copyLink: 'Link für Backpack / OKX kopieren',
  copied: 'Link kopiert!',
};

const ES: CopyDict = {
  title: 'Conexión móvil rápida',
  desc: 'Abre directamente en Phantom o Solflare para conectar en 1 toque sin esperas.',
  openPhantom: 'Abrir en Phantom',
  openSolflare: 'Abrir en Solflare',
  copyLink: 'Copiar enlace para Backpack / OKX',
  copied: '¡Enlace copiado!',
};

const FR: CopyDict = {
  title: 'Connexion mobile express',
  desc: 'Ouvrez directement dans Phantom ou Solflare pour une connexion instantanée en 1 geste.',
  openPhantom: 'Ouvrir dans Phantom',
  openSolflare: 'Ouvrir dans Solflare',
  copyLink: 'Copier le lien (Backpack / OKX)',
  copied: 'Lien copié !',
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
  const phantomUrl = getPhantomBrowseUrl(currentUrl);
  const solflareUrl = getSolflareBrowseUrl(currentUrl);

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

      <div className="mt-3 grid grid-cols-2 gap-2">
        <a
          href={phantomUrl}
          className="inline-flex h-10 min-w-0 items-center justify-center gap-1.5 rounded-xl border border-[#9945FF]/55 bg-[#9945FF]/25 px-2.5 text-xs font-extrabold text-white transition hover:bg-[#9945FF]/35"
        >
          <span className="truncate">{c.openPhantom}</span>
          <ExternalLink className="h-3.5 w-3.5 shrink-0 text-purple-200" />
        </a>
        <a
          href={solflareUrl}
          className="inline-flex h-10 min-w-0 items-center justify-center gap-1.5 rounded-xl border border-[#14F195]/45 bg-[#14F195]/15 px-2.5 text-xs font-extrabold text-[#14F195] transition hover:bg-[#14F195]/25"
        >
          <span className="truncate">{c.openSolflare}</span>
          <ExternalLink className="h-3.5 w-3.5 shrink-0" />
        </a>
      </div>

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
            <Copy className="h-3.5 w-3.5" />
            <span className="truncate">{c.copyLink}</span>
          </>
        )}
      </button>
    </div>
  );
}
