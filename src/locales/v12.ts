import type { Lang } from '../i18n';

export interface V12Translations {
  tabAll: string;
  tabEmpty: string;
  tabDust: string;
  tabNfts: string;
  tabDefi: string;
  tabApprovals: string;
  preset0Label: string;
  preset0Sub: string;
  zeroFeeBadge: string;
  swapToSolButton: string;
  swappingLabel: string;
  swapSuccess: string;
  swapDemoSuccess: string;
  highValueProtectedBadge: string;
  statusStakeWithdraw: string;
  inspectorStake: string;
  cnftSectionTitle: string;
  cnftSectionHint: string;
  cnftBurnButton: string;
  cnftBurningLabel: string;
  cnftBurnSuccess: string;
  cnftNoRentBadge: string;
  marketPriceValuePrefix: string;
}

const EN: V12Translations = {
  tabAll: 'All',
  tabEmpty: 'Empty',
  tabDust: 'Dust / Swap',
  tabNfts: 'NFTs & cNFTs',
  tabDefi: 'DeFi & Stake',
  tabApprovals: 'Approvals',
  preset0Label: '0% Free',
  preset0Sub: 'Keep 100%',
  zeroFeeBadge: '0% mandatory fee — keep 100% of your SOL',
  swapToSolButton: 'Swap → SOL',
  swappingLabel: 'Swapping…',
  swapSuccess: 'Swapped to SOL via Jupiter — account is now empty & ready to close!',
  swapDemoSuccess: 'Demo swap complete — token turned to 0 balance (ready to close for rent)!',
  highValueProtectedBadge: 'Protected (≥$1)',
  statusStakeWithdraw: 'Inactive Stake',
  inspectorStake: 'StakeProgram.withdraw (native close)',
  cnftSectionTitle: 'Compressed Spam NFTs (cNFTs)',
  cnftSectionHint:
    'Burn unwanted spam airdrop cNFTs using native Metaplex Bubblegum. cNFTs do not lock rent SOL.',
  cnftBurnButton: 'Burn cNFT',
  cnftBurningLabel: 'Burning…',
  cnftBurnSuccess: 'cNFT burned permanently.',
  cnftNoRentBadge: '0 SOL rent',
  marketPriceValuePrefix: '≈',
};

const HR: V12Translations = {
  tabAll: 'Sve',
  tabEmpty: 'Prazni',
  tabDust: 'Dust / Swap',
  tabNfts: 'NFT & cNFT',
  tabDefi: 'DeFi & Stake',
  tabApprovals: 'Odobrenja',
  preset0Label: '0% Free',
  preset0Sub: 'Zadrži 100%',
  zeroFeeBadge: '0% obvezne provizije — zadržiš 100% svog SOL-a',
  swapToSolButton: 'Swap → SOL',
  swappingLabel: 'Mijenjam…',
  swapSuccess: 'Zamijenjeno u SOL preko Jupitera — račun je sada prazan i spreman za zatvaranje!',
  swapDemoSuccess: 'Demo zamjena gotova — stanje je 0 (sada ga možeš zatvoriti za rent)!',
  highValueProtectedBadge: 'Zaštićeno (≥$1)',
  statusStakeWithdraw: 'Neaktivni Stake',
  inspectorStake: 'StakeProgram.withdraw (nativno zatvaranje)',
  cnftSectionTitle: 'Komprimirani Spam NFT-ovi (cNFT)',
  cnftSectionHint:
    'Trajno spali neželjene spam airdrop cNFT-ove preko nativnog Metaplex Bubbleguma. cNFT-ovi ne zaključavaju SOL rent.',
  cnftBurnButton: 'Spali cNFT',
  cnftBurningLabel: 'Spaljujem…',
  cnftBurnSuccess: 'cNFT je trajno spaljen.',
  cnftNoRentBadge: '0 SOL rent',
  marketPriceValuePrefix: '≈',
};

