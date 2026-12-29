## Summary
Briefly describe what this Pull Request changes and why.

## Related Issue
Closes # (if applicable)

## Safety, Compliance & Quality Checklist
- [ ] `npm run build` (`tsc --noEmit && vite build`) passes locally with 0 errors
- [ ] No secrets, `.env.local`, API keys, or private keys are included
- [ ] **0 custom smart contracts** — uses standard Solana instructions only
- [ ] Public Treasury addresses in `src/config.ts`, `index.html`, and `README.md` are **unmodified**
- [ ] Protected tokens (`USDC`, `USDT`, `WSOL`, etc.) and NFTs remain excluded from auto-selection
- [ ] EU MiCA / MiFID II / HANFA voluntary-support disclaimers remain intact (no profit, dividend, equity, buyback, or future token/airdrop promises)
- [ ] Tested on mobile viewport if UI components were changed
