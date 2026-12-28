import { EUROPE_LOCALES } from './locales/europe';
import { GLOBAL_LOCALES } from './locales/global';

export type Lang =
  | 'en'
  | 'hr'
  | 'de'
  | 'es'
  | 'fr'
  | 'it'
  | 'pt'
  | 'tr'
  | 'pl'
  | 'ru'
  | 'zh'
  | 'ja'
  | 'ko'
  | 'ar'
  | 'hi';

export interface LanguageOption {
  code: Lang;
  label: string;
  nativeName: string;
  rtl?: boolean;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'en', label: 'EN', nativeName: 'English' },
  { code: 'hr', label: 'HR', nativeName: 'Hrvatski' },
  { code: 'de', label: 'DE', nativeName: 'Deutsch' },
  { code: 'es', label: 'ES', nativeName: 'Español' },
  { code: 'fr', label: 'FR', nativeName: 'Français' },
  { code: 'it', label: 'IT', nativeName: 'Italiano' },
  { code: 'pt', label: 'PT', nativeName: 'Português' },
  { code: 'pl', label: 'PL', nativeName: 'Polski' },
  { code: 'tr', label: 'TR', nativeName: 'Türkçe' },
  { code: 'ru', label: 'RU', nativeName: 'Русский' },
  { code: 'zh', label: 'ZH', nativeName: '中文' },
  { code: 'ja', label: 'JA', nativeName: '日本語' },
  { code: 'ko', label: 'KO', nativeName: '한국어' },
  { code: 'ar', label: 'AR', nativeName: 'العربية', rtl: true },
  { code: 'hi', label: 'HI', nativeName: 'हिन्दी' },
];

const LANG_STORAGE_KEY = 'solar_sweep_lang_v1';

