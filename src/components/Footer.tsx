import {
  ExternalLink,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import {
  TREASURY_ADDRESS,
  getSolscanAccountUrl,
  type NetworkId,
} from '../config';
import type { Lang } from '../i18n';
import { getExtrasTranslations } from '../locales/extras';
import type { AppPage } from './Header';

interface FooterProps {
  lang: Lang;
  network: NetworkId;
  hasStickyMobileBar: boolean;
  onNavigate: (page: AppPage) => void;
  onJumpToDonations: () => void;
}

export function Footer({
  lang,
  network,
  hasStickyMobileBar,
  onNavigate,
  onJumpToDonations,
}: FooterProps) {
  const extras = getExtrasTranslations(lang);

  const handleDonationsClick = () => {
    onNavigate('sweep');
    window.setTimeout(() => {
      onJumpToDonations();
    }, 60);
  };

  return (
    <footer
      className={`mt-10 border-t border-white/[0.08] bg-[#04050a]/90 pt-8 sm:pt-10 ${
        hasStickyMobileBar ? 'pb-28 lg:pb-10' : 'pb-10'
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Enterprise Security & Trust Strip */}
        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-2.5">
          <span className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#14F195]/25 bg-[#14F195]/[0.08] px-3 py-2 text-[11px] font-semibold text-slate-200 sm:justify-start">
            <Lock className="h-3.5 w-3.5 shrink-0 text-[#14F195]" />
            <span className="notranslate truncate" translate="no">
              {extras.footerSslBadge}
            </span>
          </span>
          <span className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#00D1FF]/25 bg-[#00D1FF]/[0.08] px-3 py-2 text-[11px] font-semibold text-slate-200 sm:justify-start">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#00D1FF]" />
            <span className="truncate">{extras.footerNoContractBadge}</span>
          </span>
          <span className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#9945FF]/30 bg-[#9945FF]/[0.1] px-3 py-2 text-[11px] font-semibold text-slate-200 sm:justify-start">
            <KeyRound className="h-3.5 w-3.5 shrink-0 text-[#c084fc]" />
            <span className="truncate">{extras.footerNonCustodialBadge}</span>
          </span>
          <span className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/[0.1] bg-white/[0.04] px-3 py-2 text-[11px] font-semibold text-slate-200 sm:justify-start">
            <EyeOff className="h-3.5 w-3.5 shrink-0 text-slate-300" />
            <span className="truncate">{extras.footerPrivacyBadge}</span>
          </span>
        </div>

        {/* 3-Column Directory */}
        <div className="mt-7 grid gap-8 border-t border-white/[0.06] pt-7 md:grid-cols-12">
          {/* Col 1: Brand & Anti-Phishing */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#9945FF] via-[#00D1FF] to-[#14F195] text-[#05060b]">
                <Sun className="h-4 w-4 stroke-[2.5]" />
              </div>
              <span className="text-sm font-extrabold tracking-tight text-white">
                SOLAR SWEEP
              </span>
              <span
                className="notranslate rounded-md border border-[#9945FF]/35 bg-[#9945FF]/12 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#14F195]"
                translate="no"
              >
                solbura.com
              </span>
            </div>
            <p className="mt-3 max-w-md text-xs leading-relaxed text-slate-300">
              {extras.footerAntiPhishing}
            </p>
            <div className="mt-3.5 flex flex-wrap items-center gap-2">
              <a
                href="mailto:solbura.info@gmail.com"
                className="notranslate inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 font-mono text-xs font-medium text-slate-200 transition hover:border-[#14F195]/40 hover:bg-[#9945FF]/12 hover:text-[#14F195]"
                translate="no"
              >
                <Mail className="h-3.5 w-3.5 text-[#14F195]" />
                <span>solbura.info@gmail.com</span>
              </a>
              <a
                href="https://x.com/Solbura_"
                target="_blank"
                rel="noopener noreferrer"
                className="notranslate inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 font-mono text-xs font-medium text-slate-200 transition hover:border-sky-500/40 hover:bg-sky-500/10 hover:text-sky-200"
                translate="no"
              >
                <span>𝕏 @Solbura_</span>
                <ExternalLink className="h-3 w-3 text-slate-400" />
              </a>
            </div>
          </div>

          {/* Col 2: Verification & Security */}
          <div className="md:col-span-4">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Security &amp; Verification
            </h3>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <a
                  href="https://github.com/solburainfo/solar-sweep"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-slate-300 transition hover:text-white"
                >
                  <span>Open-Source Code (MIT) — GitHub</span>
                  <ExternalLink className="h-3 w-3 text-slate-400" />
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/solburainfo/solar-sweep/blob/main/SECURITY.md"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-slate-300 transition hover:text-white"
                >
                  <span>Security Policy (SECURITY.md)</span>
                  <ExternalLink className="h-3 w-3 text-slate-400" />
                </a>
              </li>
              <li>
                <a
                  href={getSolscanAccountUrl(TREASURY_ADDRESS, network)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-slate-300 transition hover:text-white"
                >
                  <span>Verify Public Treasury (Solscan)</span>
                  <ExternalLink className="h-3 w-3 text-slate-400" />
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/solburainfo/solar-sweep/releases/tag/v1.2.0"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-slate-300 transition hover:text-white"
                >
                  <span>Release v1.2.0</span>
                  <ExternalLink className="h-3 w-3 text-slate-400" />
                </a>
              </li>
            </ul>
          </div>

          {/* Col 3: Project & Transparency */}
          <div className="md:col-span-3">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Project &amp; Legal
            </h3>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('vision')}
                  className="text-left text-slate-300 transition hover:text-white"
                >
                  Vision &amp; 4-Phase Roadmap
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={handleDonationsClick}
                  className="text-left text-slate-300 transition hover:text-white"
                >
                  Multi-Chain Direct Donations
                </button>
              </li>
              <li>
                <a
                  href="https://solbura.com/llms.txt"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-slate-300 transition hover:text-white"
                >
                  <span>AI Summary (llms.txt)</span>
                  <ExternalLink className="h-3 w-3 text-slate-400" />
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/solburainfo/solar-sweep/issues"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-slate-300 transition hover:text-white"
                >
                  <span>Community &amp; Audit Issues</span>
                  <ExternalLink className="h-3 w-3 text-slate-400" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Hairline Legal Bar */}
        <div className="mt-8 flex flex-col gap-2 border-t border-white/[0.06] pt-5 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <div className="shrink-0 font-medium text-slate-300">
            © 2026 Solbura — SOLAR SWEEP • MIT License
          </div>
          <p className="max-w-2xl leading-relaxed sm:text-right">
            {extras.footerLegalLine}
          </p>
        </div>
      </div>
    </footer>
  );
}
