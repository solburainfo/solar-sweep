import { useEffect, useRef, useState } from 'react';
import {
  Sun,
  Globe,
  ShieldAlert,
  FlaskConical,
  ChevronDown,
  Check,
  Zap,
  Compass,
} from 'lucide-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import type { NetworkId } from '../config';
import {
  SUPPORTED_LANGUAGES,
  type Lang,
  type TranslationDict,
} from '../i18n';
import { getVisionTranslations } from '../locales/vision';

export type AppPage = 'sweep' | 'vision';

interface HeaderProps {
  t: TranslationDict;
  lang: Lang;
  onChangeLang: (lang: Lang) => void;
  network: NetworkId;
  onChangeNetwork: (net: NetworkId) => void;
  activePage: AppPage;
  onNavigate: (page: AppPage) => void;
  showDevnetToggle?: boolean;
}

export function Header({
  t,
  lang,
  onChangeLang,
  network,
  onChangeNetwork,
  activePage,
  onNavigate,
  showDevnetToggle = false,
}: HeaderProps) {
  const v = getVisionTranslations(lang);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setLangMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLangMenuOpen(false);
    };
    document.addEventListener('mousedown', onClickOutside);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const currentLangOption =
    SUPPORTED_LANGUAGES.find((l) => l.code === lang) ?? SUPPORTED_LANGUAGES[0];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#090D16]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand + Page Switcher */}
        <div className="flex flex-wrap items-center gap-3 sm:gap-5">
          <button
            type="button"
            onClick={() => onNavigate('sweep')}
            className="flex items-center gap-3 text-left transition hover:opacity-90"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-600 text-slate-950 shadow-lg shadow-amber-500/20">
              <Sun className="h-5 w-5 stroke-[2.5]" />
            </div>
            <div>
              <div className="text-base font-extrabold tracking-tight text-white leading-none">
                {t.brandName}
              </div>
              <div className="mt-0.5 text-[11px] font-medium tracking-wide text-amber-400">
                {t.brandTagline}
              </div>
            </div>
          </button>

          <nav
            aria-label="Primary"
            className="flex items-center rounded-xl border border-slate-800 bg-slate-900/90 p-1"
          >
            <button
              type="button"
              onClick={() => onNavigate('sweep')}
              className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                activePage === 'sweep'
                  ? 'bg-slate-800 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Zap className="h-3.5 w-3.5 text-amber-400" />
              <span>{v.navSweep}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('vision')}
              className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                activePage === 'vision'
                  ? 'bg-amber-500/20 text-amber-300 ring-1 ring-amber-500/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Compass className="h-3.5 w-3.5" />
              <span>{v.navVision}</span>
            </button>
          </nav>
        </div>

        {/* Right Controls */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          {/* Network switcher (Devnet hidden in production unless ?devnet=1) */}
          {showDevnetToggle ? (
            <div className="flex items-center rounded-xl border border-slate-800 bg-slate-900/90 p-1">
              <button
                type="button"
                onClick={() => onChangeNetwork('devnet')}
                className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                  network === 'devnet'
                    ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <FlaskConical className="h-3.5 w-3.5" />
                <span>{t.navDevnet}</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeNetwork('mainnet')}
                className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                  network === 'mainnet'
                    ? 'bg-amber-500/20 text-amber-300 ring-1 ring-amber-500/40'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <ShieldAlert className="h-3.5 w-3.5" />
                <span>{t.navMainnet}</span>
              </button>
            </div>
          ) : (
            <div className="flex h-10 items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 text-xs font-semibold text-emerald-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              <span className="notranslate" translate="no">
                {t.navMainnet}
              </span>
            </div>
          )}

          {/* 15-Language Dropdown */}
          <div ref={menuRef} className="relative">
            <button
              type="button"
              onClick={() => setLangMenuOpen((prev) => !prev)}
              className="flex h-10 items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/90 px-3 text-xs font-bold text-slate-200 transition hover:border-slate-700 hover:bg-slate-800"
              aria-label="Select language"
              aria-expanded={langMenuOpen}
            >
              <Globe className="h-3.5 w-3.5 text-slate-400" />
              <span className="notranslate" translate="no">
                {currentLangOption.label}
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
            </button>

            {langMenuOpen && (
              <div
                className="notranslate absolute end-0 mt-2 w-48 overflow-hidden rounded-2xl border border-slate-700 bg-[#0F1626] p-1.5 shadow-2xl shadow-black/60"
                translate="no"
              >
                <div className="max-h-72 overflow-y-auto space-y-0.5">
                  {SUPPORTED_LANGUAGES.map((opt) => {
                    const active = opt.code === lang;
                    return (
                      <button
                        key={opt.code}
                        type="button"
                        onClick={() => {
                          onChangeLang(opt.code);
                          setLangMenuOpen(false);
                        }}
                        className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition ${
                          active
                            ? 'bg-amber-500/15 font-bold text-amber-300'
                            : 'font-medium text-slate-200 hover:bg-slate-800'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="w-6 font-mono text-[11px] text-slate-400">
                            {opt.label}
                          </span>
                          <span>{opt.nativeName}</span>
                        </div>
                        {active && <Check className="h-3.5 w-3.5 text-amber-300" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Wallet Multi Button */}
          <WalletMultiButton />
        </div>
      </div>

      {/* Network status banner */}
      {network === 'mainnet' ? (
        <div className="border-t border-amber-500/30 bg-amber-500/10 px-4 py-2 text-center text-xs font-medium text-amber-200">
          {t.mainnetWarning}
        </div>
      ) : (
        <div className="border-t border-emerald-500/20 bg-emerald-500/5 px-4 py-1.5 text-center text-xs font-medium text-emerald-300/90">
          {t.devnetBanner}
        </div>
      )}
    </header>
  );
}
