import type { User } from 'firebase/auth';
import { doc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { db } from '../firebase';
import type { HabitMeta, ReminderPref } from '../types';
import { MAX_FREEZES } from './habits';

const LEGACY_STORAGE_PREFIX = 'cadenceSaasStore:';
const USERS_COLLECTION = 'users';
const MAX_SYNC_HABIT_META = 100;
const MAX_SYNC_BADGES = 20;

export interface MigrationResult {
  migrated: boolean;
  error?: boolean;
}

/**
 * Migre les anciennes métadonnées locales (cadenceSaasStore:<uid>)
 * vers Firestore (/users/{uid}/sync/state), puis supprime l'ancienne clé.
 */
export async function migrateLocalStorageToFirestore(
  user: User,
  language: string,
): Promise<MigrationResult> {
  if (!user || !user.emailVerified) return { migrated: false };
  const storageKey = `${LEGACY_STORAGE_PREFIX}${user.uid}`;

  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(storageKey);
  } catch {
    return { migrated: false };
  }

  if (!raw) return { migrated: false };

  let parsed: Record<string, unknown>;
  try {
    const candidate: unknown = JSON.parse(raw);
    if (!candidate || typeof candidate !== 'object') {
      window.localStorage.removeItem(storageKey);
      return { migrated: false };
    }
    parsed = candidate as Record<string, unknown>;
  } catch {
    try {
      window.localStorage.removeItem(storageKey);
    } catch {
      // ignore
    }
    return { migrated: false };
  }

  // Assainissement des métadonnées utilisateur synchronisées
  const rawMeta =
    parsed.habitMeta && typeof parsed.habitMeta === 'object'
      ? (parsed.habitMeta as Record<string, HabitMeta>)
      : {};
  const habitMeta: Record<string, HabitMeta> = {};
  for (const [key, val] of Object.entries(rawMeta).slice(0, MAX_SYNC_HABIT_META)) {
    if (!val || typeof val !== 'object') continue;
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
    };
  }

  const unlockedBadges = Array.isArray(parsed.unlockedBadges)
    ? parsed.unlockedBadges
        .filter((x): x is string => typeof x === 'string')
        .slice(0, MAX_SYNC_BADGES)
    : [];

  const totalCreatedCount =
    typeof parsed.totalCreatedCount === 'number' &&
    Number.isFinite(parsed.totalCreatedCount)
      ? Math.max(0, Math.min(10000, Math.floor(parsed.totalCreatedCount)))
      : 0;

  const rawReminder =
    parsed.reminder && typeof parsed.reminder === 'object'
      ? (parsed.reminder as Record<string, unknown>)
      : null;
  const reminderTime =
    rawReminder &&
    typeof rawReminder.time === 'string' &&
    /^\d{2}:\d{2}$/.test(rawReminder.time)
      ? rawReminder.time
      : '09:00';
  const reminder: ReminderPref = {
    enabled: Boolean(rawReminder?.enabled),
    time: reminderTime,
    ...(rawReminder && typeof rawReminder.lastNotifiedDate === 'string'
      ? { lastNotifiedDate: rawReminder.lastNotifiedDate.slice(0, 10) }
      : {}),
  };

  try {
    const batch = writeBatch(db);
    // Écriture atomique dans /users/{uid}/sync/state (seul document synchronisé client autorisé)
    batch.set(
      doc(db, USERS_COLLECTION, user.uid, 'sync', 'state'),
      {
        ownerId: user.uid,
        habitMeta,
        unlockedBadges,
        totalCreatedCount,
        reminder,
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );

    // Sauvegarde du profil utilisateur (sans aucun champ de facturation)
    batch.set(
      doc(db, USERS_COLLECTION, user.uid, 'profile', 'current'),
      {
        ownerId: user.uid,
        email: (user.email ?? '').slice(0, 160),
        displayName: (user.displayName ?? '').slice(0, 80),
        language: language.slice(0, 8),
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );

    await batch.commit();
    window.localStorage.removeItem(storageKey);
    return { migrated: true };
  } catch (error) {
    console.warn('Migration localStorage -> Firestore différée :', error);
    return { migrated: false, error: true };
  }
}
