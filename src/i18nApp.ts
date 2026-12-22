import type { LangCode } from './i18n';

export interface AppExtraCopy {
  // Navigation principale (3 onglets)
  navToday: string;
  navStats: string;
  navSettings: string;
  // Section Aujourd'hui
  todaySectionTitle: string;
  todayProgressCount: (done: number, total: number) => string;
  // Écran Connexion / Inscription
  confirmPasswordPlaceholder: string;
  forgotPasswordLink: string;
  resetPasswordSent: (email: string) => string;
  resetPasswordNeedEmail: string;
  errPasswordMismatch: string;
  errInvalidEmailRealtime: string;
  errPasswordTooShortRealtime: string;
  legalAcceptPrefix: string;
  legalAcceptAnd: string;
  termsLabel: string;
  privacyLabel: string;
  legalNoticeLabel: string;
  legalBackBtn: string;
  // Page /stats
  statsTitle: string;
  statsSubtitle: string;
  statsGlobalTitle: string;
  statTotalCheckins: string;
  statAvgRate: string;
  statBestDay: string;
  statStrongest: string;
  statWeakest: string;
  statNoData: string;
  statsRecordsTitle: string;
  statsCompareTitle: string;
  statsCompareSub: string;
  statsAdvancedProgressTitle: string;
  statsCorrelationTitle: string;
  statsCorrelationDesc: (a: string, b: string, pct: number) => string;
  statsNoHabits: string;
  // Page /settings
  settingsPageTitle: string;
  accountSection: string;
  accountNameLabel: string;
  accountEmailLabel: string;
  accountProviderLabel: string;
  providerGoogle: string;
  providerEmail: string;
  preferencesSection: string;
  languageLabel: string;
  remindersSection: string;
  remindersDesc: string;
  dataSection: string;
  dataDesc: string;
  deleteAllBtn: string;
  deleteAllTitle: string;
  deleteAllDesc: string;
  deleteAllConfirm: string;
  deleteAllSuccess: string;
  legalSection: string;
  faqSection: string;
  aboutSection: string;
  aboutVersionLabel: string;
  aboutDesc: string;
  aboutHomeLink: string;
  // Contenus légaux
  termsContent: string;
  privacyContent: string;
  legalNoticeContent: string;
  // Accessibilité, erreurs, états vides, ErrorBoundary, PWA & À propos
  skipToContent: string;
  navAria: string;
  errUserDisabled: string;
  errFirestoreNetwork: string;
  emptyHabitsCta: string;
  emptyStatsHint: string;
  emptyStatsCta: string;
  emptyBadgesHint: string;
  errorBoundaryTitle: string;
  errorBoundaryDesc: string;
  errorBoundaryReload: string;
  aboutPageDesc: string;
  installAppBtn: string;
  installIosBtn: string;
  installIosTitle: string;
  installIosDesc: string;
  installCloseBtn: string;
  // Rappels et notifications locales
  reminderNotifTitle: string;
  reminderNotifBodyCount: (count: number) => string;
  reminderActionOpen: string;
  reminderNextLabel: (dayLabel: string, time: string) => string;
  reminderTodayLabel: string;
  reminderTomorrowLabel: string;
  reminderBlockedMsg: string;
  reminderBlockedHint: string;
  reminderRetryBtn: string;
  reminderInstallInfo: string;
  reminderIosUnsupported: string;
  reminderIosInstallGuide: string;
  reminderEnablePermissionBtn: string;
  reminderUnsupportedGeneric: string;
  // Nouvelles fonctionnalités (10 ajouts)
  milestoneToast: (days: number) => string;
  habitDeletedUndo: string;
  undoAction: string;
  habitRestoredToast: string;
  pickEmojiAria: string;
  emojiRandomLabel: string;
  sortLabel: string;
  sortCreated: string;
  sortStreak: string;
  sortAlpha: string;
  archiveBtn: string;
  archiveAria: (name: string) => string;
  archivedSectionTitle: string;
  archivedEmpty: string;
  restoreBtn: string;
  archivedToast: string;
  restoredToast: string;
  exportCsvBtn: string;
  csvColHabit: string;
  csvColDate: string;
  csvColChecked: string;
  weekdayChartTitle: string;
  weekdayChartSub: string;
  todaySummaryLabel: (done: number, total: number) => string;
  todaySummaryStreak: (days: number) => string;
  checkAllBtn: string;
  checkAllConfirmTitle: string;
  checkAllConfirmDesc: (count: number) => string;
  checkAllConfirmYes: string;
  checkAllDoneToast: (count: number) => string;
  // Validation et sécurité
  errInvalidReminderTime: string;
  errImportTooLarge: string;
  errImportInvalid: string;
}

