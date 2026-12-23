import { useCallback, useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type { ParsedImportHabit } from '../types';
import { DATE_KEY_PATTERN, sanitizeControlChars } from '../utils/habits';
import {
  emojiToLucideIconName,
  isHabitIconName,
} from '../components/HabitIcon';

export const HABIT_COLLECTION = 'habits';
export const HABIT_QUERY_LIMIT = 50;

export interface RawHabitDoc {
  id: string;
  ownerId: string;
  name: string;
  emoji: string;
  completedDates: Record<string, boolean>;
  createdAtMs: number;
}

function generateHabitId(): string {
  const rand = Math.random().toString(36).slice(2, 9);
  return `h_${Date.now()}_${rand}`;
}

export interface UseHabitsResult {
  rawHabits: RawHabitDoc[];
  habitsLoaded: boolean;
  createHabit: (name: string, emoji: string) => Promise<string>;
  renameHabit: (habitId: string, nextName: string) => Promise<void>;
  toggleHabitDate: (
    habitId: string,
    dateKey: string,
    shouldMarkDone: boolean,
  ) => Promise<void>;
  removeHabit: (habitId: string) => Promise<void>;
  restoreHabit: (habit: {
    id: string;
    name: string;
    emoji: string;
    completedDates: Record<string, boolean>;
  }) => Promise<string>;
  importHabits: (
    items: ParsedImportHabit[],
    mode: 'merge' | 'replace',
    existingIds: string[],
  ) => Promise<number>;
}

/**
 * Lit et écrit les habitudes de l'utilisateur dans Firestore en temps réel.
 * Profite automatiquement du cache hors-ligne IndexedDB de Firebase.
 */
export function useHabits(
  user: User | null,
  authReady: boolean,
  onError?: () => void,
): UseHabitsResult {
  const [rawHabits, setRawHabits] = useState<RawHabitDoc[]>([]);
  const [habitsLoaded, setHabitsLoaded] = useState(false);

  useEffect(() => {
    if (!authReady) return;
    if (!user || !user.emailVerified) {
      setRawHabits([]);
      setHabitsLoaded(false);
      return;
    }

    const q = query(
      collection(db, HABIT_COLLECTION),
      where('ownerId', '==', user.uid),
      limit(HABIT_QUERY_LIMIT),
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const items: RawHabitDoc[] = snapshot.docs.map((snap) => {
          const data = snap.data();
          const createdTs = data.createdAt as Timestamp | undefined;
          const rawDates =
            data.completedDates && typeof data.completedDates === 'object'
              ? (data.completedDates as Record<string, unknown>)
              : {};
          const completedDates: Record<string, boolean> = {};
          Object.keys(rawDates).forEach((k) => {
            if (DATE_KEY_PATTERN.test(k) && rawDates[k] === true) {
              completedDates[k] = true;
            }
          });
          return {
            id: snap.id,
            ownerId: String(data.ownerId ?? ''),
            name: String(data.name ?? ''),
            emoji: String(data.emoji ?? ''),
            completedDates,
            createdAtMs: createdTs?.toMillis?.() ?? 0,
          };
        });
        items.sort((a, b) => b.createdAtMs - a.createdAtMs);
        setRawHabits(items);
        setHabitsLoaded(true);
      },
      (error) => {
        setHabitsLoaded(true);
        console.error('Firestore habits listener error:', error);
        onError?.();
      },
    );

    return unsubscribe;
  }, [authReady, user, onError]);

  const migratedIdsRef = useRef<Set<string>>(new Set());

  // Migration automatique des anciennes habitudes (emoji -> nom d'icône Lucide) dans Firestore
  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) {
      migratedIdsRef.current.clear();
      return;
    }
    if (!habitsLoaded || rawHabits.length === 0) return;

    const toMigrate = rawHabits.filter(
      (raw) =>
        !isHabitIconName(raw.emoji) && !migratedIdsRef.current.has(raw.id),
    );
    if (toMigrate.length === 0) return;

    toMigrate.forEach((raw) => migratedIdsRef.current.add(raw.id));

    const batch = writeBatch(db);
    toMigrate.forEach((raw) => {
      batch.update(doc(db, HABIT_COLLECTION, raw.id), {
        emoji: emojiToLucideIconName(raw.emoji),
        updatedAt: serverTimestamp(),
      });
    });

    void batch.commit().catch((error) => {
      toMigrate.forEach((raw) => migratedIdsRef.current.delete(raw.id));
      console.error('Habit icon migration error:', error);
    });
  }, [authReady, user, habitsLoaded, rawHabits]);

  const createHabit = useCallback(
    async (name: string, emoji: string): Promise<string> => {
      if (!user) throw new Error('Utilisateur non authentifié');
      const id = generateHabitId();
      const path = `${HABIT_COLLECTION}/${id}`;
      try {
        await setDoc(doc(db, HABIT_COLLECTION, id), {
          ownerId: user.uid,
          name,
          emoji: emojiToLucideIconName(emoji),
          completedDates: {},
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        return id;
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    },
    [user],
  );

  const renameHabit = useCallback(
    async (habitId: string, nextName: string) => {
      if (!user) throw new Error('Utilisateur non authentifié');
      const cleanName = sanitizeControlChars(nextName, 40);
      if (!cleanName) throw new Error('Nom invalide');
      const path = `${HABIT_COLLECTION}/${habitId}`;
      try {
        await updateDoc(doc(db, HABIT_COLLECTION, habitId), {
          name: cleanName,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [user],
  );

  const toggleHabitDate = useCallback(
    async (habitId: string, dateKey: string, shouldMarkDone: boolean) => {
      if (!user) throw new Error('Utilisateur non authentifié');
      const path = `${HABIT_COLLECTION}/${habitId}`;
      try {
        await updateDoc(doc(db, HABIT_COLLECTION, habitId), {
          [`completedDates.${dateKey}`]: shouldMarkDone ? true : deleteField(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [user],
  );

  const removeHabit = useCallback(
    async (habitId: string) => {
      if (!user) throw new Error('Utilisateur non authentifié');
      const path = `${HABIT_COLLECTION}/${habitId}`;
      try {
        await deleteDoc(doc(db, HABIT_COLLECTION, habitId));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    },
    [user],
  );

  // Recrée l'habitude avec son identifiant d'origine et ses dates cochées (compatible firestore.rules).
  const restoreHabit = useCallback(
    async (habit: {
      id: string;
      name: string;
      emoji: string;
      completedDates: Record<string, boolean>;
    }): Promise<string> => {
      if (!user) throw new Error('Utilisateur non authentifié');
      const path = `${HABIT_COLLECTION}/${habit.id}`;
      const cleanDates: Record<string, boolean> = {};
      Object.keys(habit.completedDates).forEach((k) => {
        if (DATE_KEY_PATTERN.test(k) && habit.completedDates[k] === true) {
          cleanDates[k] = true;
        }
      });
      try {
        await setDoc(doc(db, HABIT_COLLECTION, habit.id), {
          ownerId: user.uid,
          name: habit.name,
          emoji: emojiToLucideIconName(habit.emoji),
          completedDates: cleanDates,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        return habit.id;
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    },
    [user],
  );

  const importHabits = useCallback(
    async (
      items: ParsedImportHabit[],
      mode: 'merge' | 'replace',
      existingIds: string[],
    ): Promise<number> => {
      if (!user) throw new Error('Utilisateur non authentifié');
      const batch = writeBatch(db);
      if (mode === 'replace') {
        existingIds.forEach((id) => batch.delete(doc(db, HABIT_COLLECTION, id)));
      }
      const allowedCount =
        mode === 'replace'
          ? Math.min(items.length, HABIT_QUERY_LIMIT)
          : Math.min(
              items.length,
              Math.max(0, HABIT_QUERY_LIMIT - existingIds.length),
            );
      items.slice(0, allowedCount).forEach((item) => {
        const id = generateHabitId();
        batch.set(doc(db, HABIT_COLLECTION, id), {
          ownerId: user.uid,
          name: item.name,
          emoji: emojiToLucideIconName(item.emoji),
          completedDates: item.completedDates,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
      try {
        await batch.commit();
        return allowedCount;
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, HABIT_COLLECTION);
      }
    },
    [user],
  );

  return {
    rawHabits,
    habitsLoaded,
    createHabit,
    renameHabit,
    toggleHabitDate,
    removeHabit,
    restoreHabit,
    importHabits,
  };
}
