import type {
  BadgeDef,
  Habit,
  InsightItem,
  ParsedImportHabit,
  Recurrence,
  UserSyncState,
} from '../types';
import type { LangCode, Translations } from '../i18n';
import type { AppExtraCopy } from '../i18nApp';
import { emojiToLucideIconName } from '../components/HabitIcon';

export const DATE_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
export const REMINDER_TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
export const MAX_FREEZES = 3;
export const MAX_IMPORT_HABITS = 200;
export const MAX_IMPORT_FILE_BYTES = 512 * 1024;
export const MAX_IMPORT_JSON_DEPTH = 6;
export const MAX_CATEGORY_LENGTH = 24;
export const MIN_WEEKLY_TARGET = 1;
export const MAX_WEEKLY_TARGET = 7;
export const DEFAULT_WEEKLY_TARGET = 7;
export const MAX_NOTES_LENGTH = 500;

/**
 * Supprime les caractères de contrôle ASCII et tronque à la longueur maximale autorisée.
 */
export function sanitizeControlChars(value: string, maxLen?: number): string {
  const cleaned = value.replace(/[\u0000-\u001f\u007f]/g, '').trim();
  return typeof maxLen === 'number' ? cleaned.slice(0, maxLen) : cleaned;
}

/**
 * Nettoie les notes personnelles (conserve les retours à la ligne, max 500 caractères).
 */
export function sanitizeHabitNotes(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const normalized = raw
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, '');
  return normalized.slice(0, MAX_NOTES_LENGTH);
}

/**
 * Normalise une catégorie ou un tag libre d'habitude (max 24 caractères).
 */
export function normalizeHabitCategory(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return sanitizeControlChars(raw, MAX_CATEGORY_LENGTH);
}

/**
 * Vérifie itérativement si un objet JSON dépasse une profondeur d'imbrication donnée.
 */
export function exceedsJsonDepth(root: unknown, maxDepth: number): boolean {
  const stack: Array<{ node: unknown; depth: number }> = [
    { node: root, depth: 1 },
  ];
  while (stack.length > 0) {
    const current = stack.pop();
    if (!current) continue;
    const { node, depth } = current;
    if (node !== null && typeof node === 'object') {
      if (depth > maxDepth) return true;
      const children = Array.isArray(node) ? node : Object.values(node);
      for (const child of children) {
        if (child !== null && typeof child === 'object') {
          stack.push({ node: child, depth: depth + 1 });
        }
      }
    }
  }
  return false;
}

export function createDefaultSyncState(): UserSyncState {
  return {
    habitMeta: {},
    unlockedBadges: [],
    totalCreatedCount: 0,
    reminder: { enabled: false, time: '09:00' },
  };
}

export function localDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function todayKey(): string {
  return localDateKey(new Date());
}

export function shiftedDate(offsetDays: number): Date {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + offsetDays);
  return d;
}

export function daysBetween(startKey: string, endKey: string): number {
  const [sy, sm, sd] = startKey.split('-').map(Number);
  const [ey, em, ed] = endKey.split('-').map(Number);
  const s = new Date(sy, sm - 1, sd, 12, 0, 0, 0).getTime();
  const e = new Date(ey, em - 1, ed, 12, 0, 0, 0).getTime();
  return Math.round((e - s) / (24 * 60 * 60 * 1000));
}

export function isHabitDoneOn(habit: Habit, dateKey: string): boolean {
  return Boolean(
    habit.completedDates[dateKey] || habit.protectedDates[dateKey],
  );
}

/**
 * Normalise un objectif hebdomadaire hérité (entier de 1 à 7, 7 par défaut).
 */
export function normalizeWeeklyTarget(raw: unknown): number {
  if (typeof raw !== 'number' || !Number.isFinite(raw)) {
    return DEFAULT_WEEKLY_TARGET;
  }
  return Math.max(MIN_WEEKLY_TARGET, Math.min(MAX_WEEKLY_TARGET, Math.round(raw)));
}

function clampInt(raw: unknown, min: number, max: number, fallback: number): number {
  if (typeof raw !== 'number' || !Number.isFinite(raw)) return fallback;
  return Math.max(min, Math.min(max, Math.round(raw)));
}