const FR: AppExtraCopy = {
  navToday: "Aujourd'hui",
  navStats: 'Statistiques',
  navSettings: 'Paramètres',
  todaySectionTitle: "Aujourd'hui",
  todayProgressCount: (done, total) => `${done} / ${total} complétées`,
  confirmPasswordPlaceholder: 'Confirmer le mot de passe',
  forgotPasswordLink: 'Mot de passe oublié ?',
  resetPasswordSent: (email) =>
    `Un e-mail de réinitialisation a été envoyé à ${email}.`,
  resetPasswordNeedEmail:
    'Saisissez d’abord votre adresse e-mail pour recevoir le lien de réinitialisation.',
  errPasswordMismatch: 'Les mots de passe ne correspondent pas.',
  errInvalidEmailRealtime: 'Format d’adresse e-mail invalide.',
  errPasswordTooShortRealtime: '6 caractères minimum requis.',
  legalAcceptPrefix: 'En continuant, vous acceptez nos ',
  legalAcceptAnd: ' et notre ',
  termsLabel: 'CGU',
  privacyLabel: 'Politique de confidentialité',
  legalNoticeLabel: 'Mentions légales',
  legalBackBtn: 'Retour',
  statsTitle: 'Statistiques',
  statsSubtitle: 'Vue détaillée de votre régularité et de vos tendances.',
  statsGlobalTitle: 'Vue d’ensemble',
  statTotalCheckins: 'Total check-ins',
  statAvgRate: 'Taux moyen (30j)',
  statBestDay: 'Meilleur jour',
  statStrongest: 'Plus solide',
  statWeakest: 'Plus fragile',
  statNoData: 'Pas encore de données',
  statsRecordsTitle: 'Records personnels',
  statsCompareTitle: 'Comparaison par habitude',
  statsCompareSub: 'Taux de réussite sur les 30 derniers jours',
  statsAdvancedProgressTitle: 'Courbe avancée (30j / 90j)',
  statsCorrelationTitle: 'Corrélations détectées',
  statsCorrelationDesc: (a, b, pct) =>
    `Quand vous validez « ${a} », vous validez aussi « ${b} » ${pct}% du temps.`,
  statsNoHabits: 'Ajoutez au moins une habitude pour afficher vos statistiques.',
  settingsPageTitle: 'Paramètres',
  accountSection: 'Compte',
  accountNameLabel: 'Nom',
  accountEmailLabel: 'E-mail',
  accountProviderLabel: 'Connexion via',
  providerGoogle: 'Google',
  providerEmail: 'E-mail & mot de passe',
  preferencesSection: 'Préférences',
  languageLabel: 'Langue de l’interface',
  remindersSection: 'Rappels',
  remindersDesc: 'Notification quotidienne discrète à l’heure de votre choix.',
  dataSection: 'Données',
  dataDesc: 'Exportez, importez ou effacez définitivement vos habitudes.',
  deleteAllBtn: 'Tout supprimer',
  deleteAllTitle: 'Supprimer toutes vos habitudes ?',
  deleteAllDesc:
    'Toutes vos habitudes, séries, records et badges seront définitivement effacés.',
  deleteAllConfirm: 'Oui, tout supprimer',
  deleteAllSuccess: 'Toutes vos données ont été supprimées.',
  legalSection: 'Règles et confidentialité',
  faqSection: 'Questions fréquentes',
  aboutSection: 'À propos',
  aboutVersionLabel: 'Version',
  aboutDesc: 'Cadence est un suivi d’habitudes sobre, rapide et 100 % gratuit.',
  aboutHomeLink: 'Page de présentation',
  termsContent:
    'Cadence est éditée gratuitement en Israël par un particulier (sans société) pour les personnes de 18 ans et plus. Export JSON (portabilité) et suppression immédiate disponibles dans Paramètres. Droit israélien applicable (PPL 5741-1981), tribunaux compétents en Israël. Dernière mise à jour : 21 décembre 2026.',
  privacyContent:
    'Vos données (compte, habitudes, séries, préférences) sont hébergées sur Google Firebase (garanties CCT et décision d’adéquation UE-Israël maintenue), sans partage à des tiers, sans publicité et sans cookies de tracking. Cadre : Protection of Privacy Law, 5741-1981 (PPL), amendement n°13. Autorité : PPA (ppa@justice.gov.il). Contact : business.aviel7@gmail.com. Dernière mise à jour : 21 décembre 2026.',
  legalNoticeContent:
    'Éditeur : particulier en Israël agissant à titre non professionnel (sans société) — contact : business.aviel7@gmail.com. Hébergeur : Google Firebase (Google LLC / Google Ireland Limited). Loi applicable : droit israélien (PPL 5741-1981), tribunaux compétents en Israël. Dernière mise à jour : 21 décembre 2026.',
  skipToContent: 'Aller au contenu principal',
  navAria: 'Navigation principale',
  errUserDisabled: 'Ce compte a été désactivé. Contactez le support.',
  errFirestoreNetwork:
    'Synchronisation impossible pour le moment. Vos changements seront renvoyés dès le retour de la connexion.',
  emptyHabitsCta: 'Ajouter ma première habitude',
  emptyStatsHint: 'Coche tes habitudes pendant 7 jours pour révéler tes tendances.',
  emptyStatsCta: "Aller à Aujourd'hui",
  emptyBadgesHint: 'Continue à cocher pour débloquer tes badges.',
  errorBoundaryTitle: 'Une erreur est survenue',
  errorBoundaryDesc:
    'Impossible de charger cette vue pour le moment. Vérifiez votre connexion puis rechargez la page.',
  errorBoundaryReload: 'Recharger',
  aboutPageDesc:
    'Cadence est conçu pour rendre le suivi d’habitudes clair, rapide et respectueux de votre vie privée. Synchronisation sécurisée et fonctionnement hors ligne inclus.',
  installAppBtn: "Installer l'application",
  installIosBtn: 'Installer sur iOS',
  installIosTitle: 'Installer sur iPhone / iPad',
  installIosDesc:
    'Touchez le bouton Partager dans Safari, puis choisissez « Sur l’écran d’accueil ».',
  installCloseBtn: 'Fermer',
  reminderNotifTitle: "Cadence — C'est l'heure de tes habitudes",
  reminderNotifBodyCount: (count) =>
    count <= 0
      ? "Toutes tes habitudes sont déjà cochées aujourd'hui. Bravo !"
      : count === 1
        ? "Tu as 1 habitude à cocher aujourd'hui"
        : `Tu as ${count} habitudes à cocher aujourd'hui`,
  reminderActionOpen: 'Ouvrir Cadence',
  reminderNextLabel: (dayLabel, time) => `Prochain rappel : ${dayLabel} à ${time}`,
  reminderTodayLabel: "aujourd'hui",
  reminderTomorrowLabel: 'demain',
  reminderBlockedMsg:
    'Notifications bloquées. Autorise-les dans les paramètres du navigateur.',
  reminderBlockedHint:
    'Clique sur l’icône à gauche de la barre d’adresse (Paramètres du site → Notifications → Autoriser), puis clique sur Réessayer.',
  reminderRetryBtn: 'Réessayer',
  reminderInstallInfo:
    "Installe Cadence pour recevoir les rappels même quand l'app est fermée.",
  reminderIosUnsupported:
    "Les notifications ne sont pas supportées sur cette version d'iOS.",
  reminderIosInstallGuide:
    "Installe Cadence sur ton écran d'accueil pour activer les notifications.",
  reminderEnablePermissionBtn: 'Autoriser les notifications',
  reminderUnsupportedGeneric:
    'Les notifications web ne sont pas prises en charge par ce navigateur.',
  milestoneToast: (days) => `Cap atteint : ${days} jours de suite !`,
  habitDeletedUndo: 'Habitude supprimée',
  undoAction: 'Annuler',
  habitRestoredToast: 'Habitude restaurée',
  pickEmojiAria: 'Choisir un emoji',
  emojiRandomLabel: 'Aléatoire',
  sortLabel: 'Trier',
  sortCreated: 'Ordre de création',
  sortStreak: 'Plus longue série',
  sortAlpha: 'Alphabétique',
  archiveBtn: 'Archiver',
  archiveAria: (name) => `Archiver ${name}`,
  archivedSectionTitle: 'Habitudes archivées',
  archivedEmpty: 'Aucune habitude archivée.',
  restoreBtn: 'Restaurer',
  archivedToast: 'Habitude archivée',
  restoredToast: 'Habitude remise dans Aujourd’hui',
  exportCsvBtn: 'Exporter en CSV',
  csvColHabit: 'habitude',
  csvColDate: 'date',
  csvColChecked: 'coché',
  weekdayChartTitle: 'Régularité par jour de la semaine',
  weekdayChartSub: 'Moyenne des 30 derniers jours',
  todaySummaryLabel: (done, total) =>
    `Aujourd’hui : ${done}/${total} habitudes cochées`,
  todaySummaryStreak: (days) => `Série actuelle : ${days} jours`,
  checkAllBtn: 'Tout cocher',
  checkAllConfirmTitle: 'Tout cocher pour aujourd’hui ?',
  checkAllConfirmDesc: (count) =>
    `Marquer les ${count} habitude(s) restante(s) comme faites aujourd’hui ?`,
  checkAllConfirmYes: 'Oui, tout cocher',
  checkAllDoneToast: (count) => `${count} habitude(s) cochée(s) !`,
  errInvalidReminderTime: "Format d'heure invalide (HH:MM attendu)",
  errImportTooLarge: 'Fichier trop volumineux (max 512 Ko)',
  errImportInvalid: 'Fichier JSON invalide ou trop profond',
};

