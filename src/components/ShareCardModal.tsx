import { useEffect, useRef, useState } from 'react';
import { X, Download, Share2, ExternalLink, Sun, Copy, Check } from 'lucide-react';
import {
  ANNUAL_KWH_PER_KW,
  CO2_KG_PER_KWH,
  getSolscanTxUrl,
  type NetworkId,
  type ProjectStage,
} from '../config';
import type { Lang, TranslationDict } from '../i18n';
import { getExtrasTranslations } from '../locales/extras';
import { normalizeSocialHandle, type UserProfile } from '../lib/profile';

export interface SweepResult {
  accountsCount: number;
  totalSol: number;
  userSol: number;
  solarSol: number;
  wattsFunded: number;
  splitPercent: number;
  isDemo: boolean;
  txSignatures: string[];
}

interface ShareCardModalProps {
  t: TranslationDict;
  lang: Lang;
  solPriceEur: number;
  projectStage: ProjectStage;
  network: NetworkId;
  result: SweepResult;
  profile?: UserProfile;
  onClose: () => void;
}

export function ShareCardModal({
  t,
  lang,
  solPriceEur,
  projectStage,
  network,
  result,
  profile,
  onClose,
}: ShareCardModalProps) {
  const extras = getExtrasTranslations(lang);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [captionCopied, setCaptionCopied] = useState(false);

  const solarEur = result.solarSol * solPriceEur;
  const annualKwh = (result.wattsFunded / 1000) * ANNUAL_KWH_PER_KW;
  const annualCo2Kg = annualKwh * CO2_KG_PER_KWH;

  const displayUsername = profile?.username.trim() || '';
  const xNorm = profile?.xHandle ? normalizeSocialHandle(profile.xHandle) : '';
  const tkNorm = profile?.tiktokHandle
    ? normalizeSocialHandle(profile.tiktokHandle)
    : '';
  const igNorm = profile?.instagramHandle
    ? normalizeSocialHandle(profile.instagramHandle)
    : '';
  const socialSummaryParts = [
    xNorm ? `X: @${xNorm}` : '',
    tkNorm ? `TikTok: @${tkNorm}` : '',
    igNorm ? `IG: @${igNorm}` : '',
  ].filter(Boolean);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 1200;
    const H = 630;
    canvas.width = W;
    canvas.height = H;

    // Background gradient (Solana obsidian + violet/mint aurora)
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#05060B');
    bg.addColorStop(0.52, '#0D0F1C');
    bg.addColorStop(1, '#071A1C');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle Solana glow circles
    const glow1 = ctx.createRadialGradient(220, 120, 10, 220, 120, 420);
    glow1.addColorStop(0, 'rgba(153, 69, 255, 0.28)');
    glow1.addColorStop(1, 'rgba(153, 69, 255, 0)');
    ctx.fillStyle = glow1;
    ctx.fillRect(0, 0, W, H);

    const glow2 = ctx.createRadialGradient(1000, 520, 10, 1000, 520, 420);
    glow2.addColorStop(0, 'rgba(20, 241, 149, 0.24)');
    glow2.addColorStop(1, 'rgba(20, 241, 149, 0)');
    ctx.fillStyle = glow2;
    ctx.fillRect(0, 0, W, H);

    // Outer border card
    ctx.strokeStyle = 'rgba(153, 69, 255, 0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(36, 36, W - 72, H - 72, 28);
    ctx.stroke();

    // Header badge
    ctx.fillStyle = '#14F195';
    ctx.font = 'bold 24px Inter, Arial, sans-serif';
    ctx.fillText('☀  SOLAR SWEEP  •  DEAD COINS → LIVE WATTS', 84, 112);

    if (result.isDemo) {
      ctx.fillStyle = 'rgba(245, 158, 11, 0.2)';
      ctx.beginPath();
      ctx.roundRect(900, 82, 215, 40, 12);
      ctx.fill();
      ctx.fillStyle = '#FCD34D';
      ctx.font = 'bold 16px Inter, Arial, sans-serif';
      ctx.fillText('DEMO CERTIFICATE', 926, 108);
    } else if (projectStage === 'phase1_launch') {
      ctx.fillStyle = 'rgba(245, 158, 11, 0.22)';
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(772, 82, 344, 40, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FCD34D';
      ctx.font = 'bold 15px Inter, Arial, sans-serif';
      ctx.fillText('⚡ PHASE 1 FOUNDING SUPPORTER', 798, 108);
    } else if (projectStage === 'phase2_pending') {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.18)';
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.5)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(816, 82, 300, 40, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#7DD3FC';
      ctx.font = 'bold 15px Inter, Arial, sans-serif';
      ctx.fillText('PHASE 2 • PENDING PLANT', 844, 108);
    }

    // Headline
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 54px Inter, Arial, sans-serif';
    ctx.fillText(`R.I.P. ${result.accountsCount} dead coins.`, 84, 198);
    ctx.fillStyle = projectStage === 'phase1_launch' ? '#FBBF24' : '#34D399';
    ctx.font = projectStage === 'phase2_pending'
      ? 'bold 34px Inter, Arial, sans-serif'
      : 'bold 42px Inter, Arial, sans-serif';
    const subHeadline =
      projectStage === 'phase1_launch'
        ? `I backed Solar Sweep Phase 1 (€${solarEur.toFixed(2)})!`
        : projectStage === 'phase2_pending'
          ? `€${solarEur.toFixed(2)} for 50 kW Plant (~${result.wattsFunded.toFixed(2)} W pending)`
          : `I just funded ${result.wattsFunded.toFixed(2)} W of solar power!`;
    ctx.fillText(subHeadline, 84, 258);

    if (displayUsername || socialSummaryParts.length > 0) {
      ctx.fillStyle = '#FCD34D';
      ctx.font = '600 22px Inter, Arial, sans-serif';
      const identityLine = [
        displayUsername ? `Supporter: ${displayUsername}` : '',
        ...socialSummaryParts,
      ]
        .filter(Boolean)
        .join('   •   ');
      ctx.fillText(identityLine, 84, 300);
    }

    // Stat boxes
    const stats =
      projectStage === 'phase1_launch'
        ? [
            { label: 'DEAD COINS SWEPT', value: `${result.accountsCount}`, color: '#FBBF24' },
            { label: 'SOL UNLOCKED', value: `${result.totalSol.toFixed(4)}`, color: '#38BDF8' },
            { label: 'PHASE 1 SUPPORT', value: `€${solarEur.toFixed(2)}`, color: '#34D399' },
            { label: 'SUPPORTER STATUS', value: 'FOUNDING', color: '#FCD34D' },
          ]
        : projectStage === 'phase2_pending'
          ? [
              { label: 'DEAD COINS SWEPT', value: `${result.accountsCount}`, color: '#FBBF24' },
              { label: 'SOL UNLOCKED', value: `${result.totalSol.toFixed(4)}`, color: '#38BDF8' },
              { label: 'PLANT FUND (€)', value: `€${solarEur.toFixed(2)}`, color: '#34D399' },
              { label: 'TARGET W (PENDING)', value: `~${result.wattsFunded.toFixed(2)}`, color: '#7DD3FC' },
            ]
          : [
              { label: 'DEAD COINS SWEPT', value: `${result.accountsCount}`, color: '#FBBF24' },
              { label: 'SOL UNLOCKED', value: `${result.totalSol.toFixed(4)}`, color: '#38BDF8' },
              { label: 'SOLAR WATTS FUNDED', value: `${result.wattsFunded.toFixed(2)} W`, color: '#34D399' },
              { label: 'EST. ANNUAL CO₂ SAVED', value: `${annualCo2Kg.toFixed(2)} kg`, color: '#A7F3D0' },
            ];

    stats.forEach((stat, idx) => {
      const boxW = 242;
      const boxH = 148;
      const gap = 22;
      const x = 84 + idx * (boxW + gap);
      const y = 328;

      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(x, y, boxW, boxH, 20);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#94A3B8';
      ctx.font = 'bold 14px Inter, Arial, sans-serif';
      ctx.fillText(stat.label, x + 22, y + 48);

      ctx.fillStyle = stat.color;
      ctx.font = 'bold 34px JetBrains Mono, monospace';
      ctx.fillText(stat.value, x + 22, y + 108);
    });

    // Footer
    ctx.fillStyle = '#94A3B8';
    ctx.font = '500 19px Inter, Arial, sans-serif';
    const footerLine =
      projectStage === 'phase1_launch'
        ? `Phase 1: EU Company & Permits (€6,000) → Phase 2: 50 kW Plant (Pending)   |   Split: ${result.splitPercent}%`
        : projectStage === 'phase2_pending'
          ? `Phase 2: 50 kW Solar Plant Fund (€70,000) • Status: Pending Purchase   |   Split: ${result.splitPercent}%`
          : `Pilot Solar Farm #1 • 50 kW • Croatia   |   Split: ${result.splitPercent}% Solar / ${100 - result.splitPercent}% Back to Wallet`;
    ctx.fillText(footerLine, 84, 548);
  }, [result, projectStage, solarEur, annualCo2Kg, displayUsername, socialSummaryParts.join('|')]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download =
      projectStage === 'phase1_launch'
        ? `solar-sweep-phase1-${result.accountsCount}coins.png`
        : projectStage === 'phase2_pending'
          ? `solar-sweep-phase2-pending.png`
          : `solar-sweep-${result.wattsFunded.toFixed(2)}W.png`;
    a.click();
  };

  const impactCaption =
    projectStage === 'phase1_launch'
      ? `I unlocked ${result.totalSol.toFixed(4)} SOL in trapped rent and backed Solar Sweep Phase 1 (€${solarEur.toFixed(2)} toward EU company & permits for a 50 kW pilot solar plant in Croatia)!`
      : projectStage === 'phase2_pending'
        ? `I unlocked ${result.totalSol.toFixed(4)} SOL in trapped rent and routed €${solarEur.toFixed(2)} toward buying a 50 kW solar plant in Croatia (~${result.wattsFunded.toFixed(2)} W pending)!`
        : `I unlocked ${result.totalSol.toFixed(4)} SOL in trapped rent and routed ${result.splitPercent}% to fund ${result.wattsFunded.toFixed(2)} W of a real 50 kW solar farm in Croatia!`;

  const rawCaption = [
    `R.I.P. ${result.accountsCount} dead Solana coins 💀➡️☀️`,
    displayUsername ? `By: ${displayUsername}` : '',
    impactCaption,
    socialSummaryParts.length > 0 ? socialSummaryParts.join(' | ') : '',
    `Dead Coins → Live Watts #Solana #SolarSweep #CleanEnergy`,
  ]
    .filter(Boolean)
    .join('\n\n');

  const tweetText = encodeURIComponent(rawCaption);
  const tweetUrl = `https://twitter.com/intent/tweet?text=${tweetText}`;

  const handleCopyCaption = async () => {
    try {
      await navigator.clipboard.writeText(rawCaption);
      setCaptionCopied(true);
      setTimeout(() => setCaptionCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-4">
      <div className="relative max-h-[92dvh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-white/10 bg-[#0D1322] p-4 shadow-2xl sm:p-6">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-xl border border-slate-700 bg-slate-800/80 p-2 text-slate-300 transition hover:bg-slate-700 hover:text-white"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-3 pr-10">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-emerald-500 text-slate-950">
            <Sun className="h-6 w-6 stroke-[2.5]" />
          </div>
          <div>
            <h3 className="text-xl font-extrabold text-white">
              {t.shareModalTitle}
            </h3>
            <p className="text-sm text-slate-400">
              {result.isDemo ? t.shareModalSubtitleDemo : t.shareModalSubtitleReal}
            </p>
          </div>
        </div>

        {/* Rendered PNG preview */}
        <div className="mt-5 overflow-hidden rounded-2xl border border-slate-800 bg-slate-950">
          <canvas
            ref={canvasRef}
            className="h-auto w-full block"
          />
        </div>

        {/* Extra breakdown */}
        {projectStage === 'phase1_launch' ? (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <div className="text-[11px] text-slate-400">{t.shareBackToWallet}</div>
              <div className="mt-1 font-mono text-sm font-bold text-sky-300">
                +{result.userSol.toFixed(5)} SOL
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <div className="text-[11px] text-slate-400">{extras.phase1SupportLabel}</div>
              <div className="mt-1 font-mono text-sm font-bold text-emerald-400">
                €{solarEur.toFixed(2)}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <div className="text-[11px] text-slate-400">{extras.activeMilestoneLabel}</div>
              <div className="mt-1 font-mono text-sm font-bold text-amber-300">
                {extras.phase1Badge} (€6k)
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <div className="text-[11px] text-slate-400">{extras.plantStatusLabel}</div>
              <div className="mt-1 font-mono text-xs font-bold text-slate-300">
                {extras.plantStatusPending}
              </div>
            </div>
          </div>
        ) : projectStage === 'phase2_pending' ? (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <div className="text-[11px] text-slate-400">{t.shareBackToWallet}</div>
              <div className="mt-1 font-mono text-sm font-bold text-sky-300">
                +{result.userSol.toFixed(5)} SOL
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <div className="text-[11px] text-slate-400">50 kW Fund (€)</div>
              <div className="mt-1 font-mono text-sm font-bold text-emerald-400">
                €{solarEur.toFixed(2)}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <div className="text-[11px] text-slate-400">{extras.phase2PendingLabel}</div>
              <div className="mt-1 font-mono text-sm font-bold text-amber-300">
                ~{result.wattsFunded.toFixed(2)} W
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <div className="text-[11px] text-slate-400">{extras.plantStatusLabel}</div>
              <div className="mt-1 font-mono text-xs font-bold text-slate-300">
                {extras.plantStatusPending}
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <div className="text-[11px] text-slate-400">{t.shareBackToWallet}</div>
              <div className="mt-1 font-mono text-sm font-bold text-sky-300">
                +{result.userSol.toFixed(5)} SOL
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <div className="text-[11px] text-slate-400">{t.shareStatWatts}</div>
              <div className="mt-1 font-mono text-sm font-bold text-emerald-400">
                {result.wattsFunded.toFixed(2)} W
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <div className="text-[11px] text-slate-400">{t.shareEstKwh}</div>
              <div className="mt-1 font-mono text-sm font-bold text-amber-300">
                {annualKwh.toFixed(2)} kWh
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <div className="text-[11px] text-slate-400">{t.shareStatCo2}</div>
              <div className="mt-1 font-mono text-sm font-bold text-emerald-300">
                {annualCo2Kg.toFixed(2)} kg
              </div>
            </div>
          </div>
        )}

        {result.txSignatures.length > 0 && (
          <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-xs">
            <div className="font-semibold text-slate-300">{t.shareTxLinks}</div>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {result.txSignatures.map((sig, i) => (
                <a
                  key={sig}
                  href={getSolscanTxUrl(sig, network)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-mono text-[11px] text-emerald-300 hover:bg-emerald-500/20"
                >
                  TX #{i + 1}
                  <ExternalLink className="h-3 w-3" />
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end sm:gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="h-10 w-full rounded-xl border border-slate-700 bg-slate-800 px-4 text-sm font-semibold text-slate-200 transition hover:bg-slate-700 sm:w-auto"
          >
            {t.shareClose}
          </button>
          <button
            type="button"
            onClick={handleCopyCaption}
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-pink-500/40 bg-pink-500/15 px-4 text-sm font-bold text-pink-200 transition hover:bg-pink-500/25 sm:w-auto"
          >
            {captionCopied ? (
              <>
                <Check className="h-4 w-4 text-emerald-300" />
                {t.shareCaptionCopied}
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                {t.shareCopyCaption}
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/15 px-4 text-sm font-bold text-amber-300 transition hover:bg-amber-500/25 sm:w-auto"
          >
            <Download className="h-4 w-4" />
            {t.shareDownload}
          </button>
          <a
            href={tweetUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-white px-4 text-sm font-bold text-slate-950 transition hover:bg-slate-200 sm:w-auto"
          >
            <Share2 className="h-4 w-4" />
            {t.shareOnX}
          </a>
        </div>
      </div>
    </div>
  );
}