function sanitizeNumberList(raw: unknown, min: number, max: number): number[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<number>();
  for (const item of raw) {
    if (typeof item === 'number' && Number.isFinite(item)) {
      const n = Math.round(item);
      if (n >= min && n <= max) seen.add(n);
    }
  }
  return Array.from(seen).sort((a, b) => a - b);
}

/**
 * Normalise une récurrence libre (7 variantes) avec migration automatique
 * depuis l'ancien champ `weeklyTarget`.
 */
export function normalizeRecurrence(
  raw: unknown,
  legacyWeeklyTarget?: unknown,
): Recurrence {
  if (raw && typeof raw === 'object') {
    const obj = raw as Record<string, unknown>;
    switch (obj.type) {
      case 'daily':
        return { type: 'daily' };
      case 'weekly': {
        const times = clampInt(obj.times, 1, 7, 3);
        return times === 7 ? { type: 'daily' } : { type: 'weekly', times };
      }
      case 'monthly':
        return { type: 'monthly', times: clampInt(obj.times, 1, 31, 4) };
      case 'everyNWeeks':
        return { type: 'everyNWeeks', n: clampInt(obj.n, 1, 52, 2) };
      case 'everyNDays': {
        const n = clampInt(obj.n, 1, 365, 2);
        return n === 1 ? { type: 'daily' } : { type: 'everyNDays', n };
      }
      case 'specificWeekdays': {
        const days = sanitizeNumberList(obj.days, 0, 6);
        if (days.length === 7) return { type: 'daily' };
        if (days.length > 0) return { type: 'specificWeekdays', days };
        return { type: 'daily' };
      }
      case 'specificMonthDays': {
        const days = sanitizeNumberList(obj.days, 1, 31);
        if (days.length > 0) return { type: 'specificMonthDays', days };
        return { type: 'monthly', times: 1 };
      }
      default:
        break;
    }
  }
  const legacy = normalizeWeeklyTarget(legacyWeeklyTarget);
  if (legacy < MAX_WEEKLY_TARGET) {
    return { type: 'weekly', times: legacy };
  }
  return { type: 'daily' };
}

export function getHabitRecurrence(habit: Pick<Habit, 'recurrence' | 'weeklyTarget'>): Recurrence {
  return normalizeRecurrence(habit.recurrence, habit.weeklyTarget);
}

/** Convertit une date locale YYYY-MM-DD en Date midi local. */
function dateFromKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0, 0);
}

/** Date d'ancrage d'une habitude pour les intervalles (everyNDays / everyNWeeks). */
function getHabitAnchorKey(habit: Habit): string {
  let anchor = habit.createdAtMs > 0 ? localDateKey(new Date(habit.createdAtMs)) : todayKey();
  const keys = [
    ...Object.keys(habit.completedDates).filter((k) => habit.completedDates[k]),
    ...Object.keys(habit.protectedDates).filter((k) => habit.protectedDates[k]),
  ];
  for (const k of keys) {
    if (DATE_KEY_PATTERN.test(k) && k < anchor) anchor = k;
  }
  return anchor;
}

/**
 * Retourne les 7 clés YYYY-MM-DD (lundi -> dimanche) de la semaine demandée
 * (0 = semaine en cours, -1 = semaine précédente, etc.).
 */
export function getWeekDateKeys(weekOffset = 0): string[] {
  const now = shiftedDate(0);
  const dowFromMon = (now.getDay() + 6) % 7;
  const mondayOffset = -dowFromMon + weekOffset * 7;
  const keys: string[] = [];
  for (let i = 0; i < 7; i += 1) {
    keys.push(localDateKey(shiftedDate(mondayOffset + i)));
  }
  return keys;
}