const EN: AppExtraCopy = {
  navToday: 'Today',
  navStats: 'Stats',
  navSettings: 'Settings',
  todaySectionTitle: 'Today',
  todayProgressCount: (done, total) => `${done} / ${total} completed`,
  confirmPasswordPlaceholder: 'Confirm password',
  forgotPasswordLink: 'Forgot password?',
  resetPasswordSent: (email) => `A password reset email was sent to ${email}.`,
  resetPasswordNeedEmail:
    'Enter your email address first to receive a password reset link.',
  errPasswordMismatch: 'Passwords do not match.',
  errInvalidEmailRealtime: 'Invalid email address format.',
  errPasswordTooShortRealtime: 'Minimum 6 characters required.',
  legalAcceptPrefix: 'By continuing, you agree to our ',
  legalAcceptAnd: ' and ',
  termsLabel: 'Terms of Use',
  privacyLabel: 'Privacy Policy',
  legalNoticeLabel: 'Legal Notice',
  legalBackBtn: 'Back',
  statsTitle: 'Statistics',
  statsSubtitle: 'Detailed breakdown of your consistency and trends.',
  statsGlobalTitle: 'Overview',
  statTotalCheckins: 'Total check-ins',
  statAvgRate: 'Average rate (30d)',
  statBestDay: 'Best day',
  statStrongest: 'Strongest habit',
  statWeakest: 'Most fragile',
  statNoData: 'No data yet',
  statsRecordsTitle: 'Personal bests',
  statsCompareTitle: 'Habit comparison',
  statsCompareSub: 'Completion rate over the last 30 days',
  statsAdvancedProgressTitle: 'Extended curve (30d / 90d)',
  statsCorrelationTitle: 'Habit correlations',
  statsCorrelationDesc: (a, b, pct) =>
    `When you complete "${a}", you also complete "${b}" ${pct}% of the time.`,
  statsNoHabits: 'Add at least one habit to unlock your detailed statistics.',
  settingsPageTitle: 'Settings',
  accountSection: 'Account',
  accountNameLabel: 'Name',
  accountEmailLabel: 'Email',
  accountProviderLabel: 'Sign-in method',
  providerGoogle: 'Google',
  providerEmail: 'Email & password',
  preferencesSection: 'Preferences',
  languageLabel: 'Interface language',
  remindersSection: 'Reminders',
  remindersDesc: 'A quiet daily notification at your preferred time.',
  dataSection: 'Data',
  dataDesc: 'Export, import, or permanently erase all your habits.',
  deleteAllBtn: 'Delete all',
  deleteAllTitle: 'Delete all habits?',
  deleteAllDesc:
    'All your habits, streaks, personal records, and badges will be permanently removed.',
  deleteAllConfirm: 'Yes, delete everything',
  deleteAllSuccess: 'All your data has been deleted.',
  legalSection: 'Terms & privacy',
  faqSection: 'Frequently asked questions',
  aboutSection: 'About',
  aboutVersionLabel: 'Version',
  aboutDesc: 'Cadence is a calm, fast, 100% free habit tracker.',
  aboutHomeLink: 'Landing page',
  termsContent:
    'Cadence is provided free of charge in Israel by a private individual (no company) for users aged 18 and older. JSON export (portability) and full deletion are available in Settings. Governed by Israeli law (PPL 5741-1981) and competent courts in Israel. Last updated: December 21, 2026.',
  privacyContent:
    'Your data (account, habits, streaks, preferences) is hosted on Google Firebase (SCCs and maintained EU–Israel adequacy decision) with no third-party sharing, no ads, and no tracking cookies. Governed by Israel’s Protection of Privacy Law, 5741-1981 (PPL), Amendment No. 13. Authority: PPA (ppa@justice.gov.il). Contact: business.aviel7@gmail.com. Last updated: December 21, 2026.',
  legalNoticeContent:
    'Publisher: private individual in Israel acting non-professionally (no company) — contact: business.aviel7@gmail.com. Hosting: Google Firebase (Google LLC / Google Ireland Limited). Israeli law & courts apply. Last updated: December 21, 2026.',
  skipToContent: 'Skip to main content',
  navAria: 'Main navigation',
  errUserDisabled: 'This account has been disabled. Please contact support.',
  errFirestoreNetwork:
    'Unable to sync right now. Changes will sync automatically once back online.',
  emptyHabitsCta: 'Add my first habit',
  emptyStatsHint: 'Check off your habits for 7 days to unlock your trends.',
  emptyStatsCta: 'Go to Today',
  emptyBadgesHint: 'Keep checking in to unlock your badges.',
  errorBoundaryTitle: 'Something went wrong',
  errorBoundaryDesc:
    'We could not load this view right now. Check your connection and reload the page.',
  errorBoundaryReload: 'Reload',
  aboutPageDesc:
    'Cadence is built to keep habit tracking calm, fast, and private — with secure sync and offline support.',
  installAppBtn: 'Install app',
  installIosBtn: 'Install on iOS',
  installIosTitle: 'Install on iPhone / iPad',
  installIosDesc:
    'Tap the Share button in Safari, then choose "Add to Home Screen".',
  installCloseBtn: 'Close',
  reminderNotifTitle: "Cadence — It's time for your habits",
  reminderNotifBodyCount: (count) =>
    count <= 0
      ? 'All your habits are already checked off today. Great job!'
      : count === 1
        ? 'You have 1 habit left to check today'
        : `You have ${count} habits to check today`,
  reminderActionOpen: 'Open Cadence',
  reminderNextLabel: (dayLabel, time) => `Next reminder: ${dayLabel} at ${time}`,
  reminderTodayLabel: 'today',
  reminderTomorrowLabel: 'tomorrow',
  reminderBlockedMsg:
    'Notifications are blocked. Allow them in your browser settings.',
  reminderBlockedHint:
    'Click the icon next to the address bar (Site settings → Notifications → Allow), then click Retry.',
  reminderRetryBtn: 'Retry',
  reminderInstallInfo:
    'Install Cadence to receive reminders even when the app is closed.',
  reminderIosUnsupported:
    'Notifications are not supported on this version of iOS.',
  reminderIosInstallGuide:
    'Install Cadence on your Home Screen to enable notifications.',
  reminderEnablePermissionBtn: 'Allow notifications',
  reminderUnsupportedGeneric:
    'Web notifications are not supported by this browser.',
  milestoneToast: (days) => `Milestone reached: ${days}-day streak!`,
  habitDeletedUndo: 'Habit deleted',
  undoAction: 'Undo',
  habitRestoredToast: 'Habit restored',
  pickEmojiAria: 'Choose an emoji',
  emojiRandomLabel: 'Random',
  sortLabel: 'Sort',
  sortCreated: 'Creation order',
  sortStreak: 'Longest streak',
  sortAlpha: 'Alphabetical',
  archiveBtn: 'Archive',
  archiveAria: (name) => `Archive ${name}`,
  archivedSectionTitle: 'Archived habits',
  archivedEmpty: 'No archived habits.',
  restoreBtn: 'Restore',
  archivedToast: 'Habit archived',
  restoredToast: 'Habit moved back to Today',
  exportCsvBtn: 'Export CSV',
  csvColHabit: 'habit',
  csvColDate: 'date',
  csvColChecked: 'checked',
  weekdayChartTitle: 'Completion by weekday',
  weekdayChartSub: 'Average over the last 30 days',
  todaySummaryLabel: (done, total) => `Today: ${done}/${total} habits checked`,
  todaySummaryStreak: (days) => `Current streak: ${days} days`,
  checkAllBtn: 'Check all',
  checkAllConfirmTitle: 'Check all for today?',
  checkAllConfirmDesc: (count) =>
    `Mark the ${count} remaining habit(s) as completed today?`,
  checkAllConfirmYes: 'Yes, check all',
  checkAllDoneToast: (count) => `${count} habit(s) checked!`,
  errInvalidReminderTime: 'Invalid time format (HH:MM expected)',
  errImportTooLarge: 'File too large (max 512 KB)',
  errImportInvalid: 'Invalid or too deeply nested JSON file',
};

const ES: AppExtraCopy = {
  ...EN,
  navToday: 'Hoy',
  navStats: 'Estadísticas',
  navSettings: 'Ajustes',
  todaySectionTitle: 'Hoy',
  todayProgressCount: (done, total) => `${done} / ${total} completadas`,
  confirmPasswordPlaceholder: 'Confirmar contraseña',
  forgotPasswordLink: '¿Olvidaste tu contraseña?',
  resetPasswordSent: (email) =>
    `Se envió un correo de restablecimiento a ${email}.`,
  resetPasswordNeedEmail: 'Introduce primero tu correo electrónico.',
  errPasswordMismatch: 'Las contraseñas no coinciden.',
  errInvalidEmailRealtime: 'Formato de correo inválido.',
  errPasswordTooShortRealtime: 'Se requieren al menos 6 caracteres.',
  legalAcceptPrefix: 'Al continuar, aceptas nuestros ',
  legalAcceptAnd: ' y nuestra ',
  termsLabel: 'Términos de uso',
  privacyLabel: 'Política de privacidad',
  legalNoticeLabel: 'Aviso legal',
  legalBackBtn: 'Volver',
  statsTitle: 'Estadísticas',
  statsSubtitle: 'Detalle de tu constancia y evolución.',
  statsGlobalTitle: 'Resumen global',
  statTotalCheckins: 'Check-ins totales',
  statAvgRate: 'Tasa media (30d)',
  statBestDay: 'Mejor día',
  statStrongest: 'Más sólida',
  statWeakest: 'Más frágil',
  statNoData: 'Sin datos aún',
  statsRecordsTitle: 'Récords personales',
  statsCompareTitle: 'Comparación por hábito',
  statsCompareSub: 'Tasa de éxito en los últimos 30 días',
  statsAdvancedProgressTitle: 'Curva avanzada (30d / 90d)',
  statsCorrelationTitle: 'Correlaciones detectadas',
  statsCorrelationDesc: (a, b, pct) =>
    `Cuando completas «${a}», también completas «${b}» el ${pct}% de las veces.`,
  statsNoHabits: 'Añade al menos un hábito para ver tus estadísticas.',
  settingsPageTitle: 'Ajustes',
  accountSection: 'Cuenta',
  accountNameLabel: 'Nombre',
  accountEmailLabel: 'Correo',
  accountProviderLabel: 'Método',
  providerEmail: 'Correo y contraseña',
  preferencesSection: 'Preferencias',
  languageLabel: 'Idioma',
  remindersSection: 'Recordatorios',
  remindersDesc: 'Notificación diaria discreta a la hora elegida.',
  dataSection: 'Datos',
  dataDesc: 'Exporta, importa o elimina tus hábitos.',
  deleteAllBtn: 'Eliminar todo',
  deleteAllTitle: '¿Eliminar todos los hábitos?',
  deleteAllDesc: 'Todos tus hábitos, rachas y medallas se borrarán para siempre.',
  deleteAllConfirm: 'Sí, eliminar todo',
  deleteAllSuccess: 'Todos tus datos fueron eliminados.',
  legalSection: 'Términos y privacidad',
  faqSection: 'Preguntas frecuentes',
  aboutSection: 'Acerca de',
  aboutVersionLabel: 'Versión',
  aboutDesc: 'Cadence es un gestor de hábitos rápido y 100 % gratuito.',
  aboutHomeLink: 'Página principal',
  skipToContent: 'Ir al contenido principal',
  navAria: 'Navegación principal',
  errUserDisabled: 'Esta cuenta ha sido deshabilitada.',
  errFirestoreNetwork:
    'Sin sincronización por ahora. Se reanudará al recuperar la conexión.',
  emptyHabitsCta: 'Añadir mi primer hábito',
  emptyStatsHint: 'Marca tus hábitos durante 7 días para ver tus tendencias.',
  emptyStatsCta: 'Ir a Hoy',
  emptyBadgesHint: 'Sigue marcando para desbloquear tus medallas.',
  errorBoundaryTitle: 'Algo salió mal',
  errorBoundaryDesc:
    'No se pudo cargar esta vista. Comprueba tu conexión y recarga la página.',
  errorBoundaryReload: 'Recargar',
  aboutPageDesc:
    'Cadence está diseñado para seguir hábitos de forma simple, rápida y privada.',
  installAppBtn: 'Instalar aplicación',
  installIosBtn: 'Instalar en iOS',
  installIosTitle: 'Instalar en iPhone / iPad',
  installIosDesc:
    'Toca Compartir en Safari y selecciona «Añadir a pantalla de inicio».',
  installCloseBtn: 'Cerrar',
  reminderNotifTitle: 'Cadence — Es hora de tus hábitos',
  reminderNotifBodyCount: (count) =>
    count <= 0
      ? '¡Ya completaste todos tus hábitos de hoy!'
      : count === 1
        ? 'Tienes 1 hábito por marcar hoy'
        : `Tienes ${count} hábitos por marcar hoy`,
  reminderActionOpen: 'Abrir Cadence',
  reminderNextLabel: (dayLabel, time) =>
    `Próximo recordatorio: ${dayLabel} a las ${time}`,
  reminderTodayLabel: 'hoy',
  reminderTomorrowLabel: 'mañana',
  reminderBlockedMsg:
    'Notificaciones bloqueadas. Permítelas en los ajustes del navegador.',
  reminderBlockedHint:
    'Pulsa el icono junto a la barra de direcciones (Permisos → Notificaciones → Permitir) y luego pulsa Reintentar.',
  reminderRetryBtn: 'Reintentar',
  reminderInstallInfo:
    'Instala Cadence para recibir recordatorios incluso con la app cerrada.',
  reminderIosUnsupported:
    'Las notificaciones no son compatibles con esta versión de iOS.',
  reminderIosInstallGuide:
    'Instala Cadence en tu pantalla de inicio para activar las notificaciones.',
  reminderEnablePermissionBtn: 'Permitir notificaciones',
  reminderUnsupportedGeneric:
    'Este navegador no admite notificaciones web.',
  milestoneToast: (days) => `¡Hito alcanzado: ${days} días seguidos!`,
  habitDeletedUndo: 'Hábito eliminado',
  undoAction: 'Deshacer',
  habitRestoredToast: 'Hábito restaurado',
  pickEmojiAria: 'Elegir un emoji',
  emojiRandomLabel: 'Aleatorio',
  sortLabel: 'Ordenar',
  sortCreated: 'Orden de creación',
  sortStreak: 'Racha más larga',
  sortAlpha: 'Alfabético',
  archiveBtn: 'Archivar',
  archiveAria: (name) => `Archivar ${name}`,
  archivedSectionTitle: 'Hábitos archivados',
  archivedEmpty: 'No hay hábitos archivados.',
  restoreBtn: 'Restaurar',
  archivedToast: 'Hábito archivado',
  restoredToast: 'Hábito restaurado en Hoy',
  exportCsvBtn: 'Exportar CSV',
  csvColHabit: 'hábito',
  csvColDate: 'fecha',
  csvColChecked: 'marcado',
  weekdayChartTitle: 'Cumplimiento por día',
  weekdayChartSub: 'Promedio de los últimos 30 días',
  todaySummaryLabel: (done, total) => `Hoy: ${done}/${total} hábitos marcados`,
  todaySummaryStreak: (days) => `Racha actual: ${days} días`,
  checkAllBtn: 'Marcar todo',
  checkAllConfirmTitle: '¿Marcar todo por hoy?',
  checkAllConfirmDesc: (count) =>
    `¿Marcar los ${count} hábito(s) restante(s) como completados hoy?`,
  checkAllConfirmYes: 'Sí, marcar todo',
  checkAllDoneToast: (count) => `¡${count} hábito(s) marcado(s)!`,
  errInvalidReminderTime: 'Formato de hora inválido (se espera HH:MM)',
  errImportTooLarge: 'Archivo demasiado grande (máx. 512 KB)',
  errImportInvalid: 'Archivo JSON inválido o demasiado profundo',
};

