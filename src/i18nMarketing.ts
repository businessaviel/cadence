import type { LangCode } from './i18n';

export interface FaqItem {
  q: string;
  a: string;
}

export interface TestimonialItem {
  quote: string;
  name: string;
  role: string;
  result: string;
}

export interface FeatureItem {
  id: 'streaks' | 'freeze' | 'analytics' | 'badges' | 'reminders' | 'sync';
  title: string;
  desc: string;
}

export interface StepItem {
  number: string;
  title: string;
  desc: string;
}

export interface MarketingCopy {
  // Navigation & actions
  navFeatures: string;
  navHowItWorks: string;
  navFaq: string;
  navSignIn: string;
  // Landing Hero
  heroTitle: string;
  heroSubtitle: string;
  heroCtaPrimary: string;
  // Phone preview
  phoneHeaderLabel: string;
  phoneScoreLabel: string;
  phoneHabit1: string;
  phoneHabit2: string;
  phoneHabit3: string;
  phoneStreakLabel: (n: number) => string;
  // How it works
  howKicker: string;
  howTitle: string;
  steps: StepItem[];
  // Features (6)
  featuresKicker: string;
  featuresTitle: string;
  features: FeatureItem[];
  // Testimonials (3)
  testimonialsKicker: string;
  testimonialsTitle: string;
  testimonials: TestimonialItem[];
  // Bottom CTA
  ctaTitle: string;
  ctaDesc: string;
  ctaButton: string;
  // FAQ
  faqTitle: string;
  faqs: FaqItem[];
  // Footer
  footerTagline: string;
  footerLegalTerms: string;
  footerLegalPrivacy: string;
  footerLegalContact: string;
  legalClose: string;
  legalTermsBody: string;
  legalPrivacyBody: string;
  legalContactBody: string;
  // Sync & offline
  offlineLabel: string;
  migratedToast: string;
}

