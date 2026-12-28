import { useState } from 'react';
import { FlaskConical, ExternalLink, PlusCircle, Loader2, CheckCircle2 } from 'lucide-react';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import type { TranslationDict } from '../i18n';
import { createDevnetTestTokens } from '../lib/solana';

interface DevnetLabProps {
  t: TranslationDict;
  onTokensCreated: () => void;
}

export function DevnetLab({ t, onTokensCreated }: DevnetLabProps) {
  const { connection } = useConnection();
  const { publicKey, sendTransaction } = useWallet();
  const [isCreating, setIsCreating] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleCreate = async () => {
    if (!publicKey) return;
    setIsCreating(true);
    setStatus('idle');
    setErrorMsg(null);
    try {
      await createDevnetTestTokens(connection, publicKey, sendTransaction, 3);
      setStatus('success');
      setTimeout(() => {
        onTokensCreated();
      }, 1200);
    } catch (err) {
      setStatus('error');
      setErrorMsg(err instanceof Error ? err.message : 'Transaction failed');
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="rounded-3xl border border-emerald-500/25 bg-emerald-500/5 p-5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-300">
            <FlaskConical className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-emerald-200">
              {t.devnetLabTitle}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-300">
              {t.devnetLabDesc}
            </p>
            {!publicKey && (
              <p className="mt-1.5 text-xs font-medium text-amber-300">
                {t.devnetConnectHint}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-2 sm:shrink-0">
          <a
            href="https://faucet.solana.com/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-slate-900/80 px-3.5 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/15"
          >
            <span>{t.devnetFaucetBtn}</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>

          <button
            type="button"
            onClick={handleCreate}
            disabled={!publicKey || isCreating}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 text-xs font-bold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isCreating ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                {t.devnetCreating}
              </>
            ) : (
              <>
                <PlusCircle className="h-3.5 w-3.5" />
                {t.devnetCreateBtn}
              </>
            )}
          </button>
        </div>
      </div>

      {status === 'success' && (
        <div className="mt-3 flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/15 px-3 py-2 text-xs text-emerald-200">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <span>{t.devnetCreatedSuccess}</span>
        </div>
      )}

      {status === 'error' && errorMsg && (
        <div className="mt-3 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-200">
          {errorMsg}
        </div>
      )}
    </div>
  );
}