const DE: AppExtraCopy = {
  ...EN,
  navToday: 'Heute',
  navStats: 'Statistiken',
  navSettings: 'Einstellungen',
  todaySectionTitle: 'Heute',
  todayProgressCount: (done, total) => `${done} / ${total} erledigt`,
  confirmPasswordPlaceholder: 'Passwort bestätigen',
  forgotPasswordLink: 'Passwort vergessen?',
  resetPasswordSent: (email) =>
    `Eine E-Mail zum Zurücksetzen wurde an ${email} gesendet.`,
  resetPasswordNeedEmail: 'Gib zuerst deine E-Mail-Adresse ein.',
  errPasswordMismatch: 'Passwörter stimmen nicht überein.',
  errInvalidEmailRealtime: 'Ungültiges E-Mail-Format.',
  errPasswordTooShortRealtime: 'Mindestens 6 Zeichen erforderlich.',
  legalAcceptPrefix: 'Mit dem Fortfahren akzeptierst du unsere ',
  legalAcceptAnd: ' und ',
  termsLabel: 'Nutzungsbedingungen',
  privacyLabel: 'Datenschutz',
  legalNoticeLabel: 'Impressum',
  legalBackBtn: 'Zurück',
  statsTitle: 'Statistiken',
  statsSubtitle: 'Detaillierte Auswertung deiner Beständigkeit.',
  statsGlobalTitle: 'Übersicht',
  statTotalCheckins: 'Check-ins gesamt',
  statAvgRate: 'Durchschnitt (30T)',
  statBestDay: 'Bester Tag',
  statStrongest: 'Stärkste Gewohnheit',
  statWeakest: 'Schwächste',
  statNoData: 'Noch keine Daten',
  statsRecordsTitle: 'Persönliche Rekorde',
  statsCompareTitle: 'Vergleich nach Gewohnheit',
  statsCompareSub: 'Erfolgsquote der letzten 30 Tage',
  statsAdvancedProgressTitle: 'Verlauf (30T / 90T)',
  statsCorrelationTitle: 'Korrelationen',
  statsCorrelationDesc: (a, b, pct) =>
    `Wenn du „${a}“ erledigst, erledigst du auch „${b}“ in ${pct}% der Fälle.`,
  statsNoHabits: 'Füge mindestens eine Gewohnheit hinzu.',
  settingsPageTitle: 'Einstellungen',
  accountSection: 'Konto',
  accountNameLabel: 'Name',
  accountEmailLabel: 'E-Mail',
  accountProviderLabel: 'Anmeldung',
  providerEmail: 'E-Mail & Passwort',
  preferencesSection: 'Einstellungen',
  languageLabel: 'Sprache',
  remindersSection: 'Erinnerungen',
  remindersDesc: 'Tägliche Benachrichtigung zur gewünschten Uhrzeit.',
  dataSection: 'Daten',
  dataDesc: 'Exportieren, importieren oder alle Daten löschen.',
  deleteAllBtn: 'Alles löschen',
  deleteAllTitle: 'Alle Gewohnheiten löschen?',
  deleteAllDesc: 'Alle Einträge, Serien und Abzeichen werden endgültig gelöscht.',
  deleteAllConfirm: 'Ja, alles löschen',
  deleteAllSuccess: 'Alle Daten wurden gelöscht.',
  legalSection: 'Rechtliches & Datenschutz',
  faqSection: 'Häufige Fragen',
  aboutSection: 'Über',
  aboutVersionLabel: 'Version',
  aboutDesc: 'Cadence ist ein ruhiger, schneller und 100 % kostenloser Habit-Tracker.',
  aboutHomeLink: 'Startseite',
  skipToContent: 'Zum Hauptinhalt springen',
  navAria: 'Hauptnavigation',
  errUserDisabled: 'Dieses Konto wurde deaktiviert.',
  errFirestoreNetwork:
    'Synchronisation derzeit nicht möglich. Änderungen werden später gesendet.',
  emptyHabitsCta: 'Erste Gewohnheit hinzufügen',
  emptyStatsHint: 'Hake deine Gewohnheiten 7 Tage lang ab, um Trends zu sehen.',
  emptyStatsCta: 'Zu Heute',
  emptyBadgesHint: 'Mach weiter, um deine Abzeichen freizuschalten.',
  errorBoundaryTitle: 'Etwas ist schiefgelaufen',
  errorBoundaryDesc:
    'Diese Ansicht konnte nicht geladen werden. Bitte lade die Seite neu.',
  errorBoundaryReload: 'Neu laden',
  aboutPageDesc:
    'Cadence macht Gewohnheits-Tracking ruhig, schnell und datenschutzfreundlich.',
  installAppBtn: 'App installieren',
  installIosBtn: 'Auf iOS installieren',
  installIosTitle: 'Auf iPhone / iPad installieren',
  installIosDesc:
    'Tippe in Safari auf Teilen und wähle „Zum Home-Bildschirm“.',
  installCloseBtn: 'Schließen',
  reminderNotifTitle: 'Cadence — Zeit für deine Gewohnheiten',
  reminderNotifBodyCount: (count) =>
    count <= 0
      ? 'Alle Gewohnheiten für heute sind bereits erledigt!'
      : count === 1
        ? 'Du hast heute noch 1 Gewohnheit abzuhaken'
        : `Du hast heute ${count} Gewohnheiten abzuhaken`,
  reminderActionOpen: 'Cadence öffnen',
  reminderNextLabel: (dayLabel, time) =>
    `Nächste Erinnerung: ${dayLabel} um ${time}`,
  reminderTodayLabel: 'heute',
  reminderTomorrowLabel: 'morgen',
  reminderBlockedMsg:
    'Benachrichtigungen blockiert. Bitte in den Browser-Einstellungen erlauben.',
  reminderBlockedHint:
    'Klicke auf das Symbol in der Adressleiste (Website-Einstellungen → Benachrichtigungen → Zulassen) und dann auf Erneut versuchen.',
  reminderRetryBtn: 'Erneut versuchen',
  reminderInstallInfo:
    'Installiere Cadence, um Erinnerungen auch bei geschlossener App zu erhalten.',
  reminderIosUnsupported:
    'Benachrichtigungen werden auf dieser iOS-Version nicht unterstützt.',
  reminderIosInstallGuide:
    'Installiere Cadence auf dem Home-Bildschirm, um Benachrichtigungen zu aktivieren.',
  reminderEnablePermissionBtn: 'Benachrichtigungen erlauben',
  reminderUnsupportedGeneric:
    'Dieser Browser unterstützt keine Web-Benachrichtigungen.',
  milestoneToast: (days) => `Meilenstein erreicht: ${days} Tage in Folge!`,
  habitDeletedUndo: 'Gewohnheit gelöscht',
  undoAction: 'Rückgängig',
  habitRestoredToast: 'Gewohnheit wiederhergestellt',
  pickEmojiAria: 'Emoji wählen',
  emojiRandomLabel: 'Zufällig',
  sortLabel: 'Sortieren',
  sortCreated: 'Erstellungsreihenfolge',
  sortStreak: 'Längste Serie',
  sortAlpha: 'Alphabetisch',
  archiveBtn: 'Archivieren',
  archiveAria: (name) => `${name} archivieren`,
  archivedSectionTitle: 'Archivierte Gewohnheiten',
  archivedEmpty: 'Keine archivierten Gewohnheiten.',
  restoreBtn: 'Wiederherstellen',
  archivedToast: 'Gewohnheit archiviert',
  restoredToast: 'Zurück in Heute verschoben',
  exportCsvBtn: 'Als CSV exportieren',
  csvColHabit: 'gewohnheit',
  csvColDate: 'datum',
  csvColChecked: 'erledigt',
  weekdayChartTitle: 'Quote nach Wochentag',
  weekdayChartSub: 'Durchschnitt der letzten 30 Tage',
  todaySummaryLabel: (done, total) => `Heute: ${done}/${total} erledigt`,
  todaySummaryStreak: (days) => `Aktuelle Serie: ${days} Tage`,
  checkAllBtn: 'Alle abhaken',
  checkAllConfirmTitle: 'Alle für heute abhaken?',
  checkAllConfirmDesc: (count) =>
    `Die ${count} verbleibende(n) Gewohnheit(en) für heute als erledigt markieren?`,
  checkAllConfirmYes: 'Ja, alle abhaken',
  checkAllDoneToast: (count) => `${count} Gewohnheit(en) abgehakt!`,
  errInvalidReminderTime: 'Ungültiges Zeitformat (HH:MM erwartet)',
  errImportTooLarge: 'Datei zu groß (max. 512 KB)',
  errImportInvalid: 'Ungültige oder zu tief verschachtelte JSON-Datei',
};

