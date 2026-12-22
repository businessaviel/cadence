import type {
  BadgeDef,
  Habit,
  InsightItem,
  ParsedImportHabit,
  UserSyncState,
} from '../types';
import type { LangCode, Translations } from '../i18n';

export const DATE_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
export const REMINDER_TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
export const MAX_FREEZES = 3;
export const MAX_IMPORT_HABITS = 200;
export const MAX_IMPORT_FILE_BYTES = 512 * 1024;
export const MAX_IMPORT_JSON_DEPTH = 6;

/**
 * Supprime les caractères de contrôle ASCII et tronque à la longueur maximale autorisée.
 */
export function sanitizeControlChars(value: string, maxLen?: number): string {
  const cleaned = value.replace(/[\u0000-\u001f\u007f]/g, '').trim();
  return typeof maxLen === 'number' ? cleaned.slice(0, maxLen) : cleaned;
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
 * Calculates active consecutive streak honoring both completedDates
 * and protectedDates (Streak Freeze).
 */
export function computeStreak(habit: Habit): number {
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
  const todayDone = habits.filter((h) => isHabitDoneOn(h, today)).length;
  const todayPct = (todayDone / habits.length) * 100;

  let weekDone = 0;
  const totalSlots = habits.length * 7;
  for (let i = 0; i < 7; i += 1) {
    const key = localDateKey(shiftedDate(-i));
    habits.forEach((h) => {
      if (isHabitDoneOn(h, key)) weekDone += 1;
    });
  }
  const weekPct = totalSlots > 0 ? (weekDone / totalSlots) * 100 : 0;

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
      typeof obj.emoji === 'string' ? sanitizeControlChars(obj.emoji, 8) : '';

    habits.push({
      name,
      emoji: cleanEmoji || '✓',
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

  // User habit emoji inside subtle circular medallion
  ctx.beginPath();
  ctx.arc(250, 162, 34, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.font = '32px "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
  ctx.fillText(habit.emoji, 250, 173);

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
