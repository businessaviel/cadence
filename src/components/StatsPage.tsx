import { useMemo, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  Calendar,
  CheckCheck,
  CloudRain,
  Flame,
  ShieldAlert,
  Sparkles,
  TrendingUp,
  Trophy,
} from 'lucide-react';
import type { Habit } from '../types';
import type { LangCode, Translations } from '../i18n';
import type { AppExtraCopy } from '../i18nApp';
import {
  computeHabitRate,
  computeInsights,
  computeStreak,
  formatRecurrenceLabel,
  getHabitRecurrence,
  isHabitDoneOn,
  localDateKey,
  shiftedDate,
} from '../utils/habits';
import { useNumberTicker } from '../hooks/useNumberTicker';
import { useSpotlight } from '../hooks/useSpotlight';
import { Heatmap } from './Heatmap';
import { PeriodLineChart, type PeriodPoint } from './Charts';
import { TextScramble } from './TextScramble';
import { WeekdayBarChart } from './WeekdayBarChart';
import { HabitIcon } from './HabitIcon';

interface StatsPageProps {
  habits: Habit[];
  lang: LangCode;
  t: Translations;
  extra: AppExtraCopy;
}

function KpiCard({
  label,
  value,
  suffix = '',
  sub,
  index,
  accent = false,
}: {
  label: string;
  value: number | string;
  suffix?: string;
  sub?: string;
  index: number;
  accent?: boolean;
}) {
  const isNum = typeof value === 'number';
  const animated = useNumberTicker(isNum ? value : 0, 600);
  const spotlight = useSpotlight<HTMLDivElement>();

  return (
    <div
      onMouseMove={spotlight.onMouseMove}
      className="stagger-item spotlight-card surface-card p-4"
      style={{ '--index': index < 8 ? index : 0 } as CSSProperties}
    >
      <div className="text-[11px] font-medium uppercase tracking-[0.06em] text-white/45 mb-1.5 truncate">
        {label}
      </div>
      <div
        className={`text-[22px] font-bold tracking-[-0.02em] leading-tight truncate tabular-nums ${
          accent ? 'text-[#5eb3f6]' : 'text-[#f8fafc]'
        }`}
      >
        {isNum ? `${animated}${suffix}` : value}
      </div>
      {sub && (
        <div className="text-[11px] text-white/45 mt-1 truncate tabular-nums">
          {sub}
        </div>
      )}
    </div>
  );
}

function InsightRowIcon({ icon }: { icon: string }) {
  switch (icon) {
    case 'best_day':
      return <TrendingUp className="w-4 h-4 text-[#5eb3f6]" strokeWidth={1.5} aria-hidden="true" />;
    case 'worst_day':
      return <CloudRain className="w-4 h-4 text-white/55" strokeWidth={1.5} aria-hidden="true" />;
    case 'trend_up':
      return <ArrowUpRight className="w-4 h-4 text-[#5eb3f6]" strokeWidth={1.5} aria-hidden="true" />;
    case 'trend_down':
      return <ArrowDownRight className="w-4 h-4 text-white/55" strokeWidth={1.5} aria-hidden="true" />;
    default:
      return (
        <HabitIcon
          emoji={icon}
          className="w-4 h-4 text-[#5eb3f6]"
        />
      );
  }
}

/**
 * Page /stats : analyses complètes, heatmap 90/365j, courbe avancée 30/90j,
 * comparaison en barres par habitude, records personnels et corrélations.
 */