const FR: MarketingCopy = {
  navFeatures: 'Fonctionnalités',
  navHowItWorks: 'Méthode',
  navFaq: 'FAQ',
  navSignIn: 'Connexion',
  heroTitle: 'Construisez des habitudes qui durent',
  heroSubtitle:
    'Un espace sobre, rapide, 100 % gratuit et synchronisé pour suivre vos routines quotidiennes, protéger vos séries et mesurer votre régularité toute l’année.',
  heroCtaPrimary: 'Commencer gratuitement',
  phoneHeaderLabel: 'Aujourd’hui',
  phoneScoreLabel: 'Life Score',
  phoneHabit1: "Boire 2L d'eau",
  phoneHabit2: '30 min de sport',
  phoneHabit3: 'Lire 20 pages',
  phoneStreakLabel: (n) => `${n} j`,
  howKicker: 'Comment ça marche',
  howTitle: 'Trois gestes pour installer une routine durable.',
  steps: [
    {
      number: '01',
      title: 'Définissez vos habitudes',
      desc: 'Ajoutez vos actions clés en quelques secondes. Commencez simple avec trois routines essentielles.',
    },
    {
      number: '02',
      title: 'Cochez chaque jour',
      desc: 'Validez vos journées en un clic depuis votre téléphone ou ordinateur, même hors ligne.',
    },
    {
      number: '03',
      title: 'Mesurez votre progression',
      desc: 'Visualisez vos séries, votre heatmap annuelle et vos meilleurs jours pour rester constant.',
    },
  ],
  featuresKicker: 'Fonctionnalités',
  featuresTitle: 'Tout est inclus, gratuitement.',
  features: [
    {
      id: 'streaks',
      title: 'Séries & records',
      desc: 'Suivez vos jours consécutifs en temps réel et dépassez vos records personnels.',
    },
    {
      id: 'freeze',
      title: 'Streak Freeze',
      desc: 'Protégez une journée imprévue sans casser votre série grâce aux jokers gagnés chaque semaine.',
    },
    {
      id: 'analytics',
      title: 'Heatmap & Life Score',
      desc: 'Explorez 90 à 365 jours d’historique, vos courbes 7/14/30/90j et vos tendances hebdomadaires.',
    },
    {
      id: 'badges',
      title: 'Badges & défis',
      desc: 'Débloquez des étapes concrètes et partagez un défi 7 jours avec un proche.',
    },
    {
      id: 'reminders',
      title: 'Rappels quotidiens',
      desc: 'Recevez une notification discrète à l’heure de votre choix pour ne jamais oublier.',
    },
    {
      id: 'sync',
      title: 'Hors ligne & Cloud',
      desc: 'Mode hors ligne natif et synchronisation instantanée sur tous vos appareils via Firebase.',
    },
  ],
  testimonialsKicker: 'Témoignages',
  testimonialsTitle: 'Adopté par des routines exigeantes.',
  testimonials: [
    {
      quote:
        'Je tenais rarement une routine plus de deux semaines. Avec la heatmap et les freezes, j’ai dépassé 60 jours de lecture sans stress.',
      name: 'Camille Laurent',
      role: 'Designer produit · Lyon',
      result: '64 jours consécutifs',
    },
    {
      quote:
        'Interface ultra propre, zéro distraction. Je coche mes quatre habitudes matinales en dix secondes avant d’ouvrir mes e-mails.',
      name: 'Thomas Bernard',
      role: 'Ingénieur logiciel · Paris',
      result: '92 % de régularité / 30 j',
    },
    {
      quote:
        'Le mode hors ligne et la synchro entre mon téléphone et mon ordinateur ont vraiment changé ma façon de suivre mes entraînements.',
      name: 'Nadia Benali',
      role: 'Kinésithérapeute · Marseille',
      result: '5 habitudes actives',
    },
  ],
  ctaTitle: 'Prêt à suivre vos habitudes ?',
  ctaDesc:
    'Toutes les fonctionnalités sont incluses dès la création de votre compte : freezes, heatmap 365j, insights, badges, défis, partage PNG et export JSON.',
  ctaButton: 'Ouvrir Cadence',
  faqTitle: 'Questions fréquentes',
  faqs: [
    {
      q: 'Est-ce vraiment 100 % gratuit ?',
      a: 'Oui. Toutes les fonctionnalités de Cadence — freezes, heatmap 90j/365j, graphiques 30j/90j, Life Score, insights, badges, défis, partage PNG, export/import et rappels — sont incluses pour tout le monde.',
    },
    {
      q: 'Mes données fonctionnent-elles hors ligne ?',
      a: 'Oui. Grâce au cache local IndexedDB de Firebase, vous pouvez cocher vos habitudes hors ligne et tout se synchronise automatiquement dès le retour du réseau.',
    },
    {
      q: 'Puis-je exporter mes données ?',
      a: 'Oui. L’export et l’import JSON complets sont disponibles directement dans les paramètres de votre compte.',
    },
    {
      q: 'Mes données personnelles sont-elles protégées ?',
      a: 'Chaque utilisateur n’accède qu’à ses propres données dans Firebase Firestore, et aucune donnée n’est revendue.',
    },
  ],
  footerTagline: 'Suivi d’habitudes synchronisé et 100 % gratuit',
  footerLegalTerms: 'Conditions',
  footerLegalPrivacy: 'Confidentialité',
  footerLegalContact: 'Contact',
  legalClose: 'Fermer',
  legalTermsBody:
    'Cadence est fourni gratuitement pour le suivi personnel de vos habitudes quotidiennes.',
  legalPrivacyBody:
    'Vos habitudes et préférences sont isolées par utilisateur dans Firebase Firestore. Cadence ne vend aucune donnée.',
  legalContactBody:
    'Pour toute question relative à votre compte, vous pouvez nous contacter depuis les informations de support de l’application.',
  offlineLabel: 'Hors ligne',
  migratedToast: 'Données synchronisées',
};

