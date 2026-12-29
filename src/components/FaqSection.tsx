import { ChevronDown, ExternalLink, HelpCircle } from 'lucide-react';
import type { Lang } from '../i18n';

interface FaqItem {
  q: string;
  a: string;
}

const TX_STANDARD_URL =
  'https://solscan.io/tx/VsC7ALgb9tmuDpakJ1LaVsKKqYK4xmSKAeh7XMubJpeVmqfaRTnpsqEhQ3BU5CH3wuBhAJdc86hurdY3V7EVe4w';
const TX_GASLESS_URL =
  'https://solscan.io/tx/5SU2V62crQVJ3nf6c3fYkvcS6yWRRBJcZ9ShBA2REyDGAM6gvVxLh5g3sHTyMJPpiqMZapTcXsPSW7vX9E7jZrVr';

const FAQ_CONTENT: Record<'en' | 'hr', { title: string; subtitle: string; items: FaqItem[]; proofLabel: string }> = {
  en: {
    title: 'Frequently Asked Questions',
    subtitle: 'Clear answers about Solana rent recovery, 0-SOL Gasless sweeps, security, and our open-source roadmap.',
    proofLabel: 'Verify live Mainnet sweeps:',
    items: [
      {
        q: 'How much SOL is trapped in empty Solana token accounts, spam NFTs, and OpenBook OpenOrders?',
        a: 'Every unused SPL or Token-2022 token account locks ~0.00204 SOL in refundable rent deposit (for example, 50 dead meme coins ≈ 0.102 SOL). Spam Metaplex NFTs lock ~0.0102 SOL each (manual opt-in only, never auto-selected), and strictly empty OpenBook v1 / Serum v3 OpenOrders lock ~0.0233 SOL each.',
      },
      {
        q: 'Can I close empty Solana token accounts with 0 SOL in my wallet?',
        a: 'Yes. On Solana Mainnet, our self-sustaining Gasless Relayer (/api/gasless-sweep) lets wallets holding 0.00000 SOL reclaim trapped rent without buying gas first. The server independently re-verifies every account on-chain, simulates the transaction, co-signs strictly as feePayer, and reimburses 0.00002 SOL atomically from the unlocked rent.',
      },
      {
        q: 'How is Solbura (Solar Sweep) different from closed-source Solana cleaners like Sol Incinerator?',
        a: 'Solbura is 100% MIT open-source on GitHub (solburainfo/solar-sweep) with 0 custom smart contracts, read-only scanning without connecting a wallet, an optional 0-SOL Gasless Relayer for empty wallets, and transparent voluntary routing toward a public 50 kW pilot solar power plant in Croatia (EU).',
      },
      {
        q: 'How can I verify that Solbura transactions are safe before signing?',
        a: 'Every transaction uses exclusively official Solana programs (SPL Token, Token-2022, Metaplex BurnNft, OpenBook/Serum CloseOpenOrders, SystemProgram), is simulated before signing, and is previewed in the on-screen Instruction Inspector. Protected tokens (USDC, USDT, WSOL, etc.) and NFTs are never auto-selected. You can also audit two real Mainnet proof sweeps directly on Solscan (VsC7ALgb...3V7EVe4w and 0-SOL Gasless 5SU2V62c...vX9E7jZrVr).',
      },
      {
        q: 'How does the instant 5% on-chain Referral PNG Card work?',
        a: 'Connect or paste your Solana wallet on solbura.com to generate a personal QR PNG card in 1 click. When someone sweeps using your link or QR code, you earn 5% of the routed solar share (strictly capped at EUR 5 max per sweep), paid straight to your wallet in the same atomic Solana transaction — zero signup, zero KYC, and zero waiting.',
      },
      {
        q: 'What is the funding roadmap and EU MiCA legal status?',
        a: 'Phase 1 collects EUR 6,000 for EU company registration (d.o.o. in Croatia) and permitting. Phase 2 collects EUR 70,000 for the first turnkey 50 kW pilot solar power plant (status: Pending until purchased and connected). All support is strictly voluntary with no promise of profit, dividend, equity, buyback, or future token/airdrop.',
      },
    ],
  },
  hr: {
    title: 'Često postavljana pitanja (FAQ)',
    subtitle: 'Jasni odgovori o povratu zarobljenog SOL renta, 0-SOL Gasless čišćenju, sigurnosti i EU planu.',
    proofLabel: 'Provjeri stvarne Mainnet transakcije:',
    items: [
      {
        q: 'Koliko je SOL-a zarobljeno u praznim Solana token računima, spam NFT-ovima i OpenBook OpenOrdersima?',
        a: 'Svaki neiskorišteni SPL ili Token-2022 račun zaključava ~0.00204 SOL depozita (npr. 50 mrtvih meme coina ≈ 0.102 SOL). Spam Metaplex NFT-ovi zaključavaju ~0.0102 SOL (samo ručni odabir, nikad automatski), a isključivo prazni OpenBook v1 / Serum v3 OpenOrders računi ~0.0233 SOL po računu.',
      },
      {
        q: 'Mogu li zatvoriti prazne Solana token račune ako imam 0 SOL u novčaniku?',
        a: 'Da. Na Solana Mainnetu naš samoodrživi Gasless Relayer (/api/gasless-sweep) omogućuje novčanicima s 0.00000 SOL da otključaju zarobljeni rent bez kupnje gasa. Server ponovno provjerava svaki račun na blockchainu, simulira transakciju, supotpisuje isključivo kao feePayer i atomski nadoknađuje 0.00002 SOL iz otključanog renta.',
      },
      {
        q: 'Po čemu se Solbura (Solar Sweep) razlikuje od zatvorenih alata poput Sol Incineratora?',
        a: 'Solbura je 100% MIT open-source na GitHubu (solburainfo/solar-sweep) s 0 vlastitih smart contracta, nudi skeniranje bez spajanja walleta, ugrađeni 0-SOL Gasless Relayer za prazne novčanike te transparentnu dobrovoljnu podršku za pilot 50 kW solarnu elektranu u Hrvatskoj (EU).',
      },
      {
        q: 'Kako mogu provjeriti da su Solbura transakcije sigurne prije potpisa?',
        a: 'Svaka transakcija koristi isključivo službene Solana programe (SPL Token, Token-2022, Metaplex BurnNft, OpenBook/Serum CloseOpenOrders, SystemProgram), simulira se prije potpisa i prikazuje u Instruction Inspectoru. Zaštićeni tokeni (USDC, USDT, WSOL itd.) i NFT-ovi nikad se ne označavaju automatski. Dvije stvarne Mainnet transakcije možeš provjeriti uživo na Solscanu (VsC7ALgb...3V7EVe4w i Gasless 5SU2V62c...vX9E7jZrVr).',
      },
      {
        q: 'Kako radi instant 5% on-chain Referral PNG kartica?',
        a: 'Na solbura.com u 1 kliku generiraš svoju osobnu QR PNG karticu. Kad netko očisti novčanik preko tvog linka ili QR koda, dobivaš 5% od solar udjela (maksimalno €5 po transakciji) direktno u svoj wallet u istoj atomskoj Solana transakciji — bez registracije i čekanja.',
      },
      {
        q: 'Koji je plan financiranja i pravni status po EU MiCA?',
        a: 'Faza 1 prikuplja €6.000 za osnivanje EU tvrtke (d.o.o. u Hrvatskoj) i dozvole. Faza 2 prikuplja €70.000 za prvu 50 kW pilot solarnu elektranu (status: Pending dok ne bude kupljena i spojena). Sva podrška je isključivo dobrovoljna — bez obećanja profita, udjela, dividende, otkupa ili budućeg tokena/airdropa.',
      },
    ],
  },
};

