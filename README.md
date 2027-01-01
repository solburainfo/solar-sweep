# SOLAR SWEEP — Dead Coins → Live Watts

Open-source, non-custodial Solana web application that lets users reclaim trapped SOL rent from unused token accounts, spam NFTs, and empty OpenBook / Serum `OpenOrders` accounts — keeping most of the SOL for themselves while voluntarily routing a share toward launching a real **50 kW pilot solar power plant in Croatia (EU)**.

> **0 custom smart contracts. 100% open-source. Read-only scanning. Full wallet simulation before signing.**

🌐 **Live App:** [solbura.com](https://solbura.com) • 🧭 **Roadmap:** [solbura.com/vision](https://solbura.com/vision) • 𝕏 **Official X:** [@Solbura_](https://x.com/Solbura_) • 📧 **Contact:** solbura.info@gmail.com

---

## Security & On-Chain Verification

Everything this application sends to your wallet uses **exclusively official, battle-tested Solana programs** — there are no custom contracts, no token approvals, and no hidden wallet-draining permissions:

| Action | Official Program | Program ID | Approx. Rent Unlocked |
| --- | --- | --- | --- |
| Burn & Close SPL / Token-2022 accounts | SPL Token / Token-2022 | `TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA` / `TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb` | `~0.00204 SOL` / account |
| Burn spam Metaplex NFTs *(manual opt-in only)* | Metaplex Token Metadata | `metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s` (`BurnNft`, disc. `29`) | `~0.0102 SOL` / NFT |
| Close strictly empty DEX `OpenOrders` | OpenBook v1 / Serum v3 | `srmqPvymJeFKQ4zGQed1GFppgkRHL9kaELCbyksJtPX` / `9xQeWvG816bUx9EPjHmaT23yvVM2ZWbrrpZb9PusVFin` | `~0.0233 SOL` / account |
| Voluntary split & optional referral | System Program | `11111111111111111111111111111111` | Atomic in same TX |

### Verified Live Mainnet Sweeps (Don't Trust — Verify on Solscan)

Anyone can inspect our real live Mainnet transactions instruction-by-instruction:

| Sweep | Flow | Accounts Closed | Phase 1 Support | Live Solscan Proof |
| --- | --- | :---: | :---: | --- |
| `#1` (`8dzZ...YeYW`) | Standard SPL Burn / CloseAccount | `8` | `+0.012121 SOL` | [Verify TX `VsC7...Ve4w` ↗](https://solscan.io/tx/VsC7ALgb9tmuDpakJ1LaVsKKqYK4xmSKAeh7XMubJpeVmqfaRTnpsqEhQ3BU5CH3wuBhAJdc86hurdY3V7EVe4w) |
| `#2` (`3Abr...XSPy`) | **0-SOL Gasless Relayer** (live Mainnet) | `7` | `+0.010551 SOL` | [Verify TX `5SU2...ZrVr` ↗](https://solscan.io/tx/5SU2V62crQVJ3nf6c3fYkvcS6yWRRBJcZ9ShBA2REyDGAM6gvVxLh5g3sHTyMJPpiqMZapTcXsPSW7vX9E7jZrVr) |
| Public Treasury | Verified Solana Treasury Wallet | — | Live balance | [Verify `93er...zxVL` on Solscan ↗](https://solscan.io/account/93erY3rMx8d2AesBVrt8wLf42hsdnErBx27WWroVzxVL) |

### Safety Guarantees Built Into the Code
- **Read-only scanning first:** paste any public Solana address to inspect locked rent without connecting a wallet.
- **NFTs are never auto-selected:** spam Metaplex NFTs require manual user selection (and Programmable NFTs are skipped).
- **Empty `OpenOrders` check:** verifies `accountFlags` (`Initialized` + `OpenOrders`) and requires both `baseTokenTotal === 0` and `quoteTokenTotal === 0`.
- **Protected token guard:** well-known assets (`USDC`, `USDT`, `WSOL`, `JUP`, `BONK`, `RAY`, `JTO`, `PYTH`, `mSOL`, `JitoSOL`) are marked **Protected** and never auto-selected.
- **Frozen & `closeAuthority` protection:** frozen accounts and accounts whose `closeAuthority` differs from the owner are filtered and locked from selection. Token-2022 accounts with withheld transfer fees are automatically unlocked by prepending permissionless `HarvestWithheldTokensToMint` before `Burn` + `CloseAccount` in the same atomic transaction.
- **Pre-flight simulation:** every transaction is simulated on-chain before requesting a wallet signature, and Phantom / Solflare / Backpack / Jupiter display the exact SOL delta before signing.
- **Optional on-chain referral:** `5%` of the Solar share, strictly capped at **`€5`** max per sweep, paid atomically in the same transaction (self/treasury/relayer referrals blocked).

### Key Files to Audit
- [`src/config.ts`](src/config.ts) — public Treasury addresses, milestone targets, protected mints, and `SOLAR_PLANT_LIVE` switch.
- [`src/lib/solana.ts`](src/lib/solana.ts) — wallet scanner, transaction builder, HTTP-polling confirmation, and on-chain leaderboard loader.
- [`src/lib/solanaExtensions.ts`](src/lib/solanaExtensions.ts) — pure Borsh Metaplex Metadata parser, `BurnNft` builder, empty `OpenOrders` validator, `CloseOpenOrders` builder, and byte-safe chunking.
- [`server/gaslessRelayer.ts`](server/gaslessRelayer.ts) — self-sustaining 0-SOL Gasless Relayer backend.
- [`api/solana-mainnet.ts`](api/solana-mainnet.ts) — server-side Mainnet RPC proxy (keeps private RPC API keys off the client).

---

## Self-Sustaining Gasless Relayer (0-SOL Wallets)

If a wallet holds dead tokens or NFTs but literally **`0.00000 SOL`** for network fees, the optional backend endpoint (`/api/gasless-sweep`, [`server/gaslessRelayer.ts`](server/gaslessRelayer.ts)) enables Gasless sweeps:

1. Independently re-verifies every selected SPL, Token-2022, Metaplex NFT, and empty `OpenOrders` account directly on-chain (zero trust in client payloads).
2. Simulates the transaction on-chain, rejects any failing transaction before signing, and dynamically tightens the CU limit from `unitsConsumed` (+20% + 4k CU buffer) with a hard `8,000`-lamport priority-fee ceiling so total relayer cost stays strictly `<= 18,000 < 20,000` lamports.
3. Enforces per-wallet (`3 / 10 min`) & per-IP (`12 / 10 min`) sliding-window rate limits plus a stateless global 24h failed-TX circuit breaker reading on-chain signatures (pauses at `25` failed TXs/24h ≈ `0.00045 SOL` max daily loss).
4. Co-signs **only as `feePayer`** and atomically reimburses `0.00002 SOL` gas from the unlocked rent in the same transaction.
5. Any modification of the transaction invalidates the relayer's Ed25519 signature immediately.

Private keys (`RELAYER_PRIVATE_KEY`, `SOLANA_MAINNET_RPC_URL`) live **only** in server environment variables (`.env.local` locally or Vercel Environment Variables in production) and are strictly excluded from Git via [`.gitignore`](.gitignore).

---

## Community Security & Code Reviews

Every independent code review strengthens non-custodial safety. Thank you to the Solana developers who audited the codebase and helped harden production:

| Reviewer | Source | Finding / Improvement | Resolution |
| --- | --- | --- | --- |
| `u/Bloqarl` | [`r/solanadev`](https://www.reddit.com/r/solanadev/comments/1ywgxcw/i_built_an_opensource_0customcontract_solana_rent/) | Priority fee exceeded `20,000` lamports at 8 accounts + relayer failed-TX abuse protection | [`af426d3`](https://github.com/solburainfo/solar-sweep/commit/af426d31a0fe9e89ee5f80e91a06eccfef62b866) (dynamic CU cap `<= 18,000` lamports, per-wallet/IP rate limits & 24h on-chain failed-TX breaker) |
| `u/Karimoush_Hariti` | [`r/solanadev`](https://www.reddit.com/r/solanadev/comments/1ywgxcw/i_built_an_opensource_0customcontract_solana_rent/) | Dynamically tighten CU limit per batch without raising user reimbursement | [`af426d3`](https://github.com/solburainfo/solar-sweep/commit/af426d31a0fe9e89ee5f80e91a06eccfef62b866) (`sim.value.unitsConsumed` + 20% + 4k CU buffer) |
| `u/Powerful_Escape6761` | [`r/solanadev`](https://www.reddit.com/r/solanadev/comments/1ywgxcw/i_built_an_opensource_0customcontract_solana_rent/) | Filter external `closeAuthority` & unlock Token-2022 withheld fees via `HarvestWithheldTokensToMint` | [`af426d3`](https://github.com/solburainfo/solar-sweep/commit/af426d31a0fe9e89ee5f80e91a06eccfef62b866) (added in both client scanner and relayer) |

**Want to contribute?** Fork the repo and open a Pull Request (see [`CONTRIBUTING.md`](CONTRIBUTING.md)), join [Issue #1 — Community Security & Code Audit](https://github.com/solburainfo/solar-sweep/issues/1), or report vulnerabilities privately via [`SECURITY.md`](SECURITY.md).

---

## 2-Phase Public Treasury & Multi-Chain Donations

All Solana sweeps and direct donations route to the same transparent public Treasury wallet set (live balances aggregate automatically into the progress bar):

1. **Goal 1 — `€6,000` (Active):** EU company registration (`d.o.o.` in Croatia), legal structuring, and permitting.
2. **Goal 2 — `€70,000`:** First turnkey **50 kW pilot solar power plant** *(marked `Pending` until purchased and connected)*.
3. **Long-Term Vision (`/#vision`):** Operating electricity revenue reinvested into marketing, additional solar arrays (kW), and battery energy storage (BESS / kWh). Any future regulated energy instrument will only be pursued after EU incorporation and required approvals (**MiCA / ECSP / MiFID II**).

### Verified Public Treasury Addresses

| Network | Address | Explorer |
| --- | --- | --- |
| **Solana** (`SOL • USDC • USDT • SPL`) | `93erY3rMx8d2AesBVrt8wLf42hsdnErBx27WWroVzxVL` | [Solscan](https://solscan.io/account/93erY3rMx8d2AesBVrt8wLf42hsdnErBx27WWroVzxVL) |
| **Ethereum & EVM** (`Ethereum • Base • Polygon • BNB Chain • Arbitrum • Optimism • HyperEVM`) | `0xbca0663bb95f3591c0025e2ddc6ba807cb0e2f4a` | [Blockscan](https://blockscan.com/address/0xbca0663bb95f3591c0025e2ddc6ba807cb0e2f4a) |
| **Bitcoin Native SegWit (`bc1q`)** | `bc1qnsqa4gt5dwvwlj4072hh0svm86s33cp0vgvt6e` | [Mempool](https://mempool.space/address/bc1qnsqa4gt5dwvwlj4072hh0svm86s33cp0vgvt6e) |
| **Bitcoin Taproot (`bc1p`)** | `bc1ptwu3wkt876e9egnngstjt72zqhu6x9qx0q50wrpgsf45y6rrzmeq4mlnua` | [Mempool](https://mempool.space/address/bc1ptwu3wkt876e9egnngstjt72zqhu6x9qx0q50wrpgsf45y6rrzmeq4mlnua) |

---

## Features (v1.1 Enterprise)
- **Safe Mode / Pro Mode:** defaults to **Safe Mode** (empty `0`-balance accounts & empty `OpenOrders` only — `0%` chance of burning tokens or NFTs). **Pro Mode** unlocks dust token burning & manual spam NFT closing.
- **Ledger Hardware Mode:** optional toggle splitting cleanup into smaller Legacy transactions (`max 4` accounts/TX) for clean hardware wallet signing without ALT errors.
- **Active Token Approval Revoker (SPL `Revoke`):** scans active `delegate` spending approvals in the same RPC pass and revokes them cleanly with official SPL / Token-2022 `Revoke` instructions (`0` custom contracts).
- **1-Click CSV Tax Export:** client-side UTF-8 CSV report compatible with Koinly / CoinTracker (with RFC-4180 formula-injection protection and Solscan TX links).
- **15 world languages** with auto-detection and Arabic RTL layout (`EN, HR, DE, ES, FR, IT, PT, PL, TR, RU, ZH, JA, KO, AR, HI`).
- **Honest 3-stage supporter status:** automatically transitions `Phase 1 Founding Supporter` → `Phase 2 • Pending Plant` → `Live Solar Plant` (controlled by `SOLAR_PLANT_LIVE` in `src/config.ts`).
- **Shareable `1200×630` PNG certificates** & **scannable QR referral cards**.
- **Real on-chain Leaderboard** with X / TikTok / Instagram competition filters.
- **Built-in Demo Mode & Devnet Test Lab** for risk-free previews.

---

## Local Development

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:5173`. Production build check:

```bash
npm run build
```

### Deploying to Vercel
1. Push this repository to GitHub (`solburainfo/solar-sweep`).
2. Import into [Vercel](https://vercel.com) (`Build Command: npm run build`, `Output Directory: dist`).
3. Configure these **private** Environment Variables in Vercel Project Settings → Environment Variables:
   - `SOLANA_MAINNET_RPC_URL` — your dedicated Solana Mainnet RPC URL (e.g. Helius).
   - `RELAYER_PRIVATE_KEY` *(optional)* — dedicated Gasless Relayer secret key (64-byte JSON array or base58).
   - `SOLANA_TREASURY_ADDRESS` *(optional)* — overrides the default public Treasury address.

---

## Security Audits & Contributors

Thanks to the community reviewers and security engineers helping audit **SOLAR SWEEP** in the open (see [`SECURITY.md`](SECURITY.md), [`CONTRIBUTING.md`](CONTRIBUTING.md), and [Issue #1](https://github.com/solburainfo/solar-sweep/issues/1)):

- **Bloqarl ([Zealynx](https://www.zealynx.io/))** — Gasless relayer CU/priority-fee ceiling, rate limits, `before`-cursor 24h failed-TX pagination (`bb28403`), and stateless per-wallet failed-TX cooldown against TOCTOU griefing.
- **`u/Powerful_Escape6761`** — External `closeAuthority` filtering and atomic Token-2022 `HarvestWithheldTokensToMint` (`af426d3`).
- **`u/Karimoush_Hariti`** — Gasless relayer compute-budget fee economics review (`af426d3`).
- **`@CalibratedGhosts` (Hermes)** — `solana-program/token-2022` `processor.rs` compatibility review (`Pausable`, `PermissionedBurn`, `ConfidentialTransfer*`, unknown TLV extensions — tracked for `v1.3`).

---

## Legal Disclaimer (EU MiCA / MiFID II / HANFA)

Solar Sweep is a **voluntary Web3 wallet cleanup tool**. Voluntary support routed through this application does **not** constitute an investment, public securities offering, loan, or equity purchase. Supporters receive **no** ownership rights, revenue share, dividends, interest, buyback guarantees, or promise of any future token or airdrop. Displayed watts, leaderboard rankings, and PNG certificates are purely symbolic indicators of support. No token is currently offered or for sale.

---

## Sažetak na hrvatskom

**SOLAR SWEEP (`Dead Coins → Live Watts`)** je 100% open-source Solana aplikacija bez custom pametnih ugovora koja korisnicima omogućuje oslobađanje zaključanog SOL renta iz starih SPL / Token-2022 računa (`~0.00204 SOL`), spam Metaplex NFT-ova (`~0.01 SOL`, samo ručni odabir) i potpuno praznih OpenBook / Serum `OpenOrders` računa (`~0.0233 SOL`).

- **Privatni ključevi nisu u kodu:** `.env.local` (Helius RPC API ključ i privatni ključ Gasless Relayera) trajno je blokiran u `.gitignore` i nikada se ne objavljuje na GitHubu.
- **2 faze na istoj javnoj Treasury adresi:** Cilj 1 (`€6.000` — otvaranje EU tvrtke i dozvole) → Cilj 2 (`€70.000` — prva solarna elektrana od `50 kW`, status *Pending* do stvarne kupnje i spajanja).
- **Dobrovoljna podrška (EU MiCA / MiFID II / HANFA):** bez obećanja profita, dividende, vlasništva, otkupa ni budućeg tokena ili airdropa.

## License
[MIT](LICENSE)
