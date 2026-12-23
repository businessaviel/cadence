export interface ChallengeMeta {
  fromName: string;
  startDate: string; // YYYY-MM-DD
  daysTotal: number;
  finished?: boolean;
}

export type Recurrence =
  | { type: 'daily' } // tous les jours
  | { type: 'weekly'; times: number } // 1..7 fois par semaine
  | { type: 'monthly'; times: number } // 1..31 fois par mois
  | { type: 'everyNWeeks'; n: number } // toutes les N semaines (1..52)
  | { type: 'everyNDays'; n: number } // tous les N jours (2..365)
  | { type: 'specificWeekdays'; days: number[] } // 0=dimanche..6=samedi
  | { type: 'specificMonthDays'; days: number[] }; // 1..31

export interface HabitMeta {
  freezes: number; // 0..3
  freezeMilestoneStreak: number;
  protectedDates: Record<string, boolean>;
  bestStreak: number;
  challenge?: ChallengeMeta;
  archived?: boolean;
  category?: string;
  weeklyTarget?: number; // legacy (migré automatiquement vers recurrence)
  recurrence?: Recurrence;
  notes?: string;
}

export interface Habit {
  id: string;
  ownerId: string;
  name: string;
  emoji: string;
  completedDates: Record<string, boolean>;
  createdAtMs: number;
  // Métadonnées synchronisées dans Firestore (/users/{uid}/sync/state)
  freezes: number;
  freezeMilestoneStreak: number;
  protectedDates: Record<string, boolean>;
  bestStreak: number;
  challenge?: ChallengeMeta;
  archived?: boolean;
  category?: string;
  weeklyTarget?: number; // legacy
  recurrence?: Recurrence;
  notes?: string;
}

export interface ReminderPref {
  enabled: boolean;
  time: string; // HH:MM
  lastNotifiedDate?: string; // YYYY-MM-DD
}

/**
 * Métadonnées utilisateur synchronisées dans Firestore (/users/{uid}/sync/state).
 */
export interface UserSyncState {
  habitMeta: Record<string, HabitMeta>;
  unlockedBadges: string[];
  totalCreatedCount: number;
  reminder: ReminderPref;
}

export interface InsightItem {
  id: string;
  icon: string;
  title: string;
  description: string;
}

export type BadgeId =
  | 'first_step'
  | 'solid_week'
  | 'iron_month'
  | 'centurion'
  | 'perfectionist'
  | 'regular_30'
  | 'launcher_10';

export interface BadgeDef {
  id: BadgeId;
  icon: string;
  unlocked: boolean;
}

export interface PendingChallengeInvite {
  challengeId: string;
  fromName: string;
  habitName: string;
  emoji: string;
}

export interface ParsedImportHabit {
  name: string;
  emoji: string;
  completedDates: Record<string, boolean>;
  freezes: number;
  protectedDates: Record<string, boolean>;
  bestStreak: number;
  category?: string;
  weeklyTarget?: number; // legacy
  recurrence?: Recurrence;
  notes?: string;
}