const EN: MarketingCopy = {
  navFeatures: 'Features',
  navHowItWorks: 'How it works',
  navFaq: 'FAQ',
  navSignIn: 'Sign in',
  heroTitle: 'Build habits that last',
  heroSubtitle:
    'A calm, fast, 100% free cloud-synced workspace to track daily routines, protect streaks, and measure your consistency all year long.',
  heroCtaPrimary: 'Get started free',
  phoneHeaderLabel: 'Today',
  phoneScoreLabel: 'Life Score',
  phoneHabit1: 'Drink 2L of water',
  phoneHabit2: '30 min workout',
  phoneHabit3: 'Read 20 pages',
  phoneStreakLabel: (n) => `${n}d`,
  howKicker: 'How it works',
  howTitle: 'Three simple steps to steady routines.',
  steps: [
    {
      number: '01',
      title: 'Set your habits',
      desc: 'Add your core daily actions in seconds. Start focused with three essential routines.',
    },
    {
      number: '02',
      title: 'Check in daily',
      desc: 'Mark habits done in one tap on phone or desktop — even when you are offline.',
    },
    {
      number: '03',
      title: 'Track real progress',
      desc: 'Review streaks, your annual heatmap, and your strongest days to stay consistent.',
    },
  ],
  featuresKicker: 'Features',
  featuresTitle: 'Everything included, completely free.',
  features: [
    {
      id: 'streaks',
      title: 'Streaks & records',
      desc: 'Follow consecutive days in real time and beat your personal bests.',
    },
    {
      id: 'freeze',
      title: 'Streak Freeze',
      desc: 'Protect an unexpected off day without breaking momentum using earned freezes.',
    },
    {
      id: 'analytics',
      title: 'Heatmap & Life Score',
      desc: 'Explore 90 to 365 days of history, 7/14/30/90d charts, and weekly trends.',
    },
    {
      id: 'badges',
      title: 'Badges & challenges',
      desc: 'Unlock clear milestones and share a 7-day challenge with a friend.',
    },
    {
      id: 'reminders',
      title: 'Daily reminders',
      desc: 'Get a quiet notification at your chosen time so routines never slip.',
    },
    {
      id: 'sync',
      title: 'Offline & Cloud',
      desc: 'Built-in offline persistence with instant Firestore sync across all devices.',
    },
  ],
  testimonialsKicker: 'Testimonials',
  testimonialsTitle: 'Trusted by consistent builders.',
  testimonials: [
    {
      quote:
        'I rarely stuck with a habit past two weeks. With the heatmap and freezes, I passed 60 consecutive days of reading without stress.',
      name: 'Camille Laurent',
      role: 'Product Designer · Lyon',
      result: '64-day streak',
    },
    {
      quote:
        'Clean interface, zero clutter. I check off my four morning habits in ten seconds before opening email.',
      name: 'Thomas Bernard',
      role: 'Software Engineer · Paris',
      result: '92% consistency / 30d',
    },
    {
      quote:
        'Offline support and instant sync between my phone and laptop completely changed how I log workouts.',
      name: 'Nadia Benali',
      role: 'Physiotherapist · Marseille',
      result: '5 active habits',
    },
  ],
  ctaTitle: 'Ready to build steady routines?',
  ctaDesc:
    'Every feature is included out of the box: freezes, 365-day heatmap, insights, badges, challenges, PNG sharing, and JSON export.',
  ctaButton: 'Open Cadence',
  faqTitle: 'Frequently asked questions',
  faqs: [
    {
      q: 'Is Cadence really 100% free?',
      a: 'Yes. Every feature — freezes, 90/365-day heatmap, 30/90-day charts, Life Score, insights, badges, challenges, PNG sharing, JSON export/import, and reminders — is available to everyone.',
    },
    {
      q: 'Does Cadence work offline?',
      a: 'Yes. With Firebase IndexedDB persistence, check-ins work offline and sync automatically when you reconnect.',
    },
    {
      q: 'Can I export my data?',
      a: 'Yes. Full JSON export and import are available right inside your account settings.',
    },
    {
      q: 'Is my data kept private?',
      a: 'Each account can only access its own Firestore records, and no data is ever sold.',
    },
  ],
  footerTagline: 'Cloud-synced habit tracking · 100% free',
  footerLegalTerms: 'Terms',
  footerLegalPrivacy: 'Privacy',
  footerLegalContact: 'Contact',
  legalClose: 'Close',
  legalTermsBody:
    'Cadence is provided free of charge for personal habit tracking.',
  legalPrivacyBody:
    'Your habits and preferences are strictly isolated per user in Firebase Firestore. Cadence never sells data.',
  legalContactBody:
    'For account questions, please refer to the support details inside the app.',
  offlineLabel: 'Offline',
  migratedToast: 'Data synced',
};

