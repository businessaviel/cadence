import { useEffect, useMemo, useState } from 'react';
import { getLifeScoreMeta } from '../utils/habits';
import type { Translations } from '../i18n';
import { useNumberTicker } from '../hooks/useNumberTicker';
import { useSpotlight } from '../hooks/useSpotlight';
import { TextScramble } from './TextScramble';

interface LifeScoreCardProps {
  score: number;
  t: Translations;
}

export function LifeScoreCard({ score, t }: LifeScoreCardProps) {
  const clamped = Math.max(0, Math.min(100, score));
  const displayScore = useNumberTicker(clamped, 600);
  const spotlight = useSpotlight<HTMLElement>();
  const meta = getLifeScoreMeta(clamped, t);

  return (
    <section
      onMouseMove={spotlight.onMouseMove}
      className="surface-card spotlight-card p-5 mb-4"
      aria-label={t.lifeScoreTitle}
    >
      <div>
        <div className="flex items-end justify-between gap-4 mb-3.5">
          <div>
            <div className="section-label mb-2">
              <TextScramble text={t.lifeScoreTitle} duration={800} />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-[48px] font-bold leading-none tracking-[-0.03em] text-[#f8fafc] tabular-nums">
                {displayScore}
              </span>
              <span className="text-[13px] font-medium text-white/40 tabular-nums">
                / 100
              </span>
            </div>
          </div>
          <div className="text-end pb-1">
            <div
              className="text-[13px] font-semibold tracking-[-0.01em]"
              style={{ color: meta.color }}
            >
              {meta.label}
            </div>
            <div className="text-[11px] font-medium text-white/45 mt-1 tabular-nums">
              60% · 7{t.dayShortSuffix} / 40% · {t.chartToday}
            </div>
          </div>
        </div>

        <div
          className="h-1 w-full rounded-full overflow-hidden"
          style={{ backgroundColor: 'rgba(255,255,255,0.06)' }}
          aria-hidden="true"
        >
          <div
            className="h-full rounded-full"
            style={{
              width: `${clamped}%`,
              background: 'linear-gradient(90deg, #4a9fe8, #7cc4ff)',
              transition: 'width 600ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          />
        </div>
      </div>
    </section>
  );
}

interface ProgressRingProps {
  value: number;
  label: string;
  color: string;
}

export function ProgressRing({ value, label, color }: ProgressRingProps) {
  const [mounted, setMounted] = useState(false);
  const clamped = Math.max(0, Math.min(100, value));
  const tickerValue = useNumberTicker(clamped, 600);
  const spotlight = useSpotlight<HTMLDivElement>();
  const size = 100;
  const stroke = 8;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const displayValue = mounted ? clamped : 0;
  const dashOffset = circumference * (1 - displayValue / 100);

  const isComplete = clamped === 100;
  const strokeColor = isComplete ? 'var(--accent-mint)' : color;

  useEffect(() => {
    const id = window.requestAnimationFrame(() => setMounted(true));
    return () => window.cancelAnimationFrame(id);
  }, []);

  return (
    <div
      onMouseMove={spotlight.onMouseMove}
      className={`surface-card spotlight-card p-5 flex flex-col items-center justify-center gap-3 ${
        isComplete ? 'surface-card-mint' : ''
      }`}
    >
      <div className="relative w-[100px] h-[100px]">
        <svg
          viewBox={`0 0 ${size} ${size}`}
          className="w-full h-full -rotate-90 block"
          role="img"
          aria-label={`${label} : ${clamped} %`}
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.04)"
            strokeWidth={stroke}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            style={{
              transition:
                'stroke-dashoffset 600ms cubic-bezier(0.16, 1, 0.3, 1), stroke 250ms ease',
            }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <span
            className={`text-[20px] font-bold leading-none tracking-[-0.02em] tabular-nums ${
              isComplete ? 'text-[var(--accent-mint)]' : 'text-[#f8fafc]'
            }`}
          >
            {tickerValue}%
          </span>
        </div>
      </div>
      <span className="text-[10px] font-medium uppercase tracking-[0.08em] text-white/48">
        {label}
      </span>
    </div>
  );
}

export interface PeriodPoint {
  key: string;
  label: string;
  fullLabel: string;
  value: number;
}

export type PeriodDays = 7 | 14 | 30 | 90;

interface PeriodLineChartProps {
  title: string;
  periodDays: PeriodDays;
  dayShortSuffix: string;
  points: PeriodPoint[];
  periods?: PeriodDays[];
  onChangePeriod: (days: PeriodDays) => void;
}

function buildSmoothPath(coords: { x: number; y: number }[]): string {
  if (coords.length === 0) return '';
  if (coords.length === 1) return `M ${coords[0].x} ${coords[0].y}`;

  let path = `M ${coords[0].x} ${coords[0].y}`;
  for (let i = 0; i < coords.length - 1; i += 1) {
    const p0 = coords[i === 0 ? i : i - 1];
    const p1 = coords[i];
    const p2 = coords[i + 1];
    const p3 = coords[i + 2 < coords.length ? i + 2 : i + 1];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    path += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(
      2,
    )} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return path;
}

export function PeriodLineChart({
  title,
  periodDays,
  dayShortSuffix,
  points,
  periods,
  onChangePeriod,
}: PeriodLineChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const spotlight = useSpotlight<HTMLElement>();

  const width = 480;
  const height = 132;
  const padLeft = 36;
  const padRight = 10;
  const padTop = 10;
  const padBottom = 24;
  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;

  const { coords, linePath, areaPath } = useMemo(() => {
    const maxY = padTop + chartH;
    const stepX = points.length > 1 ? chartW / (points.length - 1) : 0;
    const computed = points.map((pt, i) => ({
      x: padLeft + i * stepX,
      y: padTop + chartH * (1 - Math.max(0, Math.min(100, pt.value)) / 100),
    }));
    const smooth = buildSmoothPath(computed);
    const area =
      computed.length > 1
        ? `${smooth} L ${computed[computed.length - 1].x.toFixed(2)} ${maxY} L ${computed[0].x.toFixed(2)} ${maxY} Z`
        : '';
    return { coords: computed, linePath: smooth, areaPath: area };
  }, [points, chartW, chartH]);

  const tabs: PeriodDays[] = periods ?? [7, 14, 30, 90];
  const yTicks = [0, 25, 50, 75, 100];
  const labelInterval =
    periodDays === 7 ? 1 : periodDays === 14 ? 2 : periodDays === 30 ? 5 : 15;
  const activePoint = hoveredIdx !== null ? points[hoveredIdx] : null;
  const activeCoord = hoveredIdx !== null ? coords[hoveredIdx] : null;

  return (
    <section
      onMouseMove={spotlight.onMouseMove}
      className="surface-card spotlight-card p-5 mb-4"
      aria-label={title}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <h2 className="section-label">
          <TextScramble text={title} duration={800} triggerOnScroll />
        </h2>
        <div
          className="flex items-center gap-1 p-1 rounded-full bg-[#060d16] border border-white/[0.06]"
          role="group"
          aria-label={title}
        >
          {tabs.map((daysCount) => {
            const active = periodDays === daysCount;
            return (
              <button
                key={daysCount}
                type="button"
                onClick={() => {
                  setHoveredIdx(null);
                  onChangePeriod(daysCount);
                }}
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

      <div
        key={periodDays}
        className="chart-period-transition relative h-[132px] w-full"
        dir="ltr"
      >
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-full overflow-visible"
          role="img"
          aria-label={title}
          onMouseLeave={() => setHoveredIdx(null)}
        >
          <defs>
            <linearGradient id="cadenceAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#5eb3f6" stopOpacity="0.15" />
              <stop offset="100%" stopColor="#5eb3f6" stopOpacity="0" />
            </linearGradient>
          </defs>

          {yTicks.map((tick) => {
            const y = padTop + chartH * (1 - tick / 100);
            return (
              <g key={tick}>
                {tick > 0 && (
                  <line
                    x1={padLeft}
                    y1={y}
                    x2={width - padRight}
                    y2={y}
                    stroke="rgba(255,255,255,0.04)"
                    strokeWidth="1"
                  />
                )}
                <text
                  x={padLeft - 8}
                  y={y + 3}
                  textAnchor="end"
                  fill="rgba(255,255,255,0.4)"
                  fontSize="10"
                >
                  {tick}%
                </text>
              </g>
            );
          })}

          <line
            x1={padLeft}
            y1={padTop + chartH}
            x2={width - padRight}
            y2={padTop + chartH}
            stroke="rgba(255,255,255,0.06)"
            strokeWidth="1"
          />

          {areaPath && (
            <path
              d={areaPath}
              fill="url(#cadenceAreaGrad)"
              style={{ transition: 'd 600ms ease-out' }}
            />
          )}
          {linePath && (
            <path
              d={linePath}
              fill="none"
              stroke="#5eb3f6"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ transition: 'd 600ms ease-out' }}
            />
          )}

          {points.map((pt, i) => {
            const show = i === points.length - 1 || i % labelInterval === 0;
            if (!show) return null;
            return (
              <text
                key={pt.key}
                x={coords[i].x}
                y={height - 6}
                textAnchor="middle"
                fill={
                  i === points.length - 1
                    ? '#5eb3f6'
                    : 'rgba(255,255,255,0.4)'
                }
                fontSize="10"
                fontWeight={i === points.length - 1 ? 600 : 400}
              >
                {pt.label}
              </text>
            );
          })}

          {coords.map((c, i) => {
            const isHovered = hoveredIdx === i;
            const showDot =
              periodDays <= 14 || isHovered || i === coords.length - 1;
            return (
              <g
                key={points[i].key}
                onMouseEnter={() => setHoveredIdx(i)}
                className="cursor-pointer"
              >
                <rect
                  x={c.x - chartW / Math.max(points.length * 2, 1)}
                  y={padTop}
                  width={Math.max(chartW / Math.max(points.length, 1), 8)}
                  height={chartH + 12}
                  fill="transparent"
                />
                {showDot && (
                  <circle
                    cx={c.x}
                    cy={c.y}
                    r={isHovered ? 4 : 2.5}
                    fill="#5eb3f6"
                    stroke="#060d16"
                    strokeWidth="1.5"
                  />
                )}
              </g>
            );
          })}
        </svg>

        {activePoint && activeCoord && (
          <div
            className="pointer-events-none absolute -top-2 px-3 py-2 rounded-[8px] bg-[#13243a] border border-white/[0.08] text-[12px] text-[#f8fafc] whitespace-nowrap shadow-xl tabular-nums"
            style={{
              left: `${Math.min(
                Math.max((activeCoord.x / width) * 100, 14),
                86,
              )}%`,
              transform: 'translateX(-50%)',
            }}
          >
            <span className="text-white/55">{activePoint.fullLabel} · </span>
            <span className="font-semibold text-[#5eb3f6]">
              {activePoint.value}%
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
