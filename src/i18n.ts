import type { BadgeId } from './types';

export type LangCode = 'fr' | 'en' | 'es' | 'de' | 'pt' | 'it' | 'ar' | 'zh';

export interface Translations {
  tagline: string;
  previewHabit1: string;
  previewHabit2: string;
  previewHabit3: string;
  googleBtn: string;
  or: string;
  modeLogin: string;
  modeSignup: string;
  emailPlaceholder: string;
  passwordPlaceholder: string;
  loginBtn: string;
  signupBtn: string;
  connecting: string;
  logout: string;
  chartToday: string;
  chartWeek: string;
  periodTitle: string;
  periodShortTitle: string;
  newHabitPlaceholder: string;
  addHabitAria: string;
  deleteTitle: string;
  deleteDesc: string;
  deleteAria: (name: string) => string;
  cancel: string;
  deleteBtn: string;
  deleting: string;
  footer: string;
  empty: string;
  confirmDelete: (name: string) => string;
  limitReached: string;
  verifyTitle: string;
  verifySentTo: (email: string) => string;
  verifyDoneBtn: string;
  verifyResendBtn: string;
  verifySentMsg: string;
  verifyResentMsg: string;
  verifyWaitMsg: string;
  verifyNotYetMsg: string;
  verifyErrorMsg: string;
  errAddHabit: string;
  errToggleDay: string;
  errDeleteHabit: string;
  errInvalidCreds: string;
  errEmailInUse: string;
  errInvalidEmail: string;
  errWeakPassword: string;
  errEmailDisabled: string;
  errTooManyRequests: string;
  errNetwork: string;
  errAuthGeneric: string;
  errShortInput: string;
  doneLabel: string;
  notDoneLabel: string;
  todayLabel: string;
  langAria: string;
  settingsTitle: string;
  settingsAria: string;
  dayShortSuffix: string;
  daysUnit: string;
  weekShort: string[];
  // Reminder
  reminderLabel: string;
  reminderAria: string;
  reminderNotifBody: string;
  // Export / Import
  exportBtn: string;
  importBtn: string;
  importTitle: string;
  importDesc: (count: number) => string;
  importMerge: string;
  importReplace: string;
  importSuccess: (count: number) => string;
  importInvalid: string;
  importTooMany: string;
  // Streak Freeze & Personal Best
  useFreezeBtn: string;
  freezeUsedToast: string;
  freezeProtectedLabel: string;
  recordLabel: (days: number) => string;
  recordAlmost: (left: number) => string;
  recordNew: string;
  // Life Score
  lifeScoreTitle: string;
  lifeDiff: string;
  lifeStable: string;
  lifeGood: string;
  lifeExcellent: string;
  // Heatmap
  heatmapTitle90: string;
  heatmapTitle365: string;
  heatmapTooltip: (date: string, done: number, total: number, pct: number) => string;
  heatmapLess: string;
  heatmapMore: string;
  // Insights
  insightsTitle: string;
  insightsEmpty: string;
  insightBestDayTitle: string;
  insightBestDayDesc: (day: string, pct: number) => string;
  insightWorstDayTitle: string;
  insightWorstDayDesc: (day: string, pct: number) => string;
  insightTrendTitle: string;
  insightTrendUp: (pct: number) => string;
  insightTrendDown: (pct: number) => string;
  insightStrongTitle: string;
  insightStrongDesc: (name: string, pct: number) => string;
  insightWeakTitle: string;
  insightWeakDesc: (name: string, pct: number) => string;
  // Badges
  badgesTitle: string;
  badgeUnlockedToast: (title: string) => string;
  badgeNames: Record<BadgeId, string>;
  badgeDescs: Record<BadgeId, string>;
  // Challenges
  challengeBtn: string;
  challengeCopied: string;
  challengeBadge: string;
  challengeDaysLeft: (days: number) => string;
  challengeBanner: (from: string, habit: string) => string;
  challengeYes: string;
  challengeNo: string;
  challengeFinished: (done: number, total: number) => string;
  // Share
  shareBtn: string;
  shareModalTitle: string;
  shareDownloadBtn: string;
  shareCopyLinkBtn: string;
  shareNativeBtn: string;
  shareLinkCopied: string;
  shareJoinCta: string;
}

