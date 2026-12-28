import type { Lang } from '../i18n';

export interface ExtrasDict {
  statusNftBurn: string;
  statusOpenOrders: string;
  inspectorNftBurn: string;
  inspectorOpenOrders: string;
  nftManualHint: string;
  phase1SupportLabel: string;
  phase1Badge: string;
  phase2PendingLabel: string;
  pendingBadge: string;
  plantStatusLabel: string;
  plantStatusPending: string;
  activeMilestoneLabel: string;
}

export const EXTRAS_TRANSLATIONS: Record<Lang, ExtrasDict> = {
  hr: {
    statusNftBurn: 'Spam NFT (~0.01 SOL)',
    statusOpenOrders: 'DEX OpenOrders (~0.023 SOL)',
    inspectorNftBurn: 'Metaplex → BurnNft (oslobađa ~0.01 SOL renta)',
    inspectorOpenOrders: 'OpenBook / Serum → CloseOpenOrders (~0.023 SOL)',
    nftManualHint:
      'NFT-ovi se nikad ne označavaju automatski — ručno označi samo spam/bezvrijedne NFT-ove.',
    phase1SupportLabel: 'Podrška za Fazu 1 (Firma & dozvole)',
    phase1Badge: 'FAZA 1',
    phase2PendingLabel: 'Ciljani vati (pending do kupnje elektrane)',
    pendingBadge: 'PENDING',
    plantStatusLabel: 'Status elektrane',
    plantStatusPending: 'U pripremi (Pending)',
    activeMilestoneLabel: 'Aktivna faza',
  },
  en: {
    statusNftBurn: 'Spam NFT (~0.01 SOL)',
    statusOpenOrders: 'DEX OpenOrders (~0.023 SOL)',
    inspectorNftBurn: 'Metaplex → BurnNft (unlocks ~0.01 SOL rent)',
    inspectorOpenOrders: 'OpenBook / Serum → CloseOpenOrders (~0.023 SOL)',
    nftManualHint:
      'NFTs are never auto-selected — manually tick only spam or worthless NFTs.',
    phase1SupportLabel: 'Phase 1 Launch Support (Company & Permits)',
    phase1Badge: 'PHASE 1',
    phase2PendingLabel: 'Target watts (pending plant purchase)',
    pendingBadge: 'PENDING',
    plantStatusLabel: 'Solar plant status',
    plantStatusPending: 'Pending purchase',
    activeMilestoneLabel: 'Active milestone',
  },
  de: {
    statusNftBurn: 'Spam-NFT (~0.01 SOL)',
    statusOpenOrders: 'DEX OpenOrders (~0.023 SOL)',
    inspectorNftBurn: 'Metaplex → BurnNft (~0.01 SOL Rent freigeben)',
    inspectorOpenOrders: 'OpenBook / Serum → CloseOpenOrders (~0.023 SOL)',
    nftManualHint:
      'NFTs werden nie automatisch gewählt — bitte nur Spam- oder wertlose NFTs manuell markieren.',
    phase1SupportLabel: 'Unterstützung Phase 1 (Firma & Genehmigungen)',
    phase1Badge: 'PHASE 1',
    phase2PendingLabel: 'Ziel-Watt (ausstehend bis Anlagenkauf)',
    pendingBadge: 'PENDING',
    plantStatusLabel: 'Anlagenstatus',
    plantStatusPending: 'Kauf ausstehend',
    activeMilestoneLabel: 'Aktive Phase',
  },
  es: {
    statusNftBurn: 'NFT spam (~0.01 SOL)',
    statusOpenOrders: 'DEX OpenOrders (~0.023 SOL)',
    inspectorNftBurn: 'Metaplex → BurnNft (libera ~0.01 SOL)',
    inspectorOpenOrders: 'OpenBook / Serum → CloseOpenOrders (~0.023 SOL)',
    nftManualHint:
      'Los NFTs nunca se seleccionan automáticamente: marca manualmente solo los spam.',
    phase1SupportLabel: 'Apoyo Fase 1 (Empresa y permisos)',
    phase1Badge: 'FASE 1',
    phase2PendingLabel: 'Vatios objetivo (pendiente de compra)',
    pendingBadge: 'PENDING',
    plantStatusLabel: 'Estado de la planta',
    plantStatusPending: 'Pendiente de compra',
    activeMilestoneLabel: 'Fase activa',
  },
  fr: {
    statusNftBurn: 'NFT spam (~0.01 SOL)',
    statusOpenOrders: 'DEX OpenOrders (~0.023 SOL)',
    inspectorNftBurn: 'Metaplex → BurnNft (libère ~0.01 SOL)',
    inspectorOpenOrders: 'OpenBook / Serum → CloseOpenOrders (~0.023 SOL)',
    nftManualHint:
      'Les NFT ne sont jamais cochés automatiquement — sélectionnez uniquement les spams.',
    phase1SupportLabel: 'Soutien Phase 1 (Société & permis)',
    phase1Badge: 'PHASE 1',
    phase2PendingLabel: 'Watts cibles (en attente d’achat)',
    pendingBadge: 'PENDING',
    plantStatusLabel: 'Statut de la centrale',
    plantStatusPending: 'Achat en attente',
    activeMilestoneLabel: 'Phase active',
  },
  it: {
    statusNftBurn: 'NFT spam (~0.01 SOL)',
    statusOpenOrders: 'DEX OpenOrders (~0.023 SOL)',
    inspectorNftBurn: 'Metaplex → BurnNft (sblocca ~0.01 SOL)',
    inspectorOpenOrders: 'OpenBook / Serum → CloseOpenOrders (~0.023 SOL)',
    nftManualHint:
      'Gli NFT non vengono mai selezionati automaticamente — spunta solo quelli spam.',
    phase1SupportLabel: 'Supporto Fase 1 (Società e permessi)',
    phase1Badge: 'FASE 1',
    phase2PendingLabel: 'Watt obiettivo (in attesa di acquisto)',
    pendingBadge: 'PENDING',
    plantStatusLabel: 'Stato impianto',
    plantStatusPending: 'Acquisto in attesa',
    activeMilestoneLabel: 'Fase attiva',
  },
  pt: {
    statusNftBurn: 'NFT spam (~0.01 SOL)',
    statusOpenOrders: 'DEX OpenOrders (~0.023 SOL)',
    inspectorNftBurn: 'Metaplex → BurnNft (libera ~0.01 SOL)',
    inspectorOpenOrders: 'OpenBook / Serum → CloseOpenOrders (~0.023 SOL)',
    nftManualHint:
      'NFTs nunca são selecionados automaticamente — marque apenas NFTs spam.',
    phase1SupportLabel: 'Apoio Fase 1 (Empresa e licenças)',
    phase1Badge: 'FASE 1',
    phase2PendingLabel: 'Watts alvo (pendente de compra)',
    pendingBadge: 'PENDING',
    plantStatusLabel: 'Status da usina',
    plantStatusPending: 'Compra pendente',
    activeMilestoneLabel: 'Fase ativa',
  },
  pl: {
    statusNftBurn: 'Spam NFT (~0.01 SOL)',
    statusOpenOrders: 'DEX OpenOrders (~0.023 SOL)',
    inspectorNftBurn: 'Metaplex → BurnNft (odblokowuje ~0.01 SOL)',
    inspectorOpenOrders: 'OpenBook / Serum → CloseOpenOrders (~0.023 SOL)',
    nftManualHint:
      'NFT nigdy nie są zaznaczane automatycznie — wybierz ręcznie tylko spam.',
    phase1SupportLabel: 'Wsparcie Fazy 1 (Spółka i pozwolenia)',
    phase1Badge: 'FAZA 1',
    phase2PendingLabel: 'Docelowe waty (oczekuje na zakup)',
    pendingBadge: 'PENDING',
    plantStatusLabel: 'Status elektrowni',
    plantStatusPending: 'Oczekuje na zakup',
    activeMilestoneLabel: 'Aktywna faza',
  },
  tr: {
    statusNftBurn: 'Spam NFT (~0.01 SOL)',
    statusOpenOrders: 'DEX OpenOrders (~0.023 SOL)',
    inspectorNftBurn: 'Metaplex → BurnNft (~0.01 SOL kira açar)',
    inspectorOpenOrders: 'OpenBook / Serum → CloseOpenOrders (~0.023 SOL)',
    nftManualHint:
      'NFT’ler asla otomatik seçilmez — yalnızca spam veya değersiz NFT’leri seçin.',
    phase1SupportLabel: 'Aşama 1 Desteği (Şirket & izinler)',
    phase1Badge: 'AŞAMA 1',
    phase2PendingLabel: 'Hedef watt (santral alımı bekleniyor)',
    pendingBadge: 'PENDING',
    plantStatusLabel: 'Santral durumu',
    plantStatusPending: 'Satın alma bekleniyor',
    activeMilestoneLabel: 'Aktif aşama',
  },
  ru: {
    statusNftBurn: 'Спам NFT (~0.01 SOL)',
    statusOpenOrders: 'DEX OpenOrders (~0.023 SOL)',
    inspectorNftBurn: 'Metaplex → BurnNft (освобождает ~0.01 SOL)',
    inspectorOpenOrders: 'OpenBook / Serum → CloseOpenOrders (~0.023 SOL)',
    nftManualHint:
      'NFT никогда не выбираются автоматически — отмечайте только спам вручную.',
    phase1SupportLabel: 'Поддержка Фазы 1 (Компания и разрешения)',
    phase1Badge: 'ФАЗА 1',
    phase2PendingLabel: 'Целевые ватты (ожидание покупки)',
    pendingBadge: 'PENDING',
    plantStatusLabel: 'Статус станции',
    plantStatusPending: 'Ожидание покупки',
    activeMilestoneLabel: 'Активная фаза',
  },
  zh: {
    statusNftBurn: '垃圾 NFT (~0.01 SOL)',
    statusOpenOrders: 'DEX OpenOrders (~0.023 SOL)',
    inspectorNftBurn: 'Metaplex → BurnNft（释放 ~0.01 SOL 租金）',
    inspectorOpenOrders: 'OpenBook / Serum → CloseOpenOrders (~0.023 SOL)',
    nftManualHint: 'NFT 绝不会自动勾选 — 请仅手动选择垃圾/无价值 NFT。',
    phase1SupportLabel: '阶段 1 支持（公司与许可）',
    phase1Badge: '阶段 1',
    phase2PendingLabel: '目标功率（待购买电站）',
    pendingBadge: 'PENDING',
    plantStatusLabel: '电站状态',
    plantStatusPending: '待购买',
    activeMilestoneLabel: '当前阶段',
  },
  ja: {
    statusNftBurn: 'スパムNFT (~0.01 SOL)',
    statusOpenOrders: 'DEX OpenOrders (~0.023 SOL)',
    inspectorNftBurn: 'Metaplex → BurnNft（約0.01 SOL解放）',
    inspectorOpenOrders: 'OpenBook / Serum → CloseOpenOrders (~0.023 SOL)',
    nftManualHint: 'NFTは自動選択されません。スパムNFTのみ手動で選択してください。',
    phase1SupportLabel: 'フェーズ1支援（法人・許認可）',
    phase1Badge: 'フェーズ1',
    phase2PendingLabel: '目標ワット（発電所購入待ち）',
    pendingBadge: 'PENDING',
    plantStatusLabel: '発電所ステータス',
    plantStatusPending: '購入待ち',
    activeMilestoneLabel: '現在のフェーズ',
  },
  ko: {
    statusNftBurn: '스팸 NFT (~0.01 SOL)',
    statusOpenOrders: 'DEX OpenOrders (~0.023 SOL)',
    inspectorNftBurn: 'Metaplex → BurnNft (~0.01 SOL 회수)',
    inspectorOpenOrders: 'OpenBook / Serum → CloseOpenOrders (~0.023 SOL)',
    nftManualHint: 'NFT는 자동 선택되지 않으며 스팸 NFT만 수동으로 선택하세요.',
    phase1SupportLabel: '1단계 지원 (법인 & 인허가)',
    phase1Badge: '1단계',
    phase2PendingLabel: '목표 와트 (발전소 구매 대기)',
    pendingBadge: 'PENDING',
    plantStatusLabel: '발전소 상태',
    plantStatusPending: '구매 대기 중',
    activeMilestoneLabel: '진행 단계',
  },
  ar: {
    statusNftBurn: 'NFT مزعج (~0.01 SOL)',
    statusOpenOrders: 'DEX OpenOrders (~0.023 SOL)',
    inspectorNftBurn: 'Metaplex → BurnNft (يحرر ~0.01 SOL)',
    inspectorOpenOrders: 'OpenBook / Serum → CloseOpenOrders (~0.023 SOL)',
    nftManualHint: 'لا يتم تحديد NFTs تلقائياً أبداً — حدد المزعجة منها يدوياً فقط.',
    phase1SupportLabel: 'دعم المرحلة 1 (الشركة والتراخيص)',
    phase1Badge: 'المرحلة 1',
    phase2PendingLabel: 'الواط المستهدف (قيد انتظار الشراء)',
    pendingBadge: 'PENDING',
    plantStatusLabel: 'حالة المحطة',
    plantStatusPending: 'بانتظار الشراء',
    activeMilestoneLabel: 'المرحلة النشطة',
  },
  hi: {
    statusNftBurn: 'स्पैम NFT (~0.01 SOL)',
    statusOpenOrders: 'DEX OpenOrders (~0.023 SOL)',
    inspectorNftBurn: 'Metaplex → BurnNft (~0.01 SOL रेंट मुक्त)',
    inspectorOpenOrders: 'OpenBook / Serum → CloseOpenOrders (~0.023 SOL)',
    nftManualHint: 'NFT कभी स्वतः नहीं चुने जाते — केवल स्पैम NFT मैनुअल रूप से चुनें।',
    phase1SupportLabel: 'चरण 1 समर्थन (कंपनी व अनुमतियां)',
    phase1Badge: 'चरण 1',
    phase2PendingLabel: 'लक्षित वॉट (प्लांट खरीद लंबित)',
    pendingBadge: 'PENDING',
    plantStatusLabel: 'प्लांट स्थिति',
    plantStatusPending: 'खरीद लंबित',
    activeMilestoneLabel: 'सक्रिय चरण',
  },
};

export function getExtrasTranslations(lang: Lang): ExtrasDict {
  return EXTRAS_TRANSLATIONS[lang] ?? EXTRAS_TRANSLATIONS.en;
}
