import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from 'react';
import { Link } from 'react-router-dom';
import {
  CategoryScale,
  Chart,
  Filler,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip,
} from 'chart.js';
import {
  Archive,
  ArchiveRestore,
  ArrowLeft,
  CalendarDays,
  Check,
  Flame,
  NotebookPen,
  Pencil,
  Repeat,
  Share2,
  Snowflake,
  Swords,
  Tag,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import type { Habit, Recurrence } from '../types';
import type { LangCode, Translations } from '../i18n';
import type { AppExtraCopy } from '../i18nApp';
import {
  canFreezeYesterday,
  computeHabitRate,
  computeRecurrenceProgress,
  computeStreak,
  formatRecurrenceLabel,
  getHabitRecurrence,
  isHabitDoneOn,
  localDateKey,
  MAX_CATEGORY_LENGTH,
  MAX_NOTES_LENGTH,
  normalizeHabitCategory,
  sanitizeControlChars,
  sanitizeHabitNotes,
  shiftedDate,
} from '../utils/habits';
import { useNumberTicker } from '../hooks/useNumberTicker';
import { useSpotlight } from '../hooks/useSpotlight';
import { HabitIcon } from './HabitIcon';
import { Heatmap } from './Heatmap';
import { RecurrencePicker } from './RecurrencePicker';
import { PageSkeleton } from './Skeletons';

Chart.register(
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Filler,
  Tooltip,
);

const HABIT_NAME_MAX = 40;
const MAX_HISTORY_DAYS = 1826; // Garde-fou (5 ans max dans la grille complète)

interface HabitDetailPageProps {
  habitId: string;
  habits: Habit[];
  habitsLoaded: boolean;
  availableCategories: string[];
  lang: LangCode;
  t: Translations;
  extra: AppExtraCopy;
  onToggleDay: (habit: Habit, dateKey: string) => void;
  onRenameHabit: (habit: Habit, nextName: string) => Promise<void>;
  onChangeCategory: (habit: Habit, nextCategory: string) => void;
  onChangeRecurrence: (habit: Habit, nextRecurrence: Recurrence) => void;
  onUpdateNotes: (habit: Habit, nextNotes: string) => void;
  onUseFreeze: (habit: Habit) => void;
  onLaunchChallenge: (habit: Habit) => void;
  onShare: (habit: Habit) => void;
  onArchive: (habit: Habit) => void;
  onRestore: (habit: Habit) => void;
  onRequestDelete: (habit: Habit) => void;
}

interface HistoryDayCell {
  key: string;
  dateLabel: string;
  checked: boolean;
  isProtected: boolean;
  isToday: boolean;
}

interface HistoryMonthGroup {
  monthKey: string;
  monthLabel: string;
  days: HistoryDayCell[];
}

function parseDateKeyLocal(dateKey: string): Date | null {
  const parts = dateKey.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) {
    return null;
  }
  const [y, m, d] = parts;
  return new Date(y, m - 1, d, 12, 0, 0, 0);
}

/**
 * Graphique de progression Chart.js (0-100%, onglets 30j / 90j).
 * Respecte prefers-reduced-motion et supporte le survol interactif.
 */
