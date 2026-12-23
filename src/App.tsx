import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type CSSProperties,
  type FormEvent,
} from 'react';
import { flushSync } from 'react-dom';
import {
  Link,
  Navigate,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import { FirebaseError } from 'firebase/app';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  Activity,
  AlertCircle,
  ArrowDownRight,
  ArrowRight,
  ArrowUpDown,
  ArrowUpRight,
  Award,
  BookOpen,
  CalendarCheck,
  Check,
  CheckCheck,
  CheckCircle2,
  CloudRain,
  Droplets,
  Eye,
  EyeOff,
  Flame,
  Globe,
  Mail,
  Medal,
  Plus,
  Repeat,
  Rocket,
  Smartphone,
  Sparkles,
  Swords,
  Tag,
  Target,
  TrendingUp,
  Trophy,
  WifiOff,
} from 'lucide-react';
import { trackEvent } from './analytics';
import { AnimatedAccordion } from './components/AnimatedAccordion';
import { BrandLogo } from './components/BrandLogo';
import {
  LifeScoreCard,
  PeriodLineChart,
  ProgressRing,
  type PeriodDays,
  type PeriodPoint,
} from './components/Charts';
import { ConfettiCanvas } from './components/ConfettiCanvas';
import { HabitCard } from './components/HabitCard';
import {
  emojiToLucideIconName,
  HabitIcon,
  pickRandomHabitIconName,
} from './components/HabitIcon';
import { LandingPage } from './components/LandingPage';
import { LegalPage } from './components/LegalPage';
import {
  DeleteModal,
  ImportModal,
  ShareModal,
} from './components/Modals';
import {
  DesktopNavBar,
  MobileNavBar,
  MobilePageProgress,
} from './components/NavBar';
import { RecurrencePicker } from './components/RecurrencePicker';
import { ShakeWrapper } from './components/ShakeWrapper';
import { HabitsSkeleton, PageSkeleton } from './components/Skeletons';
import { TextScramble } from './components/TextScramble';
import { getDailyQuote } from './data/quotes';

const StatsPage = lazy(() => import('./components/StatsPage'));
const SettingsPage = lazy(() => import('./components/SettingsPage'));
const HabitDetailPage = lazy(() => import('./components/HabitDetailPage'));
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from './firebase';
import { useHabits } from './hooks/useHabits';
import { useNumberTicker } from './hooks/useNumberTicker';
import { useReminder } from './hooks/useReminder';
import { useSpotlight } from './hooks/useSpotlight';
import {
  APP_SWIPE_ROUTES,
  useSwipeNavigation,
  type AppSwipeRoute,
  type SwipeDirection,
} from './hooks/useSwipeNavigation';
import {
  detectLanguage,
  I18N,
  LANG_OPTIONS,
  type LangCode,
  type Translations,
} from './i18n';
import { getAppExtraCopy } from './i18nApp';
import { getMarketingCopy } from './i18nMarketing';
import type {
  BadgeId,
  Habit,
  HabitMeta,
  ParsedImportHabit,
  PendingChallengeInvite,
  Recurrence,
  ReminderPref,
  UserSyncState,
} from './types';
import {
  canFreezeYesterday,
  computeInsights,
  computeLifeScore,
  computeRecurrenceProgress,
  computeStreak,
  createDefaultSyncState,
  DATE_KEY_PATTERN,
  daysBetween,
  evaluateBadges,
  formatRecurrenceLabel,
  getHabitRecurrence,
  isHabitDoneOn,
  isHabitDueForReminder,
  localDateKey,
  MAX_CATEGORY_LENGTH,
  MAX_FREEZES,
  MAX_IMPORT_FILE_BYTES,
  normalizeHabitCategory,
  normalizeRecurrence,
  REMINDER_TIME_PATTERN,
  sanitizeControlChars,
  sanitizeHabitNotes,
  shiftedDate,
  todayKey,
  validateImportPayload,
} from './utils/habits';
import { HAPTIC_PATTERNS, triggerHaptic } from './utils/haptics';
import { migrateLocalStorageToFirestore } from './utils/migrateLocalStorage';

// Validation constants synchronized verbatim with firebase-blueprint.json
const HABIT_NAME_MIN = 1;
const HABIT_NAME_MAX = 40;
const HABIT_COLLECTION = 'habits';
const USERS_COLLECTION = 'users';
const HABIT_QUERY_LIMIT = 50;
const MAX_SYNC_HABIT_META = 100;
const MAX_SYNC_BADGES = 20;
const LANG_STORAGE_KEY = 'cadenceLang';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type HabitSortMode = 'created' | 'streak' | 'alpha';

function getSortStorageKey(uid: string): string {
  return `cadenceSort:${uid}`;
}

function escapeCsvCell(value: string): string {
  let safe = String(value).replace(
    /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g,
    '',
  );
  // Neutralise l'injection de formules CSV/Excel (=, +, -, @, tabulation, retour chariot)
  if (/^[=+\-@\t\r]/.test(safe)) {
    safe = `'${safe}`;
  }
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

const MILESTONE_STREAKS = new Set([7, 30, 100]);

const GREETING_PREFIX: Record<LangCode, string> = {
  fr: 'Bonjour',
  en: 'Hello',
  es: 'Hola',
  de: 'Hallo',
  pt: 'Olá',
  it: 'Ciao',
  ar: 'مرحباً',
  zh: '你好',
};

function BadgeCountTicker({ count, total }: { count: number; total: number }) {
  const animated = useNumberTicker(count, 600);
  return (
    <span className="text-[12px] font-medium text-white/45 tabular-nums">
      {animated}/{total}
    </span>
  );
}

function BadgeCard({
  id,
  active,
  index,
  name,
  desc,
}: {
  id: BadgeId;
  active: boolean;
  index: number;
  name: string;
  desc: string;
}) {
  const spotlight = useSpotlight<HTMLDivElement>();
  return (
    <div
      onMouseMove={spotlight.onMouseMove}
      className={`stagger-item spotlight-card p-3 rounded-[14px] border text-start ${
        active
          ? 'bg-[#060d16] border-[var(--accent-mint)]/35'
          : 'bg-[#060d16]/50 border-white/[0.06] opacity-55'
      }`}
      style={{ '--index': index < 8 ? index : 0 } as CSSProperties}
    >
      <div className="flex items-center justify-between mb-2">
        <span className={active ? 'text-[var(--accent-mint)]' : 'text-white/45'}>
          <BadgeIcon id={id} className="w-4 h-4" />
        </span>
      </div>
      <div className="text-[13px] font-semibold text-[#f8fafc] truncate">
        {name}
      </div>
      <div className="text-[11px] text-white/48 truncate mt-0.5">{desc}</div>
    </div>
  );
}

const MOCKUP_BARS = [38, 62, 48, 78, 68, 92, 74];

interface DaySlot {
  key: string;
  label: string;
  fullLabel: string;
  isToday: boolean;
}

function getLastNDays(
  count: number,
  lang: LangCode,
  weekShort: string[],
): DaySlot[] {
  const formatter = new Intl.DateTimeFormat(lang, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
  const out: DaySlot[] = [];
  for (let i = count - 1; i >= 0; i -= 1) {
    const d = shiftedDate(-i);
    out.push({
      key: localDateKey(d),
      label: weekShort[d.getDay()],
      fullLabel: formatter.format(d),
      isToday: i === 0,
    });
  }
  return out;
}

function normalizeSyncState(raw: unknown): UserSyncState {
  const defaults = createDefaultSyncState();
  if (!raw || typeof raw !== 'object') {
    return defaults;
  }
  const obj = raw as Record<string, unknown>;
  const rem =
    obj.reminder && typeof obj.reminder === 'object'
      ? (obj.reminder as Record<string, unknown>)
      : null;
  const timeStr =
    rem && typeof rem.time === 'string' && REMINDER_TIME_PATTERN.test(rem.time)
      ? rem.time
      : '09:00';
  const reminder: ReminderPref = {
    enabled: Boolean(rem?.enabled),
    time: timeStr,
    ...(rem && typeof rem.lastNotifiedDate === 'string'
      ? { lastNotifiedDate: rem.lastNotifiedDate.slice(0, 10) }
      : {}),
  };
  return {
    habitMeta:
      obj.habitMeta && typeof obj.habitMeta === 'object'
        ? (obj.habitMeta as Record<string, HabitMeta>)
        : {},
    unlockedBadges: Array.isArray(obj.unlockedBadges)
      ? obj.unlockedBadges
          .filter((x): x is string => typeof x === 'string')
          .slice(0, MAX_SYNC_BADGES)
      : [],
    totalCreatedCount:
      typeof obj.totalCreatedCount === 'number' &&
      Number.isFinite(obj.totalCreatedCount)
        ? Math.max(0, Math.min(10000, Math.floor(obj.totalCreatedCount)))
        : 0,
    reminder,
  };
}

function sanitizeSyncStateForWrite(state: UserSyncState): UserSyncState {
  const entries = Object.entries(state.habitMeta).slice(0, MAX_SYNC_HABIT_META);
  const habitMeta: Record<string, HabitMeta> = {};
  for (const [key, val] of entries) {
    if (!val || typeof val !== 'object') continue;
    const cleanCategory = normalizeHabitCategory(val.category);
    const cleanRecurrence = normalizeRecurrence(val.recurrence, val.weeklyTarget);
    const cleanNotes = sanitizeHabitNotes(val.notes).trim();
    habitMeta[key] = {
      freezes: Math.max(0, Math.min(MAX_FREEZES, Math.floor(val.freezes ?? 0))),
      freezeMilestoneStreak: Math.max(
        0,
        Math.floor(val.freezeMilestoneStreak ?? 0),
      ),
      protectedDates:
        val.protectedDates && typeof val.protectedDates === 'object'
          ? val.protectedDates
          : {},
      bestStreak: Math.max(0, Math.floor(val.bestStreak ?? 0)),
      ...(val.challenge ? { challenge: val.challenge } : {}),
      ...(val.archived ? { archived: true } : {}),
      ...(cleanCategory ? { category: cleanCategory } : {}),
      ...(cleanRecurrence.type !== 'daily'
        ? { recurrence: cleanRecurrence }
        : {}),
      ...(cleanNotes ? { notes: cleanNotes } : {}),
    };
  }
  const time =
    typeof state.reminder.time === 'string' &&
    REMINDER_TIME_PATTERN.test(state.reminder.time)
      ? state.reminder.time
      : '09:00';
  const reminder: ReminderPref = {
    enabled: Boolean(state.reminder.enabled),
    time,
    ...(state.reminder.lastNotifiedDate
      ? { lastNotifiedDate: state.reminder.lastNotifiedDate.slice(0, 10) }
      : {}),
  };
  return {
    habitMeta,
    unlockedBadges: state.unlockedBadges
      .filter((x): x is string => typeof x === 'string')
      .slice(0, MAX_SYNC_BADGES),
    totalCreatedCount: Math.max(
      0,
      Math.min(10000, Math.floor(state.totalCreatedCount)),
    ),
    reminder,
  };
}

function parseChallengeInvite(): PendingChallengeInvite | null {
  try {
    const params = new URLSearchParams(window.location.search);
    const rawChallengeId = params.get('challenge');
    if (!rawChallengeId || !/^[a-zA-Z0-9_-]{1,64}$/.test(rawChallengeId)) {
      return null;
    }
    return {
      challengeId: rawChallengeId,
      fromName: sanitizeControlChars(params.get('from') || 'Un ami', 40) || 'Un ami',
      habitName: sanitizeControlChars(params.get('name') || 'Défi 7 jours', 40) || 'Défi 7 jours',
      emoji: emojiToLucideIconName(sanitizeControlChars(params.get('emoji') || '', 24)),
    };
  } catch {
    return null;
  }
}

function mapAuthError(
  error: unknown,
  t: Translations,
  extra: { errUserDisabled: string },
): string {
  if (!(error instanceof FirebaseError)) return t.errAuthGeneric;
  switch (error.code) {
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return '';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return t.errInvalidCreds;
    case 'auth/email-already-in-use':
      return t.errEmailInUse;
    case 'auth/invalid-email':
      return t.errInvalidEmail;
    case 'auth/weak-password':
      return t.errWeakPassword;
    case 'auth/user-disabled':
      return extra.errUserDisabled;
    case 'auth/operation-not-allowed':
      return t.errEmailDisabled;
    case 'auth/too-many-requests':
      return t.errTooManyRequests;
    case 'auth/network-request-failed':
      return t.errNetwork;
    default:
      return t.errAuthGeneric;
  }
}

function loadInitialLang(): LangCode {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY) as LangCode | null;
    if (saved && I18N[saved]) return saved;
  } catch {
    // ignore storage errors
  }
  return detectLanguage();
}