export const LANG_OPTIONS: { code: LangCode; label: string; native: string }[] = [
  { code: 'fr', label: 'FR', native: 'Français' },
  { code: 'en', label: 'EN', native: 'English' },
  { code: 'es', label: 'ES', native: 'Español' },
  { code: 'de', label: 'DE', native: 'Deutsch' },
  { code: 'pt', label: 'PT', native: 'Português' },
  { code: 'it', label: 'IT', native: 'Italiano' },
  { code: 'ar', label: 'AR', native: 'العربية' },
  { code: 'zh', label: 'ZH', native: '中文' },
];

const FR: Translations = {
  tagline: 'Construisez de bonnes habitudes, jour après jour.',
  previewHabit1: "Boire 2L d'eau",
  previewHabit2: 'Faire 30 min de sport',
  previewHabit3: 'Lire 20 pages',
  googleBtn: 'Continuer avec Google',
  or: 'ou',
  modeLogin: 'Connexion',
  modeSignup: 'Inscription',
  emailPlaceholder: 'Adresse e-mail',
  passwordPlaceholder: 'Mot de passe',
  loginBtn: 'Se connecter',
  signupBtn: 'Créer un compte',
  connecting: 'Connexion...',
  logout: 'Déconnexion',
  chartToday: "Aujourd'hui",
  chartWeek: '7 jours',
  periodTitle: 'Progression sur la période',
  periodShortTitle: 'Progression',
  newHabitPlaceholder: 'Nouvelle habitude...',
  addHabitAria: "Ajouter l'habitude",
  deleteTitle: 'Supprimer cette habitude ?',
  deleteDesc: 'Cette action est irréversible.',
  deleteAria: (name) => `Supprimer ${name}`,
  cancel: 'Annuler',
  deleteBtn: 'Supprimer',
  deleting: 'Suppression...',
  footer: 'Cadence · Synchronisé avec votre compte',
  empty: 'Ajoutez votre première habitude ci-dessus.',
  confirmDelete: (name) => `« ${name} » sera définitivement supprimée.`,
  limitReached: 'Limite de 50 habitudes atteinte.',
  verifyTitle: 'Vérifiez votre e-mail',
  verifySentTo: (email) =>
    `Un lien de confirmation a été envoyé à ${email}. Cliquez dessus puis continuez.`,
  verifyDoneBtn: "J'ai vérifié mon e-mail",
  verifyResendBtn: 'Renvoyer le lien',
  verifySentMsg: 'Un e-mail de confirmation vient de vous être envoyé.',
  verifyResentMsg: 'Nouvel e-mail de confirmation envoyé.',
  verifyWaitMsg: 'Patientez quelques instants avant de renvoyer.',
  verifyNotYetMsg: "Votre e-mail n'est pas encore confirmé.",
  verifyErrorMsg: 'Impossible de vérifier pour le moment.',
  errAddHabit: "Impossible d'ajouter cette habitude.",
  errToggleDay: 'Impossible de mettre à jour ce jour.',
  errDeleteHabit: 'Impossible de supprimer cette habitude.',
  errInvalidCreds: 'Adresse e-mail ou mot de passe incorrect.',
  errEmailInUse: 'Un compte existe déjà avec cette adresse e-mail.',
  errInvalidEmail: 'Adresse e-mail invalide.',
  errWeakPassword: 'Mot de passe trop court (6 caractères minimum).',
  errEmailDisabled:
    "La connexion par e-mail n'est pas encore activée dans la console Firebase. Utilisez Google ou activez « E-mail/Mot de passe ».",
  errTooManyRequests: 'Trop de tentatives. Patientez un instant.',
  errNetwork: 'Erreur réseau. Vérifiez votre connexion Internet.',
  errAuthGeneric: 'Une erreur est survenue lors de la connexion.',
  errShortInput: 'Saisissez un e-mail valide et un mot de passe (6 car. min).',
  doneLabel: 'fait',
  notDoneLabel: 'non fait',
  todayLabel: "aujourd'hui",
  langAria: 'Langue',
  settingsTitle: 'Paramètres',
  settingsAria: 'Ouvrir les paramètres',
  dayShortSuffix: 'j',
  daysUnit: 'jours',
  weekShort: ['D', 'L', 'M', 'M', 'J', 'V', 'S'],
  reminderLabel: 'Rappel quotidien',
  reminderAria: 'Activer le rappel quotidien',
  reminderNotifBody: "C'est l'heure de vos habitudes.",
  exportBtn: 'Exporter',
  importBtn: 'Importer',
  importTitle: 'Importer des données',
  importDesc: (count) =>
    `${count} habitude${count > 1 ? 's' : ''} valide${count > 1 ? 's' : ''} détectée${count > 1 ? 's' : ''}. Souhaitez-vous fusionner ou remplacer ?`,
  importMerge: 'Fusionner',
  importReplace: 'Remplacer',
  importSuccess: (count) => `${count} habitude(s) importée(s)`,
  importInvalid: 'Fichier JSON invalide ou champs obligatoires manquants.',
  importTooMany: 'Import refusé : maximum 200 habitudes autorisées.',
  useFreezeBtn: 'Utiliser un freeze',
  freezeUsedToast: 'Série protégée par un freeze.',
  freezeProtectedLabel: 'protégé',
  recordLabel: (days) => `Record : ${days}j`,
  recordAlmost: (left) =>
    `Plus que ${left} jour${left > 1 ? 's' : ''} pour égaler votre record.`,
  recordNew: 'Nouveau record personnel.',
  lifeScoreTitle: 'Life Score',
  lifeDiff: 'Jour difficile',
  lifeStable: 'Stable',
  lifeGood: 'En forme',
  lifeExcellent: 'Excellent',
  heatmapTitle90: '90 derniers jours',
  heatmapTitle365: '365 derniers jours',
  heatmapTooltip: (date, done, total, pct) =>
    `${date} · ${done}/${total} habitudes (${pct}%)`,
  heatmapLess: '0%',
  heatmapMore: '100%',
  insightsTitle: 'Insights',
  insightsEmpty: 'Continue à cocher tes habitudes pour débloquer les insights.',
  insightBestDayTitle: 'Meilleur jour',
  insightBestDayDesc: (day, pct) => `Tu réussis ${pct}% de plus le ${day}.`,
  insightWorstDayTitle: 'Jour à surveiller',
  insightWorstDayDesc: (day, pct) =>
    `Le ${day} est ton jour le plus difficile (${pct}%).`,
  insightTrendTitle: 'Tendance 7 jours',
  insightTrendUp: (pct) =>
    `Ta moyenne a augmenté de ${pct}% cette semaine.`,
  insightTrendDown: (pct) =>
    `Ta moyenne a baissé de ${pct}% cette semaine.`,
  insightStrongTitle: 'Habitude la plus solide',
  insightStrongDesc: (name, pct) =>
    `${name} est ton habitude la plus régulière (${pct}%).`,
  insightWeakTitle: 'Habitude la plus fragile',
  insightWeakDesc: (name, pct) =>
    `${name} est ton habitude la plus difficile (${pct}%).`,
  badgesTitle: 'Badges',
  badgeUnlockedToast: (title) => `Badge débloqué : ${title}`,
  badgeNames: {
    first_step: 'Premier pas',
    solid_week: 'Semaine solide',
    iron_month: 'Mois de fer',
    centurion: 'Centurion',
    perfectionist: 'Perfectionniste',
    regular_30: 'Régulier',
    launcher_10: 'Lanceur',
  },
  badgeDescs: {
    first_step: '1 jour de série',
    solid_week: '7 jours de série',
    iron_month: '30 jours de série',
    centurion: '100 jours de série',
    perfectionist: '100% une journée',
    regular_30: '30j consécutifs actifs',
    launcher_10: '10 habitudes créées',
  },
  challengeBtn: 'Défi',
  challengeCopied: 'Lien de défi copié !',
  challengeBadge: 'Défi',
  challengeDaysLeft: (days) => `${days}j restants`,
  challengeBanner: (from, habit) =>
    `${from} t'a lancé un défi : ${habit}. Accepter ?`,
  challengeYes: 'Oui',
  challengeNo: 'Non',
  challengeFinished: (done, total) =>
    `Défi terminé ! Tu as tenu ${done}/${total} jours`,
  shareBtn: 'Partager',
  shareModalTitle: 'Partager ma progression',
  shareDownloadBtn: 'Télécharger PNG',
  shareCopyLinkBtn: 'Copier le lien',
  shareNativeBtn: 'Partager',
  shareLinkCopied: 'Lien copié !',
  shareJoinCta: 'Rejoins-moi sur Cadence',
};

