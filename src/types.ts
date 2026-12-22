export interface ChallengeMeta {
  fromName: string;
  startDate: string; // YYYY-MM-DD
  daysTotal: number;
  finished?: boolean;
}

export interface HabitMeta {
  freezes: number; // 0..3
  freezeMilestoneStreak: number;
  protectedDates: Record<string, boolean>;
  bestStreak: number;
  challenge?: ChallengeMeta;
  archived?: boolean;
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
}
