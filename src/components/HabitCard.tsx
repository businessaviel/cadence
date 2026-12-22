import type { CSSProperties } from 'react';
import { Archive, Check, Flame, Share2, Snowflake, Swords, Trash2 } from 'lucide-react';
import type { Habit } from '../types';
import type { Translations } from '../i18n';
import { canFreezeYesterday, computeStreak, daysBetween } from '../utils/habits';
import { useNumberTicker } from '../hooks/useNumberTicker';
import { useSpotlight } from '../hooks/useSpotlight';
import { useSwipeToDelete } from '../hooks/useSwipeToDelete';

export interface HabitDaySlot {
  key: string;
  label: string;
  fullLabel: string;
  isToday: boolean;
}

interface HabitCardProps {
  habit: Habit;
  index: number;
  today: string;
  last7Days: HabitDaySlot[];
  t: Translations;
  onToggleDay: (habit: Habit, dateKey: string) => void;
  onUseFreeze: (habit: Habit) => void;
  onLaunchChallenge: (habit: Habit) => void;
  onShare: (habit: Habit) => void;
  onArchive?: (habit: Habit) => void;
  archiveLabel?: string;
  archiveAria?: string;
  onRequestDelete: (habit: Habit) => void;
}

/**
 * Carte d'habitude intégrant :
 * - Apparition en cascade (.stagger-item, max 8 éléments décalés)
 * - Compteur de série animé (useNumberTicker)
 * - Effet projecteur au survol souris (useSpotlight)
 * - Swipe vers la gauche sur mobile pour supprimer (useSwipeToDelete)
 */