/** Retourne toutes les clés YYYY-MM-DD du mois calendaire (0 = mois courant). */
export function getMonthDateKeys(monthOffset = 0): string[] {
  const now = shiftedDate(0);
  const year = now.getFullYear();
  const month = now.getMonth() + monthOffset;
  const first = new Date(year, month, 1, 12, 0, 0, 0);
  const targetMonth = first.getMonth();
  const keys: string[] = [];
  const cursor = new Date(first.getTime());
  while (cursor.getMonth() === targetMonth) {
    keys.push(localDateKey(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }
  return keys;
}

/** Indique si une habitude est prévue à la date donnée selon sa récurrence. */
export function isHabitDueOn(habit: Habit, dateKey: string): boolean {
  const rec = getHabitRecurrence(habit);
  switch (rec.type) {
    case 'daily':
    case 'weekly':
    case 'monthly':
      return true;
    case 'everyNDays': {
      const anchor = getHabitAnchorKey(habit);
      const diff = daysBetween(anchor, dateKey);
      return ((diff % rec.n) + rec.n) % rec.n === 0;
    }
    case 'everyNWeeks': {
      const anchor = getHabitAnchorKey(habit);
      const interval = rec.n * 7;
      const diff = daysBetween(anchor, dateKey);
      return ((diff % interval) + interval) % interval === 0;
    }
    case 'specificWeekdays': {
      const d = dateFromKey(dateKey);
      return rec.days.includes(d.getDay());
    }
    case 'specificMonthDays': {
      const d = dateFromKey(dateKey);
      return rec.days.includes(d.getDate());
    }
  }
}

export interface RecurrenceProgress {
  done: number;
  target: number;
  period: 'day' | 'week' | 'month' | 'interval';
  met: boolean;
  isDaily: boolean;
  percentage: number;
}

/**
 * Calcule la progression dans la période courante adaptée à la récurrence.
 */
export function computeRecurrenceProgress(habit: Habit): RecurrenceProgress {
  const rec = getHabitRecurrence(habit);
  const today = todayKey();

  if (rec.type === 'daily') {
    const done = isHabitDoneOn(habit, today) ? 1 : 0;
    return {
      done,
      target: 1,
      period: 'day',
      met: done >= 1,
      isDaily: true,
      percentage: done * 100,
    };
  }

  if (rec.type === 'weekly') {
    const done = getWeekDateKeys(0).filter((k) => isHabitDoneOn(habit, k)).length;
    const target = rec.times;
    return {
      done,
      target,
      period: 'week',
      met: done >= target,
      isDaily: false,
      percentage: Math.min(100, Math.round((done / target) * 100)),
    };
  }

  if (rec.type === 'monthly') {
    const done = getMonthDateKeys(0).filter((k) => isHabitDoneOn(habit, k)).length;
    const target = rec.times;
    return {
      done,
      target,
      period: 'month',
      met: done >= target,
      isDaily: false,
      percentage: Math.min(100, Math.round((done / target) * 100)),
    };
  }

  if (rec.type === 'specificWeekdays') {
    const weekKeys = getWeekDateKeys(0);
    const scheduled = weekKeys.filter((k) => rec.days.includes(dateFromKey(k).getDay()));
    const done = scheduled.filter((k) => isHabitDoneOn(habit, k)).length;
    const target = Math.max(1, scheduled.length);
    return {
      done,
      target,
      period: 'week',
      met: done >= target,
      isDaily: false,
      percentage: Math.min(100, Math.round((done / target) * 100)),
    };
  }

  if (rec.type === 'specificMonthDays') {
    const monthKeys = getMonthDateKeys(0);
    const scheduled = monthKeys.filter((k) => rec.days.includes(dateFromKey(k).getDate()));
    const done = scheduled.filter((k) => isHabitDoneOn(habit, k)).length;
    const target = Math.max(1, scheduled.length);
    return {
      done,
      target,
      period: 'month',
      met: done >= target,
      isDaily: false,
      percentage: Math.min(100, Math.round((done / target) * 100)),
    };
  }

  // everyNDays / everyNWeeks
  const span = rec.type === 'everyNWeeks' ? rec.n * 7 : rec.n;
  const anchor = getHabitAnchorKey(habit);
  const elapsed = Math.max(0, daysBetween(anchor, today));
  const cycleStartOffset = elapsed % span;
  let done = 0;
  for (let i = 0; i <= cycleStartOffset; i += 1) {
    if (isHabitDoneOn(habit, localDateKey(shiftedDate(-i)))) {
      done = 1;
      break;
    }
  }
  return {
    done,
    target: 1,
    period: 'interval',
    met: done >= 1,
    isDaily: false,
    percentage: done * 100,
  };
}

/** Compatibilité : progression hebdomadaire pour les vues existantes. */
export function computeWeeklyProgress(habit: Habit): {
  done: number;
  target: number;
  isCustomWeekly: boolean;
  met: boolean;
} {
  const prog = computeRecurrenceProgress(habit);
  return {
    done: prog.done,
    target: prog.target,
    isCustomWeekly: !prog.isDaily,
    met: prog.met,
  };
}

/** Indique si un rappel doit inclure cette habitude aujourd'hui. */
export function isHabitDueForReminder(habit: Habit, dateKey: string): boolean {
  if (isHabitDoneOn(habit, dateKey)) return false;
  const rec = getHabitRecurrence(habit);
  if (rec.type === 'daily') return true;
  if (rec.type === 'weekly' || rec.type === 'monthly') {
    return !computeRecurrenceProgress(habit).met;
  }
  if (rec.type === 'everyNDays' || rec.type === 'everyNWeeks') {
    return !computeRecurrenceProgress(habit).met && isHabitDueOn(habit, dateKey);
  }
  return isHabitDueOn(habit, dateKey);
}

/**
 * Calcule le taux de réussite (0..100%) sur une fenêtre de N jours
 * adapté au type de récurrence.
 */
export function computeHabitRate(habit: Habit, windowDays = 30): number {
  const rec = getHabitRecurrence(habit);
  if (rec.type === 'daily') {
    let done = 0;
    for (let i = 0; i < windowDays; i += 1) {
      if (isHabitDoneOn(habit, localDateKey(shiftedDate(-i)))) done += 1;
    }
    return Math.min(100, Math.round((done / Math.max(1, windowDays)) * 100));
  }

  if (rec.type === 'weekly') {
    let done = 0;
    for (let i = 0; i < windowDays; i += 1) {
      if (isHabitDoneOn(habit, localDateKey(shiftedDate(-i)))) done += 1;
    }
    const expected = (windowDays / 7) * rec.times;
    return Math.min(100, Math.round((done / Math.max(1, expected)) * 100));
  }

  if (rec.type === 'monthly') {
    let done = 0;
    for (let i = 0; i < windowDays; i += 1) {
      if (isHabitDoneOn(habit, localDateKey(shiftedDate(-i)))) done += 1;
    }
    const expected = Math.max(1, (windowDays / 30) * rec.times);
    return Math.min(100, Math.round((done / expected) * 100));
  }

  if (rec.type === 'everyNDays' || rec.type === 'everyNWeeks') {
    const span = rec.type === 'everyNWeeks' ? rec.n * 7 : rec.n;
    let done = 0;
    for (let i = 0; i < windowDays; i += 1) {
      if (isHabitDoneOn(habit, localDateKey(shiftedDate(-i)))) done += 1;
    }
    const expected = Math.max(1, windowDays / span);
    return Math.min(100, Math.round((done / expected) * 100));
  }

  // specificWeekdays / specificMonthDays : uniquement sur les jours planifiés
  let scheduled = 0;
  let done = 0;
  for (let i = 0; i < windowDays; i += 1) {
    const key = localDateKey(shiftedDate(-i));
    if (isHabitDueOn(habit, key)) {
      scheduled += 1;
      if (isHabitDoneOn(habit, key)) done += 1;
    }
  }
  if (scheduled === 0) return 0;
  return Math.min(100, Math.round((done / scheduled) * 100));
}

/** Formate un libellé court et lisible pour un badge de récurrence. */
export function formatRecurrenceLabel(
  rec: Recurrence,
  t: Translations,
  extra: AppExtraCopy,
): string {
  switch (rec.type) {
    case 'daily':
      return extra.recDailyShort;
    case 'weekly':
      return extra.recWeeklyShort(rec.times);
    case 'monthly':
      return extra.recMonthlyShort(rec.times);
    case 'everyNWeeks':
      return extra.recEveryNWeeksShort(rec.n);
    case 'everyNDays':
      return extra.recEveryNDaysShort(rec.n);
    case 'specificWeekdays': {
      const ordered = [...rec.days].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7));
      return ordered.map((d) => t.weekShort[d]).join(', ');
    }
    case 'specificMonthDays': {
      const sorted = [...rec.days].sort((a, b) => a - b);
      const preview = sorted.slice(0, 4).join(', ');
      return extra.recMonthDaysShort(
        sorted.length > 4 ? `${preview}…` : preview,
      );
    }
  }
}

