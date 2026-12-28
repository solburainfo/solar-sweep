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
    <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#060911]/85 backdrop-blur-xl">
      {/* Main single-row bar (never wraps awkwardly on mobile) */}
      <div className="mx-auto flex max-w-7xl flex-nowrap items-center justify-between gap-2 px-3.5 py-2.5 sm:px-6 sm:py-3">
        {/* Left: Brand */}
        <button
          type="button"
          onClick={() => onNavigate('sweep')}
          className="flex min-w-0 shrink-0 items-center gap-2.5 text-left transition hover:opacity-90"
        >
          <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-600 text-slate-950 shadow-lg shadow-amber-500/20 sm:h-10 sm:w-10">
            <Sun className="h-[18px] w-[18px] stroke-[2.5] sm:h-5 sm:w-5" />
            <span
              className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#060911] bg-emerald-400 lg:hidden"
              aria-hidden="true"
            />
          </div>
          <div className="min-w-0">
            <div className="truncate text-sm font-extrabold leading-none tracking-tight text-white sm:text-base">
              {t.brandName}
            </div>
            <div className="mt-0.5 hidden truncate text-[11px] font-medium tracking-wide text-amber-400 sm:block">
              {t.brandTagline}
            </div>
          </div>
        </button>

        {/* Center: Desktop/Tablet Segmented Nav */}
        <nav
          aria-label="Primary"
          className="hidden items-center rounded-xl border border-white/[0.08] bg-slate-950/80 p-1 md:flex"
        >
          <button
            type="button"
            onClick={() => onNavigate('sweep')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              activePage === 'sweep'
                ? 'bg-slate-800/90 text-white shadow-sm ring-1 ring-white/[0.08]'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Zap className="h-3.5 w-3.5 text-amber-400" />
            <span>{v.navSweep}</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('vision')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              activePage === 'vision'
                ? 'bg-amber-500/20 text-amber-300 ring-1 ring-amber-500/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Compass className="h-3.5 w-3.5" />
            <span>{v.navVision}</span>
          </button>
        </nav>

        {/* Right Controls */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
          {/* Network switcher / status */}
          {showDevnetToggle ? (
            <div className="hidden items-center rounded-xl border border-white/[0.08] bg-slate-950/80 p-1 lg:flex">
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
            <div className="hidden h-10 items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3 text-xs font-semibold text-emerald-300 lg:flex">
              <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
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
              className="flex h-9 items-center gap-1 rounded-xl border border-white/[0.08] bg-slate-900/90 px-2.5 text-xs font-bold text-slate-200 transition hover:border-white/15 hover:bg-slate-800 sm:h-10 sm:gap-1.5 sm:px-3"
              aria-label="Select language"
              aria-expanded={langMenuOpen}
            >
              <Globe className="h-3.5 w-3.5 text-slate-400" />
              <span className="notranslate" translate="no">
                {currentLangOption.label}
              </span>
              <ChevronDown className="hidden h-3.5 w-3.5 text-slate-400 sm:block" />
            </button>

            {langMenuOpen && (
              <div
                className="notranslate absolute end-0 mt-2 w-48 overflow-hidden rounded-2xl border border-white/10 bg-[#0D1322] p-1.5 shadow-2xl shadow-black/70 backdrop-blur-xl"
                translate="no"
              >
                <div className="max-h-72 space-y-0.5 overflow-y-auto">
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

      {/* Mobile full-width segmented switcher */}
      <div className="px-3.5 pb-2.5 md:hidden">
        <nav
          aria-label="Mobile navigation"
          className="grid grid-cols-2 gap-1 rounded-xl border border-white/[0.08] bg-slate-950/85 p-1"
        >
          <button
            type="button"
            onClick={() => onNavigate('sweep')}
            className={`flex h-9 items-center justify-center gap-1.5 rounded-lg text-xs font-bold transition ${
              activePage === 'sweep'
                ? 'bg-slate-800 text-white shadow-sm ring-1 ring-white/[0.08]'
                : 'text-slate-400'
            }`}
          >
            <Zap className="h-3.5 w-3.5 text-amber-400" />
            <span>{v.navSweep}</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('vision')}
            className={`flex h-9 items-center justify-center gap-1.5 rounded-lg text-xs font-bold transition ${
              activePage === 'vision'
                ? 'bg-amber-500/20 text-amber-300 ring-1 ring-amber-500/40'
                : 'text-slate-400'
            }`}
          >
            <Compass className="h-3.5 w-3.5" />
            <span>{v.navVision}</span>
          </button>
        </nav>
      </div>

      {/* Compact Devnet-only safety strip (no thick banner cluttering Mainnet mobile view) */}
      {network === 'devnet' && (
        <div className="border-t border-emerald-500/20 bg-emerald-500/5 px-4 py-1.5 text-center text-[11px] font-medium text-emerald-300/90">
          {t.devnetBanner}
        </div>
      )}
    </header>
  );
}