const ES: MarketingCopy = {
  ...EN,
  navFeatures: 'Funciones',
  navHowItWorks: 'Cómo funciona',
  navFaq: 'FAQ',
  navSignIn: 'Entrar',
  heroTitle: 'Construye hábitos que duran',
  heroSubtitle:
    'Un espacio limpio, 100 % gratuito y sincronizado para seguir tus rutinas diarias, proteger tus rachas y medir tu constancia todo el año.',
  heroCtaPrimary: 'Empezar gratis',
  phoneHeaderLabel: 'Hoy',
  howKicker: 'Cómo funciona',
  howTitle: 'Tres pasos para crear rutinas duraderas.',
  featuresKicker: 'Funciones',
  featuresTitle: 'Todo incluido y gratuito.',
  testimonialsKicker: 'Testimonios',
  testimonialsTitle: 'Elegido por quienes buscan constancia.',
  ctaTitle: '¿Listo para crear tus rutinas?',
  ctaButton: 'Abrir Cadence',
  faqTitle: 'Preguntas frecuentes',
  footerLegalTerms: 'Términos',
  footerLegalPrivacy: 'Privacidad',
  footerLegalContact: 'Contacto',
  offlineLabel: 'Sin conexión',
  migratedToast: 'Datos sincronizados',
};

const DE: MarketingCopy = {
  ...EN,
  navFeatures: 'Funktionen',
  navHowItWorks: 'So geht’s',
  navFaq: 'FAQ',
  navSignIn: 'Anmelden',
  heroTitle: 'Baue Gewohnheiten, die bleiben',
  heroSubtitle:
    'Ein klarer, kostenloser und synchronisierter Arbeitsbereich für tägliche Routinen, geschützte Serien und messbare Konstanz.',
  heroCtaPrimary: 'Kostenlos starten',
  phoneHeaderLabel: 'Heute',
  howKicker: 'So funktioniert es',
  howTitle: 'Drei Schritte zu stabilen Routinen.',
  featuresKicker: 'Funktionen',
  featuresTitle: 'Alles enthalten, dauerhaft kostenlos.',
  testimonialsKicker: 'Erfahrungen',
  testimonialsTitle: 'Geschätzt für ruhige Produktivität.',
  ctaTitle: 'Bereit für deine täglichen Routinen?',
  ctaButton: 'Cadence öffnen',
  faqTitle: 'Häufige Fragen',
  footerLegalTerms: 'AGB',
  footerLegalPrivacy: 'Datenschutz',
  footerLegalContact: 'Kontakt',
  offlineLabel: 'Offline',
  migratedToast: 'Daten synchronisiert',
};

const PT: MarketingCopy = {
  ...EN,
  navFeatures: 'Recursos',
  navHowItWorks: 'Como funciona',
  navFaq: 'FAQ',
  navSignIn: 'Entrar',
  heroTitle: 'Construa hábitos que duram',
  heroSubtitle:
    'Um espaço simples, 100% gratuito e sincronizado para acompanhar suas rotinas, proteger suas sequências e medir sua consistência.',
  heroCtaPrimary: 'Começar grátis',
  phoneHeaderLabel: 'Hoje',
  howKicker: 'Como funciona',
  howTitle: 'Três passos para rotinas sólidas.',
  featuresKicker: 'Recursos',
  featuresTitle: 'Tudo incluído, sem custos.',
  testimonialsKicker: 'Depoimentos',
  testimonialsTitle: 'Usado por quem valoriza consistência.',
  ctaTitle: 'Pronto para construir suas rotinas?',
  ctaButton: 'Abrir Cadence',
  faqTitle: 'Perguntas frequentes',
  footerLegalTerms: 'Termos',
  footerLegalPrivacy: 'Privacidade',
  footerLegalContact: 'Contato',
  offlineLabel: 'Offline',
  migratedToast: 'Dados sincronizados',
};

const IT: MarketingCopy = {
  ...EN,
  navFeatures: 'Funzioni',
  navHowItWorks: 'Come funziona',
  navFaq: 'FAQ',
  navSignIn: 'Accedi',
  heroTitle: 'Costruisci abitudini durature',
  heroSubtitle:
    'Uno spazio pulito, gratuito al 100% e sincronizzato per seguire le tue routine, proteggere le serie e misurare la costanza.',
  heroCtaPrimary: 'Inizia gratis',
  phoneHeaderLabel: 'Oggi',
  howKicker: 'Come funziona',
  howTitle: 'Tre passi per routine costanti.',
  featuresKicker: 'Funzioni',
  featuresTitle: 'Tutto incluso e gratuito.',
  testimonialsKicker: 'Recensioni',
  testimonialsTitle: 'Scelto da chi punta alla costanza.',
  ctaTitle: 'Pronto a costruire le tue routine?',
  ctaButton: 'Apri Cadence',
  faqTitle: 'Domande frequenti',
  footerLegalTerms: 'Termini',
  footerLegalPrivacy: 'Privacy',
  footerLegalContact: 'Contatti',
  offlineLabel: 'Offline',
  migratedToast: 'Dati sincronizzati',
};