function HabitProgressChart({
  title,
  periodDays,
  dayShortSuffix,
  labels,
  fullLabels,
  values,
  onChangePeriod,
}: {
  title: string;
  periodDays: 30 | 90;
  dayShortSuffix: string;
  labels: string[];
  fullLabels: string[];
  values: number[];
  onChangePeriod: (days: 30 | 90) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<Chart<'line', number[], string> | null>(null);
  const spotlight = useSpotlight<HTMLElement>();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (chartRef.current) {
      chartRef.current.destroy();
      chartRef.current = null;
    }

    const reducedMotion =
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

    const gradient = ctx.createLinearGradient(0, 0, 0, 180);
    gradient.addColorStop(0, 'rgba(94, 179, 246, 0.25)');
    gradient.addColorStop(1, 'rgba(94, 179, 246, 0.0)');

    chartRef.current = new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            data: values,
            borderColor: '#5eb3f6',
            borderWidth: 2,
            backgroundColor: gradient,
            fill: true,
            tension: 0.35,
            pointRadius: periodDays === 30 ? 2 : 0,
            pointHoverRadius: 5,
            pointBackgroundColor: '#5eb3f6',
            pointBorderColor: '#060d16',
            pointBorderWidth: 1.5,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: reducedMotion ? false : { duration: 350 },
        interaction: {
          mode: 'index',
          intersect: false,
        },
        plugins: {
          tooltip: {
            enabled: true,
            backgroundColor: '#13243a',
            titleColor: 'rgba(248, 250, 252, 0.72)',
            bodyColor: '#5eb3f6',
            borderColor: 'rgba(255, 255, 255, 0.12)',
            borderWidth: 1,
            padding: 10,
            cornerRadius: 8,
            displayColors: false,
            callbacks: {
              title: (items) => {
                const idx = items[0]?.dataIndex ?? -1;
                return idx >= 0 && fullLabels[idx] ? fullLabels[idx] : '';
              },
              label: (item) => `${Math.round(Number(item.raw ?? 0))}%`,
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            border: { color: 'rgba(255,255,255,0.06)' },
            ticks: {
              color: 'rgba(255,255,255,0.45)',
              font: { size: 10 },
              maxRotation: 0,
              autoSkip: true,
              maxTicksLimit: periodDays === 30 ? 6 : 7,
            },
          },
          y: {
            min: 0,
            max: 100,
            border: { display: false },
            grid: { color: 'rgba(255,255,255,0.05)' },
            ticks: {
              color: 'rgba(255,255,255,0.42)',
              font: { size: 10 },
              stepSize: 25,
              callback: (val) => `${val}%`,
            },
          },
        },
      },
    });

    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
        chartRef.current = null;
      }
    };
  }, [labels, fullLabels, values, periodDays]);

  return (
    <section
      onMouseMove={spotlight.onMouseMove}
      className="surface-card spotlight-card p-5"
      aria-label={title}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <h2 className="section-label">{title}</h2>
        <div
          className="flex items-center gap-1 p-1 rounded-full bg-[#060d16] border border-white/[0.06]"
          role="group"
          aria-label={title}
        >
          {([30, 90] as const).map((daysCount) => {
            const active = periodDays === daysCount;
            return (
              <button
                key={daysCount}
                type="button"
                onClick={() => onChangePeriod(daysCount)}
                aria-pressed={active}
                className={`btn-press h-7 px-3 rounded-full text-[11px] font-medium tabular-nums whitespace-nowrap ${
                  active
                    ? 'bg-[#13243a] text-[#f8fafc] border border-white/[0.08]'
                    : 'bg-transparent text-white/50 border border-transparent hover:text-white/80'
                }`}
              >
                {daysCount}
                {dayShortSuffix}
              </button>
            );
          })}
        </div>
      </div>

      <div className="relative h-[180px] w-full" dir="ltr">
        <canvas ref={canvasRef} role="img" aria-label={title} />
      </div>
    </section>
  );
}

/**
 * Page détaillée d'une habitude (/habit/:id) :
 * - En-tête : bouton retour /app, nom éditable en ligne
 * - Progression : série actuelle, meilleur record, taux 30j, X/Y cette semaine
 * - Catégorie : texte libre avec autocomplete sur les tags créés par l'utilisateur
 * - Objectif hebdomadaire : sélecteur libre 1 à 7 fois par semaine
 * - Historique complet : grille quotidienne groupée par mois avec info-bulle
 * - Graphique de progression : Chart.js (30j / 90j, Y: 0-100%)
 * - Heatmap GitHub 90j / 365j dédiée à l'habitude
 * - Notes personnelles : sauvegarde auto (debounce 500 ms)
 * - Actions en bas : Archiver / Restaurer et Supprimer
 */