export function FaqSection({ lang }: { lang: Lang }) {
  const content = lang === 'hr' ? FAQ_CONTENT.hr : FAQ_CONTENT.en;

  return (
    <section
      id="faq"
      className="enterprise-card scroll-mt-24 rounded-3xl p-4 sm:p-7"
    >
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-500/25 bg-amber-500/10 text-amber-400">
          <HelpCircle className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-lg font-extrabold text-white sm:text-xl">
            {content.title}
          </h2>
          <p className="mt-1 max-w-3xl text-xs leading-relaxed text-slate-300 sm:text-sm">
            {content.subtitle}
          </p>
        </div>
      </div>

      <div className="mt-5 space-y-2.5">
        {content.items.map((item, idx) => (
          <details
            key={item.q}
            open={idx === 0}
            className="group rounded-2xl border border-white/[0.08] bg-slate-950/65 transition open:border-amber-500/35 open:bg-slate-950/85"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3.5 text-left text-sm font-bold text-slate-100 marker:hidden hover:text-white sm:px-5">
              <span>{item.q}</span>
              <ChevronDown className="h-4 w-4 shrink-0 text-amber-400 transition-transform duration-200 group-open:rotate-180" />
            </summary>
            <p className="border-t border-white/[0.06] px-4 pb-4 pt-3 text-xs leading-relaxed text-slate-300 sm:px-5 sm:text-sm">
              {item.a}
            </p>
          </details>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-white/[0.06] pt-4 text-xs text-slate-300">
        <span className="font-semibold text-slate-400">{content.proofLabel}</span>
        <a
          href={TX_STANDARD_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-amber-300 transition hover:bg-amber-500/20"
        >
          <span>#1 SPL Sweep (VsC7...Ve4w)</span>
          <ExternalLink className="h-3 w-3" />
        </a>
        <a
          href={TX_GASLESS_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-emerald-300 transition hover:bg-emerald-500/20"
        >
          <span>#2 0-SOL Gasless (5SU2...ZrVr)</span>
          <ExternalLink className="h-3 w-3" />
        </a>
        <a
          href="https://github.com/solburainfo/solar-sweep"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 rounded-lg border border-white/[0.1] bg-white/[0.04] px-2.5 py-1 text-[11px] font-semibold text-slate-200 transition hover:bg-white/[0.08]"
        >
          <span>GitHub (MIT)</span>
          <ExternalLink className="h-3 w-3" />
        </a>
      </div>
    </section>
  );
}
