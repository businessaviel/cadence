import { useMemo } from 'react';
import { BarChart3 } from 'lucide-react';
import type { Habit } from '../types';
import type { LangCode } from '../i18n';
import type { AppExtraCopy } from '../i18nApp';
import { isHabitDoneOn, localDateKey, shiftedDate } from '../utils/habits';
import { useSpotlight } from '../hooks/useSpotlight';
import { TextScramble } from './TextScramble';

interface WeekdayBarChartProps {
  habits: Habit[];
  lang: LangCode;
  extra: AppExtraCopy;
}

/** Ordre d'affichage lundi → dimanche (indices JS getDay()). */
const WEEKDAY_ORDER = [1, 2, 3, 4, 5, 6, 0] as const;

/**
 * Graphique en barres verticales par jour de la semaine (moyenne des 30 derniers jours).
 * Construit en pur CSS/HTML accessible sans librairie externe.
 */
export function WeekdayBarChart({ habits, lang, extra }: WeekdayBarChartProps) {
  const spotlight = useSpotlight<HTMLElement>();

  const rows = useMemo(() => {
    const totals = [0, 0, 0, 0, 0, 0, 0];
    const done = [0, 0, 0, 0, 0, 0, 0];

    for (let i = 0; i < 30; i += 1) {
      const d = shiftedDate(-i);
      const key = localDateKey(d);
      const dow = d.getDay();
      habits.forEach((h) => {
        totals[dow] += 1;
        if (isHabitDoneOn(h, key)) done[dow] += 1;
      });
    }

    const shortFmt = new Intl.DateTimeFormat(lang, { weekday: 'narrow' });
    const longFmt = new Intl.DateTimeFormat(lang, { weekday: 'long' });

    return WEEKDAY_ORDER.map((dow) => {
      // Le 5 janvier 2025 est un dimanche (index 0)
      const refDate = new Date(2025, 0, 5 + dow, 12, 0, 0, 0);
      const pct = totals[dow] > 0 ? Math.round((done[dow] / totals[dow]) * 100) : 0;
      return {
        dow,
        short: shortFmt.format(refDate).toUpperCase(),
        long: longFmt.format(refDate),
        pct,
      };
    });
  }, [habits, lang]);

  const maxPct = Math.max(...rows.map((r) => r.pct), 0);

  return (
    <section
      onMouseMove={spotlight.onMouseMove}
      className="surface-card spotlight-card p-5"
      aria-label={extra.weekdayChartTitle}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-5">
        <h2 className="section-label flex items-center gap-2">
          <BarChart3
            className="w-3.5 h-3.5 text-[#5eb3f6]"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <TextScramble
            text={extra.weekdayChartTitle}
            duration={700}
            triggerOnScroll
          />
        </h2>
        <span className="text-[11px] text-white/45">
          {extra.weekdayChartSub}
        </span>
      </div>

      <div className="grid grid-cols-7 gap-2 min-[560px]:gap-3 items-end h-[168px] pt-4">
        {rows.map((row) => {
          const isBest = maxPct > 0 && row.pct === maxPct;
          const heightPct = row.pct > 0 ? Math.max(8, row.pct) : 3;
          return (
            <div
              key={row.dow}
              className="flex flex-col items-center justify-end h-full gap-2 min-w-0"
              title={`${row.long} : ${row.pct}%`}
            >
              <span
                className={`text-[11px] font-semibold tabular-nums leading-none ${
                  isBest ? 'text-[var(--accent-lavender)]' : 'text-white/55'
                }`}
              >
                {row.pct}%
              </span>
              <div className="w-full flex-1 flex items-end justify-center max-w-[44px]">
                <div
                  role="img"
                  aria-label={`${row.long}: ${row.pct}%`}
                  className="w-full rounded-t-[8px] motion-safe:transition-all motion-safe:duration-500"
                  style={{
                    height: `${heightPct}%`,
                    background:
                      row.pct === 0
                        ? 'rgba(255,255,255,0.08)'
                        : isBest
                          ? 'linear-gradient(180deg, #a78bfa, #5eb3f6)'
                          : 'linear-gradient(180deg, rgba(94,179,246,0.72), rgba(59,130,246,0.32))',
                  }}
                />
              </div>
              <span
                className={`text-[11px] font-semibold uppercase leading-none ${
                  isBest ? 'text-[#f8fafc]' : 'text-white/50'
                }`}
              >
                {row.short}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