const EN: Translations = {
  ...FR,
  tagline: 'Build good habits, day after day.',
  previewHabit1: 'Drink 2L of water',
  previewHabit2: 'Exercise 30 min',
  previewHabit3: 'Read 20 pages',
  googleBtn: 'Continue with Google',
  or: 'or',
  modeLogin: 'Log in',
  modeSignup: 'Sign up',
  emailPlaceholder: 'Email address',
  passwordPlaceholder: 'Password',
  loginBtn: 'Log in',
  signupBtn: 'Create account',
  connecting: 'Signing in...',
  logout: 'Log out',
  chartToday: 'Today',
  chartWeek: '7 days',
  periodTitle: 'Progress over period',
  periodShortTitle: 'Progress',
  newHabitPlaceholder: 'New habit...',
  addHabitAria: 'Add habit',
  deleteTitle: 'Delete this habit?',
  deleteDesc: 'This action cannot be undone.',
  deleteAria: (name) => `Delete ${name}`,
  cancel: 'Cancel',
  deleteBtn: 'Delete',
  deleting: 'Deleting...',
  footer: 'Cadence · Synced with your account',
  empty: 'Add your first habit above.',
  confirmDelete: (name) => `"${name}" will be permanently deleted.`,
  limitReached: 'Limit of 50 habits reached.',
  verifyTitle: 'Verify your email',
  verifySentTo: (email) =>
    `A confirmation link was sent to ${email}. Click it and continue.`,
  verifyDoneBtn: "I've verified my email",
  verifyResendBtn: 'Resend link',
  verifySentMsg: 'A confirmation email has been sent.',
  verifyResentMsg: 'New confirmation email sent.',
  verifyWaitMsg: 'Please wait a moment before resending.',
  verifyNotYetMsg: 'Your email is not verified yet.',
  verifyErrorMsg: 'Unable to verify right now.',
  errAddHabit: 'Could not add this habit.',
  errToggleDay: 'Could not update this day.',
  errDeleteHabit: 'Could not delete this habit.',
  errInvalidCreds: 'Incorrect email or password.',
  errEmailInUse: 'An account already exists with this email.',
  errInvalidEmail: 'Invalid email address.',
  errWeakPassword: 'Password is too short (6 characters minimum).',
  errEmailDisabled: 'Email sign-in is not enabled in Firebase Console yet.',
  errTooManyRequests: 'Too many attempts. Please wait a moment.',
  errNetwork: 'Network error. Check your internet connection.',
  errAuthGeneric: 'An error occurred while signing in.',
  errShortInput: 'Enter a valid email and password (min 6 characters).',
  doneLabel: 'done',
  notDoneLabel: 'not done',
  todayLabel: 'today',
  langAria: 'Language',
  settingsTitle: 'Settings',
  settingsAria: 'Open settings',
  dayShortSuffix: 'd',
  daysUnit: 'days',
  weekShort: ['S', 'M', 'T', 'W', 'T', 'F', 'S'],
  reminderLabel: 'Daily reminder',
  reminderAria: 'Toggle daily reminder',
  reminderNotifBody: 'Time for your daily habits.',
  exportBtn: 'Export',
  importBtn: 'Import',
  importTitle: 'Import data',
  importDesc: (count) =>
    `${count} valid habit${count > 1 ? 's' : ''} found. Merge or replace?`,
  importMerge: 'Merge',
  importReplace: 'Replace',
  importSuccess: (count) => `${count} habit(s) imported`,
  importInvalid: 'Invalid JSON file or missing required fields.',
  importTooMany: 'Import rejected: max 200 habits allowed.',
  useFreezeBtn: 'Use a freeze',
  freezeUsedToast: 'Streak protected with a freeze.',
  freezeProtectedLabel: 'protected',
  recordLabel: (days) => `Best: ${days}d`,
  recordAlmost: (left) => `${left} day${left > 1 ? 's' : ''} left to match your best.`,
  recordNew: 'New personal best.',
  lifeScoreTitle: 'Life Score',
  lifeDiff: 'Tough day',
  lifeStable: 'Steady',
  lifeGood: 'In shape',
  lifeExcellent: 'Excellent',
  heatmapTitle90: 'Last 90 days',
  heatmapTitle365: 'Last 365 days',
  heatmapTooltip: (date, done, total, pct) =>
    `${date} · ${done}/${total} habits (${pct}%)`,
  insightsTitle: 'Insights',
  insightsEmpty: 'Keep checking off habits to unlock insights.',
  insightBestDayTitle: 'Best day',
  insightBestDayDesc: (day, pct) => `You succeed ${pct}% more on ${day}.`,
  insightWorstDayTitle: 'Toughest day',
  insightWorstDayDesc: (day, pct) => `${day} is your hardest day (${pct}%).`,
  insightTrendTitle: '7-day trend',
  insightTrendUp: (pct) => `Your average rose by ${pct}% this week.`,
  insightTrendDown: (pct) => `Your average dropped by ${pct}% this week.`,
  insightStrongTitle: 'Strongest habit',
  insightStrongDesc: (name, pct) => `${name} is your steadiest habit (${pct}%).`,
  insightWeakTitle: 'Most fragile habit',
  insightWeakDesc: (name, pct) => `${name} is your hardest habit (${pct}%).`,
  badgesTitle: 'Badges',
  badgeUnlockedToast: (title) => `Badge unlocked: ${title}`,
  badgeNames: {
    first_step: 'First step',
    solid_week: 'Solid week',
    iron_month: 'Iron month',
    centurion: 'Centurion',
    perfectionist: 'Perfectionist',
    regular_30: 'Consistent',
    launcher_10: 'Launcher',
  },
  badgeDescs: {
    first_step: '1-day streak',
    solid_week: '7-day streak',
    iron_month: '30-day streak',
    centurion: '100-day streak',
    perfectionist: '100% full day',
    regular_30: '30 active days in a row',
    launcher_10: '10 habits created',
  },
  challengeBtn: 'Challenge',
  challengeCopied: 'Challenge link copied!',
  challengeBadge: 'Challenge',
  challengeDaysLeft: (days) => `${days}d left`,
  challengeBanner: (from, habit) =>
    `${from} challenged you: ${habit}. Accept?`,
  challengeYes: 'Yes',
  challengeNo: 'No',
  challengeFinished: (done, total) =>
    `Challenge finished! You held ${done}/${total} days`,
  shareBtn: 'Share',
  shareModalTitle: 'Share my progress',
  shareDownloadBtn: 'Download PNG',
  shareCopyLinkBtn: 'Copy link',
  shareNativeBtn: 'Share',
  shareLinkCopied: 'Link copied!',
  shareJoinCta: 'Join me on Cadence',
};

