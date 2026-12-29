import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  HeartHandshake,
  Info,
  QrCode,
  ShieldCheck,
} from 'lucide-react';
import {
  DONATION_WALLETS,
  type DonationChainId,
  type NetworkId,
} from '../config';
import type { Lang } from '../i18n';
import { getDonationsTranslations } from '../locales/donations';
import type { MultiChainBalances } from '../lib/multichain';

interface DirectDonationsCardProps {
  lang: Lang;
  network: NetworkId;
  treasuryBalanceSol: number;
  multiChain: MultiChainBalances | null;
}

export function DirectDonationsCard({
  lang,
  network,
  treasuryBalanceSol,
  multiChain,
}: DirectDonationsCardProps) {
  const d = getDonationsTranslations(lang);
  const [activeChain, setActiveChain] = useState<DonationChainId>('evm');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);

  const activeWallet =
    DONATION_WALLETS.find((w) => w.id === activeChain) ?? DONATION_WALLETS[0];

  useEffect(() => {
    let cancelled = false;
    import('qrcode')
      .then((mod) => {
        const qr = mod.default ?? mod;
        return qr.toDataURL(activeWallet.address, {
          width: 220,
          margin: 1,
          errorCorrectionLevel: 'M',
          color: { dark: '#0B1120', light: '#FFFFFF' },
        });
      })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl('');
      });
    return () => {
      cancelled = true;
    };
  }, [activeWallet.address]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeWallet.address);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const renderLiveBalance = () => {
    if (network !== 'mainnet') return null;
    if (activeChain === 'solana') {
      return `${treasuryBalanceSol.toFixed(4)} SOL`;
    }
    if (!multiChain) return null;
    if (activeChain === 'evm') {
      const totalEth = multiChain.ethMainnet + multiChain.ethBase;
      return `${totalEth.toFixed(5)} ETH (Mainnet + Base)`;
    }
    if (activeChain === 'btc_segwit') {
      return `${multiChain.btcSegwit.toFixed(6)} BTC`;
    }
    return `${multiChain.btcTaproot.toFixed(6)} BTC`;
  };

  const liveBalance = renderLiveBalance();

  const tabStyle = (id: DonationChainId) => {
    const active = id === activeChain;
    if (!active) {
      return 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700 hover:text-white';
    }
    if (id === 'solana') {
      return 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300 shadow-sm';
    }
    if (id === 'evm') {
      return 'border-sky-500/50 bg-sky-500/15 text-sky-300 shadow-sm';
    }
    return 'border-amber-500/50 bg-amber-500/15 text-amber-300 shadow-sm';
  };

  return (
    <section
      id="direct-donations"
      className="enterprise-card scroll-mt-24 rounded-3xl p-4 sm:p-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
            <HeartHandshake className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-white sm:text-xl">
              {d.title}
            </h2>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-400 sm:text-sm">
              {d.subtitle}
            </p>
          </div>
        </div>

        {/* Network selector pills */}
        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap">
          {DONATION_WALLETS.map((w) => (
            <button
              key={w.id}
              type="button"
              onClick={() => {
                setActiveChain(w.id);
                setCopied(false);
              }}
              className={`rounded-xl border px-3 py-2.5 text-center text-xs font-bold transition sm:py-2 ${tabStyle(w.id)}`}
            >
              <span className="notranslate" translate="no">
                {w.shortLabel}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="mt-5 grid gap-5 md:grid-cols-12 md:items-center">
        {/* QR Code */}
        <div className="md:col-span-4 flex flex-col items-center justify-center rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
          <div className="flex h-44 w-44 items-center justify-center overflow-hidden rounded-2xl bg-white p-2.5 shadow-lg shadow-black/30">
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt={`${activeWallet.label} QR code`}
                width={160}
                height={160}
                decoding="async"
                className="h-full w-full object-contain"
              />
            ) : (
              <QrCode className="h-12 w-12 text-slate-400" />
            )}
          </div>
          <p className="mt-2.5 text-center text-[11px] leading-snug text-slate-400">
            {d.qrHint}
          </p>
        </div>

        {/* Details & Actions */}
        <div className="md:col-span-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                {d.supportedNetworksLabel}
              </div>
              <div
                className="notranslate mt-0.5 text-sm font-bold text-white"
                translate="no"
              >
                {activeWallet.label} —{' '}
                <span className="font-medium text-amber-300">
                  {activeWallet.networksNote}
                </span>
              </div>
            </div>

            {liveBalance && (
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-1.5 text-right">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  {d.liveBalanceLabel}
                </div>
                <div
                  className="notranslate font-mono text-xs font-bold text-emerald-400"
                  translate="no"
                >
                  {liveBalance}
                </div>
              </div>
            )}
          </div>

          {/* Public Receive Address */}
          <div className="rounded-2xl border border-slate-700/80 bg-slate-950/80 p-4">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              {d.addressLabel}
            </div>
            <div
              className="notranslate mt-1.5 select-all break-all font-mono text-xs font-semibold text-white sm:text-sm"
              translate="no"
            >
              {activeWallet.address}
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2 sm:flex sm:flex-wrap">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-emerald-500 px-4 text-xs font-bold text-slate-950 transition hover:brightness-110"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>{d.copied}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>{d.copyAddress}</span>
                  </>
                )}
              </button>

              <a
                href={activeWallet.explorerUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-4 text-xs font-semibold text-slate-200 transition hover:border-slate-600 hover:bg-slate-800"
              >
                <span>
                  {d.viewExplorer} {activeWallet.explorerName}
                </span>
                <ExternalLink className="h-3.5 w-3.5 text-amber-300" />
              </a>
            </div>
          </div>

          {activeChain === 'evm' && (
            <div className="flex items-start gap-2 rounded-xl border border-sky-500/25 bg-sky-950/20 px-3 py-2 text-xs text-sky-200">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-400" />
              <span>{d.evmHint}</span>
            </div>
          )}

          {activeChain === 'btc_segwit' && (
            <div className="flex items-start gap-2 rounded-xl border border-amber-500/25 bg-amber-950/20 px-3 py-2 text-xs text-amber-200">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
              <span>{d.btcRecommended}</span>
            </div>
          )}

          <div className="flex items-start gap-2 text-[11px] leading-relaxed text-slate-400">
            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
            <span>{d.voluntaryNote}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