const PT: AppExtraCopy = {
  ...EN,
  navToday: 'Hoje',
  navStats: 'Estatísticas',
  navSettings: 'Definições',
  todaySectionTitle: 'Hoje',
  todayProgressCount: (done, total) => `${done} / ${total} concluídas`,
  confirmPasswordPlaceholder: 'Confirmar palavra-passe',
  forgotPasswordLink: 'Esqueceu-se da palavra-passe?',
  resetPasswordSent: (email) => `E-mail de reposição enviado para ${email}.`,
  resetPasswordNeedEmail: 'Introduza primeiro o seu e-mail.',
  errPasswordMismatch: 'As palavras-passe não coincidem.',
  errInvalidEmailRealtime: 'Formato de e-mail inválido.',
  errPasswordTooShortRealtime: 'Mínimo de 6 caracteres.',
  legalAcceptPrefix: 'Ao continuar, aceita os nossos ',
  legalAcceptAnd: ' e a ',
  termsLabel: 'Termos de uso',
  privacyLabel: 'Política de privacidade',
  legalNoticeLabel: 'Aviso legal',
  legalBackBtn: 'Voltar',
  statsTitle: 'Estatísticas',
  statsSubtitle: 'Visão detalhada da sua consistência.',
  statsGlobalTitle: 'Visão geral',
  statTotalCheckins: 'Total de registos',
  statAvgRate: 'Taxa média (30d)',
  statBestDay: 'Melhor dia',
  statStrongest: 'Mais forte',
  statWeakest: 'Mais frágil',
  statNoData: 'Sem dados ainda',
  statsRecordsTitle: 'Recordes pessoais',
  statsCompareTitle: 'Comparação por hábito',
  statsCompareSub: 'Taxa de conclusão nos últimos 30 dias',
  statsAdvancedProgressTitle: 'Curva avançada (30d / 90d)',
  statsCorrelationTitle: 'Correlações',
  statsCorrelationDesc: (a, b, pct) =>
    `Quando conclui "${a}", também conclui "${b}" em ${pct}% dos dias.`,
  statsNoHabits: 'Adicione pelo menos um hábito para ver as estatísticas.',
  settingsPageTitle: 'Definições',
  accountSection: 'Conta',
  accountNameLabel: 'Nome',
  accountEmailLabel: 'E-mail',
  accountProviderLabel: 'Método',
  providerEmail: 'E-mail e palavra-passe',
  preferencesSection: 'Preferências',
  languageLabel: 'Idioma',
  remindersSection: 'Lembretes',
  remindersDesc: 'Notificação diária discreta à hora escolhida.',
  dataSection: 'Dados',
  dataDesc: 'Exporte, importe ou apague definitivamente os seus hábitos.',
  deleteAllBtn: 'Apagar tudo',
  deleteAllTitle: 'Apagar todos os hábitos?',
  deleteAllDesc: 'Todos os hábitos, séries e medalhas serão removidos.',
  deleteAllConfirm: 'Sim, apagar tudo',
  deleteAllSuccess: 'Todos os dados foram removidos.',
  legalSection: 'Termos e privacidade',
  faqSection: 'Perguntas frequentes',
  aboutSection: 'Sobre',
  aboutVersionLabel: 'Versão',
  aboutDesc: 'Cadence é um tracker de hábitos rápido e 100% gratuito.',
  aboutHomeLink: 'Página inicial',
  skipToContent: 'Ir para o conteúdo principal',
  navAria: 'Navegação principal',
  errUserDisabled: 'Esta conta foi desativada.',
  errFirestoreNetwork:
    'Não foi possível sincronizar agora. Os dados serão enviados ao voltar online.',
  emptyHabitsCta: 'Adicionar o meu primeiro hábito',
  emptyStatsHint: 'Marque os seus hábitos durante 7 dias para ver tendências.',
  emptyStatsCta: 'Ir para Hoje',
  emptyBadgesHint: 'Continue a marcar para desbloquear medalhas.',
  errorBoundaryTitle: 'Ocorreu um erro',
  errorBoundaryDesc:
    'Não foi possível carregar esta vista. Verifique a ligação e recarregue.',
  errorBoundaryReload: 'Recarregar',
  aboutPageDesc:
    'Cadence foi criado para acompanhar hábitos de forma simples, rápida e privada.',
  installAppBtn: 'Instalar app',
  installIosBtn: 'Instalar no iOS',
  installIosTitle: 'Instalar no iPhone / iPad',
  installIosDesc:
    'Toque em Partilhar no Safari e escolha «Adicionar ao ecrã principal».',
  installCloseBtn: 'Fechar',
  reminderNotifTitle: 'Cadence — Hora dos teus hábitos',
  reminderNotifBodyCount: (count) =>
    count <= 0
      ? 'Já concluíste todos os hábitos de hoje!'
      : count === 1
        ? 'Tens 1 hábito por marcar hoje'
        : `Tens ${count} hábitos por marcar hoje`,
  reminderActionOpen: 'Abrir Cadence',
  reminderNextLabel: (dayLabel, time) => `Próximo lembrete: ${dayLabel} às ${time}`,
  reminderTodayLabel: 'hoje',
  reminderTomorrowLabel: 'amanhã',
  reminderBlockedMsg:
    'Notificações bloqueadas. Autoriza-as nas definições do navegador.',
  reminderBlockedHint:
    'Clica no ícone junto à barra de endereços (Definições do site → Notificações → Permitir) e depois em Tentar novamente.',
  reminderRetryBtn: 'Tentar novamente',
  reminderInstallInfo:
    'Instala o Cadence para receber lembretes mesmo com a app fechada.',
  reminderIosUnsupported:
    'As notificações não são suportadas nesta versão do iOS.',
  reminderIosInstallGuide:
    'Instala o Cadence no ecrã principal para ativar as notificações.',
  reminderEnablePermissionBtn: 'Permitir notificações',
  reminderUnsupportedGeneric:
    'Este navegador não suporta notificações web.',
  milestoneToast: (days) => `Marco atingido: ${days} dias seguidos!`,
  habitDeletedUndo: 'Hábito eliminado',
  undoAction: 'Anular',
  habitRestoredToast: 'Hábito restaurado',
  pickEmojiAria: 'Escolher um emoji',
  emojiRandomLabel: 'Aleatório',
  sortLabel: 'Ordenar',
  sortCreated: 'Ordem de criação',
  sortStreak: 'Maior sequência',
  sortAlpha: 'Alfabética',
  archiveBtn: 'Arquivar',
  archiveAria: (name) => `Arquivar ${name}`,
  archivedSectionTitle: 'Hábitos arquivados',
  archivedEmpty: 'Sem hábitos arquivados.',
  restoreBtn: 'Restaurar',
  archivedToast: 'Hábito arquivado',
  restoredToast: 'Hábito restaurado em Hoje',
  exportCsvBtn: 'Exportar CSV',
  csvColHabit: 'hábito',
  csvColDate: 'data',
  csvColChecked: 'marcado',
  weekdayChartTitle: 'Taxa por dia da semana',
  weekdayChartSub: 'Média dos últimos 30 dias',
  todaySummaryLabel: (done, total) => `Hoje: ${done}/${total} marcados`,
  todaySummaryStreak: (days) => `Sequência atual: ${days} dias`,
  checkAllBtn: 'Marcar tudo',
  checkAllConfirmTitle: 'Marcar tudo para hoje?',
  checkAllConfirmDesc: (count) =>
    `Marcar os ${count} hábito(s) restante(s) como concluídos hoje?`,
  checkAllConfirmYes: 'Sim, marcar tudo',
  checkAllDoneToast: (count) => `${count} hábito(s) marcado(s)!`,
  errInvalidReminderTime: 'Formato de hora inválido (HH:MM esperado)',
  errImportTooLarge: 'Ficheiro demasiado grande (máx. 512 KB)',
  errImportInvalid: 'Ficheiro JSON inválido ou demasiado profundo',
};

