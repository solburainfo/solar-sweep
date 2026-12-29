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
  exitDemoButton: string;
  footerSslBadge: string;
  footerNoContractBadge: string;
  footerNonCustodialBadge: string;
  footerPrivacyBadge: string;
  footerAntiPhishing: string;
  footerLegalLine: string;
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
    exitDemoButton: 'Izađi iz Demo načina',
    footerSslBadge: 'HTTPS / TLS 1.3 + HSTS',
    footerNoContractBadge: '0 vlastitih ugovora',
    footerNonCustodialBadge: '100% Non-Custodial',
    footerPrivacyBadge: 'Bez kolačića praćenja • GDPR',
    footerAntiPhishing:
      'Službena domena: solbura.com — nikad ne tražimo seed phrase niti privatne ključeve.',
    footerLegalLine:
      'Isključivo dobrovoljni open-source alat (usklađeno s EU MiCA) — bez obećanja profita, udjela ili budućeg tokena.',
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
    exitDemoButton: 'Exit Demo Mode',
    footerSslBadge: 'HTTPS / TLS 1.3 + HSTS',
    footerNoContractBadge: '0 Custom Contracts',
    footerNonCustodialBadge: '100% Non-Custodial',
    footerPrivacyBadge: 'Zero Tracking Cookies • GDPR',
    footerAntiPhishing:
      'Official domain: solbura.com — we never ask for seed phrases or private keys.',
    footerLegalLine:
      'Strictly voluntary open-source tool (EU MiCA compliant) — no promise of profit, equity, buyback, or future token.',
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
    exitDemoButton: 'Demo-Modus beenden',
    footerSslBadge: 'HTTPS / TLS 1.3 + HSTS',
    footerNoContractBadge: '0 eigene Contracts',
    footerNonCustodialBadge: '100% Non-Custodial',
    footerPrivacyBadge: 'Keine Tracking-Cookies • DSGVO',
    footerAntiPhishing:
      'Offizielle Domain: solbura.com — wir fragen niemals nach Seed-Phrasen oder privaten Schlüsseln.',
    footerLegalLine:
      'Rein freiwilliges Open-Source-Tool (EU-MiCA-konform) — kein Gewinn-, Anteils- oder Token-Versprechen.',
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
    exitDemoButton: 'Salir del modo Demo',
    footerSslBadge: 'HTTPS / TLS 1.3 + HSTS',
    footerNoContractBadge: '0 contratos propios',
    footerNonCustodialBadge: '100% Non-Custodial',
    footerPrivacyBadge: 'Sin cookies de rastreo • RGPD',
    footerAntiPhishing:
      'Dominio oficial: solbura.com — nunca pedimos frases semilla ni claves privadas.',
    footerLegalLine:
      'Herramienta open-source estrictamente voluntaria (conforme a MiCA de la UE) — sin promesas de beneficio ni tokens futuros.',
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
    exitDemoButton: 'Quitter le mode Démo',
    footerSslBadge: 'HTTPS / TLS 1.3 + HSTS',
    footerNoContractBadge: '0 contrat personnalisé',
    footerNonCustodialBadge: '100% Non-Custodial',
    footerPrivacyBadge: 'Zéro cookie de suivi • RGPD',
    footerAntiPhishing:
      'Domaine officiel : solbura.com — nous ne demandons jamais de phrase secrète ni de clé privée.',
    footerLegalLine:
      'Outil open-source strictement volontaire (conforme MiCA UE) — aucune promesse de profit, part ou futur token.',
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
    exitDemoButton: 'Esci dalla modalità Demo',
    footerSslBadge: 'HTTPS / TLS 1.3 + HSTS',
    footerNoContractBadge: '0 contratti personalizzati',
    footerNonCustodialBadge: '100% Non-Custodial',
    footerPrivacyBadge: 'Zero cookie di tracciamento • GDPR',
    footerAntiPhishing:
      'Dominio ufficiale: solbura.com — non chiediamo mai seed phrase o chiavi private.',
    footerLegalLine:
      'Strumento open-source strettamente volontario (conforme MiCA UE) — nessuna promessa di profitto o token futuro.',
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
    exitDemoButton: 'Sair do modo Demo',
    footerSslBadge: 'HTTPS / TLS 1.3 + HSTS',
    footerNoContractBadge: '0 contratos próprios',
    footerNonCustodialBadge: '100% Non-Custodial',
    footerPrivacyBadge: 'Zero cookies de rastreio • GDPR',
    footerAntiPhishing:
      'Domínio oficial: solbura.com — nunca pedimos seed phrase nem chaves privadas.',
    footerLegalLine:
      'Ferramenta open-source estritamente voluntária (conforme MiCA UE) — sem promessa de lucro ou token futuro.',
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
    exitDemoButton: 'Wyjdź z trybu Demo',
    footerSslBadge: 'HTTPS / TLS 1.3 + HSTS',
    footerNoContractBadge: '0 własnych kontraktów',
    footerNonCustodialBadge: '100% Non-Custodial',
    footerPrivacyBadge: 'Brak ciasteczek śledzących • RODO',
    footerAntiPhishing:
      'Oficjalna domena: solbura.com — nigdy nie prosimy o seed phrase ani klucze prywatne.',
    footerLegalLine:
      'Wyłącznie dobrowolne narzędzie open-source (zgodne z EU MiCA) — bez obietnic zysku ani przyszłych tokenów.',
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
    exitDemoButton: 'Demo Modundan Çık',
    footerSslBadge: 'HTTPS / TLS 1.3 + HSTS',
    footerNoContractBadge: '0 Özel Sözleşme',
    footerNonCustodialBadge: '%100 Non-Custodial',
    footerPrivacyBadge: 'İzleme Çerezi Yok • GDPR',
    footerAntiPhishing:
      'Resmi alan adı: solbura.com — asla seed phrase veya özel anahtar istemeyiz.',
    footerLegalLine:
      'Tamamen gönüllü açık kaynak araç (AB MiCA uyumlu) — kâr, hisse veya gelecek token vaadi yoktur.',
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
    exitDemoButton: 'Выйти из Демо',
    footerSslBadge: 'HTTPS / TLS 1.3 + HSTS',
    footerNoContractBadge: '0 своих контрактов',
    footerNonCustodialBadge: '100% Non-Custodial',
    footerPrivacyBadge: 'Без tracking-cookie • GDPR',
    footerAntiPhishing:
      'Официальный домен: solbura.com — мы никогда не запрашиваем сид-фразы или приватные ключи.',
    footerLegalLine:
      'Исключительно добровольный open-source инструмент (EU MiCA) — без обещаний прибыли или будущих токенов.',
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
    exitDemoButton: '退出体验模式',
    footerSslBadge: 'HTTPS / TLS 1.3 + HSTS',
    footerNoContractBadge: '0 自定义合约',
    footerNonCustodialBadge: '100% 非托管',
    footerPrivacyBadge: '零追踪 Cookie • GDPR',
    footerAntiPhishing:
      '官方域名：solbura.com — 我们绝不会索要助记词或私钥。',
    footerLegalLine:
      '纯自愿开源工具（符合欧盟 MiCA）— 不承诺利润、股权、回购或未来代币。',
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
    exitDemoButton: 'デモモードを終了',
    footerSslBadge: 'HTTPS / TLS 1.3 + HSTS',
    footerNoContractBadge: '独自コントラクト 0',
    footerNonCustodialBadge: '100% ノンカストディアル',
    footerPrivacyBadge: '追跡Cookieなし • GDPR',
    footerAntiPhishing:
      '公式ドメイン: solbura.com — シードフレーズや秘密鍵を求めることは一切ありません。',
    footerLegalLine:
      '完全任意のオープンソースツール（EU MiCA準拠）— 利益・持分・将来のトークンを約束しません。',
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
    exitDemoButton: '데모 모드 종료',
    footerSslBadge: 'HTTPS / TLS 1.3 + HSTS',
    footerNoContractBadge: '커스텀 컨트랙트 0개',
    footerNonCustodialBadge: '100% 비수탁형',
    footerPrivacyBadge: '추적 쿠키 없음 • GDPR',
    footerAntiPhishing:
      '공식 도메인: solbura.com — 시드 구문이나 개인 키를 절대 요구하지 않습니다.',
    footerLegalLine:
      '전적으로 자발적인 오픈소스 도구 (EU MiCA 준수) — 수익, 지분, 미래 토큰을 약속하지 않습니다.',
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
    exitDemoButton: 'الخروج من الوضع التجريبي',
    footerSslBadge: 'HTTPS / TLS 1.3 + HSTS',
    footerNoContractBadge: '0 عقود ذكية مخصصة',
    footerNonCustodialBadge: '100% غير وصائي',
    footerPrivacyBadge: 'بلا ملفات تتبع • GDPR',
    footerAntiPhishing:
      'النطاق الرسمي: solbura.com — لن نطلب أبداً عبارة الاسترداد أو المفاتيح الخاصة.',
    footerLegalLine:
      'أداة مفتوحة المصدر طوعية بالكامل (متوافقة مع EU MiCA) — بدون أي وعود بالربح أو الأسهم أو عملات مستقبلية.',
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
    exitDemoButton: 'डेमो मोड से बाहर निकलें',
    footerSslBadge: 'HTTPS / TLS 1.3 + HSTS',
    footerNoContractBadge: '0 कस्टम कॉन्ट्रैक्ट',
    footerNonCustodialBadge: '100% नॉन-कस्टोडियल',
    footerPrivacyBadge: 'जीरो ट्रैकिंग कुकीज़ • GDPR',
    footerAntiPhishing:
      'आधिकारिक डोमेन: solbura.com — हम कभी सीड फ़्रेज़ या प्राइवेट की नहीं मांगते।',
    footerLegalLine:
      'पूर्णतः स्वैच्छिक ओपन-सोर्स टूल (EU MiCA अनुरूप) — लाभ, हिस्सेदारी या भविष्य के टोकन का कोई वादा नहीं।',
  },
};

export function getExtrasTranslations(lang: Lang): ExtrasDict {
  return EXTRAS_TRANSLATIONS[lang] ?? EXTRAS_TRANSLATIONS.en;
}