/**
 * Calcule la série active en respectant la récurrence de l'habitude.
 */
export function computeStreak(habit: Habit): number {
  const rec = getHabitRecurrence(habit);
  const today = todayKey();

  if (rec.type === 'daily') {
    let streak = 0;
    let offset = 0;
    if (!isHabitDoneOn(habit, localDateKey(shiftedDate(0)))) {
      offset = -1;
    }
    while (isHabitDoneOn(habit, localDateKey(shiftedDate(offset)))) {
      streak += 1;
      offset -= 1;
    }
    return streak;
  }

  if (rec.type === 'weekly') {
    const thisWeekDone = getWeekDateKeys(0).filter((k) =>
      isHabitDoneOn(habit, k),
    ).length;
    let totalStreak = thisWeekDone;
    let weekOffset = -1;
    while (weekOffset >= -520) {
      const doneInWeek = getWeekDateKeys(weekOffset).filter((k) =>
        isHabitDoneOn(habit, k),
      ).length;
      if (doneInWeek < rec.times) break;
      totalStreak += doneInWeek;
      weekOffset -= 1;
    }
    return totalStreak;
  }

  if (rec.type === 'monthly') {
    const thisMonthDone = getMonthDateKeys(0).filter((k) =>
      isHabitDoneOn(habit, k),
    ).length;
    let totalStreak = thisMonthDone;
    let monthOffset = -1;
    while (monthOffset >= -120) {
      const doneInMonth = getMonthDateKeys(monthOffset).filter((k) =>
        isHabitDoneOn(habit, k),
      ).length;
      if (doneInMonth < rec.times) break;
      totalStreak += doneInMonth;
      monthOffset -= 1;
    }
    return totalStreak;
  }

  if (rec.type === 'everyNDays' || rec.type === 'everyNWeeks') {
    const span = rec.type === 'everyNWeeks' ? rec.n * 7 : rec.n;
    const anchor = getHabitAnchorKey(habit);
    const elapsed = Math.max(0, daysBetween(anchor, today));
    const currentCycleStart = Math.floor(elapsed / span) * span;
    let streak = 0;

    // Vérifie la fenêtre courante (grâce si non terminée)
    let currentDone = false;
    for (let d = currentCycleStart; d <= elapsed; d += 1) {
      const key = localDateKey(shiftedDate(d - elapsed));
      if (isHabitDoneOn(habit, key)) {
        currentDone = true;
        break;
      }
    }
    if (currentDone) streak += 1;

    let cycleStart = currentCycleStart - span;
    while (cycleStart >= -3650) {
      let hit = false;
      for (let d = cycleStart; d < cycleStart + span; d += 1) {
        const key = localDateKey(shiftedDate(d - elapsed));
        if (isHabitDoneOn(habit, key)) {
          hit = true;
          break;
        }
      }
      if (!hit) break;
      streak += 1;
      cycleStart -= span;
    }
    return streak;
  }

  // specificWeekdays / specificMonthDays
  let streak = 0;
  for (let offset = 0; offset >= -1095; offset -= 1) {
    const key = localDateKey(shiftedDate(offset));
    if (!isHabitDueOn(habit, key)) continue;
    const done = isHabitDoneOn(habit, key);
    if (done) {
      streak += 1;
    } else if (offset === 0) {
      continue; // grâce sur aujourd'hui non encore coché
    } else {
      break;
    }
  }
  return streak;
}