const IT: AppExtraCopy = {
  ...EN,
  navToday: 'Oggi',
  navStats: 'Statistiche',
  navSettings: 'Impostazioni',
  todaySectionTitle: 'Oggi',
  todayProgressCount: (done, total) => `${done} / ${total} completate`,
  confirmPasswordPlaceholder: 'Conferma password',
  forgotPasswordLink: 'Password dimenticata?',
  resetPasswordSent: (email) =>
    `Email di reimpostazione inviata a ${email}.`,
  resetPasswordNeedEmail: 'Inserisci prima il tuo indirizzo email.',
  errPasswordMismatch: 'Le password non coincidono.',
  errInvalidEmailRealtime: 'Formato email non valido.',
  errPasswordTooShortRealtime: 'Minimo 6 caratteri richiesti.',
  legalAcceptPrefix: 'Continuando accetti i nostri ',
  legalAcceptAnd: ' e la ',
  termsLabel: 'Termini di utilizzo',
  privacyLabel: 'Informativa privacy',
  legalNoticeLabel: 'Note legali',
  legalBackBtn: 'Indietro',
  statsTitle: 'Statistiche',
  statsSubtitle: 'Analisi dettagliata della tua costanza.',
  statsGlobalTitle: 'Panoramica',
  statTotalCheckins: 'Check-in totali',
  statAvgRate: 'Media (30g)',
  statBestDay: 'Giorno migliore',
  statStrongest: 'Più solida',
  statWeakest: 'Più fragile',
  statNoData: 'Nessun dato',
  statsRecordsTitle: 'Record personali',
  statsCompareTitle: 'Confronto abitudini',
  statsCompareSub: 'Tasso di successo negli ultimi 30 giorni',
  statsAdvancedProgressTitle: 'Curva avanzata (30g / 90g)',
  statsCorrelationTitle: 'Correlazioni',
  statsCorrelationDesc: (a, b, pct) =>
    `Quando completi "${a}", completi anche "${b}" nel ${pct}% dei casi.`,
  statsNoHabits: 'Aggiungi almeno un’abitudine per vedere le statistiche.',
  settingsPageTitle: 'Impostazioni',
  accountSection: 'Account',
  accountNameLabel: 'Nome',
  accountEmailLabel: 'Email',
  accountProviderLabel: 'Accesso',
  providerEmail: 'Email e password',
  preferencesSection: 'Preferenze',
  languageLabel: 'Lingua',
  remindersSection: 'Promemoria',
  remindersDesc: 'Notifica giornaliera discreta all’orario scelto.',
  dataSection: 'Dati',
  dataDesc: 'Esporta, importa o elimina definitivamente i dati.',
  deleteAllBtn: 'Elimina tutto',
  deleteAllTitle: 'Eliminare tutte le abitudini?',
  deleteAllDesc: 'Tutte le abitudini, serie e badge verranno eliminati.',
  deleteAllConfirm: 'Sì, elimina tutto',
  deleteAllSuccess: 'Tutti i dati sono stati eliminati.',
  legalSection: 'Termini e privacy',
  faqSection: 'Domande frequenti',
  aboutSection: 'Informazioni',
  aboutVersionLabel: 'Versione',
  aboutDesc: 'Cadence è un habit tracker essenziale e 100% gratuito.',
  aboutHomeLink: 'Pagina principale',
  skipToContent: 'Vai al contenuto principale',
  navAria: 'Navigazione principale',
  errUserDisabled: 'Questo account è stato disabilitato.',
  errFirestoreNetwork:
    'Sincronizzazione non riuscita al momento. Riprenderà appena torni online.',
  emptyHabitsCta: 'Aggiungi la mia prima abitudine',
  emptyStatsHint: 'Spunta le abitudini per 7 giorni per vedere le tendenze.',
  emptyStatsCta: 'Vai a Oggi',
  emptyBadgesHint: 'Continua a spuntare per sbloccare i badge.',
  errorBoundaryTitle: 'Qualcosa è andato storto',
  errorBoundaryDesc:
    'Impossibile caricare questa vista. Controlla la connessione e ricarica.',
  errorBoundaryReload: 'Ricarica',
  aboutPageDesc:
    'Cadence è pensato per tracciare le abitudini in modo essenziale, veloce e privato.',
  installAppBtn: "Installa l'app",
  installIosBtn: 'Installa su iOS',
  installIosTitle: 'Installa su iPhone / iPad',
  installIosDesc:
    'Tocca Condividi in Safari e scegli «Aggiungi alla schermata Home».',
  installCloseBtn: 'Chiudi',
  reminderNotifTitle: 'Cadence — È ora delle tue abitudini',
  reminderNotifBodyCount: (count) =>
    count <= 0
      ? 'Hai già completato tutte le abitudini di oggi!'
      : count === 1
        ? 'Hai 1 abitudine da spuntare oggi'
        : `Hai ${count} abitudini da spuntare oggi`,
  reminderActionOpen: 'Apri Cadence',
  reminderNextLabel: (dayLabel, time) =>
    `Prossimo promemoria: ${dayLabel} alle ${time}`,
  reminderTodayLabel: 'oggi',
  reminderTomorrowLabel: 'domani',
  reminderBlockedMsg:
    'Notifiche bloccate. Consentile nelle impostazioni del browser.',
  reminderBlockedHint:
    'Fai clic sull’icona accanto alla barra degli indirizzi (Impostazioni sito → Notifiche → Consenti), poi premi Riprova.',
  reminderRetryBtn: 'Riprova',
  reminderInstallInfo:
    'Installa Cadence per ricevere promemoria anche quando l’app è chiusa.',
  reminderIosUnsupported:
    'Le notifiche non sono supportate su questa versione di iOS.',
  reminderIosInstallGuide:
    'Installa Cadence sulla schermata Home per attivare le notifiche.',
  reminderEnablePermissionBtn: 'Consenti notifiche',
  reminderUnsupportedGeneric:
    'Questo browser non supporta le notifiche web.',
  milestoneToast: (days) => `Traguardo raggiunto: ${days} giorni di fila!`,
  habitDeletedUndo: 'Abitudine eliminata',
  undoAction: 'Annulla',
  habitRestoredToast: 'Abitudine ripristinata',
  pickEmojiAria: 'Scegli un emoji',
  emojiRandomLabel: 'Casuale',
  sortLabel: 'Ordina',
  sortCreated: 'Ordine di creazione',
  sortStreak: 'Serie più lunga',
  sortAlpha: 'Alfabetico',
  archiveBtn: 'Archivia',
  archiveAria: (name) => `Archivia ${name}`,
  archivedSectionTitle: 'Abitudini archiviate',
  archivedEmpty: 'Nessuna abitudine archiviata.',
  restoreBtn: 'Ripristina',
  archivedToast: 'Abitudine archiviata',
  restoredToast: 'Abitudine riportata in Oggi',
  exportCsvBtn: 'Esporta CSV',
  csvColHabit: 'abitudine',
  csvColDate: 'data',
  csvColChecked: 'completato',
  weekdayChartTitle: 'Andamento per giorno',
  weekdayChartSub: 'Media degli ultimi 30 giorni',
  todaySummaryLabel: (done, total) => `Oggi: ${done}/${total} spuntate`,
  todaySummaryStreak: (days) => `Serie attuale: ${days} giorni`,
  checkAllBtn: 'Spunta tutto',
  checkAllConfirmTitle: 'Spuntare tutto per oggi?',
  checkAllConfirmDesc: (count) =>
    `Segnare le ${count} abitudini rimaste come completate oggi?`,
  checkAllConfirmYes: 'Sì, spunta tutto',
  checkAllDoneToast: (count) => `${count} abitudini spuntate!`,
  errInvalidReminderTime: 'Formato orario non valido (atteso HH:MM)',
  errImportTooLarge: 'File troppo grande (max 512 KB)',
  errImportInvalid: 'File JSON non valido o troppo annidato',
};

