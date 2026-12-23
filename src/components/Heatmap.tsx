import { useMemo, useState, type CSSProperties } from 'react';
import type { Habit } from '../types';
import type { LangCode, Translations } from '../i18n';
import { isHabitDoneOn, isHabitDueOn, localDateKey, shiftedDate } from '../utils/habits';
import { useSpotlight } from '../hooks/useSpotlight';
import { TextScramble } from './TextScramble';

interface HeatmapProps {
  habits: Habit[];
  lang: LangCode;
  t: Translations;
  title?: string;
}

// 5 levels of blue from darkest to lightest (plus transparent/subtle 0%)
function cellColor(pct: number): string {
  if (pct === 0) return 'rgba(255,255,255,0.035)';
  if (pct <= 20) return '#0e2a47';
  if (pct <= 40) return '#174673';
  if (pct <= 60) return '#266aa8';
  if (pct <= 80) return '#4a9fe8';
  return '#7cc4ff';
}

interface HeatCell {
  key: string;
  dateLabel: string;
  done: number;
  total: number;
  pct: number;
  monthIndex: number;
  monthLabel: string;
  isEmpty?: boolean;
}

export function Heatmap({ habits, lang, t, title }: HeatmapProps) {
  const [range, setRange] = useState<90 | 365>(90);
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const spotlight = useSpotlight<HTMLElement>();

  const { weeks, monthMarkers, dayLabels, flatCells } = useMemo(() => {
    const fmt = new Intl.DateTimeFormat(lang, {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    const monthFmt = new Intl.DateTimeFormat(lang, { month: 'short' });

    // Build Monday-first weekday labels matching t.weekShort (index 0 = Sunday)
    const mondayFirstLabels = [
      t.weekShort[1],
      t.weekShort[2],
      t.weekShort[3],
      t.weekShort[4],
      t.weekShort[5],
      t.weekShort[6],
      t.weekShort[0],
    ];

    const raw: HeatCell[] = [];
    for (let i = range - 1; i >= 0; i -= 1) {
      const d = shiftedDate(-i);
      const key = localDateKey(d);
      const dueHabits = habits.filter(
        (h) => isHabitDueOn(h, key) || isHabitDoneOn(h, key),
      );
      const total = dueHabits.length;
      const done =
        total > 0 ? dueHabits.filter((h) => isHabitDoneOn(h, key)).length : 0;
      const pct = total > 0 ? Math.round((done / total) * 100) : 0;
      raw.push({
        key,
        dateLabel: fmt.format(d),
        done,
        total,
        pct,
        monthIndex: d.getMonth(),
        monthLabel: monthFmt.format(d),
      });
    }

    // Pad start so column 0 starts on Monday (ISO weekday 0..6)
    const firstDate = shiftedDate(-(range - 1));
    const firstIsoDay = (firstDate.getDay() + 6) % 7;
    const padded: HeatCell[] = [];
    for (let p = 0; p < firstIsoDay; p += 1) {
      padded.push({
        key: `pad_${p}`,
        dateLabel: '',
        done: 0,
        total: 0,
        pct: 0,
        monthIndex: -1,
        monthLabel: '',
        isEmpty: true,
      });
    }
    padded.push(...raw);

    const weekCols: HeatCell[][] = [];
    for (let w = 0; w < padded.length; w += 7) {
      const col = padded.slice(w, w + 7);
      while (col.length < 7) {
        col.push({
          key: `tail_${w}_${col.length}`,
          dateLabel: '',
          done: 0,
          total: 0,
          pct: 0,
          monthIndex: -1,
          monthLabel: '',
          isEmpty: true,
        });
      }
      weekCols.push(col);
    }

    const markers: { colIndex: number; label: string }[] = [];
    let lastMonth = -1;
    weekCols.forEach((col, colIdx) => {
      const firstReal = col.find((c) => !c.isEmpty);
      if (firstReal && firstReal.monthIndex !== lastMonth) {
        lastMonth = firstReal.monthIndex;
        if (
          markers.length === 0 ||
          colIdx - markers[markers.length - 1].colIndex >= 3
        ) {
          markers.push({ colIndex: colIdx, label: firstReal.monthLabel });
        }
      }
    });

    return {
      weeks: weekCols,
      monthMarkers: markers,
      dayLabels: mondayFirstLabels,
      flatCells: raw,
    };
  }, [habits, lang, range, t.weekShort]);

  const hoveredCell = hoveredKey
    ? flatCells.find((c) => c.key === hoveredKey) ?? null
    : null;

  const resolvedTitle =
    title ?? (range === 90 ? t.heatmapTitle90 : t.heatmapTitle365);

  return (
    <section
      onMouseMove={spotlight.onMouseMove}
      className="surface-card spotlight-card p-5 mb-4"
      aria-label={resolvedTitle}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <h2 className="section-label">
          <TextScramble
            text={resolvedTitle}
            duration={800}
            triggerOnScroll
          />
        </h2>
        <div className="flex items-center gap-1 p-1 rounded-full bg-[#060d16] border border-white/[0.06]">
          {([90, 365] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              aria-pressed={range === r}
              className={`btn-press h-7 px-3 rounded-full text-[11px] font-medium tabular-nums whitespace-nowrap ${
                range === r
                  ? 'bg-[#13243a] text-[#f8fafc] border border-white/[0.08]'
                  : 'bg-transparent text-white/50 border border-transparent hover:text-white/80'
              }`}
            >
              {r}
              {t.dayShortSuffix}
            </button>
          ))}
        </div>
      </div>

      <div>
        <div
          className="overflow-x-auto pb-1"
          dir="ltr"
          data-swipe-ignore="true"
        >
          <div className="inline-flex flex-col gap-1.5 min-w-fit">
            {/* Month labels row */}
            <div className="flex items-center gap-[3px] pl-[18px] h-3.5 relative">
              {weeks.map((_, colIdx) => {
                const marker = monthMarkers.find((m) => m.colIndex === colIdx);
                return (
                  <div
                    key={colIdx}
                    className="w-[12px] shrink-0 text-[10px] font-medium text-white/45 leading-none overflow-visible whitespace-nowrap"
                  >
                    {marker ? marker.label : ''}
                  </div>
                );
              })}
            </div>

            {/* Weekday labels + 12x12px weekly grid */}
            <div
              className="flex items-start gap-1.5"
              onMouseLeave={() => setHoveredKey(null)}
            >
              <div className="flex flex-col gap-[3px] w-3 shrink-0">
                {dayLabels.map((lbl, idx) => (
                  <span
                    key={idx}
                    className="h-[12px] text-[10px] font-medium text-white/40 leading-[12px] text-center"
                  >
                    {lbl}
                  </span>
                ))}
              </div>

              <div key={range} className="flex gap-[3px]">
                {weeks.map((col, colIdx) => (
                  <div key={colIdx} className="flex flex-col gap-[3px]">
                    {col.map((cell) =>
                      cell.isEmpty ? (
                        <span
                          key={cell.key}
                          className="w-[12px] h-[12px] block"
                          aria-hidden="true"
                        />
                      ) : (
                        <button
                          key={cell.key}
                          type="button"
                          onMouseEnter={() => setHoveredKey(cell.key)}
                          onFocus={() => setHoveredKey(cell.key)}
                          aria-label={
                            cell.total > 0
                              ? t.heatmapTooltip(
                                  cell.dateLabel,
                                  cell.done,
                                  cell.total,
                                  cell.pct,
                                )
                              : cell.dateLabel
                          }
                          className="heatmap-cell-stagger w-[12px] h-[12px] rounded-[3px] border border-white/[0.04] transition-colors duration-150"
                          style={
                            {
                              backgroundColor: cellColor(cell.pct),
                              // Cascade gauche -> droite plafonnée pour rester fluide sur 365j
                              '--col-index': Math.min(colIdx, 14),
                            } as CSSProperties
                          }
                        />
                      ),
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 text-[11px] text-white/48 min-h-[18px]">
          <span className="truncate tabular-nums">
            {hoveredCell
              ? hoveredCell.total > 0
                ? t.heatmapTooltip(
                    hoveredCell.dateLabel,
                    hoveredCell.done,
                    hoveredCell.total,
                    hoveredCell.pct,
                  )
                : hoveredCell.dateLabel
              : ''}
          </span>
          <div className="flex items-center gap-1 shrink-0">
            <span>{t.heatmapLess}</span>
            {[0, 15, 35, 55, 75, 95].map((v) => (
              <span
                key={v}
                className="w-[12px] h-[12px] rounded-[3px] border border-white/[0.04] inline-block"
                style={{ backgroundColor: cellColor(v) }}
                aria-hidden="true"
              />
            ))}
            <span>{t.heatmapMore}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