export function HabitCard({
  habit,
  index,
  today,
  last7Days,
  t,
  onToggleDay,
  onUseFreeze,
  onLaunchChallenge,
  onShare,
  onArchive,
  archiveLabel,
  archiveAria,
  onRequestDelete,
}: HabitCardProps) {
  const streak = computeStreak(habit);
  const animatedStreak = useNumberTicker(streak, 600);
  const best = Math.max(habit.bestStreak, streak);
  const almostRecord =
    best >= 3 && streak > 0 && best - streak >= 1 && best - streak <= 2;
  const isNewRecord = best >= 3 && streak === best && streak > 0;
  const showFreezeBtn = canFreezeYesterday(habit) && habit.freezes > 0;
  const challengeDaysLeft =
    habit.challenge && !habit.challenge.finished
      ? Math.max(
          0,
          habit.challenge.daysTotal -
            daysBetween(habit.challenge.startDate, today),
        )
      : null;

  const spotlight = useSpotlight<HTMLElement>();
  const swipe = useSwipeToDelete<HTMLDivElement>({
    onDelete: () => onRequestDelete(habit),
    threshold: 80,
  });

  // Au-delà de 8 éléments, tout apparaît simultanément sans délai supplémentaire
  const staggerIndex = index < 8 ? index : 0;

  return (
    <div
      className="stagger-item relative overflow-hidden rounded-[14px]"
      style={{ '--index': staggerIndex } as CSSProperties}
    >
      {/* Fond rouge révélé lors du glissement tactile vers la gauche */}
      <div
        aria-hidden="true"
        className="absolute inset-0 flex items-center justify-end px-6 rounded-[14px] transition-opacity duration-150"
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
          className="surface-card spotlight-card p-5"
        >
          <div className="flex items-start gap-3 mb-4">
            {/* Icône emoji de l'habitude dans son médaillon circulaire */}
            <div
              className="w-9 h-9 rounded-full bg-white/[0.05] border border-white/[0.06] flex items-center justify-center text-[18px] leading-none shrink-0"
              aria-hidden="true"
            >
              {habit.emoji}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 min-w-0">
                <h2 className="font-semibold text-[15px] tracking-[-0.01em] text-[#f8fafc] truncate">
                  {habit.name}
                </h2>
                {challengeDaysLeft !== null && (
                  <span className="text-[11px] font-medium text-[#7cc4ff] whitespace-nowrap shrink-0 tabular-nums">
                    · {t.challengeBadge} (
                    {t.challengeDaysLeft(challengeDaysLeft)})
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12px] text-white/50 mt-1 tabular-nums">
                <span className="text-[#5eb3f6] font-medium inline-flex items-center gap-1 tabular-nums">
                  <Flame
                    className="w-3.5 h-3.5"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  {animatedStreak}
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <Snowflake
                    className="w-3.5 h-3.5 text-[#5eb3f6]"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <span>{habit.freezes}</span>
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  {t.recordLabel(best)}
                </span>
              </div>

              {almostRecord && (
                <p className="text-[12px] text-[#7cc4ff] mt-1.5">
                  {t.recordAlmost(best - streak)}
                </p>
              )}
              {isNewRecord && (
                <p className="text-[12px] text-[#f5c542] mt-1.5">
                  {t.recordNew}
                </p>
              )}
            </div>

            <div className="flex items-center gap-0.5 shrink-0">
              <button
                type="button"
                onClick={() => onLaunchChallenge(habit)}
                aria-label={t.challengeBtn}
                title={t.challengeBtn}
                className="btn-ghost w-8 h-8 flex items-center justify-center hover:text-[#f5c542]"
              >
                <Swords
                  className="w-4 h-4"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </button>
              <button
                type="button"
                onClick={() => onShare(habit)}
                aria-label={t.shareBtn}
                title={t.shareBtn}
                className="btn-ghost w-8 h-8 flex items-center justify-center hover:text-[#5eb3f6]"
              >
                <Share2
                  className="w-4 h-4"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </button>
              {onArchive && (
                <button
                  type="button"
                  onClick={() => onArchive(habit)}
                  aria-label={archiveAria ?? archiveLabel ?? 'Archive'}
                  title={archiveLabel ?? 'Archive'}
                  className="btn-ghost w-8 h-8 flex items-center justify-center hover:text-[#7cc4ff]"
                >
                  <Archive
                    className="w-4 h-4"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                </button>
              )}
              <button
                type="button"
                onClick={() => onRequestDelete(habit)}
                aria-label={t.deleteAria(habit.name)}
                title={t.deleteBtn}
                className="btn-ghost w-8 h-8 flex items-center justify-center hover:text-[#ef5350]"
              >
                <Trash2
                  className="w-4 h-4"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>

          {showFreezeBtn && (
            <div className="mb-3">
              <button
                type="button"
                onClick={() => onUseFreeze(habit)}
                className="btn-secondary h-8 px-3 text-[12px] inline-flex items-center gap-1.5"
              >
                <Snowflake
                  className="w-3.5 h-3.5 text-[#5eb3f6]"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <span>{t.useFreezeBtn}</span>
              </button>
            </div>
          )}

          <div
            className="grid grid-cols-7 gap-1.5"
            aria-label={habit.name}
          >
            {last7Days.map((day) => {
              const done = Boolean(habit.completedDates[day.key]);
              const isProtected = Boolean(
                !done && habit.protectedDates[day.key],
              );
              return (
                <button
                  key={day.key}
                  type="button"
                  onClick={() => onToggleDay(habit, day.key)}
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
                  className={`btn-press h-10 rounded-[10px] border flex flex-col items-center justify-center gap-0.5 ${
                    done
                      ? day.isToday
                        ? 'bg-[#5eb3f6] border-white text-[#050d16] font-semibold'
                        : 'bg-[#5eb3f6] border-[#5eb3f6] text-[#050d16] font-semibold'
                      : isProtected
                        ? 'bg-[#174673]/60 border-[#5eb3f6]/60 text-[#7cc4ff]'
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
                    ) : null}
                  </span>
                  <span
                    className={`text-[10px] leading-none font-medium ${
                      done
                        ? 'text-[#050d16]'
                        : isProtected
                          ? 'text-[#7cc4ff]'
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
