import { useEffect, useRef, useState } from 'react';
import { X, Download, Share2, Copy, Check, QrCode } from 'lucide-react';
import QRCode from 'qrcode';
import type { TranslationDict } from '../i18n';
import { normalizeSocialHandle, type UserProfile } from '../lib/profile';
import { shortenAddress } from '../lib/solana';

interface ReferralShareModalProps {
  t: TranslationDict;
  referralLink: string;
  referralAddress: string;
  profile?: UserProfile;
  onClose: () => void;
}

export function ReferralShareModal({
  t,
  referralLink,
  referralAddress,
  profile,
  onClose,
}: ReferralShareModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [captionCopied, setCaptionCopied] = useState(false);

  const displayUsername = profile?.username.trim() || '';
  const xNorm = profile?.xHandle ? normalizeSocialHandle(profile.xHandle) : '';
  const tkNorm = profile?.tiktokHandle
    ? normalizeSocialHandle(profile.tiktokHandle)
    : '';
  const igNorm = profile?.instagramHandle
    ? normalizeSocialHandle(profile.instagramHandle)
    : '';
  const socialParts = [
    xNorm ? `X: @${xNorm}` : '',
    tkNorm ? `TikTok: @${tkNorm}` : '',
    igNorm ? `IG: @${igNorm}` : '',
  ].filter(Boolean);
  const socialKey = socialParts.join('|');

  useEffect(() => {
    let cancelled = false;
    const render = async () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const W = 1200;
      const H = 630;
      canvas.width = W;
      canvas.height = H;

      // Dark solar-punk gradient background
      const bg = ctx.createLinearGradient(0, 0, W, H);
      bg.addColorStop(0, '#090D16');
      bg.addColorStop(0.55, '#111827');
      bg.addColorStop(1, '#052E2B');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Ambient solar glows
      const glow1 = ctx.createRadialGradient(200, 120, 10, 200, 120, 380);
      glow1.addColorStop(0, 'rgba(245, 158, 11, 0.28)');
      glow1.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.fillStyle = glow1;
      ctx.fillRect(0, 0, W, H);

      const glow2 = ctx.createRadialGradient(980, 500, 10, 980, 500, 360);
      glow2.addColorStop(0, 'rgba(16, 185, 129, 0.28)');
      glow2.addColorStop(1, 'rgba(16, 185, 129, 0)');
      ctx.fillStyle = glow2;
      ctx.fillRect(0, 0, W, H);

      // Outer border
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.4)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(36, 36, W - 72, H - 72, 28);
      ctx.stroke();

      // Brand header
      ctx.fillStyle = '#F59E0B';
      ctx.font = 'bold 24px Inter, Arial, sans-serif';
      ctx.fillText('☀  SOLAR SWEEP  •  DEAD COINS → LIVE WATTS', 80, 108);

      // Left promo headline
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 54px Inter, Arial, sans-serif';
      ctx.fillText('Got dead Solana', 80, 198);
      ctx.fillText('meme coins?', 80, 260);

      ctx.fillStyle = '#34D399';
      ctx.font = 'bold 34px Inter, Arial, sans-serif';
      ctx.fillText('Unlock trapped SOL in 1 click!', 80, 318);

      // 2 clean highlight badges
      const badges = [
        { text: '⚡  Gasless — works even with 0 SOL', color: '#34D399' },
        { text: '☀  Powers real 50 kW Solar Farm #1 (HR)', color: '#FBBF24' },
      ];

      badges.forEach((b, idx) => {
        const y = 376 + idx * 60;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(80, y, 640, 46, 12);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = b.color;
        ctx.font = '600 20px Inter, Arial, sans-serif';
        ctx.fillText(b.text, 100, y + 30);
      });

      // Inviter footer line
      const inviterLine = displayUsername
        ? `Invited by ${displayUsername}`
        : `Ref: ${shortenAddress(referralAddress, 6)}`;
      ctx.fillStyle = '#FCD34D';
      ctx.font = 'bold 20px Inter, Arial, sans-serif';
      ctx.fillText(inviterLine, 80, 548);

      ctx.fillStyle = '#94A3B8';
      ctx.font = '500 18px JetBrains Mono, monospace';
      const subLine =
        socialParts.length > 0
          ? socialParts.join('  •  ')
          : `Ref Code: ${shortenAddress(referralAddress, 8)}`;
      ctx.fillText(subLine, 80, 578);

      // Right panel QR card
      const qrCardX = 776;
      const qrCardY = 128;
      const qrCardW = 344;
      const qrCardH = 408;

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.roundRect(qrCardX, qrCardY, qrCardW, qrCardH, 26);
      ctx.fill();

      try {
        const qrDataUrl = await QRCode.toDataURL(referralLink, {
          width: 300,
          margin: 1,
          errorCorrectionLevel: 'M',
          color: { dark: '#090D16', light: '#FFFFFF' },
        });
        if (cancelled) return;
        const img = new Image();
        await new Promise<void>((resolve, reject) => {
          img.onload = () => resolve();
          img.onerror = () => reject(new Error('QR image load failed'));
          img.src = qrDataUrl;
        });
        if (cancelled) return;
        ctx.drawImage(img, qrCardX + 22, qrCardY + 22, 300, 300);
      } catch {
        // Fallback text if QR generation fails
        ctx.fillStyle = '#090D16';
        ctx.font = 'bold 22px Inter, Arial, sans-serif';
        ctx.fillText('QR UNAVAILABLE', qrCardX + 75, qrCardY + 180);
      }

      // QR caption
      ctx.fillStyle = '#090D16';
      ctx.font = 'bold 24px Inter, Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SCAN TO SWEEP', qrCardX + qrCardW / 2, qrCardY + 356);
      ctx.fillStyle = '#475569';
      ctx.font = '600 15px JetBrains Mono, monospace';
      ctx.fillText(
        shortenAddress(referralAddress, 6),
        qrCardX + qrCardW / 2,
        qrCardY + 384
      );
      ctx.textAlign = 'left';
    };

    render();
    return () => {
      cancelled = true;
    };
  }, [referralLink, referralAddress, displayUsername, socialKey]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `solar-sweep-referral-${shortenAddress(referralAddress, 4).replace('...', '-')}.png`;
    a.click();
  };

  const rawCaption = [
    `Got dead Solana meme coins? 💀➡️☀️`,
    `Unlock trapped SOL rent in 1 click (even with 0 SOL — Gasless!) and help build a real 50 kW solar farm in Croatia.`,
    displayUsername ? `Invited by: ${displayUsername}` : '',
    socialParts.length > 0 ? socialParts.join(' | ') : '',
    `Sweep here: ${referralLink}`,
    `#Solana #SolarSweep #CleanEnergy`,
  ]
    .filter(Boolean)
    .join('\n\n');

  const tweetUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(rawCaption)}`;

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
            <QrCode className="h-6 w-6 stroke-[2.2]" />
          </div>
          <div>
            <h3 className="text-xl font-extrabold text-white">
              {t.referralModalTitle}
            </h3>
            <p className="text-sm text-slate-400">{t.referralModalSubtitle}</p>
          </div>
        </div>

        {/* High-res rendered PNG preview */}
        <div className="mt-5 overflow-hidden rounded-2xl border border-slate-800 bg-slate-950">
          <canvas ref={canvasRef} className="block h-auto w-full" />
        </div>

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
