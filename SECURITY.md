# Security Policy

Security and user safety are core priorities for **SOLAR SWEEP (`solbura.com`)**.

## Core Safety Guarantees

- **Non-custodial & 0 custom smart contracts:** SOLAR SWEEP never holds user funds and never deploys custom smart contracts. Every transaction uses official, widely audited Solana instructions:
  - SPL Token & Token-2022 `Burn` / `CloseAccount`
  - Metaplex Token Metadata `BurnNft` (manual opt-in only; never auto-selected)
  - OpenBook v1 / Serum v3 `CloseOpenOrders` (strictly empty accounts only: `baseTokenTotal === 0n && quoteTokenTotal === 0n`)
  - SystemProgram `Transfer`
- **Read-only scanning:** Inspecting wallet rent requires only a public address — no wallet connection or signature.
- **Pre-flight simulation:** Transactions are simulated before broadcasting to catch frozen or invalid accounts.
- **Safe selection defaults:** Protected tokens (`USDC`, `USDT`, `WSOL`, etc.), frozen accounts, and NFTs are excluded from auto-selection.
- **Self-sustaining Gasless Relayer (optional 0-SOL flow):** Server-side guards (`server/gaslessRelayer.ts` and `functions/api/gasless-sweep.ts`) validate fee-payer safety, owner authority, instruction allowlists, dynamic CU/priority-fee caps (`<= 18,000` lamports), paginated 24h failed-TX circuit breaker (`MAX_DAILY_FAILED_TXS = 25`), and a stateless per-wallet failed-TX cooldown (`MAX_WALLET_DAILY_FAILED_TXS = 2`) before co-signing.

## Official Domain & Verified Public Treasury Addresses

Always verify that you are interacting with the genuine site and public addresses:

- **Official Website:** `https://solbura.com`
- **Official Repository:** `https://github.com/solburainfo/solar-sweep`
- **Solana (`SOL / USDC / USDT / SPL`):** `93erY3rMx8d2AesBVrt8wLf42hsdnErBx27WWroVzxVL`
- **EVM (`Ethereum, Base, Polygon, BNB Chain, Arbitrum, Optimism, HyperEVM`):** `0xbca0663bb95f3591c0025e2ddc6ba807cb0e2f4a`
- **Bitcoin Native SegWit (`bc1q`):** `bc1qnsqa4gt5dwvwlj4072hh0svm86s33cp0vgvt6e`
- **Bitcoin Taproot (`bc1p`):** `bc1ptwu3wkt876e9egnngstjt72zqhu6x9qx0q50wrpgsf45y6rrzmeq4mlnua`

## Anti-Phishing Warning

> **SOLAR SWEEP and its maintainers will NEVER ask for your seed phrase (recovery words), private key, or remote screen access.** Never paste secret keys into GitHub issues, pull requests, or messages.

## Supported Versions

Only the latest deployed commit on the `main` branch (serving `https://solbura.com`) is supported and receives security updates.

## Reporting a Vulnerability

If you discover a security vulnerability (for example in transaction construction, the Gasless Relayer endpoints, RPC proxying, or input validation), **please do NOT disclose it in a public GitHub issue.**

Instead, report it privately via **GitHub Private Security Advisories**:

- [Open a Private Security Advisory](https://github.com/solburainfo/solar-sweep/security/advisories/new)

Please include:
1. A clear description of the vulnerability and potential impact.
2. Affected file paths or API endpoints (e.g., `/api/gasless-sweep`, `/api/solana-mainnet`).
3. Minimal reproduction steps (preferably on Solana Devnet — never include real private keys).

Maintainers will acknowledge reports promptly, investigate in good faith, and coordinate responsible disclosure once a fix is deployed.

## Security Audit Acknowledgments

We gratefully credit community researchers and security engineers who reviewed SOLAR SWEEP and helped harden it in the open:

- **Bloqarl ([Zealynx](https://www.zealynx.io/))** — Dynamic CU limit & priority-fee ceiling, rate limits & global 24h failed-TX circuit breaker (`af426d3`), `before`-cursor signature pagination (`bb28403`), and stateless per-wallet failed-TX cooldown against TOCTOU griefing.
- **`u/Powerful_Escape6761`** — External `closeAuthority` filtering (`scanWalletTokens` & `server/gaslessRelayer.ts`) and atomic Token-2022 `HarvestWithheldTokensToMint` before `Burn` + `CloseAccount` (`af426d3`).
- **`u/Karimoush_Hariti`** — Gasless Relayer compute-budget fee economics review (`af426d3`).
- **`@CalibratedGhosts` (Hermes)** — `solana-program/token-2022` `processor.rs` review covering `Pausable`, `PermissionedBurn`, `ConfidentialTransfer*`, and unknown TLV extensions (tracked in [Issue #1](https://github.com/solburainfo/solar-sweep/issues/1) for `v1.3`).
