import type { Lang } from '../i18n';

export interface VisionDict {
  navSweep: string;
  navVision: string;
  heroLinkCta: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  backToSweep: string;
  roadmapHeading: string;
  phaseLabel: string;
  p1Title: string;
  p1Desc: string;
  p2Title: string;
  p2Desc: string;
  p3Title: string;
  p3Desc: string;
  p3Badge: string;
  p4Title: string;
  p4Desc: string;
  p4Badge: string;
  flywheelTitle: string;
  fly1Title: string;
  fly1Desc: string;
  fly2Title: string;
  fly2Desc: string;
  fly3Title: string;
  fly3Desc: string;
  fly4Title: string;
  fly4Desc: string;
  legalTitle: string;
  legalLead: string;
  legalB1Title: string;
  legalB1Desc: string;
  legalB2Title: string;
  legalB2Desc: string;
  legalB3Title: string;
  legalB3Desc: string;
  legalB4Title: string;
  legalB4Desc: string;
}

export const VISION_TRANSLATIONS: Record<Lang, VisionDict> = {
  hr: {
    navSweep: 'Čistač',
    navVision: 'Vizija & Plan',
    heroLinkCta: 'Pogledaj cijeli plan i viziju →',
    eyebrow: 'Master Plan • Solar Sweep',
    title: 'Od mrtvih meme coina do samoodržive mreže solarnih elektrana i baterija',
    subtitle:
      'Solar Sweep je tek početak — transparentan alat kojim zajednica dobrovoljno pomaže pokrenuti prvu pilot elektranu od 50 kW, a daljnji rast financira se iz stvarne proizvodnje električne energije.',
    backToSweep: 'Natrag na čišćenje walleta',
    roadmapHeading: 'Plan razvoja u 4 faze',
    phaseLabel: 'Faza',
    p1Title: 'Osnivanje EU tvrtke i dozvole (€6.000)',
    p1Desc:
      'Registracija tvrtke (d.o.o.) u Hrvatskoj (EU), pravno strukturiranje, usklađivanje s EU propisima i priprema dokumentacije za prvu solarnu elektranu.',
    p2Title: 'Kupnja prve pilot elektrane 50 kW (€70.000)',
    p2Desc:
      'Kupnja i spajanje prve stvarne solarne elektrane snage 50 kW po principu ključ u ruke — dokaz koncepta koji proizvodi čistu energiju i ostvaruje stvarne prihode.',
    p3Title: 'Zarada od struje → Marketing i širenje',
    p3Desc:
      'Prihod od prodaje proizvedene struje tvrtka reinvestira u marketing, akviziciju novih solarnih elektrana (kW) i ugradnju baterijskih spremnika energije (BESS / kWh) za daljnji rast.',
    p3Badge: 'Samoodrživi rast',
    p4Title: 'Dugoročna vizija: Regulirani energetski token (1 kWh / 1 kW)',
    p4Desc:
      'Tek nakon osnivanja tvrtke, rada prve elektrane i ishođenja svih zakonskih EU odobrenja, cilj je istražiti i razviti regulirani energetski token vezan uz stvarni kapacitet (minimalno 1 kWh baterije, 1 kW solara ili njihovu kombinaciju) u potpunom skladu s EU regulativom (MiCA / ECSP / MiFID II).',
    p4Badge: 'R&D • Tek nakon EU dozvola',
    flywheelTitle: 'Kako sustav raste nakon prve elektrane',
    fly1Title: '1. Start bez duga',
    fly1Desc: 'Zajednica dobrovoljno čisti mrtve račune i pokreće prvih 50 kW.',
    fly2Title: '2. Proizvodnja struje',
    fly2Desc: 'Pilot elektrana od 50 kW svakodnevno proizvodi i prodaje čistu energiju.',
    fly3Title: '3. Marketing i širenje',
    fly3Desc: 'Prihod ide u marketing, nove solarne elektrane i baterijske sustave (kWh).',
    fly4Title: '4. Regulirani EU okvir',
    fly4Desc:
      'Razvoj budućih energetskih instrumenata isključivo pod EU MiCA / ECSP / MiFID II pravilima.',
    legalTitle: 'Pravna transparentnost i usklađenost s EU zakonima (MiCA / MiFID II / HANFA)',
    legalLead:
      'Projekt se razvija odgovorno i transparentno, uz strogo poštovanje propisa Europske unije i Republike Hrvatske:',
    legalB1Title: 'Isključivo dobrovoljna podrška',
    legalB1Desc:
      'Solar Sweep je dobrovoljni Web3 alat za čišćenje neiskorištenih token računa. Podrška putem ove stranice ne predstavlja ulaganje, javnu ponudu vrijednosnih papira, zajam niti kupnju poslovnog udjela.',
    legalB2Title: 'Bez obećanja profita, dividende ili otkupa',
    legalB2Desc:
      'Korisnici koji dobrovoljno podrže projekt ne stječu vlasništvo nad elektranom, pravo na prihod od struje, dividendu, kamatu niti bilo kakav financijski povrat ili otkup.',
    legalB3Title: 'Bez obećanja budućeg tokena ili airdropa',
    legalB3Desc:
      'Prikazani vati, ljestvica i PNG certifikat služe isključivo kao simboličan dokaz doprinosa. Današnje čišćenje walleta ne stvara nikakvo pravo, rezervaciju niti obećanje budućeg tokena ili airdropa.',
    legalB4Title: 'Budući token isključivo uz zakonska odobrenja',
    legalB4Desc:
      'Nikakav token trenutačno nije u ponudi niti u prodaji. Svaki budući energetski token ili model financiranja pokrenut će se tek nakon pravne procjene, osnivanja EU tvrtke i ishođenja svih potrebnih dozvola/notifikacija (MiCA Whitepaper, EU ECSP ili MiFID II).',
  },
  en: {
    navSweep: 'Sweep',
    navVision: 'Vision & Plan',
    heroLinkCta: 'Read our full vision & roadmap →',
    eyebrow: 'Master Plan • Solar Sweep',
    title: 'From dead meme coins to a self-expanding solar & battery network',
    subtitle:
      'Solar Sweep is just the starting point — a transparent tool letting the community voluntarily bootstrap the first 50 kW pilot solar plant, with future expansion powered by real electricity revenue.',
    backToSweep: 'Back to Wallet Sweep',
    roadmapHeading: '4-Phase Master Roadmap',
    phaseLabel: 'Phase',
    p1Title: 'EU Company Setup & Permits (€6,000)',
    p1Desc:
      'Incorporating the EU legal entity (d.o.o. in Croatia), legal structuring, EU regulatory compliance preparation, and permitting for the first solar installation.',
    p2Title: 'First 50 kW Pilot Solar Plant (€70,000)',
    p2Desc:
      'Acquiring and commissioning the first turnkey 50 kW solar power plant — a real-world proof of concept generating clean electricity and real operating revenue.',
    p3Title: 'Electricity Revenue → Marketing & Expansion',
    p3Desc:
      'Operating revenue from selling electricity is reinvested by the company into global marketing, additional solar plants (kW), and battery energy storage systems (BESS / kWh).',
    p3Badge: 'Self-sustaining growth',
    p4Title: 'Long-Term Vision: Regulated Energy Token (1 kWh / 1 kW)',
    p4Desc:
      'Only after incorporation, commissioning the first plant, and obtaining all required EU legal approvals, the long-term R&D goal is to develop a regulated energy token linked to real capacity (at least 1 kWh of battery storage, 1 kW of solar, or a combination) in full compliance with EU regulations (MiCA / ECSP / MiFID II).',
    p4Badge: 'R&D • Subject to EU approvals',
    flywheelTitle: 'How the growth flywheel works',
    fly1Title: '1. Debt-free launch',
    fly1Desc: 'Community voluntarily sweeps dead accounts to bootstrap the first 50 kW.',
    fly2Title: '2. Real power output',
    fly2Desc: 'The 50 kW pilot plant generates and sells clean electricity daily.',
    fly3Title: '3. Marketing & scaling',
    fly3Desc: 'Revenue funds marketing, new solar arrays, and battery storage (kWh).',
    fly4Title: '4. Regulated EU scale',
    fly4Desc:
      'Future energy instruments developed strictly under EU MiCA / ECSP / MiFID II rules.',
    legalTitle: 'Legal Transparency & EU Regulatory Compliance (MiCA / MiFID II)',
    legalLead:
      'This project is built responsibly and transparently in strict accordance with European Union and Croatian law:',
    legalB1Title: 'Strictly voluntary support',
    legalB1Desc:
      'Solar Sweep is a voluntary Web3 cleanup tool for unused token accounts. Voluntary support via this site is not an investment, public securities offering, loan, or equity purchase.',
    legalB2Title: 'No promise of profit, dividend, or buyback',
    legalB2Desc:
      'Supporters do not acquire ownership of any power plant, revenue rights, dividends, interest, or any promise of financial return or buyback.',
    legalB3Title: 'No promise of future tokens or airdrops',
    legalB3Desc:
      'Displayed watts, leaderboard ranks, and PNG certificates are purely symbolic impact metrics. Sweeping today creates no right, allocation, or promise of any future token or airdrop.',
    legalB4Title: 'Future token strictly subject to EU approvals',
    legalB4Desc:
      'No token is currently offered or for sale. Any future energy token or financing instrument will only be launched after legal review, EU corporate incorporation, and all required regulatory notifications or licenses (MiCA Whitepaper, EU ECSP, or MiFID II).',
  },
  de: {
    navSweep: 'Sweep',
    navVision: 'Vision & Plan',
    heroLinkCta: 'Vollständige Vision & Roadmap ansehen →',
    eyebrow: 'Masterplan • Solar Sweep',
    title: 'Von toten Meme-Coins zu einem wachsenden Solar- & Batterienetzwerk',
    subtitle:
      'Solar Sweep ist erst der Anfang — ein transparentes Tool, mit dem die Community freiwillig die erste 50-kW-Pilotanlage anstößt. Weiteres Wachstum wird aus realen Stromerträgen finanziert.',
    backToSweep: 'Zurück zum Wallet-Sweep',
    roadmapHeading: 'Entwicklungsplan in 4 Phasen',
    phaseLabel: 'Phase',
    p1Title: 'EU-Firmengründung & Genehmigungen (€6.000)',
    p1Desc:
      'Gründung der EU-Gesellschaft (d.o.o. in Kroatien), rechtliche Strukturierung, EU-Compliance-Vorbereitung und Genehmigungen für die erste Anlage.',
    p2Title: 'Erste 50-kW-Pilot-Solaranlage (€70.000)',
    p2Desc:
      'Kauf und Inbetriebnahme der ersten schlüsselfertigen 50-kW-Solaranlage — als realer Nachweis für saubere Energieerzeugung und laufende Betriebseinnahmen.',
    p3Title: 'Stromeinnahmen → Marketing & Ausbau',
    p3Desc:
      'Einnahmen aus dem Stromverkauf reinvestiert das Unternehmen in Marketing, neue Solaranlagen (kW) und Batteriespeicher (BESS / kWh).',
    p3Badge: 'Selbsttragendes Wachstum',
    p4Title: 'Langfristige Vision: Regulierter Energietoken (1 kWh / 1 kW)',
    p4Desc:
      'Erst nach Firmengründung, Betrieb der ersten Anlage und Erhalt aller erforderlichen EU-Genehmigungen soll ein regulierter Energietoken erforscht werden, der an reale Kapazität (mindestens 1 kWh Speicher, 1 kW Solar oder eine Kombination) gemäß EU-Recht (MiCA / ECSP / MiFID II) gekoppelt ist.',
    p4Badge: 'F&E • Vorbehaltlich EU-Genehmigung',
    flywheelTitle: 'So wächst das System nach der ersten Anlage',
    fly1Title: '1. Schuldenfreier Start',
    fly1Desc: 'Die Community räumt freiwillig tote Konten auf und ermöglicht die ersten 50 kW.',
    fly2Title: '2. Echte Stromproduktion',
    fly2Desc: 'Die 50-kW-Pilotanlage erzeugt und verkauft täglich sauberen Strom.',
    fly3Title: '3. Marketing & Skalierung',
    fly3Desc: 'Erträge fließen in Marketing, neue Solarparks und Batteriespeicher (kWh).',
    fly4Title: '4. Regulierter EU-Rahmen',
    fly4Desc: 'Künftige Energieinstrumente ausschließlich unter MiCA / ECSP / MiFID II.',
    legalTitle: 'Rechtliche Transparenz & EU-Konformität (MiCA / MiFID II)',
    legalLead:
      'Das Projekt wird verantwortungsvoll und im strengen Einklang mit EU- und kroatischem Recht entwickelt:',
    legalB1Title: 'Ausschließlich freiwillige Unterstützung',
    legalB1Desc:
      'Solar Sweep ist ein freiwilliges Web3-Cleanup-Tool. Beiträge stellen keine Investition, kein öffentliches Wertpapierangebot, kein Darlehen und keinen Anteilserwerb dar.',
    legalB2Title: 'Kein Gewinn-, Dividenden- oder Rückkaufversprechen',
    legalB2Desc:
      'Unterstützer erwerben kein Eigentum an Anlagen, keine Umsatzrechte, Dividenden, Zinsen oder Rückkaufzusagen.',
    legalB3Title: 'Kein Versprechen künftiger Token oder Airdrops',
    legalB3Desc:
      'Angezeigte Watt, Ranglisten und PNG-Zertifikate sind rein symbolisch. Heutige Sweeps begründen keinen Anspruch auf künftige Token oder Airdrops.',
    legalB4Title: 'Künftige Token nur mit EU-Genehmigung',
    legalB4Desc:
      'Derzeit wird kein Token angeboten oder verkauft. Ein künftiger Energietoken startet erst nach rechtlicher Prüfung, Firmengründung und allen erforderlichen Behördenfreigaben (MiCA Whitepaper, EU ECSP oder MiFID II).',
  },
  es: {
    navSweep: 'Limpiar',
    navVision: 'Visión y Plan',
    heroLinkCta: 'Ver la visión completa y hoja de ruta →',
    eyebrow: 'Plan Maestro • Solar Sweep',
    title: 'De meme coins muertas a una red solar y de baterías autosostenible',
    subtitle:
      'Solar Sweep es solo el inicio: una herramienta transparente para que la comunidad impulse voluntariamente la primera planta piloto de 50 kW, financiando la expansión futura con ingresos reales de electricidad.',
    backToSweep: 'Volver al limpiador',
    roadmapHeading: 'Hoja de ruta en 4 fases',
    phaseLabel: 'Fase',
    p1Title: 'Empresa en la UE y permisos (€6.000)',
    p1Desc:
      'Constitución de la sociedad europea (d.o.o. en Croacia), estructuración legal, preparación regulatoria y permisos para la primera planta.',
    p2Title: 'Primera planta solar piloto de 50 kW (€70.000)',
    p2Desc:
      'Adquisición y puesta en marcha de la primera planta solar llave en mano de 50 kW como prueba real de generación limpia e ingresos operativos.',
    p3Title: 'Ingresos eléctricos → Marketing y expansión',
    p3Desc:
      'Los ingresos por venta de electricidad se reinvierten en marketing, nuevas plantas solares (kW) y almacenamiento en baterías (BESS / kWh).',
    p3Badge: 'Crecimiento autosostenible',
    p4Title: 'Visión a largo plazo: Token energético regulado (1 kWh / 1 kW)',
    p4Desc:
      'Solo tras constituir la empresa, operar la primera planta y obtener todas las aprobaciones legales de la UE, el objetivo de I+D es desarrollar un token energético regulado vinculado a capacidad real (al menos 1 kWh de batería, 1 kW solar o combinación) bajo MiCA / ECSP / MiFID II.',
    p4Badge: 'I+D • Sujeto a permisos UE',
    flywheelTitle: 'Cómo funciona el ciclo de crecimiento',
    fly1Title: '1. Inicio sin deuda',
    fly1Desc: 'La comunidad limpia cuentas inactivas voluntariamente para lanzar los primeros 50 kW.',
    fly2Title: '2. Energía real',
    fly2Desc: 'La planta piloto de 50 kW genera y vende energía limpia cada día.',
    fly3Title: '3. Marketing y escala',
    fly3Desc: 'Los ingresos financian marketing, nuevas plantas solares y baterías (kWh).',
    fly4Title: '4. Marco regulado UE',
    fly4Desc: 'Instrumentos futuros desarrollados estrictamente bajo MiCA / ECSP / MiFID II.',
    legalTitle: 'Transparencia legal y cumplimiento UE (MiCA / MiFID II)',
    legalLead:
      'Este proyecto se desarrolla de forma responsable conforme a la legislación europea y croata:',
    legalB1Title: 'Apoyo estrictamente voluntario',
    legalB1Desc:
      'Solar Sweep es una herramienta voluntaria. Apoyar mediante este sitio no constituye inversión, oferta pública de valores, préstamo ni compra de acciones.',
    legalB2Title: 'Sin promesa de beneficios, dividendos ni recompra',
    legalB2Desc:
      'Quienes apoyan no adquieren propiedad de plantas, derechos de ingresos, dividendos, intereses ni garantías de retorno financiero.',
    legalB3Title: 'Sin promesa de futuros tokens o airdrops',
    legalB3Desc:
      'Los vatios, rankings y certificados PNG son puramente simbólicos. Limpiar hoy no otorga derecho ni reserva sobre futuros tokens o airdrops.',
    legalB4Title: 'Futuro token sujeto a aprobaciones UE',
    legalB4Desc:
      'Actualmente no hay ningún token en oferta ni en venta. Cualquier instrumento futuro solo se lanzará tras revisión legal y licencias o notificaciones aplicables (MiCA, ECSP o MiFID II).',
  },
  fr: {
    navSweep: 'Nettoyer',
    navVision: 'Vision & Plan',
    heroLinkCta: 'Découvrir la vision et la feuille de route →',
    eyebrow: 'Plan Directeur • Solar Sweep',
    title: 'Des meme coins morts vers un réseau solaire et batteries en expansion',
    subtitle:
      'Solar Sweep n’est que le point de départ : un outil transparent permettant à la communauté de lancer volontairement la première centrale pilote de 50 kW, financée ensuite par les revenus réels de l’électricité.',
    backToSweep: 'Retour au nettoyeur',
    roadmapHeading: 'Feuille de route en 4 phases',
    phaseLabel: 'Phase',
    p1Title: 'Société UE et permis (€6 000)',
    p1Desc:
      'Création de l’entité légale UE (d.o.o. en Croatie), structuration juridique, conformité européenne et permis de la première installation.',
    p2Title: 'Première centrale pilote 50 kW (€70 000)',
    p2Desc:
      'Acquisition et mise en service d’une centrale solaire clé en main de 50 kW générant une électricité propre et des revenus opérationnels réels.',
    p3Title: 'Revenus électriques → Marketing et expansion',
    p3Desc:
      'Les revenus issus de la vente d’électricité sont réinvestis dans le marketing, de nouvelles centrales solaires (kW) et du stockage par batteries (BESS / kWh).',
    p3Badge: 'Croissance autonome',
    p4Title: 'Vision à long terme : Jeton énergétique régulé (1 kWh / 1 kW)',
    p4Desc:
      'Uniquement après la création de la société, la mise en route de la première centrale et l’obtention des autorisations UE, l’objectif R&D est de développer un jeton énergétique régulé lié à une capacité réelle (au moins 1 kWh de batterie, 1 kW solaire ou combinaison) conforme à MiCA / ECSP / MiFID II.',
    p4Badge: 'R&D • Sous réserve d’agréments UE',
    flywheelTitle: 'Comment fonctionne la boucle de croissance',
    fly1Title: '1. Lancement sans dette',
    fly1Desc: 'La communauté nettoie volontairement des comptes morts pour lancer 50 kW.',
    fly2Title: '2. Production réelle',
    fly2Desc: 'La centrale pilote de 50 kW produit et vend de l’électricité chaque jour.',
    fly3Title: '3. Marketing et expansion',
    fly3Desc: 'Les revenus financent le marketing, de nouveaux parcs solaires et des batteries.',
    fly4Title: '4. Cadre régulé UE',
    fly4Desc: 'Futurs instruments conçus strictement selon MiCA / ECSP / MiFID II.',
    legalTitle: 'Transparence juridique et conformité UE (MiCA / MiFID II)',
    legalLead:
      'Le projet est développé dans le strict respect de la réglementation européenne et croate :',
    legalB1Title: 'Soutien strictement volontaire',
    legalB1Desc:
      'Solar Sweep est un outil volontaire de nettoyage Web3. Ce soutien ne constitue pas un investissement, une offre de titres, un prêt ni un achat de parts.',
    legalB2Title: 'Aucune promesse de profit, dividende ou rachat',
    legalB2Desc:
      'Les soutiens n’acquièrent aucune propriété d’installation, aucun droit sur les revenus, dividende, intérêt ni garantie de rendement.',
    legalB3Title: 'Aucune promesse de futur jeton ou airdrop',
    legalB3Desc:
      'Les watts affichés, classements et certificats PNG sont purement symboliques et ne créent aucun droit à un futur jeton ou airdrop.',
    legalB4Title: 'Futur jeton soumis aux autorisations UE',
    legalB4Desc:
      'Aucun jeton n’est actuellement proposé ou vendu. Tout futur jeton énergétique ne sera lancé qu’après examen juridique et notifications/licences requises (MiCA, ECSP ou MiFID II).',
  },
  it: {
    navSweep: 'Pulisci',
    navVision: 'Visione & Piano',
    heroLinkCta: 'Scopri la visione completa e la roadmap →',
    eyebrow: 'Master Plan • Solar Sweep',
    title: 'Dai meme coin morti a una rete solare e batterie autosufficiente',
    subtitle:
      'Solar Sweep è solo l’inizio: uno strumento trasparente con cui la community avvia volontariamente il primo impianto pilota da 50 kW, finanziando l’espansione futura con i ricavi reali dell’elettricità.',
    backToSweep: 'Torna allo strumento Sweep',
    roadmapHeading: 'Roadmap in 4 fasi',
    phaseLabel: 'Fase',
    p1Title: 'Società UE e permessi (€6.000)',
    p1Desc:
      'Costituzione della società europea (d.o.o. in Croazia), struttura legale, conformità UE e documentazione autorizzativa.',
    p2Title: 'Primo impianto pilota da 50 kW (€70.000)',
    p2Desc:
      'Acquisto e attivazione del primo impianto solare chiavi in mano da 50 kW per produrre energia pulita e ricavi operativi reali.',
    p3Title: 'Ricavi elettrici → Marketing ed espansione',
    p3Desc:
      'I ricavi dalla vendita di energia vengono reinvestiti in marketing, nuovi impianti solari (kW) e sistemi di accumulo a batterie (BESS / kWh).',
    p3Badge: 'Crescita autosufficiente',
    p4Title: 'Visione futura: Token energetico regolamentato (1 kWh / 1 kW)',
    p4Desc:
      'Solo dopo la costituzione societaria, l’avvio del primo impianto e tutte le approvazioni legali UE, l’obiettivo R&D è sviluppare un token energetico regolamentato legato a capacità reale (almeno 1 kWh di batteria, 1 kW solare o combinazione) conforme a MiCA / ECSP / MiFID II.',
    p4Badge: 'R&D • Solo con approvazioni UE',
    flywheelTitle: 'Come funziona il ciclo di crescita',
    fly1Title: '1. Avvio senza debito',
    fly1Desc: 'La community pulisce volontariamente account inattivi per avviare i primi 50 kW.',
    fly2Title: '2. Produzione reale',
    fly2Desc: 'L’impianto pilota da 50 kW produce e vende energia pulita ogni giorno.',
    fly3Title: '3. Marketing e scala',
    fly3Desc: 'I ricavi finanziano marketing, nuovi impianti solari e batterie (kWh).',
    fly4Title: '4. Quadro regolamentato UE',
    fly4Desc: 'Futuri strumenti sviluppati esclusivamente secondo MiCA / ECSP / MiFID II.',
    legalTitle: 'Trasparenza legale e conformità UE (MiCA / MiFID II)',
    legalLead:
      'Il progetto si sviluppa nel pieno rispetto delle normative europee e croate:',
    legalB1Title: 'Supporto strettamente volontario',
    legalB1Desc:
      'Solar Sweep è uno strumento volontario. Il supporto non costituisce investimento, offerta di titoli, prestito o acquisto di quote.',
    legalB2Title: 'Nessuna promessa di profitto, dividendo o riacquisto',
    legalB2Desc:
      'I sostenitori non acquisiscono proprietà degli impianti, diritti sui ricavi, dividendi, interessi o garanzie di rendimento.',
    legalB3Title: 'Nessuna promessa di futuri token o airdrop',
    legalB3Desc:
      'Watt, classifiche e certificati PNG sono puramente simbolici e non danno diritto ad alcun futuro token o airdrop.',
    legalB4Title: 'Futuro token solo con approvazioni UE',
    legalB4Desc:
      'Nessun token è attualmente in offerta o in vendita. Eventuali futuri strumenti energetici saranno lanciati solo dopo revisione legale e autorizzazioni UE (MiCA, ECSP o MiFID II).',
  },
  pt: {
    navSweep: 'Limpar',
    navVision: 'Visão & Plano',
    heroLinkCta: 'Ver visão completa e roadmap →',
    eyebrow: 'Plano Mestre • Solar Sweep',
    title: 'De meme coins mortas a uma rede solar e de baterias em expansão',
    subtitle:
      'O Solar Sweep é apenas o começo — uma ferramenta transparente para a comunidade impulsionar voluntariamente a primeira usina piloto de 50 kW, com expansão financiada pela receita real de energia.',
    backToSweep: 'Voltar para limpeza',
    roadmapHeading: 'Roadmap em 4 fases',
    phaseLabel: 'Fase',
    p1Title: 'Empresa na UE e licenças (€6.000)',
    p1Desc:
      'Constituição da empresa na UE (d.o.o. na Croácia), estruturação jurídica, conformidade regulatória e licenciamento inicial.',
    p2Title: 'Primeira usina solar piloto de 50 kW (€70.000)',
    p2Desc:
      'Aquisição e ativação da primeira usina solar de 50 kW pronta para operação, gerando energia limpa e receita real.',
    p3Title: 'Receita de energia → Marketing e expansão',
    p3Desc:
      'A receita da venda de eletricidade é reinvestida em marketing, novas usinas solares (kW) e armazenamento em baterias (BESS / kWh).',
    p3Badge: 'Crescimento autossustentável',
    p4Title: 'Visão de longo prazo: Token energético regulado (1 kWh / 1 kW)',
    p4Desc:
      'Somente após a criação da empresa, operação da primeira usina e aprovação legal na UE, o objetivo de P&D é desenvolver um token energético regulado ligado à capacidade real (mínimo 1 kWh de bateria, 1 kW solar ou combinação) sob MiCA / ECSP / MiFID II.',
    p4Badge: 'P&D • Sujeito às aprovações da UE',
    flywheelTitle: 'Como funciona o ciclo de crescimento',
    fly1Title: '1. Início sem dívida',
    fly1Desc: 'A comunidade limpa contas inativas voluntariamente para lançar os primeiros 50 kW.',
    fly2Title: '2. Geração real',
    fly2Desc: 'A usina piloto de 50 kW produz e vende energia limpa diariamente.',
    fly3Title: '3. Marketing e escala',
    fly3Desc: 'A receita financia marketing, novas usinas solares e baterias (kWh).',
    fly4Title: '4. Marco regulado da UE',
    fly4Desc: 'Futuros instrumentos desenvolvidos estritamente sob MiCA / ECSP / MiFID II.',
    legalTitle: 'Transparência jurídica e conformidade UE (MiCA / MiFID II)',
    legalLead:
      'O projeto é conduzido de forma responsável conforme as leis da União Europeia e da Croácia:',
    legalB1Title: 'Apoio estritamente voluntário',
    legalB1Desc:
      'O Solar Sweep é uma ferramenta voluntária. Apoiar não constitui investimento, oferta de valores mobiliários, empréstimo ou compra de participação.',
    legalB2Title: 'Sem promessa de lucro, dividendos ou recompra',
    legalB2Desc:
      'Apoiadores não adquirem propriedade das usinas, direitos de receita, dividendos, juros ou retorno garantido.',
    legalB3Title: 'Sem promessa de tokens futuros ou airdrops',
    legalB3Desc:
      'Watts, rankings e certificados PNG são puramente simbólicos e não criam direito a qualquer token futuro ou airdrop.',
    legalB4Title: 'Token futuro sujeito a aprovações da UE',
    legalB4Desc:
      'Nenhum token está atualmente em oferta ou venda. Qualquer token futuro será lançado apenas após revisão jurídica e licenças/notificações exigidas (MiCA, ECSP ou MiFID II).',
  },
  pl: {
    navSweep: 'Czyść',
    navVision: 'Wizja i Plan',
    heroLinkCta: 'Zobacz pełną wizję i plan działania →',
    eyebrow: 'Plan Główny • Solar Sweep',
    title: 'Od martwych meme coinów do rosnącej sieci farm słonecznych i baterii',
    subtitle:
      'Solar Sweep to dopiero początek — przejrzyste narzędzie, dzięki któremu społeczność dobrowolnie pomaga uruchomić pierwszą elektrownię 50 kW, a dalszy wzrost finansują przychody ze sprzedaży prądu.',
    backToSweep: 'Powrót do czyszczenia',
    roadmapHeading: 'Plan rozwoju w 4 fazach',
    phaseLabel: 'Faza',
    p1Title: 'Spółka w UE i pozwolenia (€6 000)',
    p1Desc:
      'Rejestracja spółki w UE (d.o.o. w Chorwacji), struktura prawna, zgodność z regulacjami UE oraz przygotowanie dokumentacji.',
    p2Title: 'Pierwsza elektrownia 50 kW (€70 000)',
    p2Desc:
      'Zakup i uruchomienie pierwszej instalacji słonecznej 50 kW „pod klucz” — realny dowód działania produkujący czystą energię i przychody.',
    p3Title: 'Przychody z energii → Marketing i ekspansja',
    p3Desc:
      'Przychody ze sprzedaży prądu spółka reinwestuje w marketing, kolejne instalacje słoneczne (kW) oraz magazyny energii (BESS / kWh).',
    p3Badge: 'Samofinansujący się wzrost',
    p4Title: 'Wizja długoterminowa: Regulowany token energetyczny (1 kWh / 1 kW)',
    p4Desc:
      'Dopiero po założeniu spółki, uruchomieniu pierwszej elektrowni i uzyskaniu wszelkich zgód prawnych UE celem R&D jest opracowanie regulowanego tokena energetycznego powiązanego z realną mocą (min. 1 kWh baterii, 1 kW paneli lub połączenie) zgodnie z MiCA / ECSP / MiFID II.',
    p4Badge: 'R&D • Po zgodach UE',
    flywheelTitle: 'Jak działa pętla wzrostu',
    fly1Title: '1. Start bez długu',
    fly1Desc: 'Społeczność dobrowolnie czyści stare konta, uruchamiając pierwsze 50 kW.',
    fly2Title: '2. Realna produkcja',
    fly2Desc: 'Pilotażowa farma 50 kW codziennie produkuje i sprzedaje czystą energię.',
    fly3Title: '3. Marketing i rozwój',
    fly3Desc: 'Przychody finansują marketing, nowe elektrownie i magazyny energii (kWh).',
    fly4Title: '4. Regulowane ramy UE',
    fly4Desc: 'Przyszłe instrumenty rozwijane wyłącznie zgodnie z MiCA / ECSP / MiFID II.',
    legalTitle: 'Przejrzystość prawna i zgodność z UE (MiCA / MiFID II)',
    legalLead:
      'Projekt rozwijany jest w pełnej zgodności z przepisami Unii Europejskiej i Chorwacji:',
    legalB1Title: 'Wyłącznie dobrowolne wsparcie',
    legalB1Desc:
      'Solar Sweep to dobrowolne narzędzie Web3. Wsparcie nie stanowi inwestycji, oferty papierów wartościowych, pożyczki ani zakupu udziałów.',
    legalB2Title: 'Brak obietnicy zysku, dywidendy lub odkupu',
    legalB2Desc:
      'Wspierający nie nabywają własności elektrowni, praw do przychodów, dywidendy, odsetek ani gwarancji zwrotu.',
    legalB3Title: 'Brak obietnicy przyszłego tokena lub airdropu',
    legalB3Desc:
      'Wyświetlane waty, ranking i certyfikat PNG mają wyłącznie symboliczny charakter i nie dają prawa do żadnego przyszłego tokena ani airdropu.',
    legalB4Title: 'Przyszły token wyłącznie za zgodą organów UE',
    legalB4Desc:
      'Żaden token nie jest obecnie oferowany ani sprzedawany. Przyszły instrument energetyczny powstanie dopiero po pełnej analizie prawnej i uzyskaniu wymaganych zgód (MiCA, ECSP lub MiFID II).',
  },
  tr: {
    navSweep: 'Temizle',
    navVision: 'Vizyon & Plan',
    heroLinkCta: 'Tüm vizyonu ve yol haritasını incele →',
    eyebrow: 'Ana Plan • Solar Sweep',
    title: 'Ölü meme coin’lerden büyüyen güneş ve batarya ağına',
    subtitle:
      'Solar Sweep yalnızca başlangıç — topluluğun gönüllü olarak ilk 50 kW pilot santrali başlatmasını sağlayan şeffaf bir araçtır; sonraki büyüme gerçek elektrik gelirleriyle finanse edilir.',
    backToSweep: 'Temizleyiciye dön',
    roadmapHeading: '4 Aşamalı Gelişim Planı',
    phaseLabel: 'Aşama',
    p1Title: 'AB Şirket Kuruluşu ve İzinler (€6.000)',
    p1Desc:
      'Hırvatistan’da (AB) şirket kuruluşu (d.o.o.), hukuki yapılanma, AB mevzuat uyumu ve ilk izin hazırlıkları.',
    p2Title: 'İlk 50 kW Pilot Güneş Santrali (€70.000)',
    p2Desc:
      'Temiz enerji ve gerçek işletme geliri üreten ilk anahtar teslim 50 kW güneş santralinin kurulması.',
    p3Title: 'Elektrik Geliri → Pazarlama ve Büyüme',
    p3Desc:
      'Elektrik satış geliri şirket tarafından pazarlama, yeni güneş santralleri (kW) ve batarya depolama sistemlerine (BESS / kWh) yeniden yatırılır.',
    p3Badge: 'Kendi kendini büyüten yapı',
    p4Title: 'Uzun Vadeli Vizyon: Regüle Enerji Token’ı (1 kWh / 1 kW)',
    p4Desc:
      'Yalnızca şirket kuruluşu, ilk santralin çalışması ve tüm AB yasal onaylarının alınmasının ardından; gerçek kapasiteye (en az 1 kWh batarya, 1 kW güneş veya kombinasyon) bağlı, MiCA / ECSP / MiFID II uyumlu bir enerji token’ı araştırılması hedeflenir.',
    p4Badge: 'Ar-Ge • AB onaylarına bağlı',
    flywheelTitle: 'Büyüme döngüsü nasıl çalışır?',
    fly1Title: '1. Borçsuz başlangıç',
    fly1Desc: 'Topluluk eski hesapları gönüllü temizleyerek ilk 50 kW’ı başlatır.',
    fly2Title: '2. Gerçek üretim',
    fly2Desc: '50 kW pilot santral her gün temiz elektrik üretir ve satar.',
    fly3Title: '3. Pazarlama ve ölçek',
    fly3Desc: 'Gelirler pazarlamaya, yeni santrallere ve bataryalara (kWh) aktarılır.',
    fly4Title: '4. Regüle AB çerçevesi',
    fly4Desc: 'Gelecekteki araçlar yalnızca MiCA / ECSP / MiFID II kurallarıyla geliştirilir.',
    legalTitle: 'Hukuki Şeffaflık ve AB Uyumu (MiCA / MiFID II)',
    legalLead:
      'Bu proje Avrupa Birliği ve Hırvatistan yasalarına tam uyum içinde geliştirilmektedir:',
    legalB1Title: 'Yalnızca gönüllü destek',
    legalB1Desc:
      'Solar Sweep gönüllü bir Web3 temizleme aracıdır. Destek olmak yatırım, menkul kıymet arzı, borç veya ortaklık satışı değildir.',
    legalB2Title: 'Kâr, temettü veya geri alım vaadi yok',
    legalB2Desc:
      'Destekçiler santral mülkiyeti, gelir hakkı, temettü, faiz veya geri alım garantisi elde etmez.',
    legalB3Title: 'Gelecekte token veya airdrop vaadi yok',
    legalB3Desc:
      'Gösterilen watt’lar, sıralama ve PNG sertifikaları tamamen semboliktir; hiçbir gelecek token veya airdrop hakkı doğurmaz.',
    legalB4Title: 'Gelecek token yalnızca AB onaylarıyla',
    legalB4Desc:
      'Şu anda hiçbir token satışta veya arzda değildir. Gelecekteki herhangi bir enerji token’ı yalnızca hukuki inceleme ve gerekli AB onayları (MiCA, ECSP veya MiFID II) alındıktan sonra sunulabilir.',
  },
  ru: {
    navSweep: 'Очистка',
    navVision: 'Видение и план',
    heroLinkCta: 'Посмотреть полную стратегию и план →',
    eyebrow: 'Мастер-план • Solar Sweep',
    title: 'От мёртвых мем-коинов к саморастущей сети солнечных станций и батарей',
    subtitle:
      'Solar Sweep — это только старт: прозрачный инструмент, с помощью которого сообщество добровольно запускает первую пилотную станцию 50 кВт, а дальнейшее расширение финансируется за счёт реальной продажи электроэнергии.',
    backToSweep: 'Назад к очистке кошелька',
    roadmapHeading: 'План развития в 4 фазы',
    phaseLabel: 'Фаза',
    p1Title: 'Регистрация компании в ЕС и разрешения (€6 000)',
    p1Desc:
      'Открытие юрлица в Хорватии (ЕС, d.o.o.), правовая структура, подготовка к соблюдению норм ЕС и разрешительная документация.',
    p2Title: 'Первая пилотная станция 50 кВт (€70 000)',
    p2Desc:
      'Покупка и запуск первой солнечной электростанции 50 кВт «под ключ» — реальное подтверждение модели с чистой энергией и доходом.',
    p3Title: 'Доход от энергии → Маркетинг и расширение',
    p3Desc:
      'Доход от продажи электроэнергии компания реинвестирует в маркетинг, новые солнечные станции (кВт) и накопители энергии (BESS / кВт·ч).',
    p3Badge: 'Самоподдерживающийся рост',
    p4Title: 'Долгосрочное видение: Регулируемый энерготокен (1 кВт·ч / 1 кВт)',
    p4Desc:
      'Только после открытия компании, запуска первой станции и получения всех разрешений ЕС долгосрочная цель R&D — создать регулируемый энерготокен, привязанный к реальной мощности (минимум 1 кВт·ч батареи, 1 кВт солнца или комбинация) в рамках MiCA / ECSP / MiFID II.',
    p4Badge: 'R&D • Только после одобрений ЕС',
    flywheelTitle: 'Как работает маховик роста',
    fly1Title: '1. Старт без долгов',
    fly1Desc: 'Сообщество добровольно очищает старые счета для запуска первых 50 кВт.',
    fly2Title: '2. Реальная генерация',
    fly2Desc: 'Пилотная станция 50 кВт ежедневно производит и продаёт чистую энергию.',
    fly3Title: '3. Маркетинг и масштаб',
    fly3Desc: 'Выручка направляется на маркетинг, новые станции и батареи (кВт·ч).',
    fly4Title: '4. Регулируемая база ЕС',
    fly4Desc: 'Будущие инструменты создаются строго по правилам MiCA / ECSP / MiFID II.',
    legalTitle: 'Юридическая прозрачность и соответствие ЕС (MiCA / MiFID II)',
    legalLead:
      'Проект развивается ответственно и в строгом соответствии с законодательством ЕС и Хорватии:',
    legalB1Title: 'Только добровольная поддержка',
    legalB1Desc:
      'Solar Sweep — добровольный Web3-инструмент очистки. Поддержка не является инвестицией, публичным предложением ценных бумаг, займом или покупкой доли.',
    legalB2Title: 'Без обещаний прибыли, дивидендов или выкупа',
    legalB2Desc:
      'Участники не получают права собственности на станцию, прав на доход, дивидендов, процентов или гарантий возврата.',
    legalB3Title: 'Без обещаний будущих токенов или эирдропов',
    legalB3Desc:
      'Отображаемые ватты, рейтинг и PNG-сертификат носят исключительно символический характер и не создают прав на будущие токены.',
    legalB4Title: 'Будущий токен только с разрешениями ЕС',
    legalB4Desc:
      'Сейчас никакой токен не предлагается и не продаётся. Любой будущий энерготокен возможен лишь после правовой проверки и необходимых лицензий/уведомлений (MiCA, ECSP или MiFID II).',
  },
  zh: {
    navSweep: '清理工具',
    navVision: '愿景与路线图',
    heroLinkCta: '查看完整愿景与路线图 →',
    eyebrow: '总体规划 • Solar Sweep',
    title: '从归零 Meme 币到自我扩展的光伏与储能网络',
    subtitle:
      'Solar Sweep 只是起点：这是一个透明的工具，让社区自愿助力启动首座 50 kW 试点光伏电站，未来扩张由真实发电收入驱动。',
    backToSweep: '返回钱包清理',
    roadmapHeading: '四阶段发展路线图',
    phaseLabel: '阶段',
    p1Title: '欧盟公司设立与许可 (€6,000)',
    p1Desc:
      '在克罗地亚（欧盟）注册实体公司 (d.o.o.)，完成法律架构、欧盟合规准备及首座电站审批文件。',
    p2Title: '首座 50 kW 试点光伏电站 (€70,000)',
    p2Desc:
      '收购并投运首座交钥匙 50 kW 光伏电站，作为产生清洁电力和真实运营收入的示范项目。',
    p3Title: '发电收入 → 市场推广与扩张',
    p3Desc:
      '售电收入由公司再投资于全球推广、新建光伏电站 (kW) 以及电池储能系统 (BESS / kWh)。',
    p3Badge: '自我造血增长',
    p4Title: '长期愿景：合规能源代币 (1 kWh / 1 kW)',
    p4Desc:
      '仅在完成公司设立、首座电站投运并取得全部欧盟法定批准后，长期研发目标是探索与真实容量（至少 1 kWh 储能、1 kW 光伏或其组合）挂钩、完全符合 MiCA / ECSP / MiFID II 的合规能源代币。',
    p4Badge: '研发阶段 • 需欧盟批准',
    flywheelTitle: '首座电站后的增长飞轮',
    fly1Title: '1. 无债启动',
    fly1Desc: '社区自愿清理闲置账户，启动首批 50 kW。',
    fly2Title: '2. 真实发电',
    fly2Desc: '50 kW 试点电站每日产生并销售清洁电力。',
    fly3Title: '3. 推广与扩容',
    fly3Desc: '收入投入市场推广、新光伏阵列及储能系统 (kWh)。',
    fly4Title: '4. 欧盟合规框架',
    fly4Desc: '未来能源工具严格遵守 MiCA / ECSP / MiFID II。',
    legalTitle: '法律透明度与欧盟合规声明 (MiCA / MiFID II)',
    legalLead: '本项目严格遵守欧盟及克罗地亚相关法律法规：',
    legalB1Title: '纯属自愿支持',
    legalB1Desc: 'Solar Sweep 为自愿性 Web3 清理工具。支持行为不构成投资、证券发行、贷款或股权购买。',
    legalB2Title: '无收益、分红或回购承诺',
    legalB2Desc: '支持者不获得电站所有权、收益权、分红、利息或任何财务回报承诺。',
    legalB3Title: '无未来代币或空投承诺',
    legalB3Desc: '展示的瓦数、排行榜与 PNG 证书仅作象征性记录，不构成任何未来代币或空投权利。',
    legalB4Title: '未来代币须经欧盟批准',
    legalB4Desc: '当前无任何代币正在发行或出售。未来任何能源代币仅在完成法律审查与监管许可/备案（MiCA、ECSP 或 MiFID II）后推出。',
  },
  ja: {
    navSweep: 'スイープ',
    navVision: 'ビジョン・計画',
    heroLinkCta: 'ビジョンとロードマップを見る →',
    eyebrow: 'マスタープラン • Solar Sweep',
    title: '眠ったミームコインから自律拡大する太陽光・蓄電池ネットワークへ',
    subtitle:
      'Solar Sweepは始まりにすぎません。コミュニティの任意の支援で最初の50 kWパイロット発電所を立ち上げ、以後の拡大は実際の売電収益で進めます。',
    backToSweep: 'クリーンアップに戻る',
    roadmapHeading: '4フェーズのロードマップ',
    phaseLabel: 'フェーズ',
    p1Title: 'EU法人設立と許認可 (€6,000)',
    p1Desc:
      'クロアチア（EU）での法人設立（d.o.o.）、法務設計、EU規制対応準備および初回発電所の許認可手続。',
    p2Title: '初の50 kWパイロット発電所 (€70,000)',
    p2Desc:
      'ターンキーの50 kW太陽光発電所を取得・稼働させ、クリーン電力と実収益を生む実証モデルを構築します。',
    p3Title: '売電収益 → マーケティング・拡張',
    p3Desc:
      '電力販売による収益をマーケティング、新たな太陽光発電所（kW）、蓄電システム（BESS / kWh）へ再投資します。',
    p3Badge: '自立成長モデル',
    p4Title: '長期ビジョン：規制準拠エネルギートークン (1 kWh / 1 kW)',
    p4Desc:
      '法人設立・初号機稼働・全EU法的承認の取得後に限り、実容量（蓄電池1 kWh、太陽光1 kWまたはその組み合わせ）に連動するMiCA / ECSP / MiFID II準拠のエネルギートークンを研究開発する目標です。',
    p4Badge: 'R&D • EU承認が前提',
    flywheelTitle: '成長フライホイールの仕組み',
    fly1Title: '1. 無借金スタート',
    fly1Desc: '任意のアカウント整理で最初の50 kWを立ち上げます。',
    fly2Title: '2. 実発電',
    fly2Desc: '50 kWパイロット発電所が毎日電力を生産・販売します。',
    fly3Title: '3. 広報・拡張',
    fly3Desc: '収益をマーケティング、新発電所、蓄電池（kWh）へ再投資。',
    fly4Title: '4. EU規制対応',
    fly4Desc: '将来の仕組みはすべてMiCA / ECSP / MiFID IIの下で設計。',
    legalTitle: '法的透明性とEU規制遵守 (MiCA / MiFID II)',
    legalLead: '本プロジェクトはEUおよびクロアチア法を厳格に遵守して開発されます：',
    legalB1Title: '完全な任意支援',
    legalB1Desc: 'Solar Sweepは任意のWeb3整理ツールです。支援は投資、証券募集、貸付、株式購入ではありません。',
    legalB2Title: '利益・配当・買戻しの約束なし',
    legalB2Desc: '支援者に発電所の所有権、収益分配権、配当、利息、財務リターンの保証はありません。',
    legalB3Title: '将来トークン・エアドロップの約束なし',
    legalB3Desc: 'ワット数、順位表、PNG証明書は象徴的な記録であり、将来のトークン付与権を意味しません。',
    legalB4Title: '将来トークンはEU承認後のみ',
    legalB4Desc: '現在トークンの販売・募集は一切行っていません。将来の発行は法務審査とMiCA / ECSP / MiFID II手続完了後に限られます。',
  },
  ko: {
    navSweep: '스윕',
    navVision: '비전 & 계획',
    heroLinkCta: '전체 비전 및 로드맵 보기 →',
    eyebrow: '마스터 플랜 • Solar Sweep',
    title: '죽은 밈코인에서 스스로 확장하는 태양광·배터리 네트워크로',
    subtitle:
      'Solar Sweep은 시작일 뿐입니다. 커뮤니티의 자발적 참여로 첫 50 kW 파일럿 발전소를 구축하고, 이후 확장은 실제 전력 판매 수익으로 이어갑니다.',
    backToSweep: '지갑 정리로 돌아가기',
    roadmapHeading: '4단계 로드맵',
    phaseLabel: '단계',
    p1Title: 'EU 법인 설립 및 인허가 (€6,000)',
    p1Desc:
      '크로아티아(EU) 법인(d.o.o.) 설립, 법률 구조화, EU 규제 준수 준비 및 첫 발전소 인허가 서류 진행.',
    p2Title: '첫 50 kW 파일럿 태양광 발전소 (€70,000)',
    p2Desc:
      '턴키 50 kW 태양광 발전소를 인수·가동하여 청정 전력과 실제 운영 수익을 입증하는 첫 모델을 만듭니다.',
    p3Title: '전력 수익 → 마케팅 및 확장',
    p3Desc:
      '전력 판매 수익을 마케팅, 신규 태양광 발전소(kW), 배터리 저장장치(BESS / kWh)에 재투자합니다.',
    p3Badge: '자생적 성장',
    p4Title: '장기 비전: 규제 준수 에너지 토큰 (1 kWh / 1 kW)',
    p4Desc:
      '법인 설립, 첫 발전소 가동 및 모든 EU 법적 승인 완료 이후에만 실제 용량(최소 1 kWh 배터리, 1 kW 태양광 또는 조합)과 연계된 MiCA / ECSP / MiFID II 준수 에너지 토큰 R&D를 추진합니다.',
    p4Badge: 'R&D • EU 승인 전제',
    flywheelTitle: '첫 발전소 이후의 성장 선순환',
    fly1Title: '1. 무차입 출발',
    fly1Desc: '자발적인 계정 정리로 첫 50 kW를 시작합니다.',
    fly2Title: '2. 실제 전력 생산',
    fly2Desc: '50 kW 발전소가 매일 청정 전력을 생산·판매합니다.',
    fly3Title: '3. 마케팅·확장',
    fly3Desc: '수익이 마케팅, 신규 발전소, 배터리(kWh)로 재투자됩니다.',
    fly4Title: '4. EU 규제 체계',
    fly4Desc: '향후 도구는 엄격히 MiCA / ECSP / MiFID II 규칙을 따릅니다.',
    legalTitle: '법적 투명성 및 EU 규제 준수 (MiCA / MiFID II)',
    legalLead: '본 프로젝트는 유럽연합 및 크로아티아 법규를 엄격히 준수하여 진행됩니다:',
    legalB1Title: '전적으로 자발적 지원',
    legalB1Desc: 'Solar Sweep은 자발적 Web3 정리 도구이며, 지원은 투자·증권 공모·대출·지분 매입이 아닙니다.',
    legalB2Title: '수익·배당·바이백 약속 없음',
    legalB2Desc: '지원자에게 발전소 소유권, 수익권, 배당, 이자 또는 어떠한 재무적 수익 보장도 없습니다.',
    legalB3Title: '미래 토큰·에어드롭 약속 없음',
    legalB3Desc: '표시되는 와트, 순위, PNG 인증서는 상징적 기록일 뿐 향후 토큰이나 에어드롭 권리를 생성하지 않습니다.',
    legalB4Title: '향후 토큰은 EU 승인 후에만',
    legalB4Desc: '현재 판매·제공 중인 토큰은 없습니다. 향후 에너지 토큰은 법률 검토와 필수 승인(MiCA, ECSP, MiFID II) 완료 후에만 검토됩니다.',
  },
  ar: {
    navSweep: 'التنظيف',
    navVision: 'الرؤية والخطة',
    heroLinkCta: 'اطلع على الرؤية الكاملة وخارطة الطريق ←',
    eyebrow: 'الخطة الرئيسية • Solar Sweep',
    title: 'من عملات الميم الميتة إلى شبكة شمسية وبطاريات ذاتية التوسع',
    subtitle:
      'أداة Solar Sweep هي مجرد البداية — منصة شفافة تتيح للمجتمع المساهمة الطوعية في إطلاق أول محطة تجريبية بقدرة 50 kW، مع تمويل التوسع المستقبلي من إيرادات الكهرباء الفعلية.',
    backToSweep: 'العودة إلى تنظيف المحفظة',
    roadmapHeading: 'خارطة الطريق من 4 مراحل',
    phaseLabel: 'المرحلة',
    p1Title: 'تأسيس شركة في الاتحاد الأوروبي والتراخيص (€6,000)',
    p1Desc:
      'تسجيل كيان قانوني في كرواتيا (الاتحاد الأوروبي d.o.o.)، والهيكلة القانونية، والجاهزية التنظيمية وتراخيص أول محطة.',
    p2Title: 'أول محطة شمسية تجريبية 50 kW (€70,000)',
    p2Desc:
      'شراء وتشغيل أول محطة شمسية جاهزة بقدرة 50 kW لإنتاج طاقة نظيفة وتحقيق إيرادات تشغيلية حقيقية.',
    p3Title: 'إيرادات الكهرباء ← التسويق والتوسع',
    p3Desc:
      'تعيد الشركة استثمار عوائد بيع الكهرباء في التسويق ومحطات شمسية جديدة (kW) وأنظمة تخزين البطاريات (BESS / kWh).',
    p3Badge: 'نمو ذاتي التمويل',
    p4Title: 'الرؤية طويلة المدى: رمز طاقة منظم (1 kWh / 1 kW)',
    p4Desc:
      'فقط بعد تأسيس الشركة وتشغيل أول محطة والحصول على جميع الموافقات القانونية الأوروبية، يتمثل هدف البحث والتطوير في دراسة رمز طاقة منظم مرتبط بقدرة حقيقية (1 kWh بطارية على الأقل أو 1 kW شمسي أو مزيج) وفق لوائح MiCA / ECSP / MiFID II.',
    p4Badge: 'بحث وتطوير • مشروط بموافقات الاتحاد الأوروبي',
    flywheelTitle: 'كيف تعمل حلقة النمو',
    fly1Title: '1. انطلاق بلا ديون',
    fly1Desc: 'ينظف المجتمع الحسابات الخاملة طوعياً لإطلاق أول 50 kW.',
    fly2Title: '2. إنتاج كهرباء فعلي',
    fly2Desc: 'تنتج المحطة التجريبية 50 kW الطاقة النظيفة وتبيعها يومياً.',
    fly3Title: '3. التسويق والتوسع',
    fly3Desc: 'تمول العوائد التسويق والمحطات الجديدة والبطاريات (kWh).',
    fly4Title: '4. إطار أوروبي منظم',
    fly4Desc: 'تُطور أي أدوات مستقبلية حصراً ضمن قواعد MiCA / ECSP / MiFID II.',
    legalTitle: 'الشفافية القانونية والامتثال للوائح الاتحاد الأوروبي (MiCA / MiFID II)',
    legalLead: 'يجري تطوير المشروع بمسؤولية والتزام صارم بقوانين الاتحاد الأوروبي وكرواتيا:',
    legalB1Title: 'دعم طوعي بالكامل',
    legalB1Desc: 'Solar Sweep أداة تنظيف طوعية، ولا يمثل الدعم استثماراً أو طرح أوراق مالية أو قرضاً أو شراء حصص.',
    legalB2Title: 'لا وعود بأرباح أو توزيعات أو إعادة شراء',
    legalB2Desc: 'لا يمنح الدعم أي ملكية في المحطات أو حقوق إيرادات أو أرباح أو فوائد أو عوائد مالية مضمونة.',
    legalB3Title: 'لا وعود برموز مستقبلية أو توزيعات مجانية',
    legalB3Desc: 'الواطات ولوحة الصدارة وشهادات PNG رمزية فقط ولا تنشئ أي حق في رموز مستقبلية.',
    legalB4Title: 'أي رمز مستقبلي مشروط بالموافقات القانونية',
    legalB4Desc: 'لا يوجد أي رمز معروض للبيع حالياً. لن يُطلق أي رمز مستقبلي إلا بعد المراجعة القانونية والحصول على التراخيص المطلوبة (MiCA أو ECSP أو MiFID II).',
  },
  hi: {
    navSweep: 'स्वीप',
    navVision: 'विज़न व योजना',
    heroLinkCta: 'पूरा विज़न और रोडमैप देखें →',
    eyebrow: 'मास्टर प्लान • Solar Sweep',
    title: 'मृत मीम कॉइन्स से आत्मनिर्भर सोलर और बैटरी नेटवर्क तक',
    subtitle:
      'Solar Sweep केवल शुरुआत है — एक पारदर्शी टूल जिससे समुदाय स्वेच्छा से पहले 50 kW पायलट सोलर प्लांट को शुरू करने में मदद करता है, और आगे का विस्तार वास्तविक बिजली आय से होता है।',
    backToSweep: 'वॉलेट स्वीप पर लौटें',
    roadmapHeading: '4-चरणीय रोडमैप',
    phaseLabel: 'चरण',
    p1Title: 'EU कंपनी स्थापना व अनुमतियां (€6,000)',
    p1Desc:
      'क्रोएशिया (EU) में कंपनी पंजीकरण (d.o.o.), कानूनी ढांचा, EU अनुपालन तैयारी और पहले प्लांट के परमिट।',
    p2Title: 'पहला 50 kW पायलट सोलर प्लांट (€70,000)',
    p2Desc:
      'पहला टर्नकी 50 kW सोलर प्लांट स्थापित कर स्वच्छ बिजली उत्पादन और वास्तविक परिचालन आय शुरू करना।',
    p3Title: 'बिजली आय → मार्केटिंग और विस्तार',
    p3Desc:
      'बिजली बिक्री से प्राप्त आय को कंपनी मार्केटिंग, नए सोलर प्लांट (kW) और बैटरी स्टोरेज (BESS / kWh) में पुनः निवेश करती है।',
    p3Badge: 'आत्मनिर्भर विकास',
    p4Title: 'दीर्घकालिक विज़न: विनियमित एनर्जी टोकन (1 kWh / 1 kW)',
    p4Desc:
      'केवल कंपनी स्थापना, पहले प्लांट के संचालन और सभी EU कानूनी अनुमोदनों के बाद, वास्तविक क्षमता (कम से कम 1 kWh बैटरी, 1 kW सोलर या संयोजन) से जुड़े MiCA / ECSP / MiFID II अनुरूप टोकन पर R&D करने का लक्ष्य है।',
    p4Badge: 'R&D • EU अनुमोदन के अधीन',
    flywheelTitle: 'विकास चक्र कैसे काम करता है',
    fly1Title: '1. ऋण-मुक्त शुरुआत',
    fly1Desc: 'समुदाय स्वेच्छा से पुराने खाते साफ करके पहले 50 kW शुरू करता है।',
    fly2Title: '2. वास्तविक बिजली उत्पादन',
    fly2Desc: '50 kW पायलट प्लांट प्रतिदिन स्वच्छ बिजली बनाता और बेचता है।',
    fly3Title: '3. मार्केटिंग व विस्तार',
    fly3Desc: 'आय से मार्केटिंग, नए सोलर प्लांट और बैटरी सिस्टम (kWh) बढ़ते हैं।',
    fly4Title: '4. विनियमित EU ढांचा',
    fly4Desc: 'भविष्य के सभी साधन पूरी तरह MiCA / ECSP / MiFID II के अंतर्गत।',
    legalTitle: 'कानूनी पारदर्शिता और EU अनुपालन (MiCA / MiFID II)',
    legalLead: 'यह परियोजना यूरोपीय संघ और क्रोएशिया के कानूनों के पूर्ण पालन में विकसित की जा रही है:',
    legalB1Title: 'पूर्णतः स्वैच्छिक समर्थन',
    legalB1Desc: 'Solar Sweep एक स्वैच्छिक Web3 टूल है। समर्थन कोई निवेश, प्रतिभूति पेशकश, ऋण या हिस्सेदारी खरीद नहीं है।',
    legalB2Title: 'लाभ, लाभांश या बायबैक का कोई वादा नहीं',
    legalB2Desc: 'समर्थकों को प्लांट का स्वामित्व, राजस्व अधिकार, लाभांश, ब्याज या किसी वित्तीय रिटर्न की गारंटी नहीं मिलती।',
    legalB3Title: 'भविष्य के टोकन या एयरड्रॉप का कोई वादा नहीं',
    legalB3Desc: 'दिखाए गए वॉट, लीडरबोर्ड और PNG प्रमाणपत्र केवल प्रतीकात्मक हैं और किसी भविष्य के टोकन का अधिकार नहीं देते।',
    legalB4Title: 'भविष्य का टोकन केवल EU अनुमोदन पर',
    legalB4Desc: 'वर्तमान में कोई भी टोकन बिक्री या पेशकश में नहीं है। भविष्य में कोई भी टोकन केवल कानूनी समीक्षा और आवश्यक अनुमतियों (MiCA, ECSP या MiFID II) के बाद ही लाया जाएगा।',
  },
};

export function getVisionTranslations(lang: Lang): VisionDict {
  return VISION_TRANSLATIONS[lang] ?? VISION_TRANSLATIONS.en;
}