const ES: Translations = {
  ...EN,
  tagline: 'Construye buenos hábitos, día tras día.',
  previewHabit1: 'Beber 2L de agua',
  previewHabit2: 'Hacer 30 min de deporte',
  previewHabit3: 'Leer 20 páginas',
  googleBtn: 'Continuar con Google',
  or: 'o',
  modeLogin: 'Entrar',
  modeSignup: 'Registro',
  emailPlaceholder: 'Correo electrónico',
  passwordPlaceholder: 'Contraseña',
  loginBtn: 'Iniciar sesión',
  signupBtn: 'Crear cuenta',
  logout: 'Cerrar sesión',
  chartToday: 'Hoy',
  chartWeek: '7 días',
  periodTitle: 'Progreso durante el período',
  periodShortTitle: 'Progreso',
  newHabitPlaceholder: 'Nuevo hábito...',
  cancel: 'Cancelar',
  deleteBtn: 'Eliminar',
  empty: 'Añade tu primer hábito arriba.',
  weekShort: ['D', 'L', 'M', 'X', 'J', 'V', 'S'],
  daysUnit: 'días',
  lifeScoreTitle: 'Life Score',
  heatmapTitle90: 'Últimos 90 días',
  heatmapTitle365: 'Últimos 365 días',
  insightsTitle: 'Insights',
  badgesTitle: 'Insignias',
  exportBtn: 'Exportar',
  importBtn: 'Importar',
  challengeBtn: 'Reto',
  shareBtn: 'Compartir',
  shareJoinCta: 'Únete a mí en Cadence',
};