const AR: AppExtraCopy = {
  ...EN,
  navToday: 'اليوم',
  navStats: 'الإحصائيات',
  navSettings: 'الإعدادات',
  todaySectionTitle: 'اليوم',
  todayProgressCount: (done, total) => `${done} / ${total} مكتملة`,
  confirmPasswordPlaceholder: 'تأكيد كلمة المرور',
  forgotPasswordLink: 'نسيت كلمة المرور؟',
  resetPasswordSent: (email) =>
    `تم إرسال رابط إعادة تعيين كلمة المرور إلى ${email}.`,
  resetPasswordNeedEmail: 'أدخل بريدك الإلكتروني أولاً.',
  errPasswordMismatch: 'كلمتا المرور غير متطابقتين.',
  errInvalidEmailRealtime: 'صيغة البريد الإلكتروني غير صالحة.',
  errPasswordTooShortRealtime: '6 أحرف على الأقل مطلوبة.',
  legalAcceptPrefix: 'بالمتابعة فإنك توافق على ',
  legalAcceptAnd: ' و',
  termsLabel: 'شروط الاستخدام',
  privacyLabel: 'سياسة الخصوصية',
  legalNoticeLabel: 'إشعار قانوني',
  legalBackBtn: 'رجوع',
  statsTitle: 'الإحصائيات',
  statsSubtitle: 'تفاصيل التزامك واتجاهاتك اليومية.',
  statsGlobalTitle: 'نظرة عامة',
  statTotalCheckins: 'إجمالي التسجيلات',
  statAvgRate: 'المتوسط (30 يوم)',
  statBestDay: 'أفضل يوم',
  statStrongest: 'الأكثر ثباتاً',
  statWeakest: 'الأكثر هشاشة',
  statNoData: 'لا توجد بيانات بعد',
  statsRecordsTitle: 'الأرقام القياسية',
  statsCompareTitle: 'مقارنة العادات',
  statsCompareSub: 'نسبة الإنجاز خلال آخر 30 يوماً',
  statsAdvancedProgressTitle: 'المنحنى المتقدم (30 / 90 يوم)',
  statsCorrelationTitle: 'الارتباطات',
  statsCorrelationDesc: (a, b, pct) =>
    `عندما تنجز "${a}"، تنجز أيضاً "${b}" بنسبة ${pct}%.`,
  statsNoHabits: 'أضف عادة واحدة على الأقل لعرض الإحصائيات.',
  settingsPageTitle: 'الإعدادات',
  accountSection: 'الحساب',
  accountNameLabel: 'الاسم',
  accountEmailLabel: 'البريد',
  accountProviderLabel: 'طريقة الدخول',
  providerEmail: 'البريد وكلمة المرور',
  preferencesSection: 'التفضيلات',
  languageLabel: 'اللغة',
  remindersSection: 'التذكيرات',
  remindersDesc: 'إشعار يومي هادئ في الوقت المحدد.',
  dataSection: 'البيانات',
  dataDesc: 'تصدير أو استيراد أو حذف جميع العادات نهائياً.',
  deleteAllBtn: 'حذف الكل',
  deleteAllTitle: 'حذف جميع العادات؟',
  deleteAllDesc: 'سيتم حذف جميع العادات والسلاسل والشارات نهائياً.',
  deleteAllConfirm: 'نعم، احذف الكل',
  deleteAllSuccess: 'تم حذف جميع بياناتك.',
  legalSection: 'الشروط والخصوصية',
  faqSection: 'الأسئلة الشائعة',
  aboutSection: 'حول',
  aboutVersionLabel: 'الإصدار',
  aboutDesc: 'Cadence تطبيق مجاني وسريع لتتبع العادات اليومية.',
  aboutHomeLink: 'الصفحة الرئيسية',
  skipToContent: 'الانتقال إلى المحتوى الرئيسي',
  navAria: 'التنقل الرئيسي',
  errUserDisabled: 'تم تعطيل هذا الحساب.',
  errFirestoreNetwork:
    'تعذّرت المزامنة حالياً. ستتم مزامنة تغييراتك عند عودة الاتصال.',
  emptyHabitsCta: 'أضف عادتي الأولى',
  emptyStatsHint: 'أنجز عاداتك لمدة 7 أيام لإظهار الاتجاهات.',
  emptyStatsCta: 'الانتقال إلى اليوم',
  emptyBadgesHint: 'واصل الإنجاز لفتح الشارات.',
  errorBoundaryTitle: 'حدث خطأ ما',
  errorBoundaryDesc:
    'تعذّر تحميل هذه الصفحة حالياً. تحقق من اتصالك وأعد التحميل.',
  errorBoundaryReload: 'إعادة التحميل',
  aboutPageDesc:
    'صُمّم Cadence لتتبع العادات بهدوء وسرعة مع مزامنة آمنة ودعم دون اتصال.',
  installAppBtn: 'تثبيت التطبيق',
  installIosBtn: 'التثبيت على iOS',
  installIosTitle: 'التثبيت على iPhone / iPad',
  installIosDesc: 'اضغط على زر المشاركة في Safari ثم اختر «إضافة إلى الشاشة الرئيسية».',
  installCloseBtn: 'إغلاق',
  reminderNotifTitle: 'Cadence — حان وقت عاداتك',
  reminderNotifBodyCount: (count) =>
    count <= 0
      ? 'لقد أنجزت جميع عاداتك اليوم بالفعل!'
      : count === 1
        ? 'لديك عادة واحدة لتسجيلها اليوم'
        : `لديك ${count} عادات لتسجيلها اليوم`,
  reminderActionOpen: 'فتح Cadence',
  reminderNextLabel: (dayLabel, time) => `التذكير القادم: ${dayLabel} الساعة ${time}`,
  reminderTodayLabel: 'اليوم',
  reminderTomorrowLabel: 'غداً',
  reminderBlockedMsg:
    'الإشعارات محظورة. يرجى السماح بها من إعدادات المتصفح.',
  reminderBlockedHint:
    'اضغط على الأيقونة بجانب شريط العنوان (إعدادات الموقع ← الإشعارات ← السماح)، ثم اضغط على إعادة المحاولة.',
  reminderRetryBtn: 'إعادة المحاولة',
  reminderInstallInfo:
    'ثبّت Cadence لتلقي التذكيرات حتى عند إغلاق التطبيق.',
  reminderIosUnsupported:
    'الإشعارات غير مدعومة في هذا الإصدار من نظام iOS.',
  reminderIosInstallGuide:
    'ثبّت Cadence على الشاشة الرئيسية لتفعيل الإشعارات.',
  reminderEnablePermissionBtn: 'السماح بالإشعارات',
  reminderUnsupportedGeneric:
    'هذا المتصفح لا يدعم إشعارات الويب.',
  milestoneToast: (days) => `تم بلوغ هدف: ${days} يوماً متتالياً!`,
  habitDeletedUndo: 'تم حذف العادة',
  undoAction: 'تراجع',
  habitRestoredToast: 'تمت استعادة العادة',
  pickEmojiAria: 'اختر رمزاً تعبيرياً',
  emojiRandomLabel: 'عشوائي',
  sortLabel: 'ترتيب',
  sortCreated: 'ترتيب الإنشاء',
  sortStreak: 'أطول سلسلة',
  sortAlpha: 'أبجدي',
  archiveBtn: 'أرشفة',
  archiveAria: (name) => `أرشفة ${name}`,
  archivedSectionTitle: 'العادات المؤرشفة',
  archivedEmpty: 'لا توجد عادات مؤرشفة.',
  restoreBtn: 'استعادة',
  archivedToast: 'تمت أرشفة العادة',
  restoredToast: 'أُعيدت العادة إلى اليوم',
  exportCsvBtn: 'تصدير CSV',
  csvColHabit: 'عادة',
  csvColDate: 'تاريخ',
  csvColChecked: 'مكتمل',
  weekdayChartTitle: 'نسبة الإنجاز حسب يوم الأسبوع',
  weekdayChartSub: 'متوسط آخر 30 يوماً',
  todaySummaryLabel: (done, total) => `اليوم: ${done}/${total} عادات منجزة`,
  todaySummaryStreak: (days) => `السلسلة الحالية: ${days} أيام`,
  checkAllBtn: 'تحديد الكل',
  checkAllConfirmTitle: 'تحديد الكل لهذا اليوم؟',
  checkAllConfirmDesc: (count) =>
    `هل تريد تحديد ${count} عادة متبقية كمكتملة اليوم؟`,
  checkAllConfirmYes: 'نعم، حدد الكل',
  checkAllDoneToast: (count) => `تم إنجاز ${count} عادة!`,
  errInvalidReminderTime: 'صيغة الوقت غير صالحة (المتوقع HH:MM)',
  errImportTooLarge: 'الملف كبير جداً (الحد الأقصى 512 كيلوبايت)',
  errImportInvalid: 'ملف JSON غير صالح أو متداخل بشكل مفرط',
};