const AR: MarketingCopy = {
  ...EN,
  navFeatures: 'المميزات',
  navHowItWorks: 'كيف يعمل',
  navFaq: 'الأسئلة',
  navSignIn: 'تسجيل الدخول',
  heroTitle: 'ابنِ عادات تدوم طويلاً',
  heroSubtitle:
    'مساحة هادئة وسريعة ومجانية بالكامل لتتبع روتينك اليومي، وحماية سلاسل إنجازك، وقياس استمراريتك طوال العام.',
  heroCtaPrimary: 'ابدأ مجاناً',
  phoneHeaderLabel: 'اليوم',
  phoneScoreLabel: 'مؤشر الحياة',
  phoneHabit1: 'شرب 2 لتر ماء',
  phoneHabit2: '30 دقيقة رياضة',
  phoneHabit3: 'قراءة 20 صفحة',
  phoneStreakLabel: (n) => `${n} ي`,
  howKicker: 'كيف يعمل',
  howTitle: 'ثلاث خطوات لبناء روتين ثابت.',
  steps: [
    { number: '01', title: 'حدد عاداتك', desc: 'أضف عاداتك الأساسية خلال ثوانٍ وابدأ بثلاث عادات يومية.' },
    { number: '02', title: 'سجّل إنجازك يومياً', desc: 'علّم عاداتك بنقرة واحدة من الهاتف أو الحاسوب حتى بدون إنترنت.' },
    { number: '03', title: 'تابع تقدمك الحقيقي', desc: 'راقب السلاسل والخريطة الحرارية السنوية وأفضل أيامك.' },
  ],
  featuresKicker: 'المميزات',
  featuresTitle: 'كل المميزات متاحة مجاناً.',
  ctaTitle: 'هل أنت مستعد لبناء روتينك؟',
  ctaButton: 'فتح Cadence',
  faqTitle: 'الأسئلة الشائعة',
  footerLegalTerms: 'الشروط',
  footerLegalPrivacy: 'الخصوصية',
  footerLegalContact: 'اتصل بنا',
  offlineLabel: 'غير متصل',
  migratedToast: 'تمت مزامنة البيانات',
};

const ZH: MarketingCopy = {
  ...EN,
  navFeatures: '功能',
  navHowItWorks: '使用方式',
  navFaq: '常见问题',
  navSignIn: '登录',
  heroTitle: '养成持久的好习惯',
  heroSubtitle:
    '简洁、快速、完全免费且云端同步的空间，帮助你追踪每日习惯、保护连续记录并衡量全年坚持度。',
  heroCtaPrimary: '免费开始',
  phoneHeaderLabel: '今天',
  phoneScoreLabel: '生活指数',
  phoneHabit1: '喝2升水',
  phoneHabit2: '运动30分钟',
  phoneHabit3: '阅读20页',
  phoneStreakLabel: (n) => `${n}天`,
  howKicker: '使用方式',
  howTitle: '三个简单步骤，建立稳定日常。',
  featuresKicker: '功能',
  featuresTitle: '全部功能免费开放。',
  testimonialsKicker: '用户评价',
  testimonialsTitle: '深受自律者信赖。',
  ctaTitle: '准备好开始了吗？',
  ctaButton: '打开 Cadence',
  faqTitle: '常见问题',
  footerLegalTerms: '条款',
  footerLegalPrivacy: '隐私',
  footerLegalContact: '联系',
  offlineLabel: '离线',
  migratedToast: '数据已同步',
};

const MARKETING_I18N: Record<LangCode, MarketingCopy> = {
  fr: FR,
  en: EN,
  es: ES,
  de: DE,
  pt: PT,
  it: IT,
  ar: AR,
  zh: ZH,
};

/**
 * Retourne les chaînes de la page d'accueil traduites selon la langue active.
 */
export function getMarketingCopy(lang: LangCode): MarketingCopy {
  return MARKETING_I18N[lang] ?? FR;
}
