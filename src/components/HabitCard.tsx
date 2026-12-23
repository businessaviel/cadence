import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { Check, Flame, Repeat, Snowflake, Tag, Trash2 } from 'lucide-react';
import type { Habit } from '../types';
import type { Translations } from '../i18n';
import type { AppExtraCopy } from '../i18nApp';
import {
  canFreezeYesterday,
  computeHabitRate,
  computeStreak,
  formatRecurrenceLabel,
  getHabitRecurrence,
} from '../utils/habits';
import { useNumberTicker } from '../hooks/useNumberTicker';
import { useSpotlight } from '../hooks/useSpotlight';
import { useSwipeToDelete } from '../hooks/useSwipeToDelete';
import { HabitIcon } from './HabitIcon';

export interface HabitDaySlot {
  key: string;
  label: string;
  fullLabel: string;
  isToday: boolean;
}

interface HabitCardProps {
  habit: Habit;
  index: number;
  last7Days: HabitDaySlot[];
  t: Translations;
  extra: AppExtraCopy;
  isJustAdded?: boolean;
  isExiting?: boolean;
  onToggleDay: (habit: Habit, dateKey: string) => void;
  onRequestDelete: (habit: Habit) => void;
}

/**
 * Carte d'habitude détaillée sur /app :
 * - Médaillon circulaire avec icône Lucide à gauche
 * - Nom cliquable vers /habit/:id (+ badges catégorie & récurrence cliquables)
 * - Ligne de métriques : série (flamme + chiffre), record personnel, taux 30j (%)
 * - Mini barre de progression (4px, dégradé bleu → mint)
 * - Grille des 7 derniers jours cliquables
 * - Bouton supprimer (+ swipe-to-delete sur mobile)
 */