const ZH: AppExtraCopy = {
  ...EN,
  navToday: '今天',
  navStats: '统计',
  navSettings: '设置',
  todaySectionTitle: '今天',
  todayProgressCount: (done, total) => `${done} / ${total} 已完成`,
  confirmPasswordPlaceholder: '确认密码',
  forgotPasswordLink: '忘记密码？',
  resetPasswordSent: (email) => `密码重置邮件已发送至 ${email}。`,
  resetPasswordNeedEmail: '请先输入您的电子邮箱地址。',
  errPasswordMismatch: '两次输入的密码不一致。',
  errInvalidEmailRealtime: '电子邮箱格式无效。',
  errPasswordTooShortRealtime: '密码至少需要 6 个字符。',
  legalAcceptPrefix: '继续即表示您同意我们的',
  legalAcceptAnd: '与',
  termsLabel: '使用条款',
  privacyLabel: '隐私政策',
  legalNoticeLabel: '法律声明',
  legalBackBtn: '返回',
  statsTitle: '统计',
  statsSubtitle: '详细了解您的坚持情况与长期趋势。',
  statsGlobalTitle: '整体概览',
  statTotalCheckins: '总打卡次数',
  statAvgRate: '平均完成率 (30天)',
  statBestDay: '最佳星期',
  statStrongest: '最稳习惯',
  statWeakest: '最弱习惯',
  statNoData: '暂无数据',
  statsRecordsTitle: '个人纪录',
  statsCompareTitle: '习惯对比',
  statsCompareSub: '过去 30 天完成率',
  statsAdvancedProgressTitle: '进阶曲线 (30天 / 90天)',
  statsCorrelationTitle: '关联洞察',
  statsCorrelationDesc: (a, b, pct) =>
    `当您完成「${a}」时，有 ${pct}% 的时间也会完成「${b}」。`,
  statsNoHabits: '请至少添加一个习惯以查看统计。',
  settingsPageTitle: '设置',
  accountSection: '账户',
  accountNameLabel: '名称',
  accountEmailLabel: '邮箱',
  accountProviderLabel: '登录方式',
  providerEmail: '邮箱与密码',
  preferencesSection: '偏好设置',
  languageLabel: '界面语言',
  remindersSection: '提醒',
  remindersDesc: '在您设定的时间发送安静的每日通知。',
  dataSection: '数据',
  dataDesc: '导出、导入或永久删除所有习惯数据。',
  deleteAllBtn: '全部删除',
  deleteAllTitle: '删除所有习惯？',
  deleteAllDesc: '所有习惯、连续天数、纪录与徽章将被永久清除。',
  deleteAllConfirm: '确认全部删除',
  deleteAllSuccess: '所有数据已删除。',
  legalSection: '条款与隐私',
  faqSection: '常见问题',
  aboutSection: '关于',
  aboutVersionLabel: '版本',
  aboutDesc: 'Cadence 是一款简洁、快速且 100% 免费的习惯追踪应用。',
  aboutHomeLink: '返回首页',
  skipToContent: '跳转到主要内容',
  navAria: '主导航',
  errUserDisabled: '该账户已被停用。',
  errFirestoreNetwork: '暂时无法同步，网络恢复后将自动保存您的更改。',
  emptyHabitsCta: '添加我的第一个习惯',
  emptyStatsHint: '连续打卡 7 天即可解锁趋势分析。',
  emptyStatsCta: '前往今天',
  emptyBadgesHint: '继续打卡即可解锁徽章。',
  errorBoundaryTitle: '出现了一些问题',
  errorBoundaryDesc: '暂时无法加载此视图，请检查网络后重新加载页面。',
  errorBoundaryReload: '重新加载',
  aboutPageDesc: 'Cadence 致力于提供简洁、快速、注重隐私的习惯追踪体验。',
  installAppBtn: '安装应用',
  installIosBtn: '在 iOS 上安装',
  installIosTitle: '在 iPhone / iPad 上安装',
  installIosDesc: '在 Safari 中点击“共享”按钮，然后选择“添加到主屏幕”。',
  installCloseBtn: '关闭',
  reminderNotifTitle: 'Cadence — 该完成今天的习惯了',
  reminderNotifBodyCount: (count) =>
    count <= 0
      ? '今天的习惯已全部完成！'
      : count === 1
        ? '你今天还有 1 个习惯待打卡'
        : `你今天还有 ${count} 个习惯待打卡`,
  reminderActionOpen: '打开 Cadence',
  reminderNextLabel: (dayLabel, time) => `下次提醒：${dayLabel} ${time}`,
  reminderTodayLabel: '今天',
  reminderTomorrowLabel: '明天',
  reminderBlockedMsg: '通知已被阻止，请在浏览器设置中允许通知。',
  reminderBlockedHint:
    '点击地址栏左侧图标（网站设置 → 通知 → 允许），然后点击“重试”。',
  reminderRetryBtn: '重试',
  reminderInstallInfo: '安装 Cadence 后，即使关闭应用也能更稳定地接收提醒。',
  reminderIosUnsupported: '当前 iOS 版本不支持 Web 通知。',
  reminderIosInstallGuide: '请将 Cadence 添加到主屏幕以启用通知。',
  reminderEnablePermissionBtn: '允许通知',
  reminderUnsupportedGeneric: '当前浏览器不支持 Web 通知。',
  milestoneToast: (days) => `达成里程碑：连续坚持 ${days} 天！`,
  habitDeletedUndo: '已删除习惯',
  undoAction: '撤销',
  habitRestoredToast: '已恢复习惯',
  pickEmojiAria: '选择表情图标',
  emojiRandomLabel: '随机',
  sortLabel: '排序',
  sortCreated: '创建顺序',
  sortStreak: '最长连续天数',
  sortAlpha: '按名称',
  archiveBtn: '归档',
  archiveAria: (name) => `归档 ${name}`,
  archivedSectionTitle: '已归档习惯',
  archivedEmpty: '暂无已归档习惯。',
  restoreBtn: '恢复',
  archivedToast: '习惯已归档',
  restoredToast: '习惯已恢复到今天',
  exportCsvBtn: '导出 CSV',
  csvColHabit: '习惯',
  csvColDate: '日期',
  csvColChecked: '已完成',
  weekdayChartTitle: '按星期完成率',
  weekdayChartSub: '过去 30 天平均值',
  todaySummaryLabel: (done, total) => `今天：已打卡 ${done}/${total}`,
  todaySummaryStreak: (days) => `当前最长连续：${days} 天`,
  checkAllBtn: '全部打卡',
  checkAllConfirmTitle: '今日全部打卡？',
  checkAllConfirmDesc: (count) =>
    `将今天剩余的 ${count} 个习惯全部标记为已完成？`,
  checkAllConfirmYes: '确认全部打卡',
  checkAllDoneToast: (count) => `已打卡 ${count} 个习惯！`,
  errInvalidReminderTime: '时间格式无效（应为 HH:MM）',
  errImportTooLarge: '文件过大（最大 512 KB）',
  errImportInvalid: 'JSON 文件无效或嵌套过深',
};

const EXTRA_MAP: Record<LangCode, AppExtraCopy> = {
  fr: FR,
  en: EN,
  es: ES,
  de: DE,
  pt: PT,
  it: IT,
  ar: AR,
  zh: ZH,
};

export function getAppExtraCopy(lang: LangCode): AppExtraCopy {
  return EXTRA_MAP[lang] ?? FR;
}
