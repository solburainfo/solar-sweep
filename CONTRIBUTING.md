# Contributing to SOLAR SWEEP (`solbura.com`)

Thank you for your interest in contributing to **SOLAR SWEEP** — an open-source, non-custodial Solana wallet cleanup tool supporting a 50 kW pilot solar power plant in Croatia (EU).

Before participating, please review our [Code of Conduct](CODE_OF_CONDUCT.md) and [Security Policy](SECURITY.md).

## Local Development

### Prerequisites
- Node.js 20+ (tested with npm 10+)
- A modern browser with a Solana Wallet Standard wallet (optional — scanning works read-only without connecting a wallet)

### Setup
```bash
git clone https://github.com/solburainfo/solar-sweep.git
cd solar-sweep
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:5173`. Add `?devnet=1` to test safely on Solana Devnet.

### Verification Before Opening a PR
```bash
npm run build
```
The production build runs `tsc --noEmit && vite build` and must exit `0` with zero TypeScript errors.

## Ways to Contribute

- **Bug reports & edge cases:** Open an issue using the [Bug Report template](.github/ISSUE_TEMPLATE/bug_report.md).
- **Translations & localization:** Improve or refine any of the 15 supported languages inside `src/i18n.ts` and `src/locales/`.
- **UI/UX, accessibility & performance:** Keep Core Web Vitals strong (mobile-first layout, accessible labels, zero layout shift).
- **Code & security audits:** Review transaction-building logic (`src/lib/solana.ts`, `src/lib/solanaExtensions.ts`) and serverless relayer guards (`server/gaslessRelayer.ts`).

## Non-Negotiable Project Rules

1. **Zero custom smart contracts:** All cleanup actions must use standard, official on-chain programs (SPL Token, Token-2022, Metaplex `BurnNft`, OpenBook v1 / Serum v3 `CloseOpenOrders`, SystemProgram). Never introduce custom Anchor/Rust programs or hidden approvals.
2. **Never commit secrets:** Do not commit `.env.local`, API keys (e.g., Helius RPC URLs), or private keys (`RELAYER_PRIVATE_KEY`). Always keep `.env.example` placeholder-only.
3. **Do not modify public Treasury addresses:** Verified multi-chain public Treasury addresses in `src/config.ts`, `index.html`, and `README.md` must never be altered in community PRs.
4. **Preserve EU MiCA / MiFID II / HANFA compliance:** Keep all funding descriptions strictly voluntary. Never add wording that promises profit, dividends, equity, buybacks, or future token/airdrop distributions.
5. **Safe defaults for users:** Protected tokens (`USDC`, `USDT`, `WSOL`, etc.) and NFTs must never be auto-selected for closing or burning.

## Pull Request Workflow

1. Fork the repository and create a feature branch from `main`.
2. Make focused, clean changes matching the repository's TypeScript and Tailwind conventions.
3. Run `npm run build` to confirm a clean build.
4. Open a Pull Request and complete the checklist in `.github/pull_request_template.md`.

By contributing, you agree that your contributions will be licensed under the repository's [MIT License](LICENSE).