const DE: V12Translations = {
  tabAll: 'Alle',
  tabEmpty: 'Leer',
  tabDust: 'Dust / Swap',
  tabNfts: 'NFTs & cNFTs',
  tabDefi: 'DeFi & Stake',
  tabApprovals: 'Freigaben',
  preset0Label: '0% Frei',
  preset0Sub: '100% behalten',
  zeroFeeBadge: '0% Pflichtgebühr — behalte 100% deines SOL',
  swapToSolButton: 'Swap → SOL',
  swappingLabel: 'Tauschen…',
  swapSuccess: 'Über Jupiter in SOL getauscht — Konto ist jetzt leer & schließbar!',
  swapDemoSuccess: 'Demo-Swap abgeschlossen — Saldo ist 0 (bereit zum Schließen)!',
  highValueProtectedBadge: 'Geschützt (≥$1)',
  statusStakeWithdraw: 'Inaktiver Stake',
  inspectorStake: 'StakeProgram.withdraw (nativ)',
  cnftSectionTitle: 'Komprimierte Spam-NFTs (cNFTs)',
  cnftSectionHint:
    'Verbrenne unerwünschte Spam-cNFTs über natives Metaplex Bubblegum. cNFTs sperren keine SOL-Miete.',
  cnftBurnButton: 'cNFT brennen',
  cnftBurningLabel: 'Brennt…',
  cnftBurnSuccess: 'cNFT dauerhaft verbrannt.',
  cnftNoRentBadge: '0 SOL Miete',
  marketPriceValuePrefix: '≈',
};

const ES: V12Translations = {
  tabAll: 'Todo',
  tabEmpty: 'Vacías',
  tabDust: 'Dust / Swap',
  tabNfts: 'NFTs y cNFTs',
  tabDefi: 'DeFi y Stake',
  tabApprovals: 'Permisos',
  preset0Label: '0% Gratis',
  preset0Sub: 'Quédate 100%',
  zeroFeeBadge: '0% comisión obligatoria — quédate el 100% de tu SOL',
  swapToSolButton: 'Swap → SOL',
  swappingLabel: 'Cambiando…',
  swapSuccess: '¡Cambiado a SOL vía Jupiter — la cuenta ya está vacía para cerrar!',
  swapDemoSuccess: 'Demo swap listo — balance a 0 (¡listo para cerrar y recuperar rent!).',
  highValueProtectedBadge: 'Protegido (≥$1)',
  statusStakeWithdraw: 'Stake inactivo',
  inspectorStake: 'StakeProgram.withdraw (nativo)',
  cnftSectionTitle: 'NFTs Spam Comprimidos (cNFTs)',
  cnftSectionHint:
    'Quema cNFTs spam usando Metaplex Bubblegum nativo. Los cNFTs no bloquean rent en SOL.',
  cnftBurnButton: 'Quemar cNFT',
  cnftBurningLabel: 'Quemando…',
  cnftBurnSuccess: 'cNFT quemado permanentemente.',
  cnftNoRentBadge: '0 SOL rent',
  marketPriceValuePrefix: '≈',
};

const FR: V12Translations = {
  tabAll: 'Tout',
  tabEmpty: 'Vides',
  tabDust: 'Dust / Swap',
  tabNfts: 'NFT & cNFT',
  tabDefi: 'DeFi & Stake',
  tabApprovals: 'Autorisations',
  preset0Label: '0% Gratuit',
  preset0Sub: 'Gardez 100%',
  zeroFeeBadge: '0% de frais obligatoires — gardez 100% de vos SOL',
  swapToSolButton: 'Swap → SOL',
  swappingLabel: 'Échange…',
  swapSuccess: 'Échangé en SOL via Jupiter — compte vide prêt à être fermé !',
  swapDemoSuccess: 'Démo swap terminé — solde à 0 (prêt à fermer !)',
  highValueProtectedBadge: 'Protégé (≥$1)',
  statusStakeWithdraw: 'Stake inactif',
  inspectorStake: 'StakeProgram.withdraw (natif)',
  cnftSectionTitle: 'NFTs Spam Compressés (cNFT)',
  cnftSectionHint:
    'Brûlez les cNFT spam via Metaplex Bubblegum natif. Les cNFT ne bloquent pas de rent SOL.',
  cnftBurnButton: 'Brûler cNFT',
  cnftBurningLabel: 'Suppression…',
  cnftBurnSuccess: 'cNFT brûlé définitivement.',
  cnftNoRentBadge: '0 SOL rent',
  marketPriceValuePrefix: '≈',
};

const MAP: Partial<Record<Lang, V12Translations>> = {
  en: EN,
  hr: HR,
  de: DE,
  es: ES,
  fr: FR,
};

export function getV12Translations(lang: Lang): V12Translations {
  return MAP[lang] ?? EN;
}