const DE: Translations = {
  ...EN,
  tagline: 'Baue gute Gewohnheiten auf, Tag für Tag.',
  previewHabit1: '2L Wasser trinken',
  previewHabit2: '30 Min. Sport',
  previewHabit3: '20 Seiten lesen',
  googleBtn: 'Mit Google fortfahren',
  or: 'oder',
  modeLogin: 'Anmelden',
  modeSignup: 'Konto',
  emailPlaceholder: 'E-Mail-Adresse',
  passwordPlaceholder: 'Passwort',
  loginBtn: 'Anmelden',
  signupBtn: 'Konto erstellen',
  logout: 'Abmelden',
  chartToday: 'Heute',
  chartWeek: '7 Tage',
  periodTitle: 'Fortschritt im Zeitraum',
  periodShortTitle: 'Fortschritt',
  newHabitPlaceholder: 'Neue Gewohnheit...',
  cancel: 'Abbrechen',
  deleteBtn: 'Löschen',
  empty: 'Füge oben deine erste Gewohnheit hinzu.',
  weekShort: ['S', 'M', 'D', 'M', 'D', 'F', 'S'],
  dayShortSuffix: 'T',
  daysUnit: 'Tage',
  heatmapTitle90: 'Letzte 90 Tage',
  heatmapTitle365: 'Letzte 365 Tage',
  badgesTitle: 'Abzeichen',
  exportBtn: 'Exportieren',
  importBtn: 'Importieren',
  challengeBtn: 'Challenge',
  shareBtn: 'Teilen',
};