export function HabitCard({
  habit,
  index,
  last7Days,
  t,
  extra,
  isJustAdded = false,
  isExiting = false,
  onToggleDay,
  onRequestDelete,
}: HabitCardProps) {
  const streak = computeStreak(habit);
  const animatedStreak = useNumberTicker(streak, 600);
  const best = Math.max(habit.bestStreak, streak);
  const rate30 = computeHabitRate(habit, 30);
  const recurrence = getHabitRecurrence(habit);
  const recurrenceLabel = formatRecurrenceLabel(recurrence, t, extra);
  const detailPath = `/habit/${encodeURIComponent(habit.id)}`;

  const [poppedDayKey, setPoppedDayKey] = useState<string | null>(null);
  const [pulsingCard, setPulsingCard] = useState(false);
  const popTimerRef = useRef<number | null>(null);
  const pulseTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (popTimerRef.current) window.clearTimeout(popTimerRef.current);
      if (pulseTimerRef.current) window.clearTimeout(pulseTimerRef.current);
    };
  }, []);

  const spotlight = useSpotlight<HTMLElement>();
  const swipe = useSwipeToDelete<HTMLDivElement>({
    onDelete: () => onRequestDelete(habit),
    threshold: 80,
  });

  const staggerIndex = index < 8 ? index : 0;
  const motionClass = isExiting
    ? 'habit-exit'
    : isJustAdded
      ? 'habit-enter'
      : 'stagger-item';

  return (
    <div
      data-habit-card="true"
      className={`${motionClass} relative overflow-hidden rounded-[16px] w-full`}
      style={
        motionClass === 'stagger-item'
          ? ({ '--index': staggerIndex } as CSSProperties)
          : undefined
      }
    >
      {/* Fond rouge révélé lors du glissement tactile vers la gauche */}
      <div
        aria-hidden="true"
        className="absolute inset-0 flex items-center justify-end px-6 rounded-[16px] transition-opacity duration-150"
        style={{
          backgroundColor: 'var(--danger)',
          opacity: swipe.offsetX < 0 ? 1 : 0,
        }}
      >
        <Trash2
          className={`w-5 h-5 text-white transition-transform duration-150 ${
            swipe.isArmed ? 'scale-110' : 'scale-95 opacity-85'
          }`}
          strokeWidth={1.75}
        />
      </div>

      {/* Surface de la carte déplaçable au doigt */}
      <div ref={swipe.ref} style={swipe.cardStyle}>
        <article
          onMouseMove={spotlight.onMouseMove}
          className={`surface-card surface-card-mint spotlight-card p-4 min-[520px]:p-5 w-full ${
            pulsingCard ? 'habit-card-pulse' : ''
          }`}
        >
          {/* En-tête : médaillon icône + nom/badges + bouton supprimer */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0 flex-1">
              <span
                className="w-9 h-9 rounded-full bg-white/[0.05] border border-white/[0.08] flex items-center justify-center shrink-0 mt-0.5"
                aria-hidden="true"
              >
                <HabitIcon
                  emoji={habit.emoji}
                  className="w-4 h-4 text-[#5eb3f6]"
                />
              </span>

              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 min-w-0">
                  <Link
                    to={detailPath}
                    className="min-w-0 rounded-[6px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#5eb3f6] focus-visible:outline-offset-2 group"
                  >
                    <h2 className="font-semibold text-[15px] tracking-[-0.01em] text-[#f8fafc] group-hover:text-[#5eb3f6] group-hover:underline underline-offset-4 transition-colors truncate">
                      {habit.name}
                    </h2>
                  </Link>

                  {habit.category && (
                    <Link
                      to={detailPath}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[6px] bg-[#a78bfa]/14 border border-[#a78bfa]/30 text-[10.5px] font-medium text-[#ddd6fe] hover:bg-[#a78bfa]/22 transition-colors whitespace-nowrap shrink-0"
                    >
                      <Tag
                        className="w-2.5 h-2.5 shrink-0"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                      <span>{habit.category}</span>
                    </Link>
                  )}

                  <Link
                    to={detailPath}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[6px] bg-[#5eb3f6]/12 border border-[#5eb3f6]/28 text-[10.5px] font-medium text-[#7cc4ff] hover:bg-[#5eb3f6]/20 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Repeat
                      className="w-2.5 h-2.5 shrink-0"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <span>{recurrenceLabel}</span>
                  </Link>
                </div>

                {/* Ligne de métriques : série, record personnel, pourcentage de réussite */}
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] tabular-nums">
                  <span className="inline-flex items-center gap-1 font-semibold text-[var(--accent-amber)]">
                    <Flame
                      className="w-3.5 h-3.5 shrink-0"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <span>{animatedStreak}</span>
                  </span>

                  <span className="text-white/50">
                    {t.recordLabel(best)}
                  </span>

                  <span className="ms-auto font-semibold text-[#7cc4ff]">
                    {rate30}%
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onRequestDelete(habit)}
              aria-label={t.deleteAria(habit.name)}
              title={t.deleteBtn}
              className="btn-icon hover:text-[var(--accent-coral)] shrink-0 -mt-1 -me-1"
            >
              <Trash2
                className="w-4 h-4"
                strokeWidth={1.5}
                aria-hidden="true"
              />
            </button>
          </div>

          {/* Mini barre de progression (4px, bleu → mint) */}
          <div
            role="progressbar"
            aria-valuenow={rate30}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${habit.name} — ${rate30}%`}
            className="mt-3 mb-3.5 h-1 w-full rounded-full overflow-hidden"
            style={{ backgroundColor: 'rgba(255,255,255,0.06)' }}
          >
            <div
              className="h-full rounded-full motion-safe:transition-[width] motion-safe:duration-500"
              style={{
                width: `${rate30}%`,
                background: 'linear-gradient(90deg, #5eb3f6, #4ade80)',
              }}
            />
          </div>

          {/* Grille des 7 derniers jours */}
          <div
            className="grid grid-cols-7 gap-1.5"
            aria-label={habit.name}
          >
            {last7Days.map((day, idx) => {
              const done = Boolean(habit.completedDates[day.key]);
              const isProtected = Boolean(
                !done && habit.protectedDates[day.key],
              );
              const isYesterdayMissed =
                !done &&
                !isProtected &&
                idx === last7Days.length - 2 &&
                canFreezeYesterday(habit);

              return (
                <button
                  key={day.key}
                  type="button"
                  onClick={() => {
                    if (!done) {
                      setPoppedDayKey(day.key);
                      setPulsingCard(true);
                      if (popTimerRef.current) {
                        window.clearTimeout(popTimerRef.current);
                      }
                      if (pulseTimerRef.current) {
                        window.clearTimeout(pulseTimerRef.current);
                      }
                      popTimerRef.current = window.setTimeout(
                        () => setPoppedDayKey(null),
                        260,
                      );
                      pulseTimerRef.current = window.setTimeout(
                        () => setPulsingCard(false),
                        220,
                      );
                    }
                    onToggleDay(habit, day.key);
                  }}
                  aria-pressed={done}
                  aria-label={`${habit.name} — ${day.fullLabel}${
                    day.isToday ? ` (${t.todayLabel})` : ''
                  }: ${
                    done
                      ? t.doneLabel
                      : isProtected
                        ? t.freezeProtectedLabel
                        : t.notDoneLabel
                  }`}
                  className={`btn-press habit-day-tile h-10 rounded-[12px] border flex flex-col items-center justify-center gap-0.5 ${
                    poppedDayKey === day.key ? 'habit-day-pop' : ''
                  } ${
                    done
                      ? day.isToday
                        ? 'bg-[#4ade80]/18 border-[#4ade80]/70 text-[var(--accent-mint)] font-semibold'
                        : 'bg-[#4ade80]/12 border-[#4ade80]/45 text-[var(--accent-mint)] font-semibold'
                      : isProtected
                        ? 'bg-[#174673]/60 border-[#5eb3f6]/60 text-[#7cc4ff]'
                        : isYesterdayMissed
                          ? 'bg-[#fb7185]/[0.06] border-[var(--accent-coral)]/35 text-[#fda4af] hover:border-[var(--accent-coral)]/60'
                          : day.isToday
                            ? 'bg-[#060d16] border-[#5eb3f6]/60 text-white'
                            : 'bg-[#060d16] border-white/[0.06] text-white/55 hover:border-white/[0.18]'
                  }`}
                >
                  <span className="h-3.5 flex items-center justify-center">
                    {done ? (
                      <Check
                        className="w-3.5 h-3.5 stroke-[2.5]"
                        aria-hidden="true"
                      />
                    ) : isProtected ? (
                      <Snowflake
                        className="w-3 h-3"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    ) : isYesterdayMissed ? (
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-[var(--accent-coral)]"
                        aria-hidden="true"
                      />
                    ) : null}
                  </span>
                  <span
                    className={`text-[10px] leading-none font-medium ${
                      done
                        ? 'text-[#dcfce7]'
                        : isProtected
                          ? 'text-[#7cc4ff]'
                          : isYesterdayMissed
                            ? 'text-[#fda4af]'
                            : day.isToday
                              ? 'text-[#5eb3f6]'
                              : 'text-white/45'
                    }`}
                  >
                    {day.label}
                  </span>
                </button>
              );
            })}
          </div>
        </article>
      </div>
    </div>
  );
}