export function StatsPage({ habits, lang, t, extra }: StatsPageProps) {
  const [advancedPeriod, setAdvancedPeriod] = useState<30 | 90>(30);
  const compareSpotlight = useSpotlight<HTMLElement>();
  const recordsSpotlight = useSpotlight<HTMLElement>();
  const insightsSpotlight = useSpotlight<HTMLElement>();

  const stats = useMemo(() => {
    let totalCheckins = 0;
    habits.forEach((h) => {
      totalCheckins += Object.values(h.completedDates).filter(Boolean).length;
    });

    const weekdayTotals = [0, 0, 0, 0, 0, 0, 0];
    const weekdayDone = [0, 0, 0, 0, 0, 0, 0];
    let thirtyDone = 0;
    const thirtySlots = habits.length * 30;

    for (let i = 0; i < 30; i += 1) {
      const d = shiftedDate(-i);
      const key = localDateKey(d);
      const dow = d.getDay();
      habits.forEach((h) => {
        weekdayTotals[dow] += 1;
        if (isHabitDoneOn(h, key)) {
          weekdayDone[dow] += 1;
          thirtyDone += 1;
        }
      });
    }

    const avgRate = thirtySlots > 0 ? Math.round((thirtyDone / thirtySlots) * 100) : 0;

    const weekdayFmt = new Intl.DateTimeFormat(lang, { weekday: 'long' });
    const weekdayRates = weekdayTotals
      .map((total, idx) => ({
        rate: total > 0 ? Math.round((weekdayDone[idx] / total) * 100) : 0,
        name: weekdayFmt.format(new Date(2025, 0, 5 + idx, 12, 0, 0, 0)),
      }))
      .sort((a, b) => b.rate - a.rate);
    const bestDay = thirtyDone > 0 ? weekdayRates[0] : null;

    // Taux de réussite 30j par habitude (adapté à la récurrence libre)
    const perHabit = habits
      .map((h) => {
        let done = 0;
        for (let i = 0; i < 30; i += 1) {
          if (isHabitDoneOn(h, localDateKey(shiftedDate(-i)))) done += 1;
        }
        const streak = computeStreak(h);
        const best = Math.max(h.bestStreak, streak);
        const recurrence = getHabitRecurrence(h);
        return {
          habit: h,
          done30: done,
          recurrence,
          rate30: computeHabitRate(h, 30),
          streak,
          best,
        };
      })
      .sort((a, b) => b.rate30 - a.rate30);

    const strongest = perHabit.length > 0 ? perHabit[0] : null;
    const weakest =
      perHabit.length > 1 ? perHabit[perHabit.length - 1] : null;

    // Records personnels triés décroissants
    const records = [...perHabit].sort((a, b) => b.best - a.best);

    // Corrélation simple entre paires d'habitudes sur les 30 derniers jours
    let topCorrelation: { a: string; b: string; pct: number } | null = null;
    if (habits.length >= 2) {
      for (let i = 0; i < habits.length; i += 1) {
        for (let j = i + 1; j < habits.length; j += 1) {
          let aCount = 0;
          let bothCount = 0;
          for (let d = 0; d < 30; d += 1) {
            const key = localDateKey(shiftedDate(-d));
            const aDone = isHabitDoneOn(habits[i], key);
            const bDone = isHabitDoneOn(habits[j], key);
            if (aDone) {
              aCount += 1;
              if (bDone) bothCount += 1;
            }
          }
          if (aCount >= 5) {
            const pct = Math.round((bothCount / aCount) * 100);
            if (pct >= 65 && (!topCorrelation || pct > topCorrelation.pct)) {
              topCorrelation = {
                a: habits[i].name,
                b: habits[j].name,
                pct,
              };
            }
          }
        }
      }
    }

    return {
      totalCheckins,
      avgRate,
      bestDay,
      strongest,
      weakest,
      perHabit,
      records,
      topCorrelation,
    };
  }, [habits, lang]);

  const advancedPoints = useMemo<PeriodPoint[]>(() => {
    const formatter = new Intl.DateTimeFormat(lang, {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    });
    const out: PeriodPoint[] = [];
    for (let i = advancedPeriod - 1; i >= 0; i -= 1) {
      const d = shiftedDate(-i);
      const key = localDateKey(d);
      const done =
        habits.length > 0
          ? habits.filter((h) => isHabitDoneOn(h, key)).length
          : 0;
      out.push({
        key,
        label: key.slice(8),
        fullLabel: formatter.format(d),
        value: habits.length > 0 ? Math.round((done / habits.length) * 100) : 0,
      });
    }
    return out;
  }, [habits, advancedPeriod, lang]);

  const insights = useMemo(
    () => computeInsights(habits, lang, t),
    [habits, lang, t],
  );

  return (
    <div className="space-y-4">
      {/* En-tête */}
      <div className="mb-2">
        <h1 className="text-[22px] font-bold tracking-[-0.02em] text-[#f8fafc]">
          <TextScramble text={extra.statsTitle} duration={700} />
        </h1>
        <p className="text-[13px] text-white/50 mt-1">{extra.statsSubtitle}</p>
      </div>

      {habits.length === 0 ? (
        <div className="surface-card p-10 text-center flex flex-col items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-[#5eb3f6]">
            <BarChart3 className="w-5 h-5" strokeWidth={1.5} aria-hidden="true" />
          </div>
          <p className="text-[14px] font-medium text-[#f8fafc] max-w-[340px]">
            {extra.emptyStatsHint}
          </p>
          <p className="text-[12px] text-white/60 max-w-[340px]">
            {extra.statsNoHabits}
          </p>
          <Link
            to="/app"
            className="btn-primary btn-compact mt-1 inline-flex items-center justify-center text-[13px]"
          >
            {extra.emptyStatsCta}
          </Link>
        </div>
      ) : (
        <>
          {/* Statistiques globales (5 KPI) */}
          <section aria-label={extra.statsGlobalTitle}>
            <h2 className="section-label mb-3 flex items-center gap-2">
              <CheckCheck className="w-3.5 h-3.5 text-[#5eb3f6]" strokeWidth={1.75} aria-hidden="true" />
              <TextScramble text={extra.statsGlobalTitle} duration={700} triggerOnScroll />
            </h2>
            <div className="grid grid-cols-2 min-[640px]:grid-cols-3 min-[900px]:grid-cols-5 gap-3">
              <KpiCard
                index={0}
                label={extra.statTotalCheckins}
                value={stats.totalCheckins}
                accent
              />
              <KpiCard
                index={1}
                label={extra.statAvgRate}
                value={stats.avgRate}
                suffix="%"
              />
              <KpiCard
                index={2}
                label={extra.statBestDay}
                value={stats.bestDay ? stats.bestDay.name : extra.statNoData}
                sub={stats.bestDay ? `${stats.bestDay.rate}%` : undefined}
              />
              <KpiCard
                index={3}
                label={extra.statStrongest}
                value={stats.strongest ? stats.strongest.habit.name : extra.statNoData}
                sub={stats.strongest ? `${stats.strongest.rate30}%` : undefined}
              />
              <KpiCard
                index={4}
                label={extra.statWeakest}
                value={stats.weakest ? stats.weakest.habit.name : extra.statNoData}
                sub={stats.weakest ? `${stats.weakest.rate30}%` : undefined}
              />
            </div>
          </section>

          {/* Heatmap 90j / 365j */}
          <Heatmap habits={habits} lang={lang} t={t} />

          {/* Graphique de progression avancé (30j / 90j) */}
          <PeriodLineChart
            title={extra.statsAdvancedProgressTitle}
            periodDays={advancedPeriod}
            dayShortSuffix={t.dayShortSuffix}
            points={advancedPoints}
            periods={[30, 90]}
            onChangePeriod={(days) =>
              setAdvancedPeriod(days === 90 ? 90 : 30)
            }
          />

          {/* Régularité moyenne par jour de la semaine (30 derniers jours) */}
          <WeekdayBarChart habits={habits} lang={lang} extra={extra} />

          {/* Comparaison en barres par habitude */}
          <section
            onMouseMove={compareSpotlight.onMouseMove}
            className="surface-card spotlight-card p-5"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
              <h2 className="section-label">
                <TextScramble
                  text={extra.statsCompareTitle}
                  duration={700}
                  triggerOnScroll
                />
              </h2>
              <span className="text-[11px] text-white/45">
                {extra.statsCompareSub}
              </span>
            </div>
            <div className="space-y-3">
              {stats.perHabit.map((row, idx) => (
                <div
                  key={row.habit.id}
                  className="stagger-item space-y-1.5"
                  style={{ '--index': idx < 8 ? idx : 0 } as CSSProperties}
                >
                  <div className="flex items-center justify-between gap-3 text-[13px]">
                    <span className="flex items-center gap-2 min-w-0">
                      <HabitIcon
                        emoji={row.habit.emoji}
                        className="w-4 h-4 text-[#5eb3f6] shrink-0"
                      />
                      <span className="text-[#f8fafc] font-medium truncate">
                        {row.habit.name}
                      </span>
                      {row.recurrence.type !== 'daily' && (
                        <span className="text-[11px] text-[#7cc4ff]/85 whitespace-nowrap shrink-0">
                          ({formatRecurrenceLabel(row.recurrence, t, extra)})
                        </span>
                      )}
                    </span>
                    <span className="text-[#5eb3f6] font-semibold tabular-nums shrink-0">
                      {row.rate30}%
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-white/[0.06] overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${row.rate30}%`,
                        background:
                          'linear-gradient(90deg, rgba(74,159,232,0.7), #7cc4ff)',
                        transition:
                          'width 600ms cubic-bezier(0.16, 1, 0.3, 1)',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Records personnels */}
          <section
            onMouseMove={recordsSpotlight.onMouseMove}
            className="surface-card spotlight-card p-5"
          >
            <h2 className="section-label mb-3 flex items-center gap-2">
              <Trophy className="w-3.5 h-3.5 text-[var(--accent-amber)]" strokeWidth={1.75} aria-hidden="true" />
              <TextScramble
                text={extra.statsRecordsTitle}
                duration={700}
                triggerOnScroll
              />
            </h2>
            <div className="grid grid-cols-1 min-[560px]:grid-cols-2 gap-2.5">
              {stats.records.map((row, idx) => (
                <div
                  key={row.habit.id}
                  className="stagger-item flex items-center justify-between gap-3 px-3.5 py-3 rounded-[12px] bg-[#060d16] border border-white/[0.06]"
                  style={{ '--index': idx < 8 ? idx : 0 } as CSSProperties}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-8 h-8 rounded-full bg-white/[0.05] border border-white/[0.06] flex items-center justify-center shrink-0"
                      aria-hidden="true"
                    >
                      <HabitIcon
                        emoji={row.habit.emoji}
                        className="w-4 h-4 text-[#5eb3f6]"
                      />
                    </span>
                    <div className="min-w-0">
                      <div className="text-[13px] font-semibold text-[#f8fafc] truncate">
                        {row.habit.name}
                      </div>
                      <div className="text-[11px] text-white/45 inline-flex items-center gap-1 tabular-nums">
                        <Flame className="w-3 h-3 text-[var(--accent-amber)]" strokeWidth={1.75} aria-hidden="true" />
                        <span>{row.streak}{t.dayShortSuffix}</span>
                      </div>
                    </div>
                  </div>
                  <div
                    className={`text-[14px] font-bold tabular-nums shrink-0 ${
                      idx === 0 && row.best > 0
                        ? 'text-[var(--accent-amber)]'
                        : 'text-[#7cc4ff]'
                    }`}
                  >
                    {row.best}
                    {t.dayShortSuffix}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Insights & corrélations */}
          <section
            onMouseMove={insightsSpotlight.onMouseMove}
            className="surface-card surface-card-lavender spotlight-card p-5"
          >
            <h2 className="section-label mb-3 flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-[var(--accent-lavender)]" strokeWidth={1.75} aria-hidden="true" />
              <TextScramble
                text={t.insightsTitle}
                duration={700}
                triggerOnScroll
              />
            </h2>

            {stats.topCorrelation && (
              <div className="mb-3 p-3.5 rounded-[12px] bg-[#a78bfa]/[0.08] border border-[#a78bfa]/25 flex items-start gap-2.5">
                <Calendar className="w-4 h-4 text-[var(--accent-lavender)] shrink-0 mt-0.5" strokeWidth={1.75} aria-hidden="true" />
                <div>
                  <div className="text-[12px] font-semibold text-[#c4b5fd]">
                    {extra.statsCorrelationTitle}
                  </div>
                  <p className="text-[12px] text-white/75 mt-0.5">
                    {extra.statsCorrelationDesc(
                      stats.topCorrelation.a,
                      stats.topCorrelation.b,
                      stats.topCorrelation.pct,
                    )}
                  </p>
                </div>
              </div>
            )}

            {!insights ? (
              <p className="text-[13px] text-white/50 py-1 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-white/35 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                <span>{t.insightsEmpty}</span>
              </p>
            ) : (
              <div className="divide-y divide-white/[0.06]">
                {insights.map((item, idx) => (
                  <div
                    key={item.id}
                    className="stagger-item flex items-start gap-3 py-3 first:pt-1 last:pb-1"
                    style={{ '--index': idx < 8 ? idx : 0 } as CSSProperties}
                  >
                    <div className="w-8 h-8 rounded-full bg-white/[0.04] border border-white/[0.06] flex items-center justify-center shrink-0 mt-0.5">
                      <InsightRowIcon icon={item.icon} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[13px] font-semibold text-[#f8fafc]">
                        {item.title}
                      </div>
                      <div className="text-[12px] text-white/55 mt-0.5">
                        {item.description}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

export default StatsPage;