const PT: Translations = {
  ...EN,
  tagline: 'Construa bons hábitos, dia após dia.',
  previewHabit1: 'Beber 2L de água',
  previewHabit2: 'Fazer 30 min de exercício',
  previewHabit3: 'Ler 20 páginas',
  googleBtn: 'Continuar com Google',
  or: 'ou',
  modeLogin: 'Entrar',
  modeSignup: 'Criar conta',
  emailPlaceholder: 'Endereço de e-mail',
  passwordPlaceholder: 'Senha',
  loginBtn: 'Entrar',
  signupBtn: 'Criar conta',
  logout: 'Sair',
  chartToday: 'Hoje',
  chartWeek: '7 dias',
  periodTitle: 'Progresso no período',
  periodShortTitle: 'Progresso',
  newHabitPlaceholder: 'Novo hábito...',
  cancel: 'Cancelar',
  deleteBtn: 'Excluir',
  empty: 'Adicione seu primeiro hábito acima.',
  weekShort: ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'],
  daysUnit: 'dias',
  heatmapTitle90: 'Últimos 90 dias',
  heatmapTitle365: 'Últimos 365 dias',
  badgesTitle: 'Conquistas',
  exportBtn: 'Exportar',
  importBtn: 'Importar',
  challengeBtn: 'Desafio',
  shareBtn: 'Compartilhar',
};