/**
 * Returns true if yesterday was missed while the day before yesterday
 * was completed/protected (eligible for a Streak Freeze).
 */
export function canFreezeYesterday(habit: Habit): boolean {
  const yesterday = localDateKey(shiftedDate(-1));
  const twoDaysAgo = localDateKey(shiftedDate(-2));
  return !isHabitDoneOn(habit, yesterday) && isHabitDoneOn(habit, twoDaysAgo);
}

export function computeLifeScore(habits: Habit[]): number {
  if (habits.length === 0) return 0;
  const today = todayKey();
  const todayDone = habits.filter((h) => {
    if (isHabitDoneOn(h, today)) return true;
    const prog = computeRecurrenceProgress(h);
    if (prog.met) return true;
    return !isHabitDueOn(h, today);
  }).length;
  const todayPct = (todayDone / habits.length) * 100;

  let periodRatioSum = 0;
  habits.forEach((h) => {
    const prog = computeRecurrenceProgress(h);
    if (prog.isDaily) {
      let done7 = 0;
      for (let i = 0; i < 7; i += 1) {
        if (isHabitDoneOn(h, localDateKey(shiftedDate(-i)))) done7 += 1;
      }
      periodRatioSum += done7 / 7;
    } else {
      periodRatioSum += Math.min(1, prog.done / Math.max(1, prog.target));
    }
  });
  const weekPct = (periodRatioSum / habits.length) * 100;

  return Math.round(weekPct * 0.6 + todayPct * 0.4);
}

