import { Coins, ArrowRightLeft, ShieldCheck } from 'lucide-react';
import type { TranslationDict } from '../i18n';

interface HowItWorksProps {
  t: TranslationDict;
}

export function HowItWorks({ t }: HowItWorksProps) {
  const steps = [
    {
      icon: Coins,
      title: t.howStep1Title,
      desc: t.howStep1Desc,
      color: 'text-amber-400 bg-amber-500/10 border-amber-500/25',
    },
    {
      icon: ArrowRightLeft,
      title: t.howStep2Title,
      desc: t.howStep2Desc,
      color: 'text-sky-400 bg-sky-500/10 border-sky-500/25',
    },
    {
      icon: ShieldCheck,
      title: t.howStep3Title,
      desc: t.howStep3Desc,
      color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/25',
    },
  ];

  return (
    <section className="rounded-3xl border border-slate-800 bg-[#0D1322] p-6 sm:p-8">
      <h2 className="text-lg font-bold text-white sm:text-xl">{t.howTitle}</h2>
      <div className="mt-5 grid gap-4 md:grid-cols-3">
        {steps.map((step) => {
          const Icon = step.icon;
          return (
            <div
              key={step.title}
              className="rounded-2xl border border-slate-800 bg-slate-950/60 p-5"
            >
              <div
                className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border ${step.color}`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-sm font-bold text-white">{step.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-400">
                {step.desc}
              </p>
            </div>
          );
        })}
      </div>

      <div className="mt-5 rounded-xl border border-slate-800 bg-slate-900/40 px-4 py-3 text-xs leading-relaxed text-slate-400">
        {t.disclaimerText}
      </div>
    </section>
  );
}