function Wordmark({ size = 'md' }: { size?: 'md' | 'hero' }) {
  return <BrandLogo size={size} />;
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

function BadgeIcon({ id, className }: { id: BadgeId; className?: string }) {
  const cls = className ?? 'w-4 h-4';
  switch (id) {
    case 'first_step':
      return <Sparkles className={cls} strokeWidth={1.5} aria-hidden="true" />;
    case 'solid_week':
      return <Medal className={cls} strokeWidth={1.5} aria-hidden="true" />;
    case 'iron_month':
      return <Award className={cls} strokeWidth={1.5} aria-hidden="true" />;
    case 'centurion':
      return <Trophy className={cls} strokeWidth={1.5} aria-hidden="true" />;
    case 'perfectionist':
      return <Target className={cls} strokeWidth={1.5} aria-hidden="true" />;
    case 'regular_30':
      return (
        <CalendarCheck className={cls} strokeWidth={1.5} aria-hidden="true" />
      );
    case 'launcher_10':
      return <Rocket className={cls} strokeWidth={1.5} aria-hidden="true" />;
  }
}

function InsightIcon({ icon }: { icon: string }) {
  switch (icon) {
    case 'best_day':
      return (
        <TrendingUp
          className="w-4 h-4 text-[#5eb3f6]"
          strokeWidth={1.5}
          aria-hidden="true"
        />
      );
    case 'worst_day':
      return (
        <CloudRain
          className="w-4 h-4 text-white/55"
          strokeWidth={1.5}
          aria-hidden="true"
        />
      );
    case 'trend_up':
      return (
        <ArrowUpRight
          className="w-4 h-4 text-[#5eb3f6]"
          strokeWidth={1.5}
          aria-hidden="true"
        />
      );
    case 'trend_down':
      return (
        <ArrowDownRight
          className="w-4 h-4 text-white/55"
          strokeWidth={1.5}
          aria-hidden="true"
        />
      );
    default:
      return (
        <HabitIcon
          emoji={icon}
          className="w-4 h-4 text-[#5eb3f6]"
        />
      );
  }
}

function LanguageDropdown({
  lang,
  ariaLabel,
  open,
  onToggle,
  onSelect,
}: {
  lang: LangCode;
  ariaLabel: string;
  open: boolean;
  onToggle: () => void;
  onSelect: (next: LangCode) => void;
}) {
  return (
    <div className="relative">
      <button
        type="button"
        onClick={onToggle}
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-haspopup="menu"
        className="btn-icon"
      >
        <Globe className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
      </button>

      {open && (
        <div
          role="menu"
          className="modal-panel animate-modal-in absolute end-0 top-10 z-40 w-[160px] p-1.5"
        >
          {LANG_OPTIONS.map((opt) => {
            const active = opt.code === lang;
            return (
              <button
                key={opt.code}
                type="button"
                role="menuitem"
                onClick={() => onSelect(opt.code)}
                className={`w-full flex items-center justify-between px-2.5 py-2 rounded-[10px] text-[13px] transition-colors ${
                  active
                    ? 'bg-white/[0.08] text-[#f8fafc] font-medium'
                    : 'text-white/65 hover:bg-white/[0.05] hover:text-white'
                }`}
              >
                <span>{opt.native}</span>
                <span className="text-[11px] font-medium uppercase tracking-[0.05em] text-white/40">
                  {opt.label}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [lang, setLang] = useState<LangCode>(loadInitialLang);
  const t = I18N[lang] ?? I18N.fr;

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  // Auth form state
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [emailTouched, setEmailTouched] = useState(false);
  const [passwordTouched, setPasswordTouched] = useState(false);
  const [confirmTouched, setConfirmTouched] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [resetMsg, setResetMsg] = useState('');
  const [verificationMsg, setVerificationMsg] = useState('');

  // React Router navigation
  const location = useLocation();
  const navigate = useNavigate();
  const pathname = location.pathname;

  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );
  const marketingCopy = useMemo(() => getMarketingCopy(lang), [lang]);
  const extra = useMemo(() => getAppExtraCopy(lang), [lang]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);

  // Suivi en temps réel de l'état de connexion réseau (mode hors ligne)
  useEffect(() => {
    const goOnline = () => setIsOnline(true);
    const goOffline = () => setIsOnline(false);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  // Toast queue (supporte un bouton d'action optionnel, ex: Annuler)
  const [toastState, setToastState] = useState<{
    message: string;
    tone?: 'default' | 'warning' | 'success';
    actionLabel?: string;
    onAction?: () => void;
  } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback(
    (
      message: string,
      opts?: {
        duration?: number;
        tone?: 'default' | 'warning' | 'success';
        actionLabel?: string;
        onAction?: () => void;
      },
    ) => {
      setToastState({
        message,
        tone: opts?.tone ?? 'default',
        actionLabel: opts?.actionLabel,
        onAction: opts?.onAction,
      });
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = window.setTimeout(
        () => setToastState(null),
        opts?.duration ?? 3000,
      );
    },
    [],
  );

  const handleHabitsNetworkError = useCallback(() => {
    showToast(extra.errFirestoreNetwork, { tone: 'warning' });
  }, [extra.errFirestoreNetwork, showToast]);

  // Hook temps réel Firestore : habitudes synchronisées hors ligne
  const {
    rawHabits,
    habitsLoaded,
    createHabit,
    renameHabit,
    toggleHabitDate,
    removeHabit,
    restoreHabit,
  } = useHabits(user, authReady, handleHabitsNetworkError);

  const [syncLoaded, setSyncLoaded] = useState(false);
  const [userStore, setUserStore] = useState<UserSyncState>(
    createDefaultSyncState,
  );
  const userStoreRef = useRef(userStore);
  userStoreRef.current = userStore;
  const syncSaveTimerRef = useRef<number | null>(null);
  const migratedUidRef = useRef<string | null>(null);

  const [periodDays, setPeriodDays] = useState<PeriodDays>(7);
  const [newHabitName, setNewHabitName] = useState('');
  const [newHabitRecurrence, setNewHabitRecurrence] = useState<Recurrence>({
    type: 'daily',
  });
  const [showCreateRecurrence, setShowCreateRecurrence] = useState(false);
  const [newHabitCategory, setNewHabitCategory] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [sortMode, setSortMode] = useState<HabitSortMode>('created');
  const [confettiTrigger, setConfettiTrigger] = useState(0);
  const [confirmCheckAll, setConfirmCheckAll] = useState(false);
  const [isCheckingAll, setIsCheckingAll] = useState(false);
  const [reminderTimeError, setReminderTimeError] = useState('');
  const [appError, setAppError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);
  const [exitingHabitId, setExitingHabitId] = useState<string | null>(null);
  const recentlyAddedTimerRef = useRef<number | null>(null);

  // États booléens locaux pour ShakeWrapper (auto-reset après 500ms, jamais au montage)
  const [authShakeError, setAuthShakeError] = useState(false);
  const [addHabitShakeError, setAddHabitShakeError] = useState(false);
  const [importShakeError, setImportShakeError] = useState(false);
  const shakeTimersRef = useRef<Record<string, number | undefined>>({});
  const habitInputRef = useRef<HTMLInputElement | null>(null);

  const triggerShake = useCallback(
    (key: 'auth' | 'habit' | 'import', setter: (v: boolean) => void) => {
      triggerHaptic(HAPTIC_PATTERNS.error);
      const prevTimer = shakeTimersRef.current[key];
      if (prevTimer) window.clearTimeout(prevTimer);
      setter(true);
      shakeTimersRef.current[key] = window.setTimeout(() => {
        setter(false);
      }, 500);
    },
    [],
  );

  useEffect(() => {
    const timers = shakeTimersRef.current;
    return () => {
      Object.values(timers).forEach((id) => {
        if (id) window.clearTimeout(id);
      });
      if (recentlyAddedTimerRef.current) {
        window.clearTimeout(recentlyAddedTimerRef.current);
      }
    };
  }, []);

  // Header menus
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const menuContainerRef = useRef<HTMLDivElement | null>(null);
  const insightsSpotlight = useSpotlight<HTMLElement>();
  const badgesSpotlight = useSpotlight<HTMLElement>();

  // Modals & invites
  const [pendingDelete, setPendingDelete] = useState<Habit | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isDeletingAll, setIsDeletingAll] = useState(false);
  const [shareTarget, setShareTarget] = useState<Habit | null>(null);
  const [importPending, setImportPending] = useState<
    ParsedImportHabit[] | null
  >(null);
  const [isImporting, setIsImporting] = useState(false);
  const [challengeInvite, setChallengeInvite] =
    useState<PendingChallengeInvite | null>(parseChallengeInvite);
  const importInputRef = useRef<HTMLInputElement | null>(null);
  const mainContentRef = useRef<HTMLDivElement | null>(null);

  // Transitions de page fluides (Meta-style + View Transitions API + fallback CSS)
  const [pageTransitionClass, setPageTransitionClass] =
    useState<string>('page-transition');
  const prevPathRef = useRef(pathname);
  const handledTransitionRef = useRef(false);

  const navigateWithTransition = useCallback(
    (
      to: AppSwipeRoute,
      source: 'tab' | 'swipe' | 'link',
      swipeDir?: SwipeDirection,
    ) => {
      if (to === pathname) return;

      const reduced =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const isRtl =
        typeof document !== 'undefined' &&
        document.documentElement.dir === 'rtl';
      const fromIdx = APP_SWIPE_ROUTES.indexOf(pathname as AppSwipeRoute);
      const toIdx = APP_SWIPE_ROUTES.indexOf(to);

      let vtDir:
        | 'forward'
        | 'backward'
        | 'swipe-forward'
        | 'swipe-backward'
        | 'tab' = 'tab';
      let fallbackClass = 'page-transition-tab';

      if (source === 'swipe' && swipeDir) {
        const visualFromRight = isRtl
          ? swipeDir === 'prev'
          : swipeDir === 'next';
        vtDir = visualFromRight ? 'swipe-forward' : 'swipe-backward';
        fallbackClass = visualFromRight
          ? 'page-swipe-from-right'
          : 'page-swipe-from-left';
      } else {
        const isForward =
          to !== '/app' && (fromIdx === -1 || toIdx > fromIdx);
        const visualFromRight = isRtl ? !isForward : isForward;
        vtDir = visualFromRight ? 'forward' : 'backward';
        if (to === '/app') {
          fallbackClass = isRtl
            ? 'page-transition-from-right'
            : 'page-transition-from-left';
        } else if (to === '/stats' || to === '/settings') {
          fallbackClass = visualFromRight
            ? 'page-transition-from-right'
            : 'page-transition-from-left';
        }
      }

      handledTransitionRef.current = true;

      const docWithVt = document as Document & {
        startViewTransition?: (cb: () => void) => { finished: Promise<void> };
      };

      if (!reduced && typeof docWithVt.startViewTransition === 'function') {
        try {
          document.documentElement.dataset.navDir = vtDir;
          setPageTransitionClass('page-transition-none');
          const transition = docWithVt.startViewTransition(() => {
            flushSync(() => {
              navigate(to);
            });
          });
          void transition.finished.finally(() => {
            delete document.documentElement.dataset.navDir;
          });
          return;
        } catch {
          delete document.documentElement.dataset.navDir;
        }
      }

      setPageTransitionClass(fallbackClass);
      navigate(to);
    },
    [navigate, pathname],
  );

  // Fallback directionnel pour la navigation via historique navigateur ou <Link>
  useEffect(() => {
    const prev = prevPathRef.current;
    prevPathRef.current = pathname;
    if (prev === pathname) return;
    if (handledTransitionRef.current) {
      handledTransitionRef.current = false;
      return;
    }
    const isRtl =
      typeof document !== 'undefined' &&
      document.documentElement.dir === 'rtl';
    const fromIdx = APP_SWIPE_ROUTES.indexOf(prev as AppSwipeRoute);
    const toIdx = APP_SWIPE_ROUTES.indexOf(pathname as AppSwipeRoute);
    if (fromIdx !== -1 && toIdx !== -1) {
      const isForward = toIdx > fromIdx;
      const visualFromRight = isRtl ? !isForward : isForward;
      setPageTransitionClass(
        visualFromRight
          ? 'page-transition-from-right'
          : 'page-transition-from-left',
      );
    } else {
      setPageTransitionClass('page-transition');
    }
  }, [pathname]);

  const swipeNav = useSwipeNavigation<HTMLDivElement>({
    currentPath: pathname,
    enabled:
      Boolean(user && user.emailVerified) &&
      !pendingDelete &&
      !shareTarget &&
      !importPending &&
      !confirmCheckAll,
    onNavigate: (nextPath, direction) =>
      navigateWithTransition(nextPath, 'swipe', direction),
  });

  const attachMainContentRef = useCallback(
    (node: HTMLDivElement | null) => {
      mainContentRef.current = node;
      swipeNav.ref(node);
    },
    [swipeNav.ref],
  );

  const last7Days = useMemo(
    () => getLastNDays(7, lang, t.weekShort),
    [lang, t.weekShort],
  );
  const periodSlots = useMemo(
    () => getLastNDays(periodDays, lang, t.weekShort),
    [periodDays, lang, t.weekShort],
  );
  const today = todayKey();

  // Persist habit metadata to Firestore /users/{uid}/sync/state
  const scheduleSyncWrite = useCallback(
    (uid: string, nextState: UserSyncState) => {
      if (syncSaveTimerRef.current) {
        window.clearTimeout(syncSaveTimerRef.current);
      }
      syncSaveTimerRef.current = window.setTimeout(async () => {
        const clean = sanitizeSyncStateForWrite(nextState);
        const path = `${USERS_COLLECTION}/${uid}/sync/state`;
        try {
          await setDoc(doc(db, USERS_COLLECTION, uid, 'sync', 'state'), {
            ownerId: uid,
            habitMeta: clean.habitMeta,
            unlockedBadges: clean.unlockedBadges,
            totalCreatedCount: clean.totalCreatedCount,
            reminder: clean.reminder,
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, path);
        }
      }, 400);
    },
    [],
  );

  const persistStore = useCallback(
    (updater: (prev: UserSyncState) => UserSyncState) => {
      setUserStore((prev) => {
        const next = updater(prev);
        if (user && user.emailVerified) {
          scheduleSyncWrite(user.uid, {
            habitMeta: next.habitMeta,
            unlockedBadges: next.unlockedBadges,
            totalCreatedCount: next.totalCreatedCount,
            reminder: next.reminder,
          });
        }
        return next;
      });
    },
    [user, scheduleSyncWrite],
  );

  // Sync document language and RTL direction for Arabic
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  // Reset mobile internal scroll container when switching between /app, /stats, /settings
  useEffect(() => {
    if (mainContentRef.current) {
      mainContentRef.current.scrollTop = 0;
    }
  }, [pathname]);

  // Close header dropdowns on outside click
  useEffect(() => {
    if (!langMenuOpen) return;
    const onPointerDown = (event: MouseEvent) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(event.target as Node)
      ) {
        setLangMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [langMenuOpen]);

  // Charge la préférence de tri propre à l'utilisateur depuis localStorage
  useEffect(() => {
    if (!user) {
      setSortMode('created');
      return;
    }
    try {
      const saved = localStorage.getItem(getSortStorageKey(user.uid));
      if (saved === 'created' || saved === 'streak' || saved === 'alpha') {
        setSortMode(saved);
      }
    } catch {
      // ignore storage errors
    }
  }, [user]);

  // Combine Firestore habit docs with enriched SaaS metadata
  const habits = useMemo<Habit[]>(() => {
    return rawHabits.map((raw) => {
      const meta: HabitMeta = userStore.habitMeta[raw.id] ?? {
        freezes: 0,
        freezeMilestoneStreak: 0,
        protectedDates: {},
        bestStreak: 0,
      };
      const cleanCategory = normalizeHabitCategory(meta.category);
      const cleanRecurrence = normalizeRecurrence(meta.recurrence, meta.weeklyTarget);
      const cleanNotes = sanitizeHabitNotes(meta.notes);
      return {
        ...raw,
        freezes: meta.freezes,
        freezeMilestoneStreak: meta.freezeMilestoneStreak,
        protectedDates: meta.protectedDates ?? {},
        bestStreak: meta.bestStreak,
        challenge: meta.challenge,
        archived: Boolean(meta.archived),
        ...(cleanCategory ? { category: cleanCategory } : {}),
        ...(cleanRecurrence.type !== 'daily'
          ? { recurrence: cleanRecurrence }
          : {}),
        ...(cleanNotes ? { notes: cleanNotes } : {}),
      };
    });
  }, [rawHabits, userStore.habitMeta]);

  const activeHabits = useMemo(
    () => habits.filter((h) => !h.archived),
    [habits],
  );
  const archivedHabits = useMemo(
    () => habits.filter((h) => Boolean(h.archived)),
    [habits],
  );

  // Sync Personal Bests, automatic Freeze grants (+1 per 7d streak), Challenge completion & Badges
  useEffect(() => {
    if (!user || !habitsLoaded || !syncLoaded || habits.length === 0) return;

    const current = userStoreRef.current;
    let changed = false;
    const nextMeta: Record<string, HabitMeta> = { ...current.habitMeta };

    habits.forEach((h) => {
      const streak = computeStreak(h);
      const prevMeta: HabitMeta = nextMeta[h.id] ?? {
        freezes: 0,
        freezeMilestoneStreak: 0,
        protectedDates: {},
        bestStreak: 0,
      };
      let updated: HabitMeta = prevMeta;

      if (streak > prevMeta.bestStreak) {
        updated = { ...updated, bestStreak: streak };
        changed = true;
      }

      const milestone = Math.floor(streak / 7) * 7;
      if (milestone >= 7 && milestone > prevMeta.freezeMilestoneStreak) {
        const earned = Math.min(
          MAX_FREEZES,
          prevMeta.freezes +
            Math.floor((milestone - prevMeta.freezeMilestoneStreak) / 7),
        );
        updated = {
          ...updated,
          freezes: earned,
          freezeMilestoneStreak: milestone,
        };
        changed = true;
      }

      if (prevMeta.challenge && !prevMeta.challenge.finished) {
        const elapsed = daysBetween(prevMeta.challenge.startDate, today);
        if (elapsed >= prevMeta.challenge.daysTotal) {
          let heldDays = 0;
          for (let j = 0; j < prevMeta.challenge.daysTotal; j += 1) {
            const [sy, sm, sd] = prevMeta.challenge.startDate
              .split('-')
              .map(Number);
            const d = new Date(sy, sm - 1, sd + j, 12, 0, 0, 0);
            if (isHabitDoneOn(h, localDateKey(d))) heldDays += 1;
          }
          updated = {
            ...updated,
            challenge: { ...prevMeta.challenge, finished: true },
          };
          changed = true;
          showToast(
            t.challengeFinished(heldDays, prevMeta.challenge.daysTotal),
          );
        }
      }

      nextMeta[h.id] = updated;
    });

    const { newlyUnlocked } = evaluateBadges(
      habits,
      current.totalCreatedCount,
      current.unlockedBadges,
    );

    if (changed || newlyUnlocked.length > 0) {
      const nextBadges =
        newlyUnlocked.length > 0
          ? [...current.unlockedBadges, ...newlyUnlocked]
          : current.unlockedBadges;
      const nextStore: UserSyncState = {
        ...current,
        habitMeta: nextMeta,
        unlockedBadges: nextBadges,
      };
      setUserStore(nextStore);
      if (syncLoaded && user.emailVerified) {
        scheduleSyncWrite(user.uid, {
          habitMeta: nextMeta,
          unlockedBadges: nextBadges,
          totalCreatedCount: current.totalCreatedCount,
          reminder: current.reminder,
        });
      }

      newlyUnlocked.forEach((badgeId) => {
        trackEvent('badge_unlocked', { badgeId });
        triggerHaptic(HAPTIC_PATTERNS.badge);
        const label = t.badgeNames[badgeId as keyof typeof t.badgeNames];
        if (label) showToast(t.badgeUnlockedToast(label));
      });
    }
  }, [habits, habitsLoaded, syncLoaded, today, user, scheduleSyncWrite, showToast, t]);

  const uncheckedTodayCount = useMemo(
    () => activeHabits.filter((h) => isHabitDueForReminder(h, today)).length,
    [activeHabits, today],
  );

  const handleReminderNotified = useCallback(
    (dateKey: string) => {
      persistStore((prev) => ({
        ...prev,
        reminder: { ...prev.reminder, lastNotifiedDate: dateKey },
      }));
    },
    [persistStore],
  );

  // Daily reminder notification scheduler via local timer + Service Worker
  const reminderApi = useReminder({
    enabled: userStore.reminder.enabled,
    time: userStore.reminder.time,
    lastNotifiedDate: userStore.reminder.lastNotifiedDate,
    active: Boolean(user && user.emailVerified),
    uncheckedCount: uncheckedTodayCount,
    title: extra.reminderNotifTitle,
    formatBody: extra.reminderNotifBodyCount,
    actionTitle: extra.reminderActionOpen,
    todayLabel: extra.reminderTodayLabel,
    tomorrowLabel: extra.reminderTomorrowLabel,
    formatNextLabel: extra.reminderNextLabel,
    onNotified: handleReminderNotified,
    onToast: showToast,
  });

  // Observe Firebase Authentication state (transition synchrone pour afficher NavBar dès la 1re frame)
  const applyUserTransition = (nextUser: User | null) => {
    setUser(nextUser);
    setAuthReady(true);
    setLangMenuOpen(false);
    if (nextUser) {
      setSyncLoaded(false);
    } else {
      setSyncLoaded(false);
      migratedUidRef.current = null;
      setPendingDelete(null);
      setShareTarget(null);
      setImportPending(null);
      setPeriodDays(7);
      setUserStore(createDefaultSyncState());
      setAppError('');
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      applyUserTransition(nextUser);
    });
    return unsubscribe;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Migration unique des anciennes métadonnées localStorage vers Firestore au login
  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) return;
    if (migratedUidRef.current === user.uid) return;
    migratedUidRef.current = user.uid;
    void migrateLocalStorageToFirestore(user, lang).then((res) => {
      if (res.migrated) {
        showToast(marketingCopy.migratedToast);
      }
    });
  }, [authReady, user, lang, marketingCopy.migratedToast, showToast]);

  // Close open modals/menus with Escape
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (pendingDelete && !isDeleting) setPendingDelete(null);
        if (shareTarget) setShareTarget(null);
        if (importPending && !isImporting) setImportPending(null);
        setLangMenuOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [pendingDelete, shareTarget, importPending, isDeleting, isImporting]);

  const handleLanguageChange = (next: LangCode) => {
    setLang(next);
    setAuthError('');
    setLangMenuOpen(false);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
  };

  // Auth handlers
  async function handleGoogleLogin() {
    setAuthError('');
    setAuthBusy(true);
    try {
      await signInWithPopup(auth, googleProvider);
      trackEvent('login', { provider: 'google' });
    } catch (error) {
      const msg = mapAuthError(error, t, extra);
      if (msg) setAuthError(msg);
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleEmailSubmit(event: FormEvent) {
    event.preventDefault();
    const cleanEmail = email.trim();
    setEmailTouched(true);
    setPasswordTouched(true);
    if (authMode === 'signup') setConfirmTouched(true);
    setResetMsg('');

    if (!EMAIL_REGEX.test(cleanEmail)) {
      setAuthError(extra.errInvalidEmailRealtime);
      triggerShake('auth', setAuthShakeError);
      return;
    }

    if (password.length < 6) {
      setAuthError(extra.errPasswordTooShortRealtime);
      triggerShake('auth', setAuthShakeError);
      return;
    }

    if (authMode === 'signup' && password !== confirmPassword) {
      setAuthError(extra.errPasswordMismatch);
      triggerShake('auth', setAuthShakeError);
      return;
    }

    setAuthError('');
    setAuthBusy(true);
    try {
      if (authMode === 'login') {
        await signInWithEmailAndPassword(auth, cleanEmail, password);
        trackEvent('login', { provider: 'email' });
      } else {
        const cred = await createUserWithEmailAndPassword(
          auth,
          cleanEmail,
          password,
        );
        trackEvent('signup', { provider: 'email' });
        await sendEmailVerification(cred.user);
        setVerificationMsg(t.verifySentMsg);
      }
      setPassword('');
      setConfirmPassword('');
    } catch (error) {
      setAuthError(mapAuthError(error, t, extra));
      triggerShake('auth', setAuthShakeError);
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleForgotPassword() {
    const cleanEmail = email.trim();
    setResetMsg('');
    if (!EMAIL_REGEX.test(cleanEmail)) {
      setAuthError(extra.resetPasswordNeedEmail);
      setEmailTouched(true);
      triggerShake('auth', setAuthShakeError);
      return;
    }
    setAuthError('');
    setAuthBusy(true);
    try {
      await sendPasswordResetEmail(auth, cleanEmail);
      setResetMsg(extra.resetPasswordSent(cleanEmail));
    } catch (error) {
      setAuthError(mapAuthError(error, t, extra));
      triggerShake('auth', setAuthShakeError);
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleResendVerification() {
    if (!user) return;
    setVerificationMsg('');
    try {
      await sendEmailVerification(user);
      setVerificationMsg(t.verifyResentMsg);
    } catch {
      setVerificationMsg(t.verifyWaitMsg);
    }
  }

  async function handleCheckVerified() {
    if (!user) return;
    setVerificationMsg('');
    try {
      await user.reload();
      await user.getIdToken(true);
      if (auth.currentUser?.emailVerified) {
        applyUserTransition(auth.currentUser);
      } else {
        setVerificationMsg(t.verifyNotYetMsg);
      }
    } catch {
      setVerificationMsg(t.verifyErrorMsg);
    }
  }

  async function handleLogout() {
    await signOut(auth);
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setShowPassword(false);
    setShowConfirmPassword(false);
    setEmailTouched(false);
    setPasswordTouched(false);
    setConfirmTouched(false);
    setAuthError('');
    setResetMsg('');
    setVerificationMsg('');
  }

  // Subscribe to owner-synced habit metadata (/users/{uid}/sync/state)
  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) return;
    const path = `${USERS_COLLECTION}/${user.uid}/sync/state`;
    const unsubscribe = onSnapshot(
      doc(db, USERS_COLLECTION, user.uid, 'sync', 'state'),
      (snap) => {
        if (snap.exists()) {
          const synced = normalizeSyncState(snap.data());
          setUserStore((prev) => ({
            ...prev,
            habitMeta: synced.habitMeta,
            unlockedBadges: synced.unlockedBadges,
            totalCreatedCount: synced.totalCreatedCount,
            reminder: synced.reminder,
          }));
        }
        setSyncLoaded(true);
      },
      (error) => {
        setSyncLoaded(true);
        console.error('Firestore sync listener error:', error);
        showToast(extra.errFirestoreNetwork);
      },
    );
    return unsubscribe;
  }, [authReady, user, extra.errFirestoreNetwork, showToast]);

  // Reminder toggle (requests browser Notification permission strictly from user gesture)
  async function handleToggleReminder() {
    if (
      reminderApi.iosUnsupported ||
      reminderApi.needsIosInstall ||
      !reminderApi.isSupported
    ) {
      return;
    }

    const currentlyActive =
      userStore.reminder.enabled && reminderApi.permission === 'granted';
    const nextEnabled = !currentlyActive;

    if (nextEnabled) {
      const result = await reminderApi.requestPermission();
      if (result !== 'granted') {
        persistStore((prev) => ({
          ...prev,
          reminder: { ...prev.reminder, enabled: false },
        }));
        return;
      }
    }

    persistStore((prev) => ({
      ...prev,
      reminder: { ...prev.reminder, enabled: nextEnabled },
    }));
  }

  async function handleRetryReminderPermission() {
    const result = await reminderApi.requestPermission();
    if (result === 'granted') {
      persistStore((prev) => ({
        ...prev,
        reminder: { ...prev.reminder, enabled: true },
      }));
    }
  }

  function handleReminderTimeChange(time: string) {
    if (!REMINDER_TIME_PATTERN.test(time)) {
      setReminderTimeError(extra.errInvalidReminderTime);
      showToast(extra.errInvalidReminderTime, { tone: 'warning' });
      return;
    }
    setReminderTimeError('');
    persistStore((prev) => ({
      ...prev,
      reminder: { ...prev.reminder, time } as ReminderPref,
    }));
  }

  // Habit CRUD handlers
  async function handleAddHabit(event: FormEvent) {
    event.preventDefault();
    if (!user || !user.emailVerified || isSaving) return;

    const cleanName = sanitizeControlChars(newHabitName, HABIT_NAME_MAX);
    if (cleanName.length < HABIT_NAME_MIN) {
      triggerShake('habit', setAddHabitShakeError);
      habitInputRef.current?.focus();
      return;
    }

    if (habits.length >= HABIT_QUERY_LIMIT) {
      setAppError(t.limitReached);
      triggerShake('habit', setAddHabitShakeError);
      return;
    }

    setAppError('');
    setIsSaving(true);
    const iconName = pickRandomHabitIconName();
    const pendingCategory = normalizeHabitCategory(newHabitCategory);
    const pendingRecurrence = normalizeRecurrence(newHabitRecurrence);

    try {
      const habitId = await createHabit(cleanName, iconName);
      setRecentlyAddedId(habitId);
      if (recentlyAddedTimerRef.current) {
        window.clearTimeout(recentlyAddedTimerRef.current);
      }
      recentlyAddedTimerRef.current = window.setTimeout(
        () => setRecentlyAddedId(null),
        450,
      );
      persistStore((prev) => {
        const existingMeta = prev.habitMeta[habitId] ?? {
          freezes: 0,
          freezeMilestoneStreak: 0,
          protectedDates: {},
          bestStreak: 0,
        };
        const shouldStoreMeta =
          Boolean(pendingCategory) || pendingRecurrence.type !== 'daily';
        return {
          ...prev,
          totalCreatedCount: prev.totalCreatedCount + 1,
          habitMeta: shouldStoreMeta
            ? {
                ...prev.habitMeta,
                [habitId]: {
                  ...existingMeta,
                  ...(pendingCategory ? { category: pendingCategory } : {}),
                  ...(pendingRecurrence.type !== 'daily'
                    ? { recurrence: pendingRecurrence }
                    : {}),
                },
              }
            : prev.habitMeta,
        };
      });
      if (
        categoryFilter !== 'all' &&
        pendingCategory !== categoryFilter
      ) {
        setCategoryFilter(pendingCategory || 'all');
      }
      trackEvent('habit_created', { habitId });
      setNewHabitName('');
      setNewHabitRecurrence({ type: 'daily' });
      setShowCreateRecurrence(false);
      setNewHabitCategory('');
    } catch {
      setAppError(t.errAddHabit);
      triggerShake('habit', setAddHabitShakeError);
    } finally {
      setIsSaving(false);
    }
  }

  function handleSortChange(next: HabitSortMode) {
    setSortMode(next);
    if (!user) return;
    try {
      localStorage.setItem(getSortStorageKey(user.uid), next);
    } catch {
      // ignore storage errors
    }
  }

  async function handleToggleDay(habit: Habit, dateKey: string) {
    if (!user || !user.emailVerified || !DATE_KEY_PATTERN.test(dateKey)) return;

    const wasDone = Boolean(habit.completedDates[dateKey]);
    setAppError('');

    try {
      await toggleHabitDate(habit.id, dateKey, !wasDone);
      if (!wasDone) {
        trackEvent('habit_completed', { habitId: habit.id, dateKey });
        const nextStreak = computeStreak({
          ...habit,
          completedDates: { ...habit.completedDates, [dateKey]: true },
        });
        if (MILESTONE_STREAKS.has(nextStreak)) {
          triggerHaptic(HAPTIC_PATTERNS.milestone);
          setConfettiTrigger((c) => c + 1);
          showToast(extra.milestoneToast(nextStreak), { tone: 'success' });
        } else {
          triggerHaptic(HAPTIC_PATTERNS.check);
          if (nextStreak >= 3 && nextStreak > habit.bestStreak) {
            showToast(t.recordNew, { tone: 'success' });
          }
        }
      }
    } catch {
      setAppError(t.errToggleDay);
    }
  }

  async function handleCheckAllToday() {
    if (!user || !user.emailVerified || isCheckingAll) return;
    const targets = activeHabits.filter((h) => !h.completedDates[today]);
    if (targets.length === 0) {
      setConfirmCheckAll(false);
      return;
    }
    setIsCheckingAll(true);
    setAppError('');
    try {
      await Promise.all(
        targets.map((h) => toggleHabitDate(h.id, today, true)),
      );
      let hitMilestone: number | null = null;
      targets.forEach((h) => {
        const nextStreak = computeStreak({
          ...h,
          completedDates: { ...h.completedDates, [today]: true },
        });
        if (MILESTONE_STREAKS.has(nextStreak)) {
          hitMilestone = Math.max(hitMilestone ?? 0, nextStreak);
        }
      });
      if (hitMilestone !== null) {
        triggerHaptic(HAPTIC_PATTERNS.milestone);
        setConfettiTrigger((c) => c + 1);
        showToast(extra.milestoneToast(hitMilestone), { tone: 'success' });
      } else {
        triggerHaptic(HAPTIC_PATTERNS.check);
        showToast(extra.checkAllDoneToast(targets.length), { tone: 'success' });
      }
      setConfirmCheckAll(false);
    } catch {
      setAppError(t.errToggleDay);
    } finally {
      setIsCheckingAll(false);
    }
  }

  function handleArchiveHabit(habit: Habit) {
    persistStore((prev) => {
      const existing = prev.habitMeta[habit.id] ?? {
        freezes: habit.freezes,
        freezeMilestoneStreak: habit.freezeMilestoneStreak,
        protectedDates: habit.protectedDates,
        bestStreak: habit.bestStreak,
      };
      return {
        ...prev,
        habitMeta: {
          ...prev.habitMeta,
          [habit.id]: { ...existing, archived: true },
        },
      };
    });
    showToast(extra.archivedToast);
  }

  function handleRestoreHabit(habit: Habit) {
    persistStore((prev) => {
      const existing = prev.habitMeta[habit.id] ?? {
        freezes: habit.freezes,
        freezeMilestoneStreak: habit.freezeMilestoneStreak,
        protectedDates: habit.protectedDates,
        bestStreak: habit.bestStreak,
      };
      return {
        ...prev,
        habitMeta: {
          ...prev.habitMeta,
          [habit.id]: { ...existing, archived: false },
        },
      };
    });
    showToast(extra.restoredToast);
  }

  function handleUpdateHabitCategory(habit: Habit, nextCategory: string) {
    const cleanCategory = normalizeHabitCategory(nextCategory);
    persistStore((prev) => {
      const existing = prev.habitMeta[habit.id] ?? {
        freezes: habit.freezes,
        freezeMilestoneStreak: habit.freezeMilestoneStreak,
        protectedDates: habit.protectedDates,
        bestStreak: habit.bestStreak,
      };
      const updated: HabitMeta = { ...existing };
      if (cleanCategory) {
        updated.category = cleanCategory;
      } else {
        delete updated.category;
      }
      return {
        ...prev,
        habitMeta: {
          ...prev.habitMeta,
          [habit.id]: updated,
        },
      };
    });
    showToast(extra.categoryUpdatedToast);
  }

  function handleUpdateHabitRecurrence(habit: Habit, nextRec: Recurrence) {
    const cleanRec = normalizeRecurrence(nextRec);
    persistStore((prev) => {
      const existing = prev.habitMeta[habit.id] ?? {
        freezes: habit.freezes,
        freezeMilestoneStreak: habit.freezeMilestoneStreak,
        protectedDates: habit.protectedDates,
        bestStreak: habit.bestStreak,
      };
      const updated: HabitMeta = { ...existing };
      delete updated.weeklyTarget;
      if (cleanRec.type !== 'daily') {
        updated.recurrence = cleanRec;
      } else {
        delete updated.recurrence;
      }
      return {
        ...prev,
        habitMeta: {
          ...prev.habitMeta,
          [habit.id]: updated,
        },
      };
    });
    showToast(extra.recurrenceUpdatedToast);
  }

  async function handleRenameHabit(habit: Habit, nextName: string) {
    if (!user || !user.emailVerified) return;
    const cleanName = sanitizeControlChars(nextName, HABIT_NAME_MAX);
    if (!cleanName) return;
    setAppError('');
    try {
      await renameHabit(habit.id, cleanName);
      showToast(extra.habitDetailNameUpdatedToast, { tone: 'success' });
    } catch {
      setAppError(t.errAddHabit);
    }
  }

  const handleUpdateHabitNotes = useCallback(
    (habit: Habit, nextNotes: string) => {
      const cleanNotes = sanitizeHabitNotes(nextNotes).trim();
      persistStore((prev) => {
        const existing = prev.habitMeta[habit.id] ?? {
          freezes: habit.freezes,
          freezeMilestoneStreak: habit.freezeMilestoneStreak,
          protectedDates: habit.protectedDates,
          bestStreak: habit.bestStreak,
        };
        const updated: HabitMeta = { ...existing };
        if (cleanNotes) {
          updated.notes = cleanNotes;
        } else {
          delete updated.notes;
        }
        return {
          ...prev,
          habitMeta: {
            ...prev.habitMeta,
            [habit.id]: updated,
          },
        };
      });
    },
    [persistStore],
  );

  function handleUseFreeze(habit: Habit) {
    if (habit.freezes <= 0 || !canFreezeYesterday(habit)) return;
    const yesterday = localDateKey(shiftedDate(-1));
    persistStore((prev) => {
      const existing = prev.habitMeta[habit.id] ?? {
        freezes: habit.freezes,
        freezeMilestoneStreak: habit.freezeMilestoneStreak,
        protectedDates: {},
        bestStreak: habit.bestStreak,
      };
      return {
        ...prev,
        habitMeta: {
          ...prev.habitMeta,
          [habit.id]: {
            ...existing,
            freezes: Math.max(0, existing.freezes - 1),
            protectedDates: {
              ...existing.protectedDates,
              [yesterday]: true,
            },
          },
        },
      };
    });
    showToast(t.freezeUsedToast);
  }

  async function handleConfirmDelete() {
    if (!pendingDelete || !user || !user.emailVerified || isDeleting) return;
    const target = pendingDelete;
    const savedMeta = userStoreRef.current.habitMeta[target.id];
    setIsDeleting(true);
    setAppError('');
    setPendingDelete(null);

    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    try {
      if (!reduced) {
        setExitingHabitId(target.id);
        await new Promise((resolve) => window.setTimeout(resolve, 230));
      }
      await removeHabit(target.id);
      persistStore((prev) => {
        const nextMeta = { ...prev.habitMeta };
        delete nextMeta[target.id];
        return { ...prev, habitMeta: nextMeta };
      });
      trackEvent('habit_deleted', { habitId: target.id });
      if (pathname.startsWith('/habit/')) {
        navigate('/app', { replace: true });
      }

      // Toast Undo (5s) permettant de restaurer l'habitude supprimée et son historique
      showToast(extra.habitDeletedUndo, {
        duration: 5000,
        tone: 'warning',
        actionLabel: extra.undoAction,
        onAction: () => {
          void (async () => {
            try {
              await restoreHabit({
                id: target.id,
                name: target.name,
                emoji: target.emoji,
                completedDates: target.completedDates,
              });
              if (savedMeta) {
                persistStore((prev) => ({
                  ...prev,
                  habitMeta: { ...prev.habitMeta, [target.id]: savedMeta },
                }));
              }
              setToastState(null);
              showToast(extra.habitRestoredToast, { tone: 'success' });
            } catch {
              setAppError(t.errAddHabit);
            }
          })();
        },
      });
    } catch {
      setAppError(t.errDeleteHabit);
    } finally {
      setExitingHabitId(null);
      setIsDeleting(false);
    }
  }

  async function handleDeleteAllHabits() {
    if (!user || !user.emailVerified || isDeletingAll) return;
    setIsDeletingAll(true);
    setAppError('');
    try {
      const defaults = createDefaultSyncState();
      const batch = writeBatch(db);
      rawHabits.forEach((h) => {
        batch.delete(doc(db, HABIT_COLLECTION, h.id));
      });
      batch.set(doc(db, USERS_COLLECTION, user.uid, 'sync', 'state'), {
        ownerId: user.uid,
        habitMeta: defaults.habitMeta,
        unlockedBadges: defaults.unlockedBadges,
        totalCreatedCount: defaults.totalCreatedCount,
        reminder: defaults.reminder,
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      setUserStore(defaults);
      setPendingDelete(null);
      setShareTarget(null);
      setImportPending(null);
      showToast(extra.deleteAllSuccess);
    } catch (error) {
      setAppError(t.errDeleteHabit);
      handleFirestoreError(error, OperationType.DELETE, HABIT_COLLECTION);
    } finally {
      setIsDeletingAll(false);
    }
  }

  // Friend Challenges
  async function handleLaunchChallenge(habit: Habit) {
    const fromName =
      user?.displayName || user?.email?.split('@')[0] || 'Cadence';
    const url = `${window.location.origin}${window.location.pathname}?challenge=${encodeURIComponent(
      habit.id,
    )}&from=${encodeURIComponent(fromName)}&name=${encodeURIComponent(
      habit.name,
    )}&emoji=${encodeURIComponent(emojiToLucideIconName(habit.emoji))}`;
    trackEvent('challenge_created', { habitId: habit.id });
    try {
      await navigator.clipboard.writeText(url);
      showToast(t.challengeCopied);
    } catch {
      showToast(url);
    }
  }

  function clearChallengeUrl() {
    try {
      window.history.replaceState({}, '', window.location.pathname);
    } catch {
      // ignore
    }
    setChallengeInvite(null);
  }

  async function handleAcceptChallenge() {
    if (!challengeInvite || !user || !user.emailVerified) return;
    if (habits.length >= HABIT_QUERY_LIMIT) {
      setAppError(t.limitReached);
      clearChallengeUrl();
      return;
    }
    try {
      const habitId = await createHabit(
        challengeInvite.habitName.slice(0, HABIT_NAME_MAX),
        emojiToLucideIconName(challengeInvite.emoji),
      );
      persistStore((prev) => ({
        ...prev,
        totalCreatedCount: prev.totalCreatedCount + 1,
        habitMeta: {
          ...prev.habitMeta,
          [habitId]: {
            freezes: 0,
            freezeMilestoneStreak: 0,
            protectedDates: {},
            bestStreak: 0,
            challenge: {
              fromName: challengeInvite.fromName,
              startDate: today,
              daysTotal: 7,
            },
          },
        },
      }));
      trackEvent('challenge_accepted', {
        challengeId: challengeInvite.challengeId,
      });
      showToast(challengeInvite.habitName);
    } catch {
      setAppError(t.errAddHabit);
    } finally {
      clearChallengeUrl();
    }
  }

  // Export / Import JSON
  function handleExportJson() {
    const payload = {
      exportedAt: new Date().toISOString(),
      habits: habits.map((h) => ({
        id: h.id,
        name: h.name,
        emoji: emojiToLucideIconName(h.emoji),
        completedDates: h.completedDates,
        protectedDates: h.protectedDates,
        freezes: h.freezes,
        bestStreak: h.bestStreak,
        ...(h.category ? { category: h.category } : {}),
        ...(getHabitRecurrence(h).type !== 'daily'
          ? { recurrence: getHabitRecurrence(h) }
          : {}),
        ...(h.notes ? { notes: h.notes } : {}),
      })),
      badges: userStore.unlockedBadges,
      totalCreatedCount: userStore.totalCreatedCount,
      reminder: userStore.reminder,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `cadence-export-${today}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    trackEvent('export_done', { count: habits.length });
  }

  // Export CSV (une ligne par paire habitude / date)
  function handleExportCsv() {
    const rows: string[] = [
      [
        escapeCsvCell(extra.csvColHabit),
        escapeCsvCell(extra.csvColDate),
        escapeCsvCell(extra.csvColChecked),
      ].join(','),
    ];

    habits.forEach((h) => {
      const dateSet = new Set<string>([
        ...Object.keys(h.completedDates),
        ...Object.keys(h.protectedDates),
      ]);
      const dates =
        dateSet.size > 0
          ? Array.from(dateSet).sort()
          : [today];
      dates.forEach((dateKey) => {
        const checked = Boolean(h.completedDates[dateKey]);
        rows.push(
          [
            escapeCsvCell(h.name),
            escapeCsvCell(dateKey),
            checked ? 'true' : 'false',
          ].join(','),
        );
      });
    });

    const csv = `\uFEFF${rows.join('\n')}`;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `cadence-export-${today}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  function handleImportFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    // Bloque tout fichier dépassant 512 Ko avant lecture en mémoire
    if (file.size > MAX_IMPORT_FILE_BYTES) {
      showToast(extra.errImportTooLarge, { tone: 'warning' });
      triggerShake('import', setImportShakeError);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = validateImportPayload(String(reader.result ?? ''));
      if (result.error === 'too_large') {
        showToast(extra.errImportTooLarge, { tone: 'warning' });
        triggerShake('import', setImportShakeError);
        return;
      }
      if (result.error === 'too_many') {
        showToast(t.importTooMany, { tone: 'warning' });
        triggerShake('import', setImportShakeError);
        return;
      }
      if (result.error || !result.habits) {
        showToast(extra.errImportInvalid, { tone: 'warning' });
        triggerShake('import', setImportShakeError);
        return;
      }
      setImportPending(result.habits);
    };
    reader.readAsText(file);
  }

  async function executeImport(mode: 'merge' | 'replace') {
    if (!importPending || !user || !user.emailVerified || isImporting) return;
    setIsImporting(true);
    setAppError('');

    try {
      const batch = writeBatch(db);
      const nextMeta: Record<string, HabitMeta> =
        mode === 'replace' ? {} : { ...userStore.habitMeta };

      if (mode === 'replace') {
        rawHabits.forEach((h) => {
          batch.delete(doc(db, HABIT_COLLECTION, h.id));
        });
      }

      const maxSlots =
        mode === 'replace'
          ? HABIT_QUERY_LIMIT
          : Math.max(0, HABIT_QUERY_LIMIT - rawHabits.length);
      const slice = importPending.slice(0, maxSlots);

      slice.forEach((item, idx) => {
        const id = `h_imp_${Date.now()}_${idx}`;
        batch.set(doc(db, HABIT_COLLECTION, id), {
          ownerId: user.uid,
          name: item.name,
          emoji: item.emoji,
          completedDates: item.completedDates,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        nextMeta[id] = {
          freezes: item.freezes,
          freezeMilestoneStreak: 0,
          protectedDates: item.protectedDates,
          bestStreak: item.bestStreak,
          ...(item.category ? { category: item.category } : {}),
          ...(() => {
            const norm = normalizeRecurrence(item.recurrence, item.weeklyTarget);
            return norm.type !== 'daily' ? { recurrence: norm } : {};
          })(),
          ...(item.notes ? { notes: item.notes } : {}),
        };
      });

      await batch.commit();
      persistStore((prev) => ({
        ...prev,
        habitMeta: nextMeta,
        totalCreatedCount: prev.totalCreatedCount + slice.length,
      }));
      showToast(t.importSuccess(slice.length));
      setImportPending(null);
    } catch (error) {
      setAppError(t.errAddHabit);
      handleFirestoreError(error, OperationType.WRITE, HABIT_COLLECTION);
    } finally {
      setIsImporting(false);
    }
  }

  // Computed metrics (actifs pour Aujourd'hui, tous les habits pour badges/stats)
  const lifeScore = useMemo(
    () => computeLifeScore(activeHabits),
    [activeHabits],
  );
  const totalHabits = activeHabits.length;
  const doneToday = activeHabits.filter((h) => isHabitDoneOn(h, today)).length;
  const pctToday = totalHabits ? Math.round((doneToday / totalHabits) * 100) : 0;
  const longestActiveStreak = useMemo(
    () =>
      activeHabits.reduce((max, h) => Math.max(max, computeStreak(h)), 0),
    [activeHabits],
  );

  const pctWeek = useMemo(() => {
    if (activeHabits.length === 0) return 0;
    let ratioSum = 0;
    activeHabits.forEach((h) => {
      const rec = getHabitRecurrence(h);
      if (rec.type === 'daily') {
        let done = 0;
        last7Days.forEach((d) => {
          if (isHabitDoneOn(h, d.key)) done += 1;
        });
        ratioSum += done / 7;
      } else {
        ratioSum += computeRecurrenceProgress(h).percentage / 100;
      }
    });
    return Math.round((ratioSum / activeHabits.length) * 100);
  }, [activeHabits, last7Days]);

  const periodPoints = useMemo<PeriodPoint[]>(() => {
    return periodSlots.map((slot) => {
      if (activeHabits.length === 0) {
        return {
          key: slot.key,
          label: periodDays === 7 ? slot.label : slot.key.slice(8),
          fullLabel: slot.fullLabel,
          value: 0,
        };
      }
      const done = activeHabits.filter((h) => isHabitDoneOn(h, slot.key)).length;
      return {
        key: slot.key,
        label: periodDays === 7 ? slot.label : slot.key.slice(8),
        fullLabel: slot.fullLabel,
        value: Math.round((done / activeHabits.length) * 100),
      };
    });
  }, [activeHabits, periodSlots, periodDays]);

  const insights = useMemo(
    () => computeInsights(activeHabits, lang, t),
    [activeHabits, lang, t],
  );

  const badges = useMemo(
    () =>
      evaluateBadges(
        habits,
        userStore.totalCreatedCount,
        userStore.unlockedBadges,
      ).badges,
    [habits, userStore.totalCreatedCount, userStore.unlockedBadges],
  );

  // Habitudes actives triées selon le critère choisi (persisté dans localStorage)
  const sortedHabits = useMemo(() => {
    const copy = [...activeHabits];
    if (sortMode === 'streak') {
      return copy.sort((a, b) => computeStreak(b) - computeStreak(a));
    }
    if (sortMode === 'alpha') {
      return copy.sort((a, b) => a.name.localeCompare(b.name, lang));
    }
    return copy.sort((a, b) => b.createdAtMs - a.createdAtMs);
  }, [activeHabits, sortMode, lang]);

  // Catégories disponibles : construites dynamiquement à partir des tags créés par l'utilisateur
  const availableCategories = useMemo(() => {
    const seen = new Set<string>();
    const ordered: string[] = [];
    activeHabits.forEach((h) => {
      if (h.category && !seen.has(h.category)) {
        seen.add(h.category);
        ordered.push(h.category);
      }
    });
    return ordered.sort((a, b) => a.localeCompare(b, lang));
  }, [activeHabits, lang]);

  // Réinitialise le filtre si la catégorie sélectionnée n'existe plus
  useEffect(() => {
    if (categoryFilter !== 'all' && !availableCategories.includes(categoryFilter)) {
      setCategoryFilter('all');
    }
  }, [categoryFilter, availableCategories]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    activeHabits.forEach((h) => {
      if (h.category) {
        counts[h.category] = (counts[h.category] ?? 0) + 1;
      }
    });
    return counts;
  }, [activeHabits]);

  const filteredHabits = useMemo(() => {
    if (categoryFilter === 'all') return sortedHabits;
    return sortedHabits.filter((h) => h.category === categoryFilter);
  }, [sortedHabits, categoryFilter]);

  const dailyQuote = useMemo(() => getDailyQuote(lang), [lang]);

  // Validation en temps réel sur l'écran d'authentification
  const emailError =
    emailTouched && email.trim() && !EMAIL_REGEX.test(email.trim())
      ? extra.errInvalidEmailRealtime
      : '';
  const passwordError =
    passwordTouched && password.length > 0 && password.length < 6
      ? extra.errPasswordTooShortRealtime
      : '';
  const confirmError =
    authMode === 'signup' &&
    confirmTouched &&
    confirmPassword.length > 0 &&
    confirmPassword !== password
      ? extra.errPasswordMismatch
      : '';

  // Pages légales et À propos accessibles à tout moment (/terms, /privacy, /legal, /about)
  if (pathname === '/terms') {
    return <LegalPage kind="terms" extra={extra} lang={lang} />;
  }
  if (pathname === '/privacy') {
    return <LegalPage kind="privacy" extra={extra} lang={lang} />;
  }
  if (pathname === '/legal') {
    return <LegalPage kind="legal" extra={extra} lang={lang} />;
  }
  if (pathname === '/about') {
    return <LegalPage kind="about" extra={extra} lang={lang} />;
  }

  // Loading state
  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#060d16] flex flex-col items-center justify-center p-5 gap-4">
        <Wordmark size="md" />
        <div
          className="w-5 h-5 rounded-full border-2 border-white/10 border-t-[#5eb3f6] animate-spin"
          aria-label="Loading"
        />
      </div>
    );
  }

  // Non connecté : Landing page publique (/) ou écran d'authentification (/login, /app, /stats, /settings)
  if (!user) {
    if (pathname === '/') {
      return (
        <div ref={menuContainerRef}>
          <LandingPage
            lang={lang}
            langMenuOpen={langMenuOpen}
            onToggleLangMenu={() => setLangMenuOpen((v) => !v)}
            onSelectLang={handleLanguageChange}
            onGoApp={() => {
              setLangMenuOpen(false);
              navigate('/login');
            }}
          />
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-[#060d16] flex flex-col justify-between">
        <header className="pwa-header border-b border-white/[0.06] bg-[#060d16]/95 backdrop-blur-md sticky top-0 z-40">
          <div className="pwa-header-inner px-4 min-[780px]:px-8 flex items-center justify-between gap-3">
            <Link
              to="/"
              aria-label="Cadence"
              className="relative z-10 inline-flex items-center shrink-0 text-start"
            >
              <Wordmark size="md" />
            </Link>
            <div ref={menuContainerRef} className="flex items-center gap-2">
              <LanguageDropdown
                lang={lang}
                ariaLabel={t.langAria}
                open={langMenuOpen}
                onToggle={() => setLangMenuOpen((v) => !v)}
                onSelect={handleLanguageChange}
              />
            </div>
          </div>
        </header>

        <main className="animate-fade-in flex-1 flex items-center justify-center px-4 min-[780px]:px-8 py-10">
          <div className="w-full max-w-[960px] grid grid-cols-1 min-[780px]:grid-cols-2 gap-10 min-[780px]:gap-14 items-center">
            {/* Left column: Hero headline + refined phone mockup */}
            <div className="flex flex-col items-center min-[780px]:items-start text-center min-[780px]:text-start gap-6">
              <div>
                <h1 className="text-[38px] min-[780px]:text-[48px] font-bold tracking-[-0.04em] leading-[1.05] text-[#f8fafc]">
                  Caden<span className="text-[#5eb3f6]">ce</span>
                </h1>
                <p className="text-[16px] text-white/55 mt-3 max-w-[360px] leading-relaxed">
                  {t.tagline}
                </p>
              </div>

              {/* Refined phone mockup — zero emojis, crisp 8px bezel */}
              <div className="hidden sm:flex justify-center" aria-hidden="true">
                <div className="phone-frame-shadow relative w-[248px] h-[448px] rounded-[34px] bg-[#0b1018] p-2 overflow-hidden">
                  <div className="absolute top-2.5 left-1/2 -translate-x-1/2 w-[68px] h-[16px] rounded-full bg-[#05080d] z-10" />
                  <div className="w-full h-full bg-[#060d16] rounded-[26px] overflow-hidden pt-9 px-3.5 pb-3.5 flex flex-col gap-2.5 text-start border border-white/[0.04]">
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="font-bold text-[13px] tracking-[-0.02em] text-[#f8fafc]">
                        Caden<span className="text-[#5eb3f6]">ce</span>
                      </span>
                      <span className="flex items-center gap-1 text-[#5eb3f6] text-[11px] font-semibold tabular-nums">
                        <Flame className="w-3.5 h-3.5" strokeWidth={1.5} />
                        12
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="bg-[#0d1a2b] border border-white/[0.06] rounded-[10px] p-2.5 text-center">
                        <div className="text-[16px] font-bold text-[#f8fafc] tabular-nums">
                          67%
                        </div>
                        <div className="text-[9px] uppercase tracking-[0.06em] text-white/45 mt-0.5">
                          {t.chartToday}
                        </div>
                      </div>
                      <div className="bg-[#0d1a2b] border border-white/[0.06] rounded-[10px] p-2.5 text-center">
                        <div className="text-[16px] font-bold text-[#f8fafc] tabular-nums">
                          82%
                        </div>
                        <div className="text-[9px] uppercase tracking-[0.06em] text-white/45 mt-0.5">
                          {t.chartWeek}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 px-2.5 py-2 bg-[#0d1a2b] border border-white/[0.06] rounded-[10px] text-[11px]">
                      <span className="w-4 h-4 rounded-[5px] bg-[#5eb3f6] text-[#050d16] flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3 stroke-[2.5]" />
                      </span>
                      <Droplets
                        className="w-3.5 h-3.5 text-[#5eb3f6] shrink-0"
                        strokeWidth={1.5}
                      />
                      <span className="truncate text-white/85">
                        {t.previewHabit1}
                      </span>
                      <span className="ms-auto text-[#5eb3f6] text-[10px] font-semibold tabular-nums">
                        12
                      </span>
                    </div>

                    <div className="flex items-center gap-2 px-2.5 py-2 bg-[#0d1a2b] border border-white/[0.06] rounded-[10px] text-[11px]">
                      <span className="w-4 h-4 rounded-[5px] bg-[#5eb3f6] text-[#050d16] flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3 stroke-[2.5]" />
                      </span>
                      <Activity
                        className="w-3.5 h-3.5 text-[#5eb3f6] shrink-0"
                        strokeWidth={1.5}
                      />
                      <span className="truncate text-white/85">
                        {t.previewHabit2}
                      </span>
                      <span className="ms-auto text-[#5eb3f6] text-[10px] font-semibold tabular-nums">
                        5
                      </span>
                    </div>

                    <div className="flex items-center gap-2 px-2.5 py-2 bg-[#0d1a2b] border border-white/[0.06] rounded-[10px] text-[11px]">
                      <span className="w-4 h-4 rounded-[5px] border border-white/15 shrink-0" />
                      <BookOpen
                        className="w-3.5 h-3.5 text-white/45 shrink-0"
                        strokeWidth={1.5}
                      />
                      <span className="truncate text-white/60">
                        {t.previewHabit3}
                      </span>
                      <span className="ms-auto text-white/35 text-[10px] font-medium tabular-nums">
                        0
                      </span>
                    </div>

                    <div className="flex-1 bg-[#0d1a2b] border border-white/[0.06] rounded-[10px] p-2.5 flex flex-col">
                      <span className="text-[9px] uppercase tracking-[0.06em] text-white/45 mb-2">
                        {t.periodShortTitle}
                      </span>
                      <div className="flex-1 flex items-end gap-1.5">
                        {MOCKUP_BARS.map((heightPct, idx) => (
                          <div
                            key={idx}
                            className="flex-1 rounded-t-[2px]"
                            style={{
                              height: `${heightPct}%`,
                              background:
                                idx === MOCKUP_BARS.length - 1
                                  ? '#5eb3f6'
                                  : 'rgba(94, 179, 246, 0.35)',
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right column: Redesigned Login / Signup card */}
            <div className="w-full max-w-[400px] mx-auto space-y-4">
              <div
                className="surface-card p-8"
                style={{
                  boxShadow:
                    '0 1px 0 rgba(255,255,255,0.04) inset, 0 24px 64px rgba(0,0,0,0.45)',
                }}
              >
                {/* Prominent Mode Toggle */}
                <div
                  className="grid grid-cols-2 gap-1 p-1 mb-6 rounded-full bg-[#060d16] border border-white/[0.06]"
                  role="tablist"
                  aria-label="Auth mode"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={authMode === 'login'}
                    onClick={() => {
                      setAuthMode('login');
                      setShowPassword(false);
                      setShowConfirmPassword(false);
                      setAuthError('');
                      setResetMsg('');
                    }}
                    className={`btn-press h-9 rounded-full text-[13px] font-semibold whitespace-nowrap transition-colors ${
                      authMode === 'login'
                        ? 'bg-[#5eb3f6]/15 text-[#7cc4ff] border border-[#5eb3f6]/35'
                        : 'text-white/50 border border-transparent hover:text-white/80'
                    }`}
                  >
                    {t.modeLogin}
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={authMode === 'signup'}
                    onClick={() => {
                      setAuthMode('signup');
                      setShowPassword(false);
                      setShowConfirmPassword(false);
                      setAuthError('');
                      setResetMsg('');
                    }}
                    className={`btn-press h-9 rounded-full text-[13px] font-semibold whitespace-nowrap transition-colors ${
                      authMode === 'signup'
                        ? 'bg-[#5eb3f6]/15 text-[#7cc4ff] border border-[#5eb3f6]/35'
                        : 'text-white/50 border border-transparent hover:text-white/80'
                    }`}
                  >
                    {t.modeSignup}
                  </button>
                </div>

                {/* Mode-adapted Title & Subtitle */}
                <div className="mb-5 text-start">
                  <h2 className="text-[21px] font-bold tracking-[-0.02em] leading-snug text-[#f8fafc]">
                    {authMode === 'login'
                      ? extra.authLoginTitle
                      : extra.authSignupTitle}
                  </h2>
                  <p className="text-[13.5px] leading-relaxed text-white/60 mt-1">
                    {authMode === 'login'
                      ? extra.authLoginSubtitle
                      : extra.authSignupSubtitle}
                  </p>
                </div>

                {/* Email & Password Form (primary action) */}
                <ShakeWrapper trigger={authShakeError}>
                  <form
                    onSubmit={handleEmailSubmit}
                    noValidate
                    className="space-y-3 text-start"
                  >
                    <div>
                      <label className="sr-only" htmlFor="email-input">
                        {t.emailPlaceholder}
                      </label>
                      <input
                        id="email-input"
                        type="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          setEmailTouched(true);
                          if (authError) setAuthError('');
                        }}
                        onBlur={() => setEmailTouched(true)}
                        placeholder={t.emailPlaceholder}
                        autoComplete="email"
                        aria-invalid={Boolean(emailError)}
                        className={`input-field w-full h-[44px] px-3.5 text-[14px] ${
                          emailError ? 'border-[#ef5350]/60' : ''
                        }`}
                      />
                      {emailError && (
                        <p className="text-[11px] text-[#fca5a5] mt-1 px-1">
                          {emailError}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="sr-only" htmlFor="password-input">
                        {t.passwordPlaceholder}
                      </label>
                      <div className="relative">
                        <input
                          id="password-input"
                          type={showPassword ? 'text' : 'password'}
                          value={password}
                          onChange={(e) => {
                            setPassword(e.target.value);
                            setPasswordTouched(true);
                            if (authError) setAuthError('');
                          }}
                          onBlur={() => setPasswordTouched(true)}
                          placeholder={t.passwordPlaceholder}
                          autoComplete={
                            authMode === 'login'
                              ? 'current-password'
                              : 'new-password'
                          }
                          aria-invalid={Boolean(passwordError)}
                          className={`input-field w-full h-[44px] ps-3.5 pe-12 text-[14px] ${
                            passwordError ? 'border-[#ef5350]/60' : ''
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={
                            showPassword
                              ? extra.hidePasswordAria
                              : extra.showPasswordAria
                          }
                          aria-pressed={showPassword}
                          className="btn-icon absolute end-1.5 top-1/2 -translate-y-1/2 text-white/45 hover:text-[#5eb3f6] focus-visible:text-[#5eb3f6]"
                        >
                          {showPassword ? (
                            <EyeOff
                              className="w-4 h-4"
                              strokeWidth={1.5}
                              aria-hidden="true"
                            />
                          ) : (
                            <Eye
                              className="w-4 h-4"
                              strokeWidth={1.5}
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      </div>
                      {passwordError && (
                        <p className="text-[11px] text-[#fca5a5] mt-1 px-1">
                          {passwordError}
                        </p>
                      )}
                    </div>

                    {authMode === 'signup' && (
                      <div>
                        <label
                          className="sr-only"
                          htmlFor="confirm-password-input"
                        >
                          {extra.confirmPasswordPlaceholder}
                        </label>
                        <div className="relative">
                          <input
                            id="confirm-password-input"
                            type={showConfirmPassword ? 'text' : 'password'}
                            value={confirmPassword}
                            onChange={(e) => {
                              setConfirmPassword(e.target.value);
                              setConfirmTouched(true);
                              if (authError) setAuthError('');
                            }}
                            onBlur={() => setConfirmTouched(true)}
                            placeholder={extra.confirmPasswordPlaceholder}
                            autoComplete="new-password"
                            aria-invalid={Boolean(confirmError)}
                            className={`input-field w-full h-[44px] ps-3.5 pe-12 text-[14px] ${
                              confirmError ? 'border-[#ef5350]/60' : ''
                            }`}
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setShowConfirmPassword((prev) => !prev)
                            }
                            aria-label={
                              showConfirmPassword
                                ? extra.hidePasswordAria
                                : extra.showPasswordAria
                            }
                            aria-pressed={showConfirmPassword}
                            className="btn-icon absolute end-1.5 top-1/2 -translate-y-1/2 text-white/45 hover:text-[#5eb3f6] focus-visible:text-[#5eb3f6]"
                          >
                            {showConfirmPassword ? (
                              <EyeOff
                                className="w-4 h-4"
                                strokeWidth={1.5}
                                aria-hidden="true"
                              />
                            ) : (
                              <Eye
                                className="w-4 h-4"
                                strokeWidth={1.5}
                                aria-hidden="true"
                              />
                            )}
                          </button>
                        </div>
                        {confirmError && (
                          <p className="text-[11px] text-[#fca5a5] mt-1 px-1">
                            {confirmError}
                          </p>
                        )}
                      </div>
                    )}

                    {authError && (
                      <p
                        role="alert"
                        className="text-[12px] text-[#fca5a5] bg-[#ef5350]/10 border border-[#ef5350]/25 rounded-[10px] px-3 py-2 text-start"
                      >
                        {authError}
                      </p>
                    )}

                    {resetMsg && (
                      <p
                        role="status"
                        className="text-[12px] text-[#7cc4ff] bg-[#5eb3f6]/10 border border-[#5eb3f6]/25 rounded-[10px] px-3 py-2 text-start"
                      >
                        {resetMsg}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={authBusy}
                      className="btn-primary w-full mt-1 text-[14px] disabled:opacity-60"
                    >
                      {authBusy
                        ? t.connecting
                        : authMode === 'login'
                          ? t.loginBtn
                          : t.signupBtn}
                    </button>

                    <p className="text-center text-[11.5px] text-white/40 pt-1">
                      {extra.authTrustNote}
                    </p>

                    {authMode === 'login' && (
                      <div className="text-center pt-0.5">
                        <button
                          type="button"
                          onClick={handleForgotPassword}
                          disabled={authBusy}
                          className="text-[12px] text-[#5eb3f6] hover:text-[#7cc4ff] transition-colors disabled:opacity-50"
                        >
                          {extra.forgotPasswordLink}
                        </button>
                      </div>
                    )}
                  </form>
                </ShakeWrapper>

                <div className="flex items-center my-5 text-white/40 text-[11px] font-medium uppercase tracking-[0.08em]">
                  <span className="flex-1 h-px bg-white/[0.08]" />
                  <span className="px-3">{t.or}</span>
                  <span className="flex-1 h-px bg-white/[0.08]" />
                </div>

                {/* Secondary Google Sign-In button */}
                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  disabled={authBusy}
                  className="btn-press w-full h-[44px] px-6 rounded-full bg-white text-[#1a1a1a] font-semibold text-[14px] flex items-center justify-center gap-2.5 hover:bg-[#f1f5f9] disabled:opacity-60 whitespace-nowrap"
                >
                  <GoogleIcon />
                  <span>{t.googleBtn}</span>
                </button>

                {/* Why Cadence? */}
                <div className="mt-6 pt-5 border-t border-white/[0.06] space-y-2.5 text-start">
                  <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-white/45">
                    {extra.authWhyTitle}
                  </div>
                  <ul className="space-y-2">
                    <li className="flex items-center gap-2.5 text-[12.5px] text-white/75">
                      <CheckCircle2
                        className="w-4 h-4 text-[var(--accent-mint)] shrink-0"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                      <span>{extra.authWhyFree}</span>
                    </li>
                    <li className="flex items-center gap-2.5 text-[12.5px] text-white/75">
                      <WifiOff
                        className="w-4 h-4 text-[#5eb3f6] shrink-0"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                      <span>{extra.authWhyOffline}</span>
                    </li>
                    <li className="flex items-center gap-2.5 text-[12.5px] text-white/75">
                      <Smartphone
                        className="w-4 h-4 text-[var(--accent-lavender)] shrink-0"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                      <span>{extra.authWhyInstall}</span>
                    </li>
                  </ul>
                </div>

                {/* Link back to Landing Page */}
                <div className="mt-5 pt-4 border-t border-white/[0.06] text-center">
                  <Link
                    to="/"
                    className="inline-flex items-center gap-1.5 text-[12px] font-medium text-white/50 hover:text-[#5eb3f6] transition-colors"
                  >
                    <span>{extra.authLearnMore}</span>
                    <ArrowRight
                      className="w-3.5 h-3.5 rtl:rotate-180"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              </div>

              {/* Legal Links below card */}
              <p className="text-center text-[11px] text-white/60 leading-relaxed px-2">
                {extra.legalAcceptPrefix}
                <Link
                  to="/terms"
                  className="text-[#5eb3f6] hover:text-[#7cc4ff] underline underline-offset-2 transition-colors"
                >
                  {extra.termsLabel}
                </Link>
                {extra.legalAcceptAnd}
                <Link
                  to="/privacy"
                  className="text-[#5eb3f6] hover:text-[#7cc4ff] underline underline-offset-2 transition-colors"
                >
                  {extra.privacyLabel}
                </Link>
                {' · '}
                <Link
                  to="/legal"
                  className="text-white/65 hover:text-[#7cc4ff] underline underline-offset-2 transition-colors"
                >
                  {extra.legalNoticeLabel}
                </Link>
              </p>
            </div>
          </div>
        </main>

        <footer className="py-5 text-center text-[12px] text-white/40">
          {t.footer}
        </footer>
      </div>
    );
  }

  // Signed in via Email/Password but email not verified yet
  if (!user.emailVerified) {
    return (
      <div className="min-h-screen bg-[#060d16] flex items-center justify-center p-5">
        <div className="animate-fade-in w-full max-w-[400px] flex flex-col items-center text-center">
          <Wordmark size="md" />
          <div className="surface-card w-full mt-6 p-8">
            <div className="w-11 h-11 mx-auto mb-4 rounded-full bg-[#5eb3f6]/10 border border-[#5eb3f6]/25 text-[#5eb3f6] flex items-center justify-center">
              <Mail className="w-5 h-5" strokeWidth={1.5} aria-hidden="true" />
            </div>
            <h1 className="text-[16px] font-semibold tracking-[-0.02em] text-[#f8fafc] mb-2">
              {t.verifyTitle}
            </h1>
            <p className="text-[14px] text-white/60 mb-5">
              {t.verifySentTo(user.email ?? '')}
            </p>
            {verificationMsg && (
              <p className="text-[12px] text-[#7cc4ff] mb-4">
                {verificationMsg}
              </p>
            )}
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={handleCheckVerified}
                className="btn-primary w-full text-[13px]"
              >
                {t.verifyDoneBtn}
              </button>
              <button
                type="button"
                onClick={handleResendVerification}
                className="btn-secondary w-full text-[13px]"
              >
                {t.verifyResendBtn}
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="btn-ghost w-full h-9 text-[12px]"
              >
                {t.logout}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Redirect authenticated users away from / or /login to /app
  if (pathname === '/' || pathname === '/login') {
    return <Navigate to="/app" replace />;
  }

  // Authenticated App Screen
  const displayName = user.displayName || user.email?.split('@')[0] || 'User';
  const firstName = displayName.split(' ')[0] || displayName;
  const headerGreeting = `${GREETING_PREFIX[lang] ?? 'Bonjour'} ${firstName}`;

  const unlockedBadgesCount = badges.filter((b) => b.unlocked).length;

  const insightsBody = !insights ? (
    <p className="text-[13px] text-white/50 py-1">{t.insightsEmpty}</p>
  ) : (
    <div className="divide-y divide-white/[0.06]">
      {insights.map((item, idx) => (
        <div
          key={item.id}
          className="stagger-item flex items-start gap-3 py-3 first:pt-1 last:pb-1"
          style={{ '--index': idx < 8 ? idx : 0 } as CSSProperties}
        >
          <div className="w-8 h-8 rounded-full bg-white/[0.04] border border-white/[0.06] flex items-center justify-center shrink-0 mt-0.5">
            <InsightIcon icon={item.icon} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[13px] font-semibold text-[#f8fafc]">
              {item.title}
            </div>
            <div className="text-[12px] text-white/55 mt-0.5">
              {item.description}
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  const badgesGrid = (
    <div className="space-y-3">
      {unlockedBadgesCount === 0 && (
        <p className="text-[12px] text-[#7cc4ff] bg-[#5eb3f6]/[0.08] border border-[#5eb3f6]/20 rounded-[10px] px-3 py-2 flex items-center gap-2">
          <Trophy className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span>{extra.emptyBadgesHint}</span>
        </p>
      )}
      <div className="grid grid-cols-2 min-[560px]:grid-cols-3 gap-2.5">
        {badges.map((badge, idx) => (
          <BadgeCard
            key={badge.id}
            id={badge.id}
            active={badge.unlocked}
            index={idx}
            name={t.badgeNames[badge.id]}
            desc={t.badgeDescs[badge.id]}
          />
        ))}
      </div>
    </div>
  );

  return (
    <div className="app-shell-mobile min-h-screen bg-[#060d16] flex flex-col overflow-x-clip">
      {/* Hidden JSON import input */}
      <input
        ref={importInputRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={handleImportFileChange}
      />

      {/* Skip to main content (accessible au clavier) */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-[calc(0.75rem+env(safe-area-inset-top,0px))] focus:start-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-full focus:bg-[#5eb3f6] focus:text-[#050d16] focus:font-semibold focus:text-[13px]"
      >
        {extra.skipToContent}
      </a>

      {/* Header 64px + safe-area-inset-top (visible en mode navigateur et PWA standalone) */}
      <header className="pwa-header shrink-0 border-b border-white/[0.06] bg-[#060d16]/95 min-[780px]:bg-[#060d16]/90 min-[780px]:backdrop-blur-md min-[780px]:sticky min-[780px]:top-0 z-40">
        <div className="pwa-header-inner max-w-[960px] mx-auto px-4 min-[780px]:px-5 flex items-center gap-3 min-w-0">
          <Link
            to="/app"
            aria-label="Cadence"
            className="relative z-10 inline-flex items-center shrink-0 rounded-full py-1"
          >
            <Wordmark size="md" />
          </Link>
          <span className="hidden sm:inline text-white/15" aria-hidden="true">
            /
          </span>
          <TextScramble
            text={headerGreeting}
            duration={400}
            className="hidden sm:inline text-[13px] font-medium text-white/65 truncate"
          />
          {!isOnline && (
            <span
              role="status"
              aria-live="polite"
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#f5c542] whitespace-nowrap"
            >
              <WifiOff
                className="w-3.5 h-3.5"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <span>{marketingCopy.offlineLabel}</span>
            </span>
          )}
        </div>
        <MobilePageProgress
          progress={swipeNav.swipeProgress}
          step={Math.max(
            1,
            APP_SWIPE_ROUTES.indexOf(pathname as AppSwipeRoute) + 1,
          )}
          total={APP_SWIPE_ROUTES.length}
          ariaLabel={extra.pageProgressAria(
            Math.max(
              1,
              APP_SWIPE_ROUTES.indexOf(pathname as AppSwipeRoute) + 1,
            ),
            APP_SWIPE_ROUTES.length,
          )}
        />
      </header>

      {/* Navigation desktop (horizontale sticky sous le header) */}
      <DesktopNavBar
        extra={extra}
        onNavigate={(to) => navigateWithTransition(to, 'tab')}
      />

      {/* Zone de contenu scrollable sur mobile (le scroll se fait ici, pas sur le document) */}
      <div
        ref={attachMainContentRef}
        id="main-content"
        className="app-scroll-area flex-1 min-h-0 w-full"
      >
        <div
          style={swipeNav.containerStyle}
          className="w-full max-w-[960px] mx-auto px-4 min-[780px]:px-5 py-6 pb-8 min-[780px]:pb-16"
        >
          <Suspense fallback={<PageSkeleton />}>
            <div key={pathname} className={pageTransitionClass}>
              {pathname === '/stats' ? (
                <StatsPage habits={habits} lang={lang} t={t} extra={extra} />
              ) : pathname === '/settings' ? (
                <SettingsPage
                  user={user}
                  lang={lang}
                  t={t}
                  extra={extra}
                  marketing={marketingCopy}
                  reminder={userStore.reminder}
                  reminderPermission={reminderApi.permission}
                  nextReminderLabel={reminderApi.nextReminderLabel}
                  isNotificationSupported={reminderApi.isSupported}
                  isStandalone={reminderApi.isStandalone}
                  iosUnsupported={reminderApi.iosUnsupported}
                  needsIosInstall={reminderApi.needsIosInstall}
                  importShakeError={importShakeError}
                  isDeletingAll={isDeletingAll}
                  reminderTimeError={reminderTimeError}
                  archivedHabits={archivedHabits}
                  onChangeLang={handleLanguageChange}
                  onToggleReminder={handleToggleReminder}
                  onRetryReminderPermission={handleRetryReminderPermission}
                  onChangeReminderTime={handleReminderTimeChange}
                  onRestoreHabit={handleRestoreHabit}
                  onExport={handleExportJson}
                  onExportCsv={handleExportCsv}
                  onTriggerImport={() => importInputRef.current?.click()}
                  onDeleteAll={handleDeleteAllHabits}
                  onLogout={handleLogout}
                />
              ) : pathname.startsWith('/habit/') ? (
                <HabitDetailPage
                  habitId={decodeURIComponent(
                    pathname.slice('/habit/'.length).split('/')[0] ?? '',
                  )}
                  habits={habits}
                  habitsLoaded={habitsLoaded}
                  availableCategories={availableCategories}
                  lang={lang}
                  t={t}
                  extra={extra}
                  onToggleDay={handleToggleDay}
                  onRenameHabit={handleRenameHabit}
                  onChangeCategory={handleUpdateHabitCategory}
                  onChangeRecurrence={handleUpdateHabitRecurrence}
                  onUpdateNotes={handleUpdateHabitNotes}
                  onUseFreeze={handleUseFreeze}
                  onLaunchChallenge={handleLaunchChallenge}
                  onShare={(target) => {
                    trackEvent('share_clicked', { habitId: target.id });
                    setShareTarget(target);
                  }}
                  onArchive={handleArchiveHabit}
                  onRestore={handleRestoreHabit}
                  onRequestDelete={setPendingDelete}
                />
              ) : (
                <main className="space-y-4">
            {/* Incoming friend challenge banner */}
            {challengeInvite && (
              <section className="surface-card p-5 border-[#5eb3f6]/30 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 flex-1 min-w-[200px]">
                  <div className="w-9 h-9 rounded-full bg-[#5eb3f6]/10 border border-[#5eb3f6]/25 flex items-center justify-center shrink-0 text-[#5eb3f6]">
                    <Swords
                      className="w-4 h-4"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </div>
                  <p className="text-[13px] text-white/90">
                    {t.challengeBanner(
                      challengeInvite.fromName,
                      challengeInvite.habitName,
                    )}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleAcceptChallenge}
                    className="btn-primary btn-compact text-[12px] whitespace-nowrap"
                  >
                    {t.challengeYes}
                  </button>
                  <button
                    type="button"
                    onClick={clearChallengeUrl}
                    className="btn-secondary btn-compact text-[12px] whitespace-nowrap"
                  >
                    {t.challengeNo}
                  </button>
                </div>
              </section>
            )}

            {/* Section "Aujourd'hui" : Formulaire + habitudes à gauche, anneaux à droite */}
            <section aria-label={extra.todaySectionTitle} className="space-y-3">
              <div className="space-y-1">
                <div className="flex items-baseline justify-between gap-3">
                  <h1 className="text-[22px] font-bold tracking-[-0.02em] text-[#f8fafc]">
                    <TextScramble
                      text={extra.todaySectionTitle}
                      duration={700}
                    />
                  </h1>
                  {totalHabits > 0 && (
                    <span className="text-[12px] font-medium text-white/50 tabular-nums">
                      {extra.todayProgressCount(doneToday, totalHabits)}
                    </span>
                  )}
                </div>
                <p className="text-[12.5px] italic text-white/45 leading-snug">
                  “{dailyQuote}”
                </p>
              </div>

              {/* Vue "Aujourd'hui" en un coup d'œil */}
              {totalHabits > 0 && (
                <div className="surface-card p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    <div className="space-y-0.5 min-w-0">
                      <p className="text-[14px] font-semibold text-[#f8fafc] tabular-nums">
                        {extra.todaySummaryLabel(doneToday, totalHabits)}
                      </p>
                      <p className="text-[12px] text-[var(--accent-amber)] inline-flex items-center gap-1 tabular-nums">
                        <Flame className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
                        <span>{extra.todaySummaryStreak(longestActiveStreak)}</span>
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={uncheckedTodayCount === 0}
                      onClick={() => setConfirmCheckAll(true)}
                      className="btn-secondary btn-compact text-[12px] inline-flex items-center gap-1.5 disabled:opacity-45 shrink-0 whitespace-nowrap"
                    >
                      <CheckCheck className="w-3.5 h-3.5 text-[#5eb3f6]" strokeWidth={1.75} aria-hidden="true" />
                      <span>{extra.checkAllBtn}</span>
                    </button>
                  </div>
                  <div
                    role="progressbar"
                    aria-valuenow={pctToday}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={extra.todaySummaryLabel(doneToday, totalHabits)}
                    className="h-2 w-full rounded-full bg-white/[0.07] overflow-hidden"
                  >
                    <div
                      className="h-full rounded-full motion-safe:transition-all motion-safe:duration-500"
                      style={{
                        width: `${pctToday}%`,
                        background:
                          pctToday === 100
                            ? 'linear-gradient(90deg, #4ade80, #86efac)'
                            : 'linear-gradient(90deg, rgba(74,159,232,0.85), #7cc4ff)',
                      }}
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 min-[780px]:grid-cols-[1fr_240px] gap-4 items-start">
                {/* Colonne gauche (en premier sur mobile) : Formulaire + tri + liste des habitudes */}
                <div className="min-w-0 space-y-3">
                  <ShakeWrapper
                    trigger={addHabitShakeError}
                    className="rounded-[16px]"
                  >
                    <form
                      onSubmit={handleAddHabit}
                      noValidate
                      className="surface-card p-3 space-y-2.5"
                    >
                      <div className="flex items-center gap-2">
                        <label className="sr-only" htmlFor="habit-input">
                          {t.newHabitPlaceholder}
                        </label>
                        <input
                          ref={habitInputRef}
                          id="habit-input"
                          type="text"
                          value={newHabitName}
                          onChange={(e) => setNewHabitName(e.target.value)}
                          placeholder={t.newHabitPlaceholder}
                          maxLength={HABIT_NAME_MAX}
                          className="input-field flex-1 min-w-0 h-[44px] px-3.5 text-[14px]"
                        />
                        <button
                          type="submit"
                          disabled={isSaving}
                          aria-label={t.addHabitAria}
                          className="btn-primary w-[44px] h-[44px] !p-0 flex items-center justify-center shrink-0 disabled:opacity-50"
                        >
                          <Plus
                            className="w-5 h-5"
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                        </button>
                      </div>

                      {/* Sélecteur de récurrence entièrement libre (7 types) */}
                      <div data-swipe-ignore="true" className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            aria-expanded={showCreateRecurrence}
                            onClick={() => setShowCreateRecurrence((v) => !v)}
                            className={`btn-press h-8 px-3 rounded-full text-[12px] font-medium inline-flex items-center gap-1.5 border transition-colors whitespace-nowrap ${
                              newHabitRecurrence.type !== 'daily' ||
                              showCreateRecurrence
                                ? 'bg-[#5eb3f6]/18 text-[#7cc4ff] border-[#5eb3f6]/45'
                                : 'bg-white/[0.04] text-white/65 border-white/[0.08] hover:text-white'
                            }`}
                          >
                            <Repeat
                              className="w-3.5 h-3.5 shrink-0"
                              strokeWidth={1.75}
                              aria-hidden="true"
                            />
                            <span>
                              {formatRecurrenceLabel(
                                newHabitRecurrence,
                                t,
                                extra,
                              )}
                            </span>
                          </button>
                        </div>

                        {showCreateRecurrence && (
                          <div className="p-3 rounded-[12px] bg-[#060d16]/85 border border-white/[0.08] animate-fade-in">
                            <RecurrencePicker
                              value={newHabitRecurrence}
                              t={t}
                              extra={extra}
                              compact
                              onChange={setNewHabitRecurrence}
                            />
                          </div>
                        )}
                      </div>

                      {/* Champ texte libre pour la catégorie / tag (autocomplete sur tags existants) */}
                      <div
                        data-swipe-ignore="true"
                        className="flex items-center gap-2"
                      >
                        <Tag
                          className="w-3.5 h-3.5 text-white/40 shrink-0"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                        <input
                          type="text"
                          list="cadence-user-categories"
                          value={newHabitCategory}
                          onChange={(e) => setNewHabitCategory(e.target.value)}
                          maxLength={MAX_CATEGORY_LENGTH}
                          placeholder={extra.categoryCustomPlaceholder}
                          aria-label={extra.categorySelectAria}
                          className="input-field flex-1 min-w-0 h-8 px-3 text-[12px]"
                        />
                        <datalist id="cadence-user-categories">
                          {availableCategories.map((cat) => (
                            <option key={cat} value={cat} />
                          ))}
                        </datalist>
                      </div>
                    </form>
                  </ShakeWrapper>

                  {/* Onglets de filtre dynamiques (basés uniquement sur les tags créés par l'utilisateur) + tri */}
                  {totalHabits > 0 && (availableCategories.length > 0 || totalHabits > 1) && (
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      {availableCategories.length > 0 && (
                        <div
                          role="tablist"
                          aria-label={extra.categoryFilterAria}
                          data-swipe-ignore="true"
                          className="flex items-center gap-1.5 overflow-x-auto max-w-full pb-0.5"
                        >
                          <button
                            type="button"
                            role="tab"
                            aria-selected={categoryFilter === 'all'}
                            onClick={() => setCategoryFilter('all')}
                            className={`btn-press h-8 px-3 rounded-full text-[12px] font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                              categoryFilter === 'all'
                                ? 'bg-[#5eb3f6]/18 text-[#7cc4ff] border border-[#5eb3f6]/40'
                                : 'bg-white/[0.04] text-white/60 border border-white/[0.08] hover:text-white'
                            }`}
                          >
                            <span>{extra.categoryFilterAll}</span>
                            <span className="text-[11px] opacity-75 tabular-nums">
                              {totalHabits}
                            </span>
                          </button>
                          {availableCategories.map((cat) => {
                            const active = categoryFilter === cat;
                            const count = categoryCounts[cat] ?? 0;
                            return (
                              <button
                                key={cat}
                                type="button"
                                role="tab"
                                aria-selected={active}
                                onClick={() => setCategoryFilter(cat)}
                                className={`btn-press h-8 px-3 rounded-full text-[12px] font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                                  active
                                    ? 'bg-[#a78bfa]/20 text-[#ddd6fe] border border-[#a78bfa]/45'
                                    : 'bg-white/[0.04] text-white/60 border border-white/[0.08] hover:text-white'
                                }`}
                              >
                                <span>{cat}</span>
                                {count > 0 && (
                                  <span className="text-[11px] opacity-75 tabular-nums">
                                    {count}
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {totalHabits > 1 && (
                        <div className="flex items-center gap-2 ms-auto shrink-0">
                          <label
                            htmlFor="habit-sort-select"
                            className="inline-flex items-center gap-1.5 text-[12px] text-white/50"
                          >
                            <ArrowUpDown className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
                            <span>{extra.sortLabel}</span>
                          </label>
                          <select
                            id="habit-sort-select"
                            value={sortMode}
                            onChange={(e) =>
                              handleSortChange(e.target.value as HabitSortMode)
                            }
                            className="input-field h-8 px-2.5 text-[12px] bg-[#0d1a2b]"
                          >
                            <option value="created" className="bg-[#0d1a2b]">
                              {extra.sortCreated}
                            </option>
                            <option value="streak" className="bg-[#0d1a2b]">
                              {extra.sortStreak}
                            </option>
                            <option value="alpha" className="bg-[#0d1a2b]">
                              {extra.sortAlpha}
                            </option>
                          </select>
                        </div>
                      )}
                    </div>
                  )}

                  {appError && (
                    <p
                      role="alert"
                      className="text-[12px] text-[#fca5a5] bg-[#ef5350]/10 border border-[#ef5350]/25 rounded-[10px] px-3.5 py-2.5"
                    >
                      {appError}
                    </p>
                  )}

                  {!habitsLoaded ? (
                    <HabitsSkeleton />
                  ) : sortedHabits.length === 0 ? (
                    <div className="surface-card text-center py-12 px-5 flex flex-col items-center gap-3">
                      <div className="w-11 h-11 rounded-full bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-[#5eb3f6]">
                        <Target
                          className="w-5 h-5"
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />
                      </div>
                      <p className="text-[14px] text-white/65">{t.empty}</p>
                      <button
                        type="button"
                        onClick={() => habitInputRef.current?.focus()}
                        className="btn-primary btn-compact mt-1 inline-flex items-center gap-1.5 text-[13px]"
                      >
                        <Plus className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                        <span>{extra.emptyHabitsCta}</span>
                      </button>
                    </div>
                  ) : filteredHabits.length === 0 ? (
                    <div className="surface-card text-center py-10 px-5 flex flex-col items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-[var(--accent-lavender)]">
                        <Tag
                          className="w-4 h-4"
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />
                      </div>
                      <p className="text-[13px] text-white/65">
                        {extra.categoryEmptyFiltered}
                      </p>
                      <button
                        type="button"
                        onClick={() => setCategoryFilter('all')}
                        className="btn-secondary btn-compact text-[12px]"
                      >
                        {extra.categoryResetFilterBtn}
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {filteredHabits.map((habit, idx) => (
                        <HabitCard
                          key={habit.id}
                          habit={habit}
                          index={idx}
                          last7Days={last7Days}
                          t={t}
                          extra={extra}
                          isJustAdded={habit.id === recentlyAddedId}
                          isExiting={habit.id === exitingHabitId}
                          onToggleDay={handleToggleDay}
                          onRequestDelete={setPendingDelete}
                        />
                      ))}
                    </div>
                  )}
                </div>

                {/* Colonne droite (en dessous sur mobile) : Deux anneaux de progression */}
                <div
                  className="grid grid-cols-2 min-[780px]:grid-cols-1 gap-4 min-[780px]:sticky min-[780px]:top-32"
                  aria-label="Progress"
                >
                  <ProgressRing
                    value={pctToday}
                    label={t.chartToday}
                    color="#5eb3f6"
                  />
                  <ProgressRing
                    value={pctWeek}
                    label={t.chartWeek}
                    color="#7cc4ff"
                  />
                </div>
              </div>
            </section>

            {/* Life Score Widget */}
            <LifeScoreCard score={lifeScore} t={t} />

            {/* Multi-period progression chart */}
            <PeriodLineChart
              title={t.periodTitle}
              periodDays={periodDays}
              dayShortSuffix={t.dayShortSuffix}
              points={periodPoints}
              onChangePeriod={setPeriodDays}
            />

            {/* Insights & Badges — dépliés sur desktop */}
            <div className="hidden min-[780px]:block space-y-4">
              <section
                onMouseMove={insightsSpotlight.onMouseMove}
                className="surface-card surface-card-lavender spotlight-card p-5"
              >
                <h2 className="section-label mb-3 flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-[var(--accent-lavender)]" strokeWidth={1.75} aria-hidden="true" />
                  <TextScramble
                    text={t.insightsTitle}
                    duration={800}
                    triggerOnScroll
                  />
                </h2>
                {insightsBody}
              </section>

              <section
                onMouseMove={badgesSpotlight.onMouseMove}
                className="surface-card spotlight-card p-5"
              >
                <div className="flex items-center justify-between mb-3">
                  <h2 className="section-label">
                    <TextScramble
                      text={t.badgesTitle}
                      duration={800}
                      triggerOnScroll
                    />
                  </h2>
                  <BadgeCountTicker
                    count={unlockedBadgesCount}
                    total={badges.length}
                  />
                </div>
                {badgesGrid}
              </section>
            </div>

            {/* Insights & Badges — repliables en accordéon sur mobile */}
            <div className="min-[780px]:hidden">
              <AnimatedAccordion
                exclusive={false}
                defaultOpen={null}
                items={[
                  {
                    id: 'mobile-insights',
                    title: t.insightsTitle,
                    icon: 'sparkles',
                    content: insightsBody,
                  },
                  {
                    id: 'mobile-badges',
                    title: t.badgesTitle,
                    icon: 'trophy',
                    badge: (
                      <BadgeCountTicker
                        count={unlockedBadgesCount}
                        total={badges.length}
                      />
                    ),
                    content: badgesGrid,
                  },
                ]}
              />
            </div>
                </main>
              )}
            </div>
          </Suspense>

          <footer className="text-center text-white/40 text-[12px] mt-8">
            {t.footer}
          </footer>
        </div>
      </div>

      {/* Navigation mobile (Liquid Glass flex-shrink-0 en bas du shell 100dvh) */}
      <MobileNavBar
        extra={extra}
        onNavigate={(to) => navigateWithTransition(to, 'tab')}
      />

      {/* Modals */}
      {pendingDelete && (
        <DeleteModal
          habit={pendingDelete}
          isDeleting={isDeleting}
          t={t}
          onCancel={() => setPendingDelete(null)}
          onConfirm={handleConfirmDelete}
        />
      )}

      {shareTarget && (
        <ShareModal
          habit={shareTarget}
          streak={computeStreak(shareTarget)}
          lang={lang}
          t={t}
          onClose={() => setShareTarget(null)}
          onToast={showToast}
        />
      )}

      {importPending && (
        <ImportModal
          count={importPending.length}
          isBusy={isImporting}
          t={t}
          onCancel={() => setImportPending(null)}
          onMerge={() => executeImport('merge')}
          onReplace={() => executeImport('replace')}
        />
      )}

      {/* Confetti canvas (jalons 7, 30 et 100 jours) */}
      <ConfettiCanvas trigger={confettiTrigger} />

      {/* Modale de confirmation "Tout cocher" */}
      {confirmCheckAll && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="check-all-title"
          className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <div className="modal-panel animate-modal-in w-full max-w-[380px] p-6 space-y-4">
            <h3
              id="check-all-title"
              className="text-[16px] font-semibold text-[#f8fafc]"
            >
              {extra.checkAllConfirmTitle}
            </h3>
            <p className="text-[13px] text-white/65 leading-relaxed">
              {extra.checkAllConfirmDesc(uncheckedTodayCount)}
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={isCheckingAll}
                onClick={() => setConfirmCheckAll(false)}
                className="btn-secondary btn-compact text-[13px]"
              >
                {t.cancel}
              </button>
              <button
                type="button"
                disabled={isCheckingAll}
                onClick={handleCheckAllToday}
                className="btn-primary btn-compact text-[13px] disabled:opacity-60"
              >
                {extra.checkAllConfirmYes}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast notification Liquid Glass (avec action optionnelle Annuler) */}
      {toastState && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] min-[780px]:bottom-5 left-1/2 -translate-x-1/2 z-50 max-w-[92vw]"
        >
          <div
            className={`liquid-glass-toast animate-toast-in px-5 py-2.5 rounded-full text-[12px] font-medium text-[#f8fafc] whitespace-nowrap flex items-center gap-2.5 ${
              toastState.tone === 'warning'
                ? '!border-[var(--accent-coral)]/45'
                : toastState.tone === 'success'
                  ? '!border-[var(--accent-mint)]/40'
                  : ''
            }`}
          >
            {toastState.tone === 'warning' && (
              <AlertCircle
                className="w-4 h-4 text-[var(--accent-coral)] shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            )}
            {toastState.tone === 'success' && (
              <Check
                className="w-4 h-4 text-[var(--accent-mint)] shrink-0"
                strokeWidth={2}
                aria-hidden="true"
              />
            )}
            <span className="truncate">{toastState.message}</span>
            {toastState.actionLabel && toastState.onAction && (
              <>
                <span aria-hidden="true" className="text-white/30">
                  ·
                </span>
                <button
                  type="button"
                  onClick={toastState.onAction}
                  className="text-[#7cc4ff] hover:text-white font-semibold underline underline-offset-2 shrink-0"
                >
                  {toastState.actionLabel}
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