export function HabitDetailPage({
  habitId,
  habits,
  habitsLoaded,
  availableCategories,
  lang,
  t,
  extra,
  onToggleDay,
  onRenameHabit,
  onChangeCategory,
  onChangeRecurrence,
  onUpdateNotes,
  onUseFreeze,
  onLaunchChallenge,
  onShare,
  onArchive,
  onRestore,
  onRequestDelete,
}: HabitDetailPageProps) {
  const habit = useMemo(
    () => habits.find((h) => h.id === habitId) ?? null,
    [habits, habitId],
  );

  const [isEditingName, setIsEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState('');
  const [isRenaming, setIsRenaming] = useState(false);

  const [editingRecurrence, setEditingRecurrence] = useState(false);
  const [editingCategory, setEditingCategory] = useState(false);
  const [categoryDraft, setCategoryDraft] = useState('');

  const [chartPeriod, setChartPeriod] = useState<30 | 90>(30);
  const [inspectedHistoryKey, setInspectedHistoryKey] = useState<string | null>(
    null,
  );

  const [notesDraft, setNotesDraft] = useState('');
  const [notesStatus, setNotesStatus] = useState<'idle' | 'saving' | 'saved'>(
    'idle',
  );
  const notesTimerRef = useRef<number | null>(null);
  const dirtyNotesRef = useRef<{ habit: Habit; value: string } | null>(null);
  const lastHabitIdRef = useRef<string | null>(null);

  const progressSpotlight = useSpotlight<HTMLElement>();
  const categorySpotlight = useSpotlight<HTMLElement>();
  const weeklySpotlight = useSpotlight<HTMLElement>();
  const historySpotlight = useSpotlight<HTMLElement>();
  const notesSpotlight = useSpotlight<HTMLElement>();

  // Synchronise les brouillons locaux quand on ouvre ou change d'habitude
  useEffect(() => {
    if (!habit) return;
    if (lastHabitIdRef.current !== habit.id) {
      lastHabitIdRef.current = habit.id;
      setNameDraft(habit.name);
      setIsEditingName(false);
      setEditingRecurrence(false);
      setEditingCategory(false);
      setCategoryDraft(habit.category ?? '');
      setNotesDraft(habit.notes ?? '');
      setNotesStatus('idle');
      dirtyNotesRef.current = null;
    } else if (!dirtyNotesRef.current && (habit.notes ?? '') !== notesDraft) {
      setNotesDraft(habit.notes ?? '');
    }
  }, [habit, notesDraft]);

  // Flush immédiat des notes en cours si l'utilisateur quitte la page avant la fin du debounce
  useEffect(() => {
    return () => {
      if (notesTimerRef.current) {
        window.clearTimeout(notesTimerRef.current);
      }
      if (dirtyNotesRef.current) {
        const pending = dirtyNotesRef.current;
        dirtyNotesRef.current = null;
        onUpdateNotes(pending.habit, pending.value);
      }
    };
  }, [onUpdateNotes]);

  const streak = habit ? computeStreak(habit) : 0;
  const animatedStreak = useNumberTicker(streak, 600);
  const best = habit ? Math.max(habit.bestStreak, streak) : 0;
  const recurrence: Recurrence = habit
    ? getHabitRecurrence(habit)
    : { type: 'daily' };
  const recurrenceLabel = formatRecurrenceLabel(recurrence, t, extra);
  const recProgress = habit
    ? computeRecurrenceProgress(habit)
    : {
        done: 0,
        target: 1,
        period: 'day' as const,
        met: false,
        isDaily: true,
        percentage: 0,
      };
  const rate30 = habit ? computeHabitRate(habit, 30) : 0;

  const chartData = useMemo(() => {
    const labels: string[] = [];
    const fullLabels: string[] = [];
    const values: number[] = [];
    if (!habit) return { labels, fullLabels, values };

    const shortFmt = new Intl.DateTimeFormat(lang, {
      day: 'numeric',
      month: 'short',
    });
    const fullFmt = new Intl.DateTimeFormat(lang, {
      weekday: 'short',
      day: 'numeric',
      month: 'long',
    });

    let cumDone = 0;
    for (let i = chartPeriod - 1; i >= 0; i -= 1) {
      const d = shiftedDate(-i);
      const key = localDateKey(d);
      if (isHabitDoneOn(habit, key)) cumDone += 1;
      const elapsed = chartPeriod - i;
      labels.push(shortFmt.format(d));
      fullLabels.push(fullFmt.format(d));
      values.push(Math.min(100, Math.round((cumDone / elapsed) * 100)));
    }
    return { labels, fullLabels, values };
  }, [habit, chartPeriod, lang]);

  const historyGroups = useMemo<HistoryMonthGroup[]>(() => {
    if (!habit) return [];
    const todayDate = shiftedDate(0);
    const todayStr = localDateKey(todayDate);

    let startDate =
      habit.createdAtMs > 0
        ? new Date(habit.createdAtMs)
        : new Date(todayDate.getTime());
    startDate.setHours(12, 0, 0, 0);

    const allLoggedKeys = [
      ...Object.keys(habit.completedDates).filter(
        (k) => habit.completedDates[k],
      ),
      ...Object.keys(habit.protectedDates).filter(
        (k) => habit.protectedDates[k],
      ),
    ];
    allLoggedKeys.forEach((k) => {
      const parsed = parseDateKeyLocal(k);
      if (parsed && parsed.getTime() < startDate.getTime()) {
        startDate = parsed;
      }
    });

    const minAllowedStart = new Date(todayDate.getTime());
    minAllowedStart.setDate(minAllowedStart.getDate() - MAX_HISTORY_DAYS);
    if (startDate.getTime() < minAllowedStart.getTime()) {
      startDate = minAllowedStart;
    }
    if (startDate.getTime() > todayDate.getTime()) {
      startDate = new Date(todayDate.getTime());
    }

    const dayFmt = new Intl.DateTimeFormat(lang, {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    const monthFmt = new Intl.DateTimeFormat(lang, {
      month: 'long',
      year: 'numeric',
    });

    const groupsMap = new Map<string, HistoryMonthGroup>();
    const cursor = new Date(startDate.getTime());
    while (cursor.getTime() <= todayDate.getTime()) {
      const key = localDateKey(cursor);
      const monthKey = key.slice(0, 7);
      let group = groupsMap.get(monthKey);
      if (!group) {
        const rawMonth = monthFmt.format(cursor);
        const monthLabel =
          rawMonth.charAt(0).toUpperCase() + rawMonth.slice(1);
        group = { monthKey, monthLabel, days: [] };
        groupsMap.set(monthKey, group);
      }
      const checked = Boolean(habit.completedDates[key]);
      const isProtected = Boolean(!checked && habit.protectedDates[key]);
      group.days.push({
        key,
        dateLabel: dayFmt.format(cursor),
        checked,
        isProtected,
        isToday: key === todayStr,
      });
      cursor.setDate(cursor.getDate() + 1);
    }

    return Array.from(groupsMap.values());
  }, [habit, lang]);

  const inspectedHistoryCell = useMemo(() => {
    if (!inspectedHistoryKey) return null;
    for (const g of historyGroups) {
      const found = g.days.find((d) => d.key === inspectedHistoryKey);
      if (found) return found;
    }
    return null;
  }, [historyGroups, inspectedHistoryKey]);

  if (!habitsLoaded) {
    return <PageSkeleton />;
  }

  if (!habit) {
    return (
      <div className="surface-card p-8 text-center space-y-4">
        <p className="text-[14px] text-white/75">{extra.habitDetailNotFound}</p>
        <Link
          to="/app"
          className="btn-primary btn-compact inline-flex items-center gap-2 text-[13px]"
        >
          <ArrowLeft
            className="w-4 h-4 rtl:rotate-180"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <span>{extra.habitDetailBackToApp}</span>
        </Link>
      </div>
    );
  }

  const showFreezeBtn = canFreezeYesterday(habit) && habit.freezes > 0;
  const currentCategoryLabel = habit.category || extra.categoryNone;

  async function handleSaveName(e: FormEvent) {
    e.preventDefault();
    if (!habit || isRenaming) return;
    const clean = sanitizeControlChars(nameDraft, HABIT_NAME_MAX);
    if (!clean) return;
    if (clean === habit.name) {
      setIsEditingName(false);
      return;
    }
    setIsRenaming(true);
    try {
      await onRenameHabit(habit, clean);
      setIsEditingName(false);
    } finally {
      setIsRenaming(false);
    }
  }

  function handleSaveCategory(e: FormEvent) {
    e.preventDefault();
    if (!habit) return;
    const cleaned = normalizeHabitCategory(categoryDraft);
    onChangeCategory(habit, cleaned);
    setCategoryDraft(cleaned);
    setEditingCategory(false);
  }

  function handleClearCategory() {
    if (!habit) return;
    onChangeCategory(habit, '');
    setCategoryDraft('');
    setEditingCategory(false);
  }

  function handleNotesChange(value: string) {
    if (!habit) return;
    const clipped = sanitizeHabitNotes(value);
    setNotesDraft(clipped);
    setNotesStatus('saving');
    dirtyNotesRef.current = { habit, value: clipped };

    if (notesTimerRef.current) {
      window.clearTimeout(notesTimerRef.current);
    }
    notesTimerRef.current = window.setTimeout(() => {
      const pending = dirtyNotesRef.current;
      if (!pending) return;
      dirtyNotesRef.current = null;
      onUpdateNotes(pending.habit, pending.value);
      setNotesStatus('saved');
    }, 500);
  }

  return (
    <main className="space-y-4">
      {/* En-tête : bouton retour + titre éditable */}
      <div className="space-y-3">
        <Link
          to="/app"
          className="btn-secondary btn-compact inline-flex items-center gap-1.5 text-[12px]"
        >
          <ArrowLeft
            className="w-3.5 h-3.5 rtl:rotate-180"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <span>{extra.habitDetailBack}</span>
        </Link>

        <div className="surface-card p-5">
          {isEditingName ? (
            <form
              onSubmit={handleSaveName}
              className="flex flex-wrap items-center gap-2"
            >
              <input
                type="text"
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                maxLength={HABIT_NAME_MAX}
                autoFocus
                aria-label={extra.habitDetailEditNameAria}
                className="input-field flex-1 min-w-[180px] h-10 px-3.5 text-[15px] font-semibold"
              />
              <button
                type="submit"
                disabled={
                  isRenaming ||
                  !sanitizeControlChars(nameDraft, HABIT_NAME_MAX)
                }
                className="btn-primary btn-compact text-[12px] disabled:opacity-50"
              >
                {extra.habitDetailSaveBtn}
              </button>
              <button
                type="button"
                onClick={() => {
                  setNameDraft(habit.name);
                  setIsEditingName(false);
                }}
                aria-label={t.cancel}
                className="btn-icon"
              >
                <X className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </form>
          ) : (
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className="w-10 h-10 rounded-full bg-white/[0.05] border border-white/[0.08] flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  <HabitIcon
                    emoji={habit.emoji}
                    className="w-4.5 h-4.5 text-[#5eb3f6]"
                  />
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setNameDraft(habit.name);
                    setIsEditingName(true);
                  }}
                  className="text-start min-w-0 group"
                >
                  <h1 className="text-[20px] min-[520px]:text-[22px] font-bold tracking-[-0.02em] text-[#f8fafc] group-hover:text-[#5eb3f6] transition-colors truncate">
                    {habit.name}
                  </h1>
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setNameDraft(habit.name);
                  setIsEditingName(true);
                }}
                aria-label={extra.habitDetailEditNameAria}
                title={extra.habitDetailEditNameAria}
                className="btn-icon shrink-0"
              >
                <Pencil
                  className="w-4 h-4"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Section Progression */}
      <section
        onMouseMove={progressSpotlight.onMouseMove}
        className="surface-card spotlight-card p-5 space-y-4"
        aria-label={extra.habitDetailProgressTitle}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="section-label flex items-center gap-2">
            <Flame
              className="w-3.5 h-3.5 text-[var(--accent-amber)]"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span>{extra.habitDetailProgressTitle}</span>
          </h2>
          <div className="inline-flex items-center gap-1.5 text-[12px] text-white/55 tabular-nums">
            <Snowflake
              className="w-3.5 h-3.5 text-[#5eb3f6]"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span>{habit.freezes}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 min-[640px]:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-[14px] bg-[#060d16] border border-white/[0.06] space-y-1">
            <div className="text-[11px] font-medium text-white/50">
              {extra.habitDetailCurrentStreak}
            </div>
            <div className="flex items-baseline gap-1.5 text-[24px] font-bold text-[var(--accent-amber)] tabular-nums">
              <Flame
                className="w-4 h-4 self-center shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>{animatedStreak}</span>
              <span className="text-[12px] font-medium text-white/45">
                {t.daysUnit}
              </span>
            </div>
          </div>

          <div className="p-3.5 rounded-[14px] bg-[#060d16] border border-white/[0.06] space-y-1">
            <div className="text-[11px] font-medium text-white/50">
              {extra.habitDetailBestStreak}
            </div>
            <div className="flex items-baseline gap-1.5 text-[24px] font-bold text-[#f8fafc] tabular-nums">
              <Trophy
                className="w-4 h-4 text-[var(--accent-amber)] self-center shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>{best}</span>
              <span className="text-[12px] font-medium text-white/45">
                {t.daysUnit}
              </span>
            </div>
          </div>

          <div className="p-3.5 rounded-[14px] bg-[#060d16] border border-white/[0.06] space-y-1">
            <div className="text-[11px] font-medium text-white/50">
              {extra.habitDetailSuccessRate}
            </div>
            <div className="text-[24px] font-bold text-[#5eb3f6] tabular-nums">
              {rate30}%
            </div>
          </div>

          <button
            type="button"
            onClick={() => setEditingRecurrence(true)}
            aria-label={extra.recurrenceSectionTitle}
            className="text-start p-3.5 rounded-[14px] bg-[#060d16] border border-white/[0.06] hover:border-[#5eb3f6]/45 transition-colors space-y-1"
          >
            <div className="text-[11px] font-medium text-white/50 flex items-center justify-between gap-1">
              <span className="truncate">{extra.recurrenceSectionTitle}</span>
              <Repeat
                className="w-3.5 h-3.5 text-[#5eb3f6] shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </div>
            <div className="text-[14px] font-bold text-[#7cc4ff] truncate leading-tight">
              {recurrenceLabel}
            </div>
            <div className="text-[11px] text-white/55 tabular-nums truncate">
              {extra.recPeriodProgress(
                recProgress.done,
                recProgress.target,
                recProgress.period,
              )}
            </div>
          </button>
        </div>

        {/* Actions secondaires compactes : Gel, Défi, Partage */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {showFreezeBtn && (
            <button
              type="button"
              onClick={() => onUseFreeze(habit)}
              className="btn-secondary btn-compact text-[12px] inline-flex items-center gap-1.5 border-[var(--accent-coral)]/35 hover:border-[var(--accent-coral)]/55"
            >
              <Snowflake
                className="w-3.5 h-3.5 text-[#5eb3f6]"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>{t.useFreezeBtn}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onLaunchChallenge(habit)}
            className="btn-secondary btn-compact text-[12px] inline-flex items-center gap-1.5"
          >
            <Swords
              className="w-3.5 h-3.5 text-[#f5c542]"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span>{t.challengeBtn}</span>
          </button>
          <button
            type="button"
            onClick={() => onShare(habit)}
            className="btn-secondary btn-compact text-[12px] inline-flex items-center gap-1.5"
          >
            <Share2
              className="w-3.5 h-3.5 text-[#5eb3f6]"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span>{t.shareBtn}</span>
          </button>
        </div>
      </section>

      {/* Section Catégorie (texte libre + autocomplete sur les tags déjà créés par l'utilisateur) */}
      <section
        onMouseMove={categorySpotlight.onMouseMove}
        className="surface-card spotlight-card p-5 space-y-3"
        aria-label={extra.habitDetailCategoryTitle}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="section-label flex items-center gap-2">
            <Tag
              className="w-3.5 h-3.5 text-[var(--accent-lavender)]"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span>{extra.habitDetailCategoryTitle}</span>
          </h2>
          <button
            type="button"
            onClick={() => {
              setCategoryDraft(habit.category ?? '');
              setEditingCategory((v) => !v);
            }}
            aria-expanded={editingCategory}
            aria-label={extra.categoryEditAria(habit.name)}
            className={`btn-secondary btn-compact text-[12px] inline-flex items-center gap-1.5 ${
              habit.category
                ? 'border-[#a78bfa]/40 text-[#ddd6fe]'
                : 'text-white/70'
            }`}
          >
            <Tag className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>{currentCategoryLabel}</span>
          </button>
        </div>

        {editingCategory && (
          <div
            data-swipe-ignore="true"
            className="p-3 rounded-[12px] bg-[#060d16]/80 border border-white/[0.08] space-y-2.5 animate-fade-in"
          >
            <form
              onSubmit={handleSaveCategory}
              className="flex flex-wrap items-center gap-2"
            >
              <input
                type="text"
                list="habit-detail-category-suggestions"
                value={categoryDraft}
                onChange={(e) => setCategoryDraft(e.target.value)}
                maxLength={MAX_CATEGORY_LENGTH}
                autoFocus
                placeholder={extra.categoryCustomPlaceholder}
                aria-label={extra.categorySelectAria}
                className="input-field flex-1 min-w-[160px] h-9 px-3 text-[12px]"
              />
              <datalist id="habit-detail-category-suggestions">
                {availableCategories.map((cat) => (
                  <option key={cat} value={cat} />
                ))}
              </datalist>
              <button
                type="submit"
                className="btn-primary btn-compact !h-9 px-4 text-[12px] shrink-0"
              >
                {extra.habitDetailSaveBtn}
              </button>
              {habit.category && (
                <button
                  type="button"
                  onClick={handleClearCategory}
                  className="btn-secondary btn-compact !h-9 px-3 text-[12px] shrink-0"
                >
                  {extra.categoryNone}
                </button>
              )}
            </form>

            {availableCategories.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                {availableCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      onChangeCategory(habit, cat);
                      setCategoryDraft(cat);
                      setEditingCategory(false);
                    }}
                    className={`h-7 px-2.5 rounded-full text-[11px] font-medium transition-colors whitespace-nowrap ${
                      habit.category === cat
                        ? 'bg-[#a78bfa]/20 text-[#ddd6fe] border border-[#a78bfa]/45'
                        : 'bg-white/[0.04] text-white/65 border border-white/[0.08] hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Section Récurrence libre (7 types) */}
      <section
        onMouseMove={weeklySpotlight.onMouseMove}
        className="surface-card spotlight-card p-5 space-y-3"
        aria-label={extra.recurrenceSectionTitle}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="section-label flex items-center gap-2">
            <Repeat
              className="w-3.5 h-3.5 text-[#5eb3f6]"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span>{extra.recurrenceSectionTitle}</span>
          </h2>
          <button
            type="button"
            onClick={() => setEditingRecurrence((v) => !v)}
            aria-expanded={editingRecurrence}
            aria-label={extra.recurrenceSectionTitle}
            className={`btn-secondary btn-compact text-[12px] inline-flex items-center gap-1.5 tabular-nums ${
              recProgress.met
                ? 'border-[#4ade80]/45 text-[var(--accent-mint)]'
                : 'border-[#5eb3f6]/35 text-[#7cc4ff]'
            }`}
          >
            <span>{recurrenceLabel}</span>
            <span className="text-white/35">·</span>
            <span>
              {extra.recPeriodProgress(
                recProgress.done,
                recProgress.target,
                recProgress.period,
              )}
            </span>
            {recProgress.met && (
              <Check className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />
            )}
          </button>
        </div>

        {editingRecurrence && (
          <div
            data-swipe-ignore="true"
            className="p-3.5 rounded-[12px] bg-[#060d16]/80 border border-white/[0.08] space-y-3 animate-fade-in"
          >
            <RecurrencePicker
              value={recurrence}
              t={t}
              extra={extra}
              onChange={(nextRec) => onChangeRecurrence(habit, nextRec)}
            />
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setEditingRecurrence(false)}
                className="btn-secondary btn-compact !h-8 px-3.5 text-[12px]"
              >
                {extra.habitDetailSaveBtn}
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Section Historique complet */}
      <section
        onMouseMove={historySpotlight.onMouseMove}
        className="surface-card spotlight-card p-5 space-y-3"
        aria-label={extra.habitDetailHistoryTitle}
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="section-label flex items-center gap-2">
            <CalendarDays
              className="w-3.5 h-3.5 text-[#5eb3f6]"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span>{extra.habitDetailHistoryTitle}</span>
          </h2>
          <span className="text-[11px] text-white/45">
            {extra.habitDetailHistoryHint}
          </span>
        </div>

        <div
          className="space-y-4 max-h-[320px] overflow-y-auto pe-1"
          onMouseLeave={() => setInspectedHistoryKey(null)}
        >
          {historyGroups.map((group) => (
            <div key={group.monthKey} className="space-y-2">
              <div className="text-[12px] font-semibold text-white/70">
                {group.monthLabel}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {group.days.map((day) => {
                  const tooltip = extra.habitDetailHistoryTooltip(
                    day.dateLabel,
                    day.checked,
                    day.isProtected,
                  );
                  return (
                    <button
                      key={day.key}
                      type="button"
                      title={tooltip}
                      aria-label={tooltip}
                      aria-pressed={day.checked}
                      onMouseEnter={() => setInspectedHistoryKey(day.key)}
                      onFocus={() => setInspectedHistoryKey(day.key)}
                      onClick={() => {
                        setInspectedHistoryKey(day.key);
                        onToggleDay(habit, day.key);
                      }}
                      className={`btn-press w-6 h-6 rounded-[6px] border flex items-center justify-center transition-colors ${
                        day.checked
                          ? 'bg-[#4ade80]/25 border-[#4ade80]/70 text-[var(--accent-mint)]'
                          : day.isProtected
                            ? 'bg-[#174673]/70 border-[#5eb3f6]/65 text-[#7cc4ff]'
                            : day.isToday
                              ? 'bg-[#060d16] border-[#5eb3f6]/55 text-white/50 hover:border-[#5eb3f6]'
                              : 'bg-white/[0.04] border-white/[0.07] text-white/35 hover:border-white/25'
                      }`}
                    >
                      {day.checked ? (
                        <Check
                          className="w-3 h-3 stroke-[2.5]"
                          aria-hidden="true"
                        />
                      ) : day.isProtected ? (
                        <Snowflake
                          className="w-3 h-3"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="text-[11px] text-white/55 min-h-[18px] tabular-nums">
          {inspectedHistoryCell
            ? extra.habitDetailHistoryTooltip(
                inspectedHistoryCell.dateLabel,
                inspectedHistoryCell.checked,
                inspectedHistoryCell.isProtected,
              )
            : ''}
        </div>
      </section>

      {/* Section Graphique de progression (Chart.js, 30j / 90j) */}
      <HabitProgressChart
        title={extra.habitDetailChartTitle}
        periodDays={chartPeriod}
        dayShortSuffix={t.dayShortSuffix}
        labels={chartData.labels}
        fullLabels={chartData.fullLabels}
        values={chartData.values}
        onChangePeriod={setChartPeriod}
      />

      {/* Section Heatmap dédiée */}
      <Heatmap
        habits={[habit]}
        lang={lang}
        t={t}
        title={extra.habitDetailHeatmapTitle}
      />

      {/* Section Notes personnelles */}
      <section
        onMouseMove={notesSpotlight.onMouseMove}
        className="surface-card spotlight-card p-5 space-y-3"
        aria-label={extra.habitDetailNotesTitle}
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="section-label flex items-center gap-2">
            <NotebookPen
              className="w-3.5 h-3.5 text-[#5eb3f6]"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span>{extra.habitDetailNotesTitle}</span>
          </h2>
          <div className="flex items-center gap-2.5 text-[11px] tabular-nums">
            {notesStatus !== 'idle' && (
              <span
                className={
                  notesStatus === 'saved'
                    ? 'text-[var(--accent-mint)]'
                    : 'text-white/50'
                }
              >
                {notesStatus === 'saving'
                  ? extra.habitDetailNotesSaving
                  : extra.habitDetailNotesSaved}
              </span>
            )}
            <span className="text-white/40">
              {notesDraft.length}/{MAX_NOTES_LENGTH}
            </span>
          </div>
        </div>

        <textarea
          value={notesDraft}
          onChange={(e) => handleNotesChange(e.target.value)}
          maxLength={MAX_NOTES_LENGTH}
          rows={4}
          placeholder={extra.habitDetailNotesPlaceholder}
          aria-label={extra.habitDetailNotesTitle}
          className="input-field w-full min-h-[104px] p-3.5 text-[13px] leading-relaxed resize-y"
        />
      </section>

      {/* Actions en bas de page : Archiver / Restaurer & Supprimer */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1 pb-2">
        <button
          type="button"
          onClick={() =>
            habit.archived ? onRestore(habit) : onArchive(habit)
          }
          className="btn-secondary flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 text-[13px]"
        >
          {habit.archived ? (
            <>
              <ArchiveRestore
                className="w-4 h-4 text-[#5eb3f6]"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>{extra.restoreBtn}</span>
            </>
          ) : (
            <>
              <Archive
                className="w-4 h-4 text-[#5eb3f6]"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>{extra.archiveBtn}</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => onRequestDelete(habit)}
          className="btn-danger flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 text-[13px]"
        >
          <Trash2
            className="w-4 h-4"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <span>{t.deleteBtn}</span>
        </button>
      </div>
    </main>
  );
}

export default HabitDetailPage;