const IT: Translations = {
  ...EN,
  tagline: 'Costruisci buone abitudini, giorno dopo giorno.',
  previewHabit1: "Bere 2L d'acqua",
  previewHabit2: 'Fare 30 min di sport',
  previewHabit3: 'Leggere 20 pagine',
  googleBtn: 'Continua con Google',
  or: 'o',
  modeLogin: 'Accedi',
  modeSignup: 'Registrati',
  emailPlaceholder: 'Indirizzo email',
  passwordPlaceholder: 'Password',
  loginBtn: 'Accedi',
  signupBtn: 'Crea account',
  logout: 'Disconnetti',
  chartToday: 'Oggi',
  chartWeek: '7 giorni',
  periodTitle: 'Progresso nel periodo',
  periodShortTitle: 'Progresso',
  newHabitPlaceholder: 'Nuova abitudine...',
  cancel: 'Annulla',
  deleteBtn: 'Elimina',
  empty: 'Aggiungi la tua prima abitudine sopra.',
  weekShort: ['D', 'L', 'M', 'M', 'G', 'V', 'S'],
  dayShortSuffix: 'g',
  daysUnit: 'giorni',
  heatmapTitle90: 'Ultimi 90 giorni',
  heatmapTitle365: 'Ultimi 365 giorni',
  badgesTitle: 'Badge',
  exportBtn: 'Esporta',
  importBtn: 'Importa',
  challengeBtn: 'Sfida',
  shareBtn: 'Condividi',
};

const AR: Translations = {
  ...EN,
  tagline: 'ابنِ عادات جيدة، يوماً بعد يوم.',
  previewHabit1: 'شرب 2 لتر ماء',
  previewHabit2: 'ممارسة الرياضة 30 دقيقة',
  previewHabit3: 'قراءة 20 صفحة',
  googleBtn: 'المتابعة مع Google',
  or: 'أو',
  modeLogin: 'تسجيل الدخول',
  modeSignup: 'إنشاء حساب',
  emailPlaceholder: 'البريد الإلكتروني',
  passwordPlaceholder: 'كلمة المرور',
  loginBtn: 'تسجيل الدخول',
  signupBtn: 'إنشاء حساب',
  logout: 'تسجيل الخروج',
  chartToday: 'اليوم',
  chartWeek: '7 أيام',
  periodTitle: 'التقدم خلال الفترة',
  periodShortTitle: 'التقدم',
  newHabitPlaceholder: 'عادة جديدة...',
  cancel: 'إلغاء',
  deleteBtn: 'حذف',
  empty: 'أضف عادتك الأولى أعلاه.',
  weekShort: ['أ', 'ن', 'ث', 'ر', 'خ', 'ج', 'س'],
  dayShortSuffix: 'ي',
  daysUnit: 'يوم',
  heatmapTitle90: 'آخر 90 يوماً',
  heatmapTitle365: 'آخر 365 يوماً',
  badgesTitle: 'الشارات',
  exportBtn: 'تصدير',
  importBtn: 'استيراد',
  challengeBtn: 'تحدٍ',
  shareBtn: 'مشاركة',
};

const ZH: Translations = {
  ...EN,
  tagline: '日复一日，养成好习惯。',
  previewHabit1: '喝2升水',
  previewHabit2: '运动30分钟',
  previewHabit3: '阅读20页',
  googleBtn: '使用 Google 继续',
  or: '或',
  modeLogin: '登录',
  modeSignup: '注册',
  emailPlaceholder: '电子邮箱',
  passwordPlaceholder: '密码',
  loginBtn: '登录',
  signupBtn: '创建账户',
  logout: '退出登录',
  chartToday: '今天',
  chartWeek: '7天',
  periodTitle: '期间进度',
  periodShortTitle: '进度',
  newHabitPlaceholder: '新习惯...',
  cancel: '取消',
  deleteBtn: '删除',
  empty: '在上方添加你的第一个习惯。',
  weekShort: ['日', '一', '二', '三', '四', '五', '六'],
  dayShortSuffix: '天',
  daysUnit: '天',
  heatmapTitle90: '过去 90 天',
  heatmapTitle365: '过去 365 天',
  badgesTitle: '徽章',
  exportBtn: '导出',
  importBtn: '导入',
  challengeBtn: '挑战',
  shareBtn: '分享',
};

export const I18N: Record<LangCode, Translations> = {
  fr: FR,
  en: EN,
  es: ES,
  de: DE,
  pt: PT,
  it: IT,
  ar: AR,
  zh: ZH,
};

export function detectLanguage(): LangCode {
  if (typeof navigator === 'undefined') return 'fr';
  const langs = navigator.languages || [navigator.language || 'fr'];
  for (const l of langs) {
    const code = l.split('-')[0].toLowerCase() as LangCode;
    if (I18N[code]) return code;
  }
  return 'fr';
}
