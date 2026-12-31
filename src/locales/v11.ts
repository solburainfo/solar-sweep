import type { Lang } from '../i18n';

export interface V11Dict {
  safeModeLabel: string;
  safeModeBadge: string;
  safeModeHint: string;
  proModeLabel: string;
  proModeHint: string;
  safeModeHiddenNotice: string;
  switchToProButton: string;
  ledgerModeLabel: string;
  ledgerModeHint: string;
  revokePanelTitle: string;
  revokePanelDesc: string;
  revokeAllButton: string;
  revokeOneButton: string;
  revokingLabel: string;
  revokeSuccess: string;
  noApprovalsBadge: string;
  delegateSpenderLabel: string;
  allowanceLabel: string;
  taxExportButton: string;
  taxExportHint: string;
  taxExportDemoLabel: string;
}

const EN_V11: V11Dict = {
  safeModeLabel: 'Safe Mode',
  safeModeBadge: 'Empty Only',
  safeModeHint: 'Closes only 0-balance accounts & empty OpenOrders (0% chance of burning tokens or NFTs).',
  proModeLabel: 'Pro Mode',
  proModeHint: 'Unlocks dust token burning & manual spam NFT closing.',
  safeModeHiddenNotice: '{count} non-empty token/NFT account(s) hidden in Safe Mode.',
  switchToProButton: 'Show in Pro Mode',
  ledgerModeLabel: 'Ledger Hardware Mode (max 4/tx • Legacy TX)',
  ledgerModeHint: 'Splits cleanup into smaller Legacy transactions so Ledger devices sign cleanly without ALT errors.',
  revokePanelTitle: 'Active Token Approvals (Delegates)',
  revokePanelDesc: 'Old dApps or DEXs still hold spending permission on these accounts. Uses official SPL Revoke (0 custom contracts).',
  revokeAllButton: 'Revoke All',
  revokeOneButton: 'Revoke',
  revokingLabel: 'Revoking...',
  revokeSuccess: 'Token approval(s) revoked cleanly on-chain.',
  noApprovalsBadge: '0 Active Approvals',
  delegateSpenderLabel: 'Spender',
  allowanceLabel: 'Allowance',
  taxExportButton: 'Export CSV Tax Report',
  taxExportHint: 'Client-side Koinly / CoinTracker compatible CSV with Solscan links.',
  taxExportDemoLabel: 'Demo CSV',
};

