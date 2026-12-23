import type { LangCode } from './i18n';

export interface FaqItem {
  q: string;
  a: string;
}

export interface FeatureItem {
  id: 'streaks' | 'freeze' | 'analytics' | 'badges' | 'reminders' | 'sync';
  title: string;
  desc: string;
  example: string;
}

export interface StepItem {
  id: 'create' | 'check' | 'progress';
  number: string;
  title: string;
  desc: string;
  previewTitle: string;
  previewMeta: string;
}

export interface WhyItem {
  id: 'free' | 'offline' | 'install';
  title: string;
  desc: string;
}

export interface MarketingCopy {
  // Navigation & actions
  navFeatures: string;
  navHowItWorks: string;
  navWhy: string;
  navFaq: string;
  navSignIn: string;
  // Landing Hero
  heroTitle: string;
  heroSubtitle: string;
  heroCtaPrimary: string;
  heroSecondaryCta: string;
  heroFreeNote: string;
  heroBadges: string[];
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
  // Why Cadence (3)
  whyKicker: string;
  whyTitle: string;
  whyItems: WhyItem[];
  // Bottom CTA
  ctaTitle: string;
  ctaDesc: string;
  ctaButton: string;
  ctaNote: string;
  // FAQ (8)
  faqKicker: string;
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
  navWhy: 'Pourquoi Cadence',
  navFaq: 'FAQ',
  navSignIn: 'Connexion',
  heroTitle: 'Construis de bonnes habitudes',
  heroSubtitle:
    'Cadence t’aide à suivre tes habitudes quotidiennes et visualiser ta progression. 100% gratuit, sans abonnement.',
  heroCtaPrimary: 'Ouvrir Cadence',
  heroSecondaryCta: 'Comment ça marche',
  heroFreeNote:
    'Cadence est 100% gratuit. Pas d’abonnement, pas de version Premium.',
  heroBadges: ['100% gratuit', 'Installable sur mobile', '8 langues'],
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
      id: 'create',
      number: '01',
      title: 'Définissez vos habitudes',
      desc: 'Ajoutez vos actions clés en quelques secondes avec une catégorie dédiée (Santé, Travail, Esprit ou tag perso). Commencez simplement avec trois routines essentielles.',
      previewTitle: 'Méditer 10 min',
      previewMeta: 'Esprit',
    },
    {
      id: 'check',
      number: '02',
      title: 'Cochez chaque jour',
      desc: 'Validez vos 7 derniers jours en un geste depuis votre téléphone ou ordinateur. Même sans réseau, vos coches sont enregistrées localement puis synchronisées.',
      previewTitle: '7 derniers jours',
      previewMeta: '6 / 7 j',
    },
    {
      id: 'progress',
      number: '03',
      title: 'Mesurez votre progression',
      desc: 'Explorez vos séries actives, votre Life Score, votre heatmap jusqu’à 365 jours et vos corrélations hebdomadaires pour rester régulier dans la durée.',
      previewTitle: 'Série active',
      previewMeta: '24 j',
    },
  ],
  featuresKicker: 'Fonctionnalités',
  featuresTitle: 'Tout est inclus, gratuitement.',
  features: [
    {
      id: 'streaks',
      title: 'Séries & records',
      desc: 'Comptez vos jours consécutifs en temps réel, célébrez vos paliers et dépassez votre record personnel sur chaque routine.',
      example: 'Par exemple : atteindre 30 jours d’affilée de lecture du soir.',
    },
    {
      id: 'freeze',
      title: 'Streak Freeze',
      desc: 'Gagnez un joker tous les 7 jours de série et protégez automatiquement une journée imprévue sans repartir à zéro.',
      example: 'Par exemple : sauver votre série après un déplacement ou un jour de repos.',
    },
    {
      id: 'analytics',
      title: 'Heatmap & Life Score',
      desc: 'Visualisez 90 à 365 jours d’historique, vos courbes sur 7, 14, 30 et 90 jours, ainsi que vos meilleurs jours de la semaine.',
      example: 'Par exemple : repérer que votre constance grimpe à 90 % le mardi matin.',
    },
    {
      id: 'badges',
      title: 'Badges & défis',
      desc: 'Débloquez des récompenses d’étape concrètes et invitez un proche sur un défi commun de 7 jours par simple lien.',
      example: 'Par exemple : lancer un défi 7 jours sans sucre avec un ami.',
    },
    {
      id: 'reminders',
      title: 'Rappels quotidiens',
      desc: 'Programmez une notification discrète à l’heure exacte qui vous convient pour ancrer vos habitudes au bon moment.',
      example: 'Par exemple : recevoir un rappel discret chaque matin à 08 h 30.',
    },
    {
      id: 'sync',
      title: 'Hors ligne & Cloud',
      desc: 'Continuez à cocher vos habitudes dans le métro ou en avion : tout reste en cache et se synchronise sur vos appareils.',
      example: 'Par exemple : cocher le matin sur mobile et consulter ses stats sur PC.',
    },
  ],
  whyKicker: 'Pourquoi Cadence',
  whyTitle: 'Conçu pour durer, sans distraction.',
  whyItems: [
    {
      id: 'free',
      title: '100% gratuit, pour toujours',
      desc: 'Toutes les fonctionnalités sont incluses dès l’inscription : aucun abonnement, aucune version Premium et aucun frais caché.',
    },
    {
      id: 'offline',
      title: 'Fonctionne hors ligne',
      desc: 'Grâce au cache local intelligent, vos habitudes s’ouvrent et se cochent instantanément même sans connexion Internet.',
    },
    {
      id: 'install',
      title: 'Installable sur ton téléphone',
      desc: 'Ajoutez Cadence sur votre écran d’accueil iOS ou Android en deux touches pour profiter d’une véritable app fluide et plein écran.',
    },
  ],
  ctaTitle: 'Prêt à construire de meilleures habitudes ?',
  ctaDesc:
    'Créez votre compte en 20 secondes et retrouvez vos routines sur mobile comme sur ordinateur : freezes, heatmap 365j, catégories, badges et exports inclus.',
  ctaButton: 'Ouvrir Cadence',
  ctaNote: '100% gratuit · Gratuit pour toujours · 8 langues',
  faqKicker: 'Réponses claires',
  faqTitle: 'Questions fréquentes',
  faqs: [
    {
      q: 'Est-ce vraiment 100 % gratuit ?',
      a: 'Oui. Cadence est 100% gratuit pour toujours : aucun abonnement et aucune version Premium. Toutes les fonctionnalités — objectifs hebdomadaires, catégories, freezes, heatmap 90j/365j, graphiques 30j/90j, Life Score, insights, badges, défis, partage PNG, export/import et rappels — sont incluses gratuitement.',
    },
    {
      q: 'Comment installer Cadence sur mon téléphone ?',
      a: 'Cadence est une Progressive Web App (PWA). Sur iPhone/iPad (Safari), touchez Partager puis « Sur l’écran d’accueil ». Sur Android (Chrome), touchez le menu ⋮ puis « Installer l’application ».',
    },
    {
      q: 'Mes données sont-elles privées ?',
      a: 'Oui. Vos habitudes sont strictement isolées par utilisateur dans Google Firebase, protégées par des règles d’accès dédiées, sans cookies de tracking publicitaire ni revente à des tiers.',
    },
    {
      q: 'Puis-je utiliser Cadence sur plusieurs appareils ?',
      a: 'Oui. Connectez-vous avec le même compte sur votre téléphone, votre tablette et votre ordinateur : toutes vos habitudes, séries et catégories sont synchronisées automatiquement.',
    },
    {
      q: 'Mes données fonctionnent-elles hors ligne ?',
      a: 'Oui. Grâce au cache local IndexedDB de Firebase et au Service Worker, vous pouvez cocher vos habitudes hors ligne et tout se synchronise dès le retour du réseau.',
    },
    {
      q: 'Puis-je exporter mes données ?',
      a: 'Oui. L’export complet au format JSON et CSV ainsi que l’import JSON sécurisé sont disponibles à tout moment dans Paramètres.',
    },
    {
      q: 'Comment fonctionne le Streak Freeze ?',
      a: 'Tous les 7 jours consécutifs sur une habitude, vous gagnez 1 joker (jusqu’à 3 en réserve) pour protéger une journée manquée la veille sans briser votre série.',
    },
    {
      q: 'Puis-je recevoir un rappel quotidien ?',
      a: 'Oui. Activez les rappels dans Paramètres à l’heure de votre choix pour recevoir une notification locale lorsque des habitudes restent à cocher.',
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
  navWhy: 'Why Cadence',
  navFaq: 'FAQ',
  navSignIn: 'Sign in',
  heroTitle: 'Build habits that last',
  heroSubtitle:
    'Cadence helps you track daily habits and visualize real progress. 100% free, no subscription.',
  heroCtaPrimary: 'Open Cadence',
  heroSecondaryCta: 'How it works',
  heroFreeNote: 'Cadence is 100% free. No subscription, no Premium tier.',
  heroBadges: ['100% free', 'Installable on mobile', '8 languages'],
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
      id: 'create',
      number: '01',
      title: 'Set your habits',
      desc: 'Add core actions in seconds with a dedicated category (Health, Work, Mind, or custom tag). Start focused with three essential routines.',
      previewTitle: 'Meditate 10 min',
      previewMeta: 'Mind',
    },
    {
      id: 'check',
      number: '02',
      title: 'Check in daily',
      desc: 'Tap through your last 7 days on mobile or desktop. Even without Wi-Fi or data, check-ins save locally and sync automatically later.',
      previewTitle: 'Last 7 days',
      previewMeta: '6 / 7 d',
    },
    {
      id: 'progress',
      number: '03',
      title: 'Track real progress',
      desc: 'Review active streaks, your Life Score, a 365-day heatmap, and weekday insights to see when your discipline is strongest.',
      previewTitle: 'Active streak',
      previewMeta: '24 d',
    },
  ],
  featuresKicker: 'Features',
  featuresTitle: 'Everything included, completely free.',
  features: [
    {
      id: 'streaks',
      title: 'Streaks & records',
      desc: 'Track consecutive days in real time, celebrate milestone achievements, and beat your personal bests on every routine.',
      example: 'Example: reaching 30 straight days of evening reading.',
    },
    {
      id: 'freeze',
      title: 'Streak Freeze',
      desc: 'Earn a freeze for every 7-day streak and shield an unexpected off day without losing hard-earned momentum.',
      example: 'Example: keeping your streak intact after travel or rest day.',
    },
    {
      id: 'analytics',
      title: 'Heatmap & Life Score',
      desc: 'Explore 90 to 365 days of history, 7/14/30/90-day curves, and per-weekday consistency patterns.',
      example: 'Example: spotting that Tuesday mornings reach 90% completion.',
    },
    {
      id: 'badges',
      title: 'Badges & challenges',
      desc: 'Unlock clear milestone rewards and share a 7-day habit challenge with a friend using a single invite link.',
      example: 'Example: starting a 7-day sugar-free challenge with a partner.',
    },
    {
      id: 'reminders',
      title: 'Daily reminders',
      desc: 'Schedule a quiet notification at your chosen time so your key routines stay top of mind without nagging.',
      example: 'Example: getting a gentle daily nudge at 08:30 AM.',
    },
    {
      id: 'sync',
      title: 'Offline & Cloud',
      desc: 'Keep checking off habits on flights or subways: offline storage caches every tap and syncs across devices.',
      example: 'Example: check off on your phone and inspect charts on laptop.',
    },
  ],
  whyKicker: 'Why Cadence',
  whyTitle: 'Built for consistency, never noisy.',
  whyItems: [
    {
      id: 'free',
      title: '100% free, forever',
      desc: 'Every feature is included from day one: no subscriptions, no Premium tier, and zero hidden fees.',
    },
    {
      id: 'offline',
      title: 'Works offline',
      desc: 'Powered by local persistence, your habits load and save instantaneously even when you are completely offline.',
    },
    {
      id: 'install',
      title: 'Installable on your phone',
      desc: 'Add Cadence to your iOS or Android Home Screen in seconds for a fast, full-screen app experience.',
    },
  ],
  ctaTitle: 'Ready to build better habits?',
  ctaDesc:
    'Create your account in 20 seconds and access your routines everywhere: freezes, 365-day heatmap, categories, badges, and exports included.',
  ctaButton: 'Open Cadence',
  ctaNote: '100% free · Free forever · 8 languages',
  faqKicker: 'Clear answers',
  faqTitle: 'Frequently asked questions',
  faqs: [
    {
      q: 'Is Cadence really 100% free?',
      a: 'Yes. Cadence is 100% free forever with no subscription and no Premium tier. Every feature — weekly goals, categories, freezes, 90/365-day heatmap, 30/90-day charts, Life Score, insights, badges, challenges, PNG sharing, JSON/CSV export, and reminders — is completely free.',
    },
    {
      q: 'How do I install Cadence on my phone?',
      a: 'Cadence is a Progressive Web App (PWA). On iPhone/iPad (Safari), tap Share and choose "Add to Home Screen". On Android (Chrome), open the ⋮ menu and tap "Install app".',
    },
    {
      q: 'Is my data private?',
      a: 'Yes. Your habits are strictly isolated per account in Google Firebase with scoped security rules, zero ad-tracking cookies, and no data selling.',
    },
    {
      q: 'Can I use Cadence on multiple devices?',
      a: 'Yes. Sign in with the same account on your phone, tablet, and computer and all habits, streaks, and categories stay in sync automatically.',
    },
    {
      q: 'Does Cadence work offline?',
      a: 'Yes. With Firebase IndexedDB persistence and Service Worker caching, check-ins work offline and sync automatically when you reconnect.',
    },
    {
      q: 'Can I export my data?',
      a: 'Yes. Full JSON and CSV exports as well as validated JSON imports are available anytime in Settings.',
    },
    {
      q: 'How does Streak Freeze work?',
      a: 'Every 7 consecutive days on a habit earns 1 freeze (up to 3 stored) that lets you protect a missed yesterday without losing your streak.',
    },
    {
      q: 'Can I enable daily reminders?',
      a: 'Yes. Enable reminders in Settings at your preferred time to get a discreet local notification when habits remain unchecked.',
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
  navWhy: 'Por qué Cadence',
  navFaq: 'FAQ',
  navSignIn: 'Entrar',
  heroTitle: 'Construye hábitos que duran',
  heroSubtitle:
    'Cadence te ayuda a seguir tus hábitos diarios y ver tu progreso. 100% gratis, sin suscripción.',
  heroCtaPrimary: 'Abrir Cadence',
  heroSecondaryCta: 'Cómo funciona',
  heroFreeNote: 'Cadence es 100% gratis. Sin suscripción, sin versión Premium.',
  heroBadges: ['100% gratis', 'Instalable en móvil', '8 idiomas'],
  phoneHeaderLabel: 'Hoy',
  howKicker: 'Cómo funciona',
  howTitle: 'Tres pasos para crear rutinas duraderas.',
  featuresKicker: 'Funciones',
  featuresTitle: 'Todo incluido y gratuito.',
  whyKicker: 'Por qué Cadence',
  whyTitle: 'Diseñado para la constancia, sin distracciones.',
  whyItems: [
    {
      id: 'free',
      title: '100% gratis, para siempre',
      desc: 'Todas las funciones están incluidas desde el primer día: sin suscripciones, sin versión Premium y sin costes ocultos.',
    },
    {
      id: 'offline',
      title: 'Funciona sin conexión',
      desc: 'Gracias a la caché local, tus hábitos se abren y marcan al instante incluso sin Internet.',
    },
    {
      id: 'install',
      title: 'Instalable en tu teléfono',
      desc: 'Añade Cadence a tu pantalla de inicio en iOS o Android para usarla como app nativa.',
    },
  ],
  ctaTitle: '¿Listo para construir mejores hábitos?',
  ctaButton: 'Abrir Cadence',
  ctaNote: '100% gratis · Gratis para siempre · 8 idiomas',
  faqKicker: 'Respuestas claras',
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
  navWhy: 'Warum Cadence',
  navFaq: 'FAQ',
  navSignIn: 'Anmelden',
  heroTitle: 'Gewohnheiten, die bleiben',
  heroSubtitle:
    'Cadence hilft dir, tägliche Gewohnheiten zu verfolgen und deinen Fortschritt zu sehen. 100% kostenlos, ohne Abo.',
  heroCtaPrimary: 'Cadence öffnen',
  heroSecondaryCta: 'So funktioniert’s',
  heroFreeNote: 'Cadence ist 100% kostenlos. Kein Abo, keine Premium-Version.',
  heroBadges: ['100% kostenlos', 'Auf dem Handy installierbar', '8 Sprachen'],
  phoneHeaderLabel: 'Heute',
  howKicker: 'So funktioniert es',
  howTitle: 'Drei Schritte zu stabilen Routinen.',
  featuresKicker: 'Funktionen',
  featuresTitle: 'Alles enthalten, dauerhaft kostenlos.',
  whyKicker: 'Warum Cadence',
  whyTitle: 'Gemacht für Beständigkeit ohne Ablenkung.',
  whyItems: [
    {
      id: 'free',
      title: '100% kostenlos, für immer',
      desc: 'Alle Funktionen sind ab dem ersten Tag enthalten – ohne Abo, ohne Premium-Tarif und ohne versteckte Kosten.',
    },
    {
      id: 'offline',
      title: 'Funktioniert offline',
      desc: 'Dank lokalem Cache lassen sich Gewohnheiten auch ohne Internetverbindung sofort abhaken.',
    },
    {
      id: 'install',
      title: 'Auf dem Handy installierbar',
      desc: 'Füge Cadence auf iOS oder Android zum Startbildschirm hinzu – wie eine native App.',
    },
  ],
  ctaTitle: 'Bereit für bessere Gewohnheiten?',
  ctaButton: 'Cadence öffnen',
  ctaNote: '100% kostenlos · Für immer gratis · 8 Sprachen',
  faqKicker: 'Klare Antworten',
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
  navWhy: 'Por que Cadence',
  navFaq: 'FAQ',
  navSignIn: 'Entrar',
  heroTitle: 'Construa hábitos que duram',
  heroSubtitle:
    'O Cadence ajuda a acompanhar hábitos diários e ver o seu progresso. 100% gratuito, sem subscrição.',
  heroCtaPrimary: 'Abrir Cadence',
  heroSecondaryCta: 'Como funciona',
  heroFreeNote: 'Cadence é 100% gratuito. Sem subscrição, sem versão Premium.',
  heroBadges: ['100% gratuito', 'Instalável no telemóvel', '8 idiomas'],
  phoneHeaderLabel: 'Hoje',
  howKicker: 'Como funciona',
  howTitle: 'Três passos para rotinas sólidas.',
  featuresKicker: 'Recursos',
  featuresTitle: 'Tudo incluído, sem custos.',
  whyKicker: 'Por que Cadence',
  whyTitle: 'Feito para durar, sem distrações.',
  whyItems: [
    {
      id: 'free',
      title: '100% gratuito, para sempre',
      desc: 'Todos os recursos incluídos desde o início: sem subscrições, sem versão Premium e sem taxas escondidas.',
    },
    {
      id: 'offline',
      title: 'Funciona offline',
      desc: 'Com cache local inteligente, os seus hábitos carregam e registam instantaneamente mesmo sem Internet.',
    },
    {
      id: 'install',
      title: 'Instalável no telemóvel',
      desc: 'Adicione o Cadence ao ecrã inicial no iOS ou Android para usar em ecrã inteiro.',
    },
  ],
  ctaTitle: 'Pronto para construir hábitos melhores?',
  ctaButton: 'Abrir Cadence',
  ctaNote: '100% gratuito · Grátis para sempre · 8 idiomas',
  faqKicker: 'Respostas rápidas',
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
  navWhy: 'Perché Cadence',
  navFaq: 'FAQ',
  navSignIn: 'Accedi',
  heroTitle: 'Costruisci abitudini durature',
  heroSubtitle:
    'Cadence ti aiuta a seguire le abitudini quotidiane e vedere i progressi. 100% gratuito, nessun abbonamento.',
  heroCtaPrimary: 'Apri Cadence',
  heroSecondaryCta: 'Come funziona',
  heroFreeNote: 'Cadence è 100% gratuito. Nessun abbonamento, nessuna versione Premium.',
  heroBadges: ['100% gratuito', 'Installabile su telefono', '8 lingue'],
  phoneHeaderLabel: 'Oggi',
  howKicker: 'Come funziona',
  howTitle: 'Tre passi per routine costanti.',
  featuresKicker: 'Funzioni',
  featuresTitle: 'Tutto incluso e gratuito.',
  whyKicker: 'Perché Cadence',
  whyTitle: 'Progettato per durare, zero distrazioni.',
  whyItems: [
    {
      id: 'free',
      title: '100% gratuito, per sempre',
      desc: 'Tutte le funzioni incluse fin da subito: nessun abbonamento, nessuna versione Premium e zero costi nascosti.',
    },
    {
      id: 'offline',
      title: 'Funziona offline',
      desc: 'Grazie alla cache locale, puoi spuntare le tue abitudini istantaneamente anche senza connessione.',
    },
    {
      id: 'install',
      title: 'Installabile sul telefono',
      desc: 'Aggiungi Cadence alla schermata Home su iOS o Android per un’esperienza a schermo intero.',
    },
  ],
  ctaTitle: 'Pronto a costruire abitudini migliori?',
  ctaButton: 'Apri Cadence',
  ctaNote: '100% gratuito · Gratis per sempre · 8 lingue',
  faqKicker: 'Risposte chiare',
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
  navWhy: 'لماذا Cadence',
  navFaq: 'الأسئلة',
  navSignIn: 'تسجيل الدخول',
  heroTitle: 'ابنِ عادات تدوم طويلاً',
  heroSubtitle:
    'يساعدك Cadence على متابعة عاداتك اليومية ورؤية تقدمك. مجاني 100% وبدون اشتراك.',
  heroCtaPrimary: 'افتح Cadence',
  heroSecondaryCta: 'كيف يعمل',
  heroFreeNote: 'تطبيق Cadence مجاني 100%. بدون اشتراك وبدون نسخة مدفوعة.',
  heroBadges: ['مجاني 100%', 'قابل للتثبيت على الهاتف', '8 لغات'],
  phoneHeaderLabel: 'اليوم',
  phoneScoreLabel: 'مؤشر الحياة',
  phoneHabit1: 'شرب 2 لتر ماء',
  phoneHabit2: '30 دقيقة رياضة',
  phoneHabit3: 'قراءة 20 صفحة',
  phoneStreakLabel: (n) => `${n} ي`,
  howKicker: 'كيف يعمل',
  howTitle: 'ثلاث خطوات لبناء روتين ثابت.',
  steps: [
    {
      id: 'create',
      number: '01',
      title: 'حدد عاداتك',
      desc: 'أضف عاداتك الأساسية خلال ثوانٍ مع اختيار الفئة المناسبة (الصحة، العمل، الذهن أو وسم مخصص).',
      previewTitle: 'تأمل 10 دقائق',
      previewMeta: 'الذهن',
    },
    {
      id: 'check',
      number: '02',
      title: 'سجّل إنجازك يومياً',
      desc: 'علّم أيامك السبعة الأخيرة بنقرة واحدة من الهاتف أو الحاسوب حتى عند انقطاع الاتصال بالإنترنت.',
      previewTitle: 'آخر 7 أيام',
      previewMeta: '6 / 7 ي',
    },
    {
      id: 'progress',
      number: '03',
      title: 'تابع تقدمك الحقيقي',
      desc: 'راقب السلاسل النشطة ومؤشر الحياة والخريطة الحرارية السنوية لمعرفة أقوى أيام التزامك.',
      previewTitle: 'السلسلة الحالية',
      previewMeta: '24 ي',
    },
  ],
  featuresKicker: 'المميزات',
  featuresTitle: 'كل المميزات متاحة مجاناً.',
  whyKicker: 'لماذا Cadence',
  whyTitle: 'مصمم للاستمرارية دون أي تشتيت.',
  whyItems: [
    {
      id: 'free',
      title: 'مجاني 100% للأبد',
      desc: 'جميع المميزات متاحة مجاناً منذ اللحظة الأولى دون اشتراكات أو نسخة مدفوعة أو رسوم خفية.',
    },
    {
      id: 'offline',
      title: 'يعمل دون اتصال',
      desc: 'بفضل التخزين المحلي، تفتح عاداتك وتُحفظ فوراً حتى بدون إنترنت وتتم مزامنتها لاحقاً.',
    },
    {
      id: 'install',
      title: 'قابل للتثبيت على هاتفك',
      desc: 'أضف Cadence إلى الشاشة الرئيسية على iOS أو Android لتجربة تطبيق كاملة وسريعة.',
    },
  ],
  ctaTitle: 'هل أنت مستعد لبناء عادات أفضل؟',
  ctaButton: 'افتح Cadence',
  ctaNote: 'مجاني 100% · مجاني للأبد · 8 لغات',
  faqKicker: 'إجابات واضحة',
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
  navWhy: '为什么选择',
  navFaq: '常见问题',
  navSignIn: '登录',
  heroTitle: '养成持久的好习惯',
  heroSubtitle: 'Cadence 帮你轻松追踪每日习惯，清晰掌握进步。100% 免费，无需订阅。',
  heroCtaPrimary: '打开 Cadence',
  heroSecondaryCta: '了解使用方式',
  heroFreeNote: 'Cadence 100% 免费。无订阅，无付费高级版。',
  heroBadges: ['100% 免费', '可安装到手机', '8 种语言'],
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
  whyKicker: '为什么选择 Cadence',
  whyTitle: '专注长期坚持，远离干扰。',
  whyItems: [
    {
      id: 'free',
      title: '永久 100% 免费',
      desc: '所有核心统计、热力图和导出功能完全免费开放，无订阅，无高级付费版，也绝无隐藏收费。',
    },
    {
      id: 'offline',
      title: '支持离线使用',
      desc: '借助本地缓存，断网时也能随时打卡，恢复联网后自动与云端同步。',
    },
    {
      id: 'install',
      title: '可安装到手机桌面',
      desc: '在 iOS 或 Android 上一键添加到主屏幕，享受全屏原生般的使用体验。',
    },
  ],
  ctaTitle: '准备好养成更好的习惯了吗？',
  ctaButton: '打开 Cadence',
  ctaNote: '100% 免费 · 永久免费 · 8 种语言',
  faqKicker: '常见问题解答',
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