export function getLifeScoreMeta(
  score: number,
  t: Translations,
): { label: string; color: string } {
  if (score <= 30) return { label: t.lifeDiff, color: '#ef7b78' };
  if (score <= 60) return { label: t.lifeStable, color: '#8fb8e6' };
  if (score <= 85) return { label: t.lifeGood, color: '#5eb3f6' };
  return { label: t.lifeExcellent, color: '#e8f4ff' };
}

export function computeInsights(
  habits: Habit[],
  lang: LangCode,
  t: Translations,
): InsightItem[] | null {
  if (habits.length === 0) return null;

  // Check if at least 7 distinct days have any logged activity
  const loggedDays = new Set<string>();
  habits.forEach((h) => {
    Object.keys(h.completedDates).forEach((k) => {
      if (h.completedDates[k]) loggedDays.add(k);
    });
    Object.keys(h.protectedDates).forEach((k) => {
      if (h.protectedDates[k]) loggedDays.add(k);
    });
  });

  if (loggedDays.size < 7) return null;

  const weekdayTotals = [0, 0, 0, 0, 0, 0, 0];
  const weekdayDone = [0, 0, 0, 0, 0, 0, 0];
  const weekdayFmt = new Intl.DateTimeFormat(lang, { weekday: 'long' });

  let recent7Done = 0;
  let prev7Done = 0;

  for (let i = 0; i < 30; i += 1) {
    const d = shiftedDate(-i);
    const key = localDateKey(d);
    const dow = d.getDay();
    habits.forEach((h) => {
      weekdayTotals[dow] += 1;
      if (isHabitDoneOn(h, key)) {
        weekdayDone[dow] += 1;
        if (i < 7) recent7Done += 1;
        else if (i < 14) prev7Done += 1;
      }
    });
  }

  const weekdayRates = weekdayTotals.map((total, idx) => ({
    idx,
    rate: total > 0 ? Math.round((weekdayDone[idx] / total) * 100) : 0,
    name: weekdayFmt.format(
      new Date(2025, 0, 5 + idx, 12, 0, 0, 0),
    ),
  }));

  const sortedDays = [...weekdayRates].sort((a, b) => b.rate - a.rate);
  const bestDay = sortedDays[0];
  const worstDay = sortedDays[sortedDays.length - 1];
  const avgDayRate =
    weekdayRates.reduce((sum, x) => sum + x.rate, 0) / weekdayRates.length;
  const diffBest = Math.max(0, Math.round(bestDay.rate - avgDayRate));

  const recentPct = Math.round((recent7Done / (habits.length * 7)) * 100);
  const prevPct = Math.round((prev7Done / (habits.length * 7)) * 100);
  const trendDiff = recentPct - prevPct;

  const habitRates = habits
    .map((h) => {
      let done = 0;
      for (let i = 0; i < 14; i += 1) {
        if (isHabitDoneOn(h, localDateKey(shiftedDate(-i)))) done += 1;
      }
      return {
        habit: h,
        rate: Math.round((done / 14) * 100),
      };
    })
    .sort((a, b) => b.rate - a.rate);

  const strongest = habitRates[0];
  const weakest = habitRates[habitRates.length - 1];

  const items: InsightItem[] = [
    {
      id: 'best_day',
      icon: 'best_day',
      title: t.insightBestDayTitle,
      description: t.insightBestDayDesc(bestDay.name, diffBest),
    },
    {
      id: 'worst_day',
      icon: 'worst_day',
      title: t.insightWorstDayTitle,
      description: t.insightWorstDayDesc(worstDay.name, worstDay.rate),
    },
    {
      id: 'trend',
      icon: trendDiff >= 0 ? 'trend_up' : 'trend_down',
      title: t.insightTrendTitle,
      description:
        trendDiff >= 0
          ? t.insightTrendUp(Math.abs(trendDiff))
          : t.insightTrendDown(Math.abs(trendDiff)),
    },
  ];

  if (strongest) {
    items.push({
      id: 'strongest',
      icon: strongest.habit.emoji,
      title: t.insightStrongTitle,
      description: t.insightStrongDesc(
        strongest.habit.name,
        strongest.rate,
      ),
    });
  }

  if (weakest && habits.length > 1 && weakest.habit.id !== strongest.habit.id) {
    items.push({
      id: 'weakest',
      icon: weakest.habit.emoji,
      title: t.insightWeakTitle,
      description: t.insightWeakDesc(
        weakest.habit.name,
        weakest.rate,
      ),
    });
  }

  return items;
}