const V11_TRANSLATIONS: Partial<Record<Lang, V11Dict>> = {
  en: EN_V11,
  hr: {
    safeModeLabel: 'Safe Mode',
    safeModeBadge: 'Samo prazni',
    safeModeHint: 'Zatvara isključivo račune s 0 tokena i prazne OpenOrders (0% rizika od spaljivanja tokena ili NFT-ova).',
    proModeLabel: 'Pro Mode',
    proModeHint: 'Otključava spaljivanje bezvrijednih dust tokena i ručno uklanjanje spam NFT-ova.',
    safeModeHiddenNotice: '{count} nepraznih token/NFT računa je zaštićeno i skriveno u Safe Modeu.',
    switchToProButton: 'Prikaži u Pro Modeu',
    ledgerModeLabel: 'Ledger Hardware Mode (max 4/tx • Legacy TX)',
    ledgerModeHint: 'Dijeli transakcije na manje Legacy pakete kako bi Ledger uređaji potpisivali bez grešaka.',
    revokePanelTitle: 'Aktivna odobrenja tokena (Delegati)',
    revokePanelDesc: 'Stari dApp-ovi ili DEX-ovi još imaju dopuštenje trošenja s ovih računa. Koristi službeni SPL Revoke (0 custom ugovora).',
    revokeAllButton: 'Opozovi sve',
    revokeOneButton: 'Opozovi',
    revokingLabel: 'Opozivam...',
    revokeSuccess: 'Odobrenja su uspješno opozvana on-chain.',
    noApprovalsBadge: '0 aktivnih odobrenja',
    delegateSpenderLabel: 'Ovlaštena adresa',
    allowanceLabel: 'Limit',
    taxExportButton: 'Izvezi CSV porezni izvještaj',
    taxExportHint: 'CSV kompatibilan s Koinly / CoinTracker alatima i Solscan linkovima (100% u pregledniku).',
    taxExportDemoLabel: 'Demo CSV',
  },
  de: {
    safeModeLabel: 'Safe Mode',
    safeModeBadge: 'Nur leere',
    safeModeHint: 'Schließt nur Konten mit 0 Guthaben & leere OpenOrders (0% Risiko für Token- oder NFT-Burn).',
    proModeLabel: 'Pro Mode',
    proModeHint: 'Schaltet Dust-Token-Burn & manuelles Entfernen von Spam-NFTs frei.',
    safeModeHiddenNotice: '{count} nicht-leere Token-/NFT-Konten sind im Safe Mode ausgeblendet.',
    switchToProButton: 'Im Pro Mode zeigen',
    ledgerModeLabel: 'Ledger Hardware Mode (max 4/tx • Legacy TX)',
    ledgerModeHint: 'Teilt Bereinigungen in kleine Legacy-Transaktionen für problemlose Ledger-Signaturen.',
    revokePanelTitle: 'Aktive Token-Freigaben (Delegates)',
    revokePanelDesc: 'Alte dApps haben noch Ausgaberechte. Nutzt offizielles SPL Revoke (0 eigene Contracts).',
    revokeAllButton: 'Alle widerrufen',
    revokeOneButton: 'Widerrufen',
    revokingLabel: 'Wird widerrufen...',
    revokeSuccess: 'Token-Freigabe(n) erfolgreich on-chain widerrufen.',
    noApprovalsBadge: '0 aktive Freigaben',
    delegateSpenderLabel: 'Spender',
    allowanceLabel: 'Limit',
    taxExportButton: 'CSV-Steuerbericht exportieren',
    taxExportHint: 'Koinly- / CoinTracker-kompatible CSV mit Solscan-Links (lokal im Browser).',
    taxExportDemoLabel: 'Demo CSV',
  },
  es: {
    safeModeLabel: 'Safe Mode',
    safeModeBadge: 'Solo vacías',
    safeModeHint: 'Cierra únicamente cuentas con saldo 0 y OpenOrders vacías (0% riesgo de quemar tokens o NFTs).',
    proModeLabel: 'Pro Mode',
    proModeHint: 'Desbloquea la quema de tokens dust y eliminación manual de NFTs spam.',
    safeModeHiddenNotice: '{count} cuenta(s) con saldo/NFT ocultas en Safe Mode.',
    switchToProButton: 'Ver en Pro Mode',
    ledgerModeLabel: 'Modo Ledger Hardware (máx. 4/tx • Legacy TX)',
    ledgerModeHint: 'Divide en transacciones Legacy más pequeñas para firmar sin errores en Ledger.',
    revokePanelTitle: 'Permisos activos de tokens (Delegados)',
    revokePanelDesc: 'dApps antiguas aún tienen permiso de gasto. Usa SPL Revoke oficial (0 contratos propios).',
    revokeAllButton: 'Revocar todos',
    revokeOneButton: 'Revocar',
    revokingLabel: 'Revocando...',
    revokeSuccess: 'Permiso(s) revocados on-chain correctamente.',
    noApprovalsBadge: '0 permisos activos',
    delegateSpenderLabel: 'Autorizado',
    allowanceLabel: 'Límite',
    taxExportButton: 'Exportar informe fiscal CSV',
    taxExportHint: 'CSV compatible con Koinly / CoinTracker con enlaces a Solscan.',
    taxExportDemoLabel: 'Demo CSV',
  },
  fr: {
    safeModeLabel: 'Safe Mode',
    safeModeBadge: 'Vides uniquement',
    safeModeHint: 'Ferme uniquement les comptes à solde 0 et OpenOrders vides (0% risque de brûler des tokens ou NFTs).',
    proModeLabel: 'Pro Mode',
    proModeHint: 'Débloque le burn des tokens dust et la suppression manuelle des NFTs spam.',
    safeModeHiddenNotice: '{count} compte(s) non vide(s)/NFT masqué(s) en Safe Mode.',
    switchToProButton: 'Afficher en Pro Mode',
    ledgerModeLabel: 'Mode Ledger Hardware (max 4/tx • Legacy TX)',
    ledgerModeHint: 'Découpe en petites transactions Legacy compatibles Ledger.',
    revokePanelTitle: 'Autorisations actives de tokens (Délégués)',
    revokePanelDesc: 'D’anciennes dApps gardent un droit de dépense. Utilise SPL Revoke officiel (0 contrat personnalisé).',
    revokeAllButton: 'Tout révoquer',
    revokeOneButton: 'Révoquer',
    revokingLabel: 'Révocation...',
    revokeSuccess: 'Autorisation(s) révoquées on-chain avec succès.',
    noApprovalsBadge: '0 autorisation active',
    delegateSpenderLabel: 'Délégué',
    allowanceLabel: 'Plafond',
    taxExportButton: 'Exporter rapport fiscal CSV',
    taxExportHint: 'CSV compatible Koinly / CoinTracker avec liens Solscan.',
    taxExportDemoLabel: 'Demo CSV',
  },
};

export function getV11Translations(lang: Lang): V11Dict {
  return V11_TRANSLATIONS[lang] ?? EN_V11;
}
