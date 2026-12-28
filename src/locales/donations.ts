import type { Lang } from '../i18n';

export interface DonationsDict {
  title: string;
  subtitle: string;
  addressLabel: string;
  supportedNetworksLabel: string;
  copyAddress: string;
  copied: string;
  viewExplorer: string;
  qrHint: string;
  evmHint: string;
  btcRecommended: string;
  voluntaryNote: string;
  quickJumpBtn: string;
  liveBalanceLabel: string;
}

export const DONATIONS_TRANSLATIONS: Record<Lang, DonationsDict> = {
  hr: {
    title: 'Direktne kripto donacije (BTC, ETH, SOL)',
    subtitle:
      'Želiš podržati Cilj 1 (€6.000) i Cilj 2 (€70.000) direktno s druge mreže? Odaberi mrežu, skeniraj QR kod ili kopiraj javnu adresu.',
    addressLabel: 'Javna adresa za uplatu',
    supportedNetworksLabel: 'Podržane mreže / tokeni',
    copyAddress: 'Kopiraj adresu',
    copied: 'Kopirano!',
    viewExplorer: 'Provjeri na',
    qrHint: 'Skeniraj u Phantom, MetaMask, Trust ili Ledger walletu',
    evmHint:
      'Ista 0x adresa prima ETH, USDC, USDT i ostale tokene na Ethereum, Base, Polygon, BNB Chain, Arbitrum, Optimism i HyperEVM mreži.',
    btcRecommended: 'Preporučeno za većinu mjenjačnica i walleta.',
    voluntaryNote:
      'Dobrovoljna podrška projektu bez obećanja profita, udjela ili budućeg tokena. Sva stanja su javno provjerljiva na blockchainu.',
    quickJumpBtn: 'BTC / ETH',
    liveBalanceLabel: 'Trenutno stanje (Mainnet)',
  },
  en: {
    title: 'Direct Crypto Donations (BTC, ETH, SOL)',
    subtitle:
      'Want to support Goal 1 (€6,000) & Goal 2 (€70,000) directly from another chain? Choose a network, scan the QR code, or copy the public address.',
    addressLabel: 'Public receive address',
    supportedNetworksLabel: 'Supported networks / tokens',
    copyAddress: 'Copy address',
    copied: 'Copied!',
    viewExplorer: 'View on',
    qrHint: 'Scan with Phantom, MetaMask, Trust, or Ledger wallet',
    evmHint:
      'This single 0x address receives ETH, USDC, USDT, and other tokens across Ethereum, Base, Polygon, BNB Chain, Arbitrum, Optimism, and HyperEVM.',
    btcRecommended: 'Recommended for most exchanges and wallets.',
    voluntaryNote:
      'Voluntary project support with no promise of profit, equity, or future tokens. All balances are publicly verifiable on-chain.',
    quickJumpBtn: 'BTC / ETH',
    liveBalanceLabel: 'Live balance (Mainnet)',
  },
  de: {
    title: 'Direkte Krypto-Spenden (BTC, ETH, SOL)',
    subtitle:
      'Möchtest du Ziel 1 (€6.000) & Ziel 2 (€70.000) direkt über ein anderes Netzwerk unterstützen? Netzwerk wählen, QR-Code scannen oder Adresse kopieren.',
    addressLabel: 'Öffentliche Empfangsadresse',
    supportedNetworksLabel: 'Unterstützte Netzwerke / Token',
    copyAddress: 'Adresse kopieren',
    copied: 'Kopiert!',
    viewExplorer: 'Öffnen auf',
    qrHint: 'Mit Phantom, MetaMask, Trust oder Ledger scannen',
    evmHint:
      'Diese eine 0x-Adresse empfängt ETH, USDC, USDT und weitere Token auf Ethereum, Base, Polygon, BNB Chain, Arbitrum, Optimism und HyperEVM.',
    btcRecommended: 'Empfohlen für die meisten Börsen und Wallets.',
    voluntaryNote:
      'Freiwillige Projektunterstützung ohne Gewinn-, Anteils- oder Token-Versprechen. Alle Stände sind öffentlich on-chain prüfbar.',
    quickJumpBtn: 'BTC / ETH',
    liveBalanceLabel: 'Aktuelles Guthaben (Mainnet)',
  },
  es: {
    title: 'Donaciones cripto directas (BTC, ETH, SOL)',
    subtitle:
      '¿Quieres apoyar el Objetivo 1 (€6.000) y el Objetivo 2 (€70.000) desde otra red? Elige una red, escanea el QR o copia la dirección pública.',
    addressLabel: 'Dirección pública de recepción',
    supportedNetworksLabel: 'Redes / tokens compatibles',
    copyAddress: 'Copiar dirección',
    copied: '¡Copiado!',
    viewExplorer: 'Ver en',
    qrHint: 'Escanea con Phantom, MetaMask, Trust o Ledger',
    evmHint:
      'Esta misma dirección 0x recibe ETH, USDC, USDT y otros tokens en Ethereum, Base, Polygon, BNB Chain, Arbitrum, Optimism y HyperEVM.',
    btcRecommended: 'Recomendado para la mayoría de exchanges y wallets.',
    voluntaryNote:
      'Apoyo voluntario sin promesa de beneficios, participaciones ni futuros tokens. Todos los saldos son verificables on-chain.',
    quickJumpBtn: 'BTC / ETH',
    liveBalanceLabel: 'Saldo actual (Mainnet)',
  },
  fr: {
    title: 'Dons crypto directs (BTC, ETH, SOL)',
    subtitle:
      'Vous souhaitez soutenir l’Objectif 1 (€6 000) et l’Objectif 2 (€70 000) depuis un autre réseau ? Choisissez un réseau, scannez le QR ou copiez l’adresse.',
    addressLabel: 'Adresse publique de réception',
    supportedNetworksLabel: 'Réseaux / jetons pris en charge',
    copyAddress: 'Copier l’adresse',
    copied: 'Copié !',
    viewExplorer: 'Voir sur',
    qrHint: 'Scannez avec Phantom, MetaMask, Trust ou Ledger',
    evmHint:
      'Cette unique adresse 0x reçoit ETH, USDC, USDT et autres jetons sur Ethereum, Base, Polygon, BNB Chain, Arbitrum, Optimism et HyperEVM.',
    btcRecommended: 'Recommandé pour la plupart des plateformes et portefeuilles.',
    voluntaryNote:
      'Soutien volontaire sans promesse de profit, de parts ni de futurs jetons. Soldes vérifiables publiquement on-chain.',
    quickJumpBtn: 'BTC / ETH',
    liveBalanceLabel: 'Solde actuel (Mainnet)',
  },
  it: {
    title: 'Donazioni crypto dirette (BTC, ETH, SOL)',
    subtitle:
      'Vuoi supportare l’Obiettivo 1 (€6.000) e l’Obiettivo 2 (€70.000) da un’altra rete? Scegli la rete, scansiona il QR o copia l’indirizzo pubblico.',
    addressLabel: 'Indirizzo pubblico di ricezione',
    supportedNetworksLabel: 'Reti / token supportati',
    copyAddress: 'Copia indirizzo',
    copied: 'Copiato!',
    viewExplorer: 'Vedi su',
    qrHint: 'Scansiona con Phantom, MetaMask, Trust o Ledger',
    evmHint:
      'Questo unico indirizzo 0x riceve ETH, USDC, USDT e altri token su Ethereum, Base, Polygon, BNB Chain, Arbitrum, Optimism e HyperEVM.',
    btcRecommended: 'Consigliato per la maggior parte degli exchange e wallet.',
    voluntaryNote:
      'Supporto volontario senza promessa di profitto, quote o token futuri. Saldi verificabili pubblicamente on-chain.',
    quickJumpBtn: 'BTC / ETH',
    liveBalanceLabel: 'Saldo attuale (Mainnet)',
  },
  pt: {
    title: 'Doações cripto diretas (BTC, ETH, SOL)',
    subtitle:
      'Quer apoiar a Meta 1 (€6.000) e a Meta 2 (€70.000) de outra rede? Escolha a rede, escaneie o QR ou copie o endereço público.',
    addressLabel: 'Endereço público de recebimento',
    supportedNetworksLabel: 'Redes / tokens suportados',
    copyAddress: 'Copiar endereço',
    copied: 'Copiado!',
    viewExplorer: 'Ver em',
    qrHint: 'Escaneie com Phantom, MetaMask, Trust ou Ledger',
    evmHint:
      'Este único endereço 0x recebe ETH, USDC, USDT e outros tokens em Ethereum, Base, Polygon, BNB Chain, Arbitrum, Optimism e HyperEVM.',
    btcRecommended: 'Recomendado para a maioria das corretoras e carteiras.',
    voluntaryNote:
      'Apoio voluntário sem promessa de lucro, participação ou tokens futuros. Saldos verificáveis publicamente on-chain.',
    quickJumpBtn: 'BTC / ETH',
    liveBalanceLabel: 'Saldo atual (Mainnet)',
  },
  pl: {
    title: 'Bezpośrednie darowizny krypto (BTC, ETH, SOL)',
    subtitle:
      'Chcesz wesprzeć Cel 1 (€6 000) i Cel 2 (€70 000) z innej sieci? Wybierz sieć, zeskanuj kod QR lub skopiuj publiczny adres.',
    addressLabel: 'Publiczny adres odbiorczy',
    supportedNetworksLabel: 'Obsługiwane sieci / tokeny',
    copyAddress: 'Kopiuj adres',
    copied: 'Skopiowano!',
    viewExplorer: 'Zobacz na',
    qrHint: 'Zeskanuj w Phantom, MetaMask, Trust lub Ledger',
    evmHint:
      'Ten sam adres 0x przyjmuje ETH, USDC, USDT i inne tokeny w sieciach Ethereum, Base, Polygon, BNB Chain, Arbitrum, Optimism i HyperEVM.',
    btcRecommended: 'Zalecane dla większości giełd i portfeli.',
    voluntaryNote:
      'Dobrowolne wsparcie projektu bez obietnicy zysku, udziałów czy przyszłego tokena. Salda są jawne on-chain.',
    quickJumpBtn: 'BTC / ETH',
    liveBalanceLabel: 'Aktualne saldo (Mainnet)',
  },
  tr: {
    title: 'Doğrudan Kripto Bağışları (BTC, ETH, SOL)',
    subtitle:
      'Hedef 1 (€6.000) ve Hedef 2 (€70.000)’yi başka bir ağdan desteklemek ister misin? Ağ seç, QR kodu tara veya açık adresi kopyala.',
    addressLabel: 'Açık alım adresi',
    supportedNetworksLabel: 'Desteklenen ağlar / token’lar',
    copyAddress: 'Adresi kopyala',
    copied: 'Kopyalandı!',
    viewExplorer: 'Görüntüle:',
    qrHint: 'Phantom, MetaMask, Trust veya Ledger ile tara',
    evmHint:
      'Bu tek 0x adresi Ethereum, Base, Polygon, BNB Chain, Arbitrum, Optimism ve HyperEVM üzerinde ETH, USDC, USDT ve diğer token’ları kabul eder.',
    btcRecommended: 'Çoğu borsa ve cüzdan için önerilir.',
    voluntaryNote:
      'Kâr, ortaklık veya gelecek token vaadi olmayan gönüllü destek. Tüm bakiyeler zincir üzerinde herkese açıktır.',
    quickJumpBtn: 'BTC / ETH',
    liveBalanceLabel: 'Güncel bakiye (Mainnet)',
  },
  ru: {
    title: 'Прямые крипто-донаты (BTC, ETH, SOL)',
    subtitle:
      'Хотите поддержать Цель 1 (€6 000) и Цель 2 (€70 000) из другой сети? Выберите сеть, отсканируйте QR-код или скопируйте публичный адрес.',
    addressLabel: 'Публичный адрес получения',
    supportedNetworksLabel: 'Поддерживаемые сети / токены',
    copyAddress: 'Копировать адрес',
    copied: 'Скопировано!',
    viewExplorer: 'Открыть в',
    qrHint: 'Сканируйте в Phantom, MetaMask, Trust или Ledger',
    evmHint:
      'Этот единый 0x-адрес принимает ETH, USDC, USDT и другие токены в сетях Ethereum, Base, Polygon, BNB Chain, Arbitrum, Optimism и HyperEVM.',
    btcRecommended: 'Рекомендуется для большинства бирж и кошельков.',
    voluntaryNote:
      'Добровольная поддержка без обещаний прибыли, доли или будущих токенов. Все балансы публично проверяемы в блокчейне.',
    quickJumpBtn: 'BTC / ETH',
    liveBalanceLabel: 'Текущий баланс (Mainnet)',
  },
  zh: {
    title: '直接加密捐赠 (BTC, ETH, SOL)',
    subtitle:
      '想从其他链直接支持目标 1（€6,000）与目标 2（€70,000）？请选择网络、扫描二维码或复制公开地址。',
    addressLabel: '公开收款地址',
    supportedNetworksLabel: '支持的网络 / 代币',
    copyAddress: '复制地址',
    copied: '已复制！',
    viewExplorer: '查看于',
    qrHint: '使用 Phantom、MetaMask、Trust 或 Ledger 扫码',
    evmHint:
      '此单一 0x 地址可在 Ethereum、Base、Polygon、BNB Chain、Arbitrum、Optimism 及 HyperEVM 接收 ETH、USDC、USDT 等代币。',
    btcRecommended: '推荐大多数交易所与钱包使用。',
    voluntaryNote: '纯属自愿支持，无收益、股权或未来代币承诺。所有余额均可公开链上查验。',
    quickJumpBtn: 'BTC / ETH',
    liveBalanceLabel: '当前余额 (Mainnet)',
  },
  ja: {
    title: '直接暗号資産寄付 (BTC, ETH, SOL)',
    subtitle:
      '他のチェーンから目標1（€6,000）と目標2（€70,000）を直接支援できます。ネットワークを選択してQRをスキャンまたはアドレスをコピーしてください。',
    addressLabel: '公開受取アドレス',
    supportedNetworksLabel: '対応ネットワーク / トークン',
    copyAddress: 'アドレスをコピー',
    copied: 'コピー済み！',
    viewExplorer: '確認:',
    qrHint: 'Phantom・MetaMask・Trust・Ledgerでスキャン',
    evmHint:
      'この単一の0xアドレスはEthereum・Base・Polygon・BNB Chain・Arbitrum・Optimism・HyperEVM上のETH・USDC・USDT等に対応しています。',
    btcRecommended: 'ほとんどの取引所・ウォレットで推奨。',
    voluntaryNote:
      '利益・持分・将来トークンの約束を伴わない任意の支援です。残高はオンチェーンで公開検証できます。',
    quickJumpBtn: 'BTC / ETH',
    liveBalanceLabel: '現在残高 (Mainnet)',
  },
  ko: {
    title: '직접 암호화폐 후원 (BTC, ETH, SOL)',
    subtitle:
      '다른 체인에서 목표 1(€6,000)과 목표 2(€70,000)를 직접 지원하고 싶으신가요? 네트워크를 선택하고 QR 스캔 또는 주소를 복사하세요.',
    addressLabel: '공개 입금 주소',
    supportedNetworksLabel: '지원 네트워크 / 토큰',
    copyAddress: '주소 복사',
    copied: '복사됨!',
    viewExplorer: '확인:',
    qrHint: 'Phantom, MetaMask, Trust 또는 Ledger로 스캔',
    evmHint:
      '이 단일 0x 주소로 Ethereum, Base, Polygon, BNB Chain, Arbitrum, Optimism, HyperEVM의 ETH, USDC, USDT 등을 받을 수 있습니다.',
    btcRecommended: '대부분의 거래소 및 지갑에 권장됩니다.',
    voluntaryNote:
      '수익·지분·향후 토큰 약속이 없는 자발적 지원이며, 모든 잔액은 온체인에서 공개 검증 가능합니다.',
    quickJumpBtn: 'BTC / ETH',
    liveBalanceLabel: '현재 잔액 (Mainnet)',
  },
  ar: {
    title: 'تبرعات العملات الرقمية المباشرة (BTC, ETH, SOL)',
    subtitle:
      'هل ترغب بدعم الهدف 1 (€6,000) والهدف 2 (€70,000) مباشرة من شبكة أخرى؟ اختر الشبكة وامسح رمز QR أو انسخ العنوان العام.',
    addressLabel: 'عنوان الاستلام العام',
    supportedNetworksLabel: 'الشبكات / العملات المدعومة',
    copyAddress: 'نسخ العنوان',
    copied: 'تم النسخ!',
    viewExplorer: 'عرض على',
    qrHint: 'امسح باستخدام Phantom أو MetaMask أو Trust أو Ledger',
    evmHint:
      'هذا العنوان الوحيد 0x يستقبل ETH وUSDC وUSDT وغيرها عبر شبكات Ethereum وBase وPolygon وBNB Chain وArbitrum وOptimism وHyperEVM.',
    btcRecommended: 'موصى به لمعظم المنصات والمحافظ.',
    voluntaryNote:
      'دعم طوعي للمشروع دون وعود بأرباح أو حصص أو رموز مستقبلية. جميع الأرصدة قابلة للتحقق علناً على البلوكتشين.',
    quickJumpBtn: 'BTC / ETH',
    liveBalanceLabel: 'الرصيد الحالي (Mainnet)',
  },
  hi: {
    title: 'सीधा क्रिप्टो दान (BTC, ETH, SOL)',
    subtitle:
      'अन्य नेटवर्क से सीधे लक्ष्य 1 (€6,000) और लक्ष्य 2 (€70,000) का समर्थन करना चाहते हैं? नेटवर्क चुनें, QR स्कैन करें या सार्वजनिक पता कॉपी करें।',
    addressLabel: 'सार्वजनिक प्राप्तकर्ता पता',
    supportedNetworksLabel: 'समर्थित नेटवर्क / टोकन',
    copyAddress: 'पता कॉपी करें',
    copied: 'कॉपी हो गया!',
    viewExplorer: 'देखें:',
    qrHint: 'Phantom, MetaMask, Trust या Ledger से स्कैन करें',
    evmHint:
      'यह एकल 0x पता Ethereum, Base, Polygon, BNB Chain, Arbitrum, Optimism और HyperEVM पर ETH, USDC, USDT और अन्य टोकन स्वीकार करता है।',
    btcRecommended: 'अधिकांश एक्सचेंज और वॉलेट के लिए अनुशंसित।',
    voluntaryNote:
      'बिना लाभ, हिस्सेदारी या भविष्य के टोकन के वादे के स्वैच्छिक समर्थन। सभी शेष राशि ऑन-चेन सत्यापित की जा सकती है।',
    quickJumpBtn: 'BTC / ETH',
    liveBalanceLabel: 'वर्तमान शेष (Mainnet)',
  },
};

export function getDonationsTranslations(lang: Lang): DonationsDict {
  return DONATIONS_TRANSLATIONS[lang] ?? DONATIONS_TRANSLATIONS.en;
}