export function evaluateBadges(
  habits: Habit[],
  totalCreatedCount: number,
  previouslyUnlocked: string[],
): { badges: BadgeDef[]; newlyUnlocked: string[] } {
  const maxBest = habits.reduce(
    (max, h) => Math.max(max, computeStreak(h), h.bestStreak),
    0,
  );

  // Check if any day had 100% completion across all habits
  let hasPerfectDay = false;
  if (habits.length > 0) {
    for (let i = 0; i < 90; i += 1) {
      const key = localDateKey(shiftedDate(-i));
      if (habits.every((h) => isHabitDoneOn(h, key))) {
        hasPerfectDay = true;
        break;
      }
    }
  }

  // Check 30 consecutive days with at least 1 completed habit
  let anyStreak = 0;
  let offset = 0;
  const hasAnyToday = habits.some((h) => isHabitDoneOn(h, todayKey()));
  if (!hasAnyToday) offset = -1;
  while (
    habits.length > 0 &&
    habits.some((h) => isHabitDoneOn(h, localDateKey(shiftedDate(offset))))
  ) {
    anyStreak += 1;
    offset -= 1;
    if (anyStreak >= 30) break;
  }

  const prevSet = new Set(previouslyUnlocked);
  const rules: { id: BadgeDef['id']; icon: string; met: boolean }[] = [
    { id: 'first_step', icon: 'first_step', met: maxBest >= 1 },
    { id: 'solid_week', icon: 'solid_week', met: maxBest >= 7 },
    { id: 'iron_month', icon: 'iron_month', met: maxBest >= 30 },
    { id: 'centurion', icon: 'centurion', met: maxBest >= 100 },
    { id: 'perfectionist', icon: 'perfectionist', met: hasPerfectDay },
    { id: 'regular_30', icon: 'regular_30', met: anyStreak >= 30 },
    { id: 'launcher_10', icon: 'launcher_10', met: Math.max(totalCreatedCount, habits.length) >= 10 },
  ];

  const newlyUnlocked: string[] = [];
  const badges: BadgeDef[] = rules.map((r) => {
    const unlocked = prevSet.has(r.id) || r.met;
    if (unlocked && !prevSet.has(r.id)) {
      newlyUnlocked.push(r.id);
    }
    return { id: r.id, icon: r.icon, unlocked };
  });

  return { badges, newlyUnlocked };
}