export const TRANSLATIONS = {
  hr: {
    brandName: 'SOLAR SWEEP',
    brandTagline: 'Dead Coins → Live Watts',
    navDevnet: 'Devnet (Test)',
    navMainnet: 'Mainnet-Beta',
    mainnetWarning:
      'UPOZORENJE: Na Mainnet-Beta mreži zatvaraš stvarne token račune i spaljuješ odabrane tokene. Provjeri svaki odabir i simulaciju u Phantom/Solflare walletu prije potpisa!',
    devnetBanner:
      'Sigurni testni način (Solana Devnet). Nema rizika za pravi novac.',

    heroEyebrow: 'Pilot Elektrana #1 • 50 kW • Hrvatska',
    heroTitle: 'Očisti mrtve meme coine. Pretvori ih u prave vate sunca.',
    heroSubtitle:
      'Svaki stari token račun na Solani drži zaključano ~0,00204 SOL depozita (rent). Oslobodi taj SOL jednim klikom — zadrži većinu sebi, a dio dobrovoljno usmjeri u izgradnju stvarne solarne elektrane.',

    fundedLabel: 'Prikupljeno (Treasury)',
    wattsFundedLabel: 'Financirana snaga',
    treasuryAddressLabel: 'Javni Treasury wallet',
    copied: 'Kopirano!',
    copy: 'Kopiraj',
    solscan: 'Solscan',
    demoIncludedNote: 'uključuje demo simulaciju',
    solPriceLabel: 'Tečaj SOL',
    goal1Title: 'Cilj 1: Firma i dozvole',
    goal2Title: 'Cilj 2: Elektrana 50 kW',
    goalStatusActive: 'Sada se skuplja',
    goalStatusNext: 'Slijedi nakon Cilja 1',
    goalStatusDone: 'Ostvareno',
    goalRemainingPrefix: 'Još',
    goalActiveTag: 'Aktivni cilj',
    sameWalletWaterfallNote:
      'Sva sredstva idu na istu adresu — prvo se automatski puni Cilj 1 (€6.000), a sav višak odmah prelazi u Cilj 2 (€70.000).',

    trustNoContract: '0 custom ugovora',
    trustStandardSpl: 'Standardni SPL Burn & Close',
    trustVoluntary: '100% dobrovoljno',

    scannerTitle: '1. Skeniraj Solana adresu',
    scannerDesc:
      'Zalijepi bilo koju javnu Solana adresu — provjera je 100% samo za čitanje, bez spajanja walleta.',
    addressPlaceholder: 'Zalijepi Solana adresu (npr. 7xK9...)',
    scanButton: 'Skeniraj',
    scanning: 'Skeniram...',
    tryDemoButton: 'Probaj Demo podatke',
    demoActiveBadge: 'DEMO NAČIN (simulirani mrtvi meme coini)',
    connectedWalletBadge: 'Spojeni wallet',
    invalidAddressError: 'Neispravna Solana javna adresa. Provjeri unos.',
    scanError: 'Nije moguće dohvatiti podatke s mreže. Pokušaj ponovno ili isprobaj Demo.',
    noTokensFound: 'Na ovoj adresi nisu pronađeni SPL token računi.',
    rpcSettingsToggle: 'RPC postavke (Mainnet)',
    rpcSettingsLabel: 'Prilagođeni Mainnet RPC URL (opcionalno)',
    rpcSettingsPlaceholder: 'https://mainnet.helius-rpc.com/?api-key=...',
    rpcSettingsHint:
      'Zadano se koristi ugrađeni /api/solana-mainnet proxy. Ako javni čvor ograniči promet, zalijepi besplatni Helius ili QuickNode RPC URL.',
    rpcSettingsSave: 'Spremi RPC',
    rpcSettingsReset: 'Vrati proxy',
    rpcSettingsSaved: 'RPC URL spremljen!',
    rpcSettingsUsingProxy: 'Aktivno: ugrađeni proxy',
    rpcSettingsUsingCustom: 'Aktivno: vlastiti RPC',

    foundSummaryPrefix: 'Pronađeno',
    foundSummaryMid: 'računa s',
    foundSummarySuffix: 'zaključanog SOL-a',
    selectEmpty: 'Odaberi samo prazne (najsigurnije)',
    selectUnprotected: 'Odaberi sve nezaštićene',
    clearSelection: 'Očisti odabir',

    colToken: 'Token / Mint',
    colBalance: 'Stanje',
    colRent: 'Oslobođeni SOL',
    colStatus: 'Status',

    statusEmpty: 'Prazno — Sigurno',
    statusBurnClose: 'Burn + Close',
    statusProtected: 'Zaštićeno',
    statusFrozen: 'Zamrznuto — ne može se zatvoriti',
    statusToken2022: 'Token-2022',
    simulationFailedPrefix: 'Simulacija odbijena prije potpisa:',

    burnWarningTitle: 'Oprez: odabrao si tokene s ne-nultim stanjem!',
    burnWarningBody:
      'Ovi tokeni će biti TRAJNO SPALJENI (uništeni) prije zatvaranja računa. Odaberi samo bezvrijedne mrtve meme coine koje sigurno više ne želiš.',

    panelTitle: '2. Podjela i pokretanje',
    splitPreset25: '25% Sunce',
    splitPreset25Sub: '75% nazad tebi',
    splitPreset50: '50% / 50%',
    splitPreset50Sub: 'Pola tebi, pola Suncu',
    splitPreset100: '100% Sunce',
    splitPreset100Sub: 'Hero mode',
    customSplitLabel: 'Prilagođena podjela za elektranu',

    summaryAccounts: 'Odabrani računi',
    summaryTotalUnlocked: 'Ukupno oslobođen SOL',
    summaryBackToYou: 'Vraća se u tvoj wallet',
    summaryToSolar: 'Ide u Solar Farm #1',
    summaryWattsEquivalent: 'Financirani vati (1 W ≈ 1.40 €)',
    summaryTxCount: 'Broj transakcija (batch)',

    inspectorTitle: 'Što točno tvoj wallet potpisuje',
    inspectorBurn: 'SPL Token / Token-2022 → Burn (samo odabrani s balansom)',
    inspectorClose: 'SPL Token / Token-2022 → CloseAccount (oslobađa rent)',
    inspectorTransfer: 'System Program → Transfer dogovorenog udjela u Solar Treasury',
    inspectorNote:
      'Phantom / Solflare prije potpisa prikazuje točnu promjenu SOL-a. Nema skrivenog odobrenja ni custom ugovora.',

    ctaSimulate: 'Simuliraj 1-klik čišćenje (Demo)',
    ctaConnect: 'Spoji wallet za čišćenje',
    ctaSweep: 'Očisti i podrži Sunce',
    ctaSweeping: 'Potpiši transakciju u walletu...',
    ctaSelectFirst: 'Odaberi barem jedan token račun',
    ctaWrongWallet: 'Spojeni wallet se razlikuje od skenirane adrese. Skeniraj svoj wallet.',
    ctaReadOnlyHint:
      'Pregledavaš drugu adresu u načinu samo za čitanje. Spoji taj wallet da bi zatvorio račune.',
    txSuccessPrefix: 'Transakcija potvrđena!',
    txErrorPrefix: 'Greška prilikom čišćenja:',
    insufficientGasError:
      'Ovaj wallet ima premalo glavnog SOL-a za mrežnu naknadu. Za čišćenje treba barem 0.00002 SOL (~0,003 €).',
    gaslessReadyBadge: '⚡ Gasless aktivan — radi i s 0 SOL u walletu!',
    gaslessUnfundedNote:
      'Gasless Relayer čeka malu dopunu (npr. 0.005 SOL) za ~500 besplatnih čišćenja:',
    gaslessSignRequiredError:
      'Povezani wallet ne podržava potpisivanje Gasless transakcija (signTransaction).',
    gaslessUnfundedError:
      'Gasless Relayer trenutno nema SOL za mrežnu naknadu. Pošalji npr. 0.005 SOL na Relayer adresu:',
    sweepStagePreparing: 'Pripremam Gasless transakciju...',
    sweepStageSigning: 'Potpiši u walletu (0 SOL gas)...',
    sweepStageConfirming: 'Čistim račune na Solani...',
    leftoverSolCheckboxPrefix: 'Uključi i preostali sitniš SOL-a',
    leftoverSolCheckboxHint: 'Dobrovoljno — samo mali iznosi ≤ 0.05 SOL.',

    referralTitle: 'Referral link',
    referralSubtitle: 'Podijeli svoj link i zaradi 5% (max €5 po čišćenju)',
    referralActiveShort: 'Aktivan kod',
    referralYourLinkLabel: 'Tvoj referral link (automatska isplata on-chain)',
    referralYourLinkDesc:
      'Kad netko očisti wallet preko tvog linka, dobivaš 5% od Solar udjela (do najviše €5 po transakciji) direktno u istoj transakciji.',
    referralMyAddrPlaceholder: 'Upiši svoju Solana adresu za svoj link...',
    referralConnectHint:
      'Spoji svoj Solana wallet (ili upiši adresu iznad) da dobiješ svoj link.',
    referralCodeInputLabel: 'Referral kod (adresa osobe koja te pozvala)',
    referralCodePlaceholder: 'Zalijepi Solana adresu (opcionalno)',
    referralApplyBtn: 'Primijeni',
    referralSelfError: 'Ne možeš koristiti vlastitu adresu kao referral kod.',
    referralActiveBadge: 'Referral aktivan (5%, max €5)',
    summaryReferralReward: 'Referral nagrada (5%, max €5)',
    inspectorReferral: 'System Program → Transfer 5% (max €5) referral nagrade',
    referralPngBtn: 'PNG kartica s QR kodom',
    referralModalTitle: 'Tvoja Referral PNG kartica',
    referralModalSubtitle:
      'Skeniranjem QR koda drugi otvaraju stranicu s tvojim referral linkom (5%, max €5 automatski on-chain).',

    devnetLabTitle: 'Devnet Test Laboratorij (besplatno testiranje)',
    devnetLabDesc:
      'Želiš testirati pravi on-chain Burn & Close bez trošenja pravog novca? Preuzmi besplatni Devnet SOL i napravi 3 testna mrtva tokena na svom walletu.',
    devnetFaucetBtn: 'Otvori Solana Devnet Faucet',
    devnetCreateBtn: 'Napravi 3 testna meme coina (Devnet)',
    devnetCreating: 'Kreiram testne tokene...',
    devnetConnectHint: 'Prvo spoji Phantom/Solflare wallet (prebačen na Devnet način rada).',
    devnetCreatedSuccess: '3 testna token računa su kreirana (2 s balansom + 1 prazan)! Osvježavam listu...',

    howTitle: 'Kako ovo radi i zašto je sigurno?',
    howStep1Title: '1. Oslobađaš zaključani SOL rent',
    howStep1Desc:
      'Na Solani svaki token račun u tvom walletu zaključava ~0,00204 SOL depozita. Kad zatvoriš prazne ili mrtve račune, taj pravi SOL se vraća — čak i kad sam token vrijedi 0 €.',
    howStep2Title: '2. Nema slanja smeća na tuđi wallet',
    howStep2Desc:
      'Tvoja stranica ne traži da šalješ mrtve coine drugdje (to bi potrošilo novi rent). Sve se događa atomarno unutar tvog walleta: Burn → CloseAccount → Split.',
    howStep3Title: '3. Nema custom pametnih ugovora',
    howStep3Desc:
      'Koristimo isključivo službene Solana SPL Token i System Program instrukcije. Nema token approvala ni rizika od skrivenog pražnjenja walleta.',
    disclaimerText:
      'Napomena: Dobrovoljna Web3 usluga čišćenja walleta bez obećanja povrata, dividende ili udjela u elektrani. Prikupljena sredstva koriste se za financiranje pilot solarne elektrane od 50 kW. Ovaj kod je open-source.',

    shareModalTitle: 'Čišćenje završeno!',
    shareModalSubtitleDemo:
      'Simulacija uspješna — evo kako izgleda viralna kartica koju korisnik dijeli na X-u i TikToku:',
    shareModalSubtitleReal:
      'Upravo si očistio wallet i pomogao izgradnji stvarne solarne elektrane!',
    shareStatDead: 'Mrtvih coina očišćeno',
    shareStatReclaimed: 'Oslobođenog SOL-a',
    shareStatWatts: 'Solarnih vata financirano',
    shareStatCo2: 'Godišnja ušteda CO₂',
    shareDownload: 'Preuzmi PNG karticu',
    shareOnX: 'Podijeli na X (Twitter)',
    shareClose: 'Zatvori',
    shareTxLinks: 'Transakcije na Solscanu:',
    shareViewDemoBadge: 'DEMO CERTIFIKAT',
    shareBackToWallet: 'Nazad na tvoj wallet',
    shareEstKwh: 'Godišnja proizvodnja',

    footerNote:
      'SOLAR SWEEP je open-source prototip. Za objavu zamijeni TREASURY_ADDRESS u src/config.ts svojom javnom Solana adresom.',

    profileTitle: 'Tvoje ime i mreže (opcionalno)',
    profileSubtitle: 'Bez lozinke — za ljestvicu i PNG certifikat',
    profileSaved: 'Spremljeno',
    profileUsernameLabel: 'Korisničko ime (što god želiš)',
    profileUsernamePlaceholder: 'npr. SolarHero, ivan.sol...',
    profileHint:
      'Upiši samo @ime ili zalijepi puni link — sprema se lokalno u preglednik i automatski se prikazuje na PNG certifikatu i ljestvici.',
    profilePreviewLabel: 'Pregled tvoje značke',

    leaderboardTitle: 'Top Solar Supporters (Ljestvica)',
    leaderboardSubtitle:
      'Svaki očišćeni račun dodaje vate uz tvoje korisničko ime i klikabilne profile na mrežama.',
    lbColSupporter: 'Podržavatelj',
    lbColSocials: 'Društvene mreže',
    lbColSwept: 'Očišćeno',
    lbColWatts: 'Financirano',
    leaderboardLocalNote:
      'Prikazuju se isključivo stvarne, potvrđene ON-CHAIN transakcije s javnog Treasury walleta (imena i društvene mreže spremaju se lokalno u pregledniku dok se ne spoji zajednička baza).',
    lbSearchPlaceholder: 'Pronađi sebe: ime, @X, @TikTok, @IG ili wallet...',
    lbTabAll: 'Svi',
    lbTabX: 'X natjecanje',
    lbTabTikTok: 'TikTok natjecanje',
    lbTabInstagram: 'Instagram',
    lbMyRankLabel: 'Tvoj trenutni rang',
    lbLeadingMessage: 'Ti si trenutno #1! 🏆',
    lbGapPrefix: 'Još',
    lbGapMid: 'do mjesta',
    lbCopyRankLink: 'Kopiraj link na moj rang',
    lbLinkCopied: 'Link kopiran!',
    lbYouBadge: 'TI',
    lbNoMatches: 'Nema sudionika za ovaj filter ili pretragu.',
    lbColCertificate: 'Certifikat',
    lbCertificateBtn: 'PNG',
    lbSyncOnChainBtn: 'Osvježi s blockchaina',
    lbSyncing: 'Učitavam...',
    lbOnChainBadge: 'ON-CHAIN',

    shareCopyCaption: 'Kopiraj opis za TikTok / IG',
    shareCaptionCopied: 'Opis kopiran!',
  },
  en: {
    brandName: 'SOLAR SWEEP',
    brandTagline: 'Dead Coins → Live Watts',
    navDevnet: 'Devnet (Test)',
    navMainnet: 'Mainnet-Beta',
    mainnetWarning:
      'WARNING: On Mainnet-Beta you are closing real token accounts and permanently burning selected tokens. Verify every item and your Phantom/Solflare simulation before signing!',
    devnetBanner:
      'Safe test mode (Solana Devnet). Zero risk to real funds.',

    heroEyebrow: 'Pilot Solar Farm #1 • 50 kW • Croatia',
    heroTitle: 'Sweep dead meme coins. Turn them into live solar watts.',
    heroSubtitle:
      'Every old token account on Solana locks ~0.00204 SOL in rent deposit. Unlock that SOL in 1 click — keep most of it for yourself and voluntarily route a share into building a real 50 kW solar farm.',

    fundedLabel: 'Raised (Treasury)',
    wattsFundedLabel: 'Funded capacity',
    treasuryAddressLabel: 'Public Treasury wallet',
    copied: 'Copied!',
    copy: 'Copy',
    solscan: 'Solscan',
    demoIncludedNote: 'includes demo simulation',
    solPriceLabel: 'SOL price',
    goal1Title: 'Goal 1: Company & Permits',
    goal2Title: 'Goal 2: 50 kW Solar Plant',
    goalStatusActive: 'Collecting now',
    goalStatusNext: 'Next after Goal 1',
    goalStatusDone: 'Completed',
    goalRemainingPrefix: 'Remaining',
    goalActiveTag: 'Active goal',
    sameWalletWaterfallNote:
      'All funds go to one address — Goal 1 (€6,000) fills first, and every euro above €6,000 flows into Goal 2 (€70,000).',

    trustNoContract: '0 custom contracts',
    trustStandardSpl: 'Standard SPL Burn & Close',
    trustVoluntary: '100% voluntary',

    scannerTitle: '1. Scan a Solana address',
    scannerDesc:
      'Paste any public Solana address — read-only lookup, no wallet connection required.',
    addressPlaceholder: 'Paste Solana address (e.g. 7xK9...)',
    scanButton: 'Scan',
    scanning: 'Scanning...',
    tryDemoButton: 'Try Demo Data',
    demoActiveBadge: 'DEMO MODE (simulated dead meme coins)',
    connectedWalletBadge: 'Connected wallet',
    invalidAddressError: 'Invalid Solana public address. Please check your input.',
    scanError: 'Could not fetch accounts from RPC. Please try again or use Demo mode.',
    noTokensFound: 'No SPL token accounts found for this address.',
    rpcSettingsToggle: 'RPC Settings (Mainnet)',
    rpcSettingsLabel: 'Custom Mainnet RPC URL (optional)',
    rpcSettingsPlaceholder: 'https://mainnet.helius-rpc.com/?api-key=...',
    rpcSettingsHint:
      'Defaults to the built-in /api/solana-mainnet proxy. If the public node rate-limits requests, paste a free Helius or QuickNode RPC URL.',
    rpcSettingsSave: 'Save RPC',
    rpcSettingsReset: 'Use proxy',
    rpcSettingsSaved: 'RPC URL saved!',
    rpcSettingsUsingProxy: 'Active: built-in proxy',
    rpcSettingsUsingCustom: 'Active: custom RPC',

    foundSummaryPrefix: 'Found',
    foundSummaryMid: 'accounts holding',
    foundSummarySuffix: 'in locked SOL rent',
    selectEmpty: 'Select empty only (safest)',
    selectUnprotected: 'Select all unprotected',
    clearSelection: 'Clear selection',

    colToken: 'Token / Mint',
    colBalance: 'Balance',
    colRent: 'Unlocked SOL',
    colStatus: 'Status',

    statusEmpty: 'Empty — Safe',
    statusBurnClose: 'Burn + Close',
    statusProtected: 'Protected',
    statusFrozen: 'Frozen — cannot close',
    statusToken2022: 'Token-2022',
    simulationFailedPrefix: 'Pre-flight simulation failed:',

    burnWarningTitle: 'Heads up: non-zero token balances selected!',
    burnWarningBody:
      'These tokens will be PERMANENTLY BURNED before closing the account. Only select worthless dead meme coins you are sure you want gone.',

    panelTitle: '2. Split & sweep',
    splitPreset25: '25% Solar',
    splitPreset25Sub: '75% back to you',
    splitPreset50: '50% / 50%',
    splitPreset50Sub: 'Half you, half Solar',
    splitPreset100: '100% Solar',
    splitPreset100Sub: 'Hero mode',
    customSplitLabel: 'Custom split to Solar Farm #1',

    summaryAccounts: 'Selected accounts',
    summaryTotalUnlocked: 'Total SOL unlocked',
    summaryBackToYou: 'Back to your wallet',
    summaryToSolar: 'To Solar Farm #1',
    summaryWattsEquivalent: 'Solar watts funded (1 W ≈ €1.40)',
    summaryTxCount: 'Batched transactions',

    inspectorTitle: 'What your wallet actually signs',
    inspectorBurn: 'SPL Token / Token-2022 → Burn (only selected with balance)',
    inspectorClose: 'SPL Token / Token-2022 → CloseAccount (reclaims rent)',
    inspectorTransfer: 'System Program → Transfer chosen split to Solar Treasury',
    inspectorNote:
      'Phantom / Solflare simulates the exact net SOL change before signing. No hidden approvals or custom contracts.',

    ctaSimulate: 'Simulate 1-Click Sweep (Demo)',
    ctaConnect: 'Connect wallet to sweep',
    ctaSweep: 'Sweep & Fund Solar',
    ctaSweeping: 'Confirm transaction in wallet...',
    ctaSelectFirst: 'Select at least one token account',
    ctaWrongWallet: 'Connected wallet differs from scanned address. Scan your own wallet.',
    ctaReadOnlyHint:
      'Viewing another address in read-only mode. Connect that wallet to close accounts.',
    txSuccessPrefix: 'Transaction confirmed!',
    txErrorPrefix: 'Sweep error:',
    insufficientGasError:
      'This wallet has too little native SOL for the network fee. Please keep at least 0.00002 SOL (~€0.003) for gas.',
    gaslessReadyBadge: '⚡ Gasless active — works even with 0 SOL!',
    gaslessUnfundedNote:
      'Gasless Relayer needs a small top-up (e.g. 0.005 SOL) for ~500 gasless sweeps:',
    gaslessSignRequiredError:
      'Connected wallet does not support Gasless co-signing (signTransaction).',
    gaslessUnfundedError:
      'Gasless Relayer currently has no SOL for network fees. Send e.g. 0.005 SOL to:',
    sweepStagePreparing: 'Preparing Gasless transaction...',
    sweepStageSigning: 'Sign in wallet (0 SOL gas)...',
    sweepStageConfirming: 'Sweeping accounts on Solana...',
    leftoverSolCheckboxPrefix: 'Also include leftover SOL dust',
    leftoverSolCheckboxHint: 'Voluntary — small dust balances ≤ 0.05 SOL only.',

    referralTitle: 'Referral link',
    referralSubtitle: 'Share your link & earn 5% (max €5 per sweep)',
    referralActiveShort: 'Active code',
    referralYourLinkLabel: 'Your referral link (auto-paid on-chain)',
    referralYourLinkDesc:
      'Whenever someone sweeps via your link, you earn 5% of the Solar share (capped at €5 per sweep) atomically in the same transaction.',
    referralMyAddrPlaceholder: 'Enter your Solana address to generate link...',
    referralConnectHint:
      'Connect your Solana wallet (or enter an address above) to get your link.',
    referralCodeInputLabel: 'Referral code (address of who invited you)',
    referralCodePlaceholder: 'Paste Solana address (optional)',
    referralApplyBtn: 'Apply',
    referralSelfError: 'You cannot use your own wallet address as a referral.',
    referralActiveBadge: 'Referral active (5%, max €5)',
    summaryReferralReward: 'Referral reward (5%, max €5)',
    inspectorReferral: 'System Program → Transfer 5% (max €5) referral reward',
    referralPngBtn: 'PNG Card with QR Code',
    referralModalTitle: 'Your Referral PNG Card',
    referralModalSubtitle:
      'Anyone scanning this QR code opens your referral link (5%, max €5 auto-paid on-chain).',

    devnetLabTitle: 'Devnet Test Lab (free sandbox)',
    devnetLabDesc:
      'Want to test real on-chain Burn & Close with zero real money? Grab free Devnet SOL and mint 3 disposable test tokens into your wallet.',
    devnetFaucetBtn: 'Open Solana Devnet Faucet',
    devnetCreateBtn: 'Create 3 Test Meme Coins (Devnet)',
    devnetCreating: 'Creating test tokens...',
    devnetConnectHint: 'Connect Phantom/Solflare wallet first (switched to Devnet mode).',
    devnetCreatedSuccess: 'Created 3 test token accounts (2 with balance + 1 empty)! Refreshing list...',

    howTitle: 'How it works & why it is safe',
    howStep1Title: '1. Unlock trapped Solana rent',
    howStep1Desc:
      'Every Solana token account locks ~0.00204 SOL in rent deposit. Closing empty or dead accounts unlocks that real SOL — even if the token itself is worth €0.',
    howStep2Title: '2. Zero dust sent to us',
    howStep2Desc:
      'Sending dead coins elsewhere would just lock new rent. Everything happens atomically inside your wallet: Burn → CloseAccount → Split.',
    howStep3Title: '3. Zero custom smart contracts',
    howStep3Desc:
      'Only official SPL Token and System Program instructions are used. No delegate approvals, no opaque contracts, 100% open-source.',
    disclaimerText:
      'Notice: Voluntary Web3 wallet cleanup utility with no promise of financial return, dividend, or ownership share. Proceeds voluntarily support building a 50 kW pilot solar farm. Open-source code.',

    shareModalTitle: 'Sweep complete!',
    shareModalSubtitleDemo:
      'Demo simulation succeeded — this is the viral share card users post on X and TikTok:',
    shareModalSubtitleReal:
      'You just cleaned your wallet and helped power a real solar farm!',
    shareStatDead: 'Dead coins swept',
    shareStatReclaimed: 'SOL unlocked',
    shareStatWatts: 'Solar watts funded',
    shareStatCo2: 'Est. annual CO₂ saved',
    shareDownload: 'Download PNG card',
    shareOnX: 'Share on X (Twitter)',
    shareClose: 'Close',
    shareTxLinks: 'Transactions on Solscan:',
    shareViewDemoBadge: 'DEMO CERTIFICATE',
    shareBackToWallet: 'Back to your wallet',
    shareEstKwh: 'Est. annual output',

    footerNote:
      'SOLAR SWEEP is an open-source prototype. Replace TREASURY_ADDRESS in src/config.ts with your own public Solana wallet before going live.',

    profileTitle: 'Your name & socials (optional)',
    profileSubtitle: 'No password — shown on leaderboard & PNG card',
    profileSaved: 'Saved',
    profileUsernameLabel: 'Custom username (anything you like)',
    profileUsernamePlaceholder: 'e.g. SolarHero, ivan.sol...',
    profileHint:
      'Enter just @handle or paste a full profile URL — saved locally and added to your PNG certificate and leaderboard entry.',
    profilePreviewLabel: 'Badge preview',

    leaderboardTitle: 'Top Solar Supporters (Leaderboard)',
    leaderboardSubtitle:
      'Every sweep adds solar watts next to your chosen username and clickable social links.',
    lbColSupporter: 'Supporter',
    lbColSocials: 'Socials',
    lbColSwept: 'Swept',
    lbColWatts: 'Funded',
    leaderboardLocalNote:
      'Showing verified real ON-CHAIN sweeps from the public Treasury wallet only (custom usernames and socials are stored locally until a shared database is connected).',
    lbSearchPlaceholder: 'Find yourself: name, @X, @TikTok, @IG or wallet...',
    lbTabAll: 'All',
    lbTabX: 'X contest',
    lbTabTikTok: 'TikTok contest',
    lbTabInstagram: 'Instagram',
    lbMyRankLabel: 'Your current rank',
    lbLeadingMessage: 'You are currently #1! 🏆',
    lbGapPrefix: 'Only',
    lbGapMid: 'to overtake',
    lbCopyRankLink: 'Copy my rank link',
    lbLinkCopied: 'Link copied!',
    lbYouBadge: 'YOU',
    lbNoMatches: 'No participants match this filter or search.',
    lbColCertificate: 'Certificate',
    lbCertificateBtn: 'PNG',
    lbSyncOnChainBtn: 'Sync on-chain',
    lbSyncing: 'Syncing...',
    lbOnChainBadge: 'ON-CHAIN',

    shareCopyCaption: 'Copy TikTok / IG Caption',
    shareCaptionCopied: 'Caption copied!',
  },
} as const;

export type TranslationDict = Record<keyof typeof TRANSLATIONS.en, string>;

const ALL_TRANSLATIONS: Record<Lang, TranslationDict> = {
  hr: TRANSLATIONS.hr,
  en: TRANSLATIONS.en,
  ...EUROPE_LOCALES,
  ...GLOBAL_LOCALES,
};

export function getTranslations(lang: Lang): TranslationDict {
  return ALL_TRANSLATIONS[lang] ?? TRANSLATIONS.en;
}

export function detectInitialLanguage(): Lang {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY) as Lang | null;
    if (saved && saved in ALL_TRANSLATIONS) return saved;
  } catch {
    // ignore storage errors
  }

  if (typeof navigator !== 'undefined') {
    const candidates = navigator.languages?.length
      ? navigator.languages
      : [navigator.language];
    for (const raw of candidates) {
      const code = (raw || '').toLowerCase().split('-')[0];
      if (code === 'bs' || code === 'sr' || code === 'me' || code === 'hr') {
        return 'hr';
      }
      if (code && code in ALL_TRANSLATIONS) {
        return code as Lang;
      }
    }
  }

  return 'en';
}

export function saveLanguage(lang: Lang): void {
  try {
    localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch {
    // ignore storage errors
  }
}