/** Validates an uploaded JSON payload strictly before importing. */
export function validateImportPayload(rawText: string): {
  habits?: ParsedImportHabit[];
  error?: string;
} {
  if (new Blob([rawText]).size > MAX_IMPORT_FILE_BYTES) {
    return { error: 'too_large' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { error: 'invalid_json' };
  }

  if (exceedsJsonDepth(parsed, MAX_IMPORT_JSON_DEPTH)) {
    return { error: 'too_deep' };
  }

  const list = Array.isArray(parsed)
    ? parsed
    : parsed &&
        typeof parsed === 'object' &&
        Array.isArray((parsed as { habits?: unknown }).habits)
      ? (parsed as { habits: unknown[] }).habits
      : null;

  if (!list) return { error: 'invalid_structure' };
  if (list.length > MAX_IMPORT_HABITS) return { error: 'too_many' };

  const habits: ParsedImportHabit[] = [];
  for (const item of list) {
    if (!item || typeof item !== 'object') {
      return { error: 'invalid_structure' };
    }
    const obj = item as Record<string, unknown>;
    const name =
      typeof obj.name === 'string' ? sanitizeControlChars(obj.name, 40) : '';
    if (!name || typeof obj.completedDates !== 'object' || obj.completedDates === null) {
      return { error: 'invalid_structure' };
    }

    const completedDates: Record<string, boolean> = {};
    Object.entries(obj.completedDates as Record<string, unknown>).forEach(
      ([k, v]) => {
        if (DATE_KEY_PATTERN.test(k) && v === true) completedDates[k] = true;
      },
    );

    const protectedDates: Record<string, boolean> = {};
    if (obj.protectedDates && typeof obj.protectedDates === 'object') {
      Object.entries(obj.protectedDates as Record<string, unknown>).forEach(
        ([k, v]) => {
          if (DATE_KEY_PATTERN.test(k) && v === true) protectedDates[k] = true;
        },
      );
    }

    const cleanEmoji =
      typeof obj.emoji === 'string' ? sanitizeControlChars(obj.emoji, 24) : '';
    const cleanCategory = normalizeHabitCategory(obj.category);
    const cleanRecurrence = normalizeRecurrence(obj.recurrence, obj.weeklyTarget);
    const cleanNotes = sanitizeHabitNotes(obj.notes).trim();

    habits.push({
      name,
      emoji: emojiToLucideIconName(cleanEmoji),
      completedDates,
      protectedDates,
      freezes:
        typeof obj.freezes === 'number'
          ? Math.max(0, Math.min(MAX_FREEZES, Math.floor(obj.freezes)))
          : 0,
      bestStreak:
        typeof obj.bestStreak === 'number' && obj.bestStreak >= 0
          ? Math.floor(obj.bestStreak)
          : 0,
      ...(cleanCategory ? { category: cleanCategory } : {}),
      ...(cleanRecurrence.type !== 'daily' ? { recurrence: cleanRecurrence } : {}),
      ...(cleanRecurrence.type === 'weekly'
        ? { weeklyTarget: cleanRecurrence.times }
        : {}),
      ...(cleanNotes ? { notes: cleanNotes } : {}),
    });
  }

  return { habits };
}

/** Draws a crisp 500×500 PNG share card for a habit onto the provided canvas. */
export function drawShareCard(
  canvas: HTMLCanvasElement,
  habit: Habit,
  streak: number,
  bestStreak: number,
  lang: LangCode,
  t: Translations,
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  canvas.width = 500;
  canvas.height = 500;

  // Deep obsidian navy background
  const grad = ctx.createLinearGradient(0, 0, 500, 500);
  grad.addColorStop(0, '#060d16');
  grad.addColorStop(0.55, '#0d1a2b');
  grad.addColorStop(1, '#13243a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 500, 500);

  // Subtle accent radial glow
  const glow = ctx.createRadialGradient(250, 140, 20, 250, 140, 260);
  glow.addColorStop(0, 'rgba(94, 179, 246, 0.14)');
  glow.addColorStop(1, 'rgba(94, 179, 246, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 500, 500);

  // Subtle hairline frame
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(24, 24, 452, 452, 16);
  ctx.stroke();

  // Logo "Cadence"
  ctx.textAlign = 'center';
  ctx.font = '700 28px "Inter", -apple-system, BlinkMacSystemFont, sans-serif';
  const leftW = ctx.measureText('Caden').width;
  const rightW = ctx.measureText('ce').width;
  const totalW = leftW + rightW;
  const startX = 250 - totalW / 2;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f8fafc';
  ctx.fillText('Caden', startX, 80);
  ctx.fillStyle = '#5eb3f6';
  ctx.fillText('ce', startX + leftW, 80);

  // Habit medallion: crisp Lucide-style vector check mark
  ctx.beginPath();
  ctx.arc(250, 162, 34, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.save();
  ctx.strokeStyle = '#5eb3f6';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(237, 163);
  ctx.lineTo(246, 172);
  ctx.lineTo(264, 153);
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = '#f8fafc';
  ctx.font = '600 24px "Inter", -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText(habit.name.slice(0, 28), 250, 234);

  // Big current streak (no emoji)
  ctx.fillStyle = '#5eb3f6';
  ctx.font = '700 62px "Inter", -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText(`${streak}`, 250, 312);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
  ctx.font = '500 13px "Inter", -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText(t.daysUnit.toUpperCase(), 250, 338);

  // Divider line
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.beginPath();
  ctx.moveTo(120, 362);
  ctx.lineTo(380, 362);
  ctx.stroke();

  // Personal best
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.font = '500 15px "Inter", -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText(t.recordLabel(Math.max(bestStreak, streak)), 250, 392);

  // Date
  const dateLabel = new Intl.DateTimeFormat(lang, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());
  ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.font = '400 13px "Inter", -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText(dateLabel, 250, 418);

  // Call to action
  ctx.fillStyle = '#7cc4ff';
  ctx.font = '500 14px "Inter", -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText(t.shareJoinCta, 250, 452);
}
