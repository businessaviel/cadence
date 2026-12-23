import { Minus, Plus } from 'lucide-react';
import type { Recurrence } from '../types';
import type { Translations } from '../i18n';
import type { AppExtraCopy } from '../i18nApp';

interface RecurrencePickerProps {
  value: Recurrence;
  t: Translations;
  extra: AppExtraCopy;
  onChange: (next: Recurrence) => void;
  compact?: boolean;
}

const MONDAY_FIRST_DAYS = [1, 2, 3, 4, 5, 6, 0] as const;
const MONTH_DAYS = Array.from({ length: 31 }, (_, i) => i + 1);

function clamp(n: number, min: number, max: number): number {
  if (!Number.isFinite(n)) return min;
  return Math.max(min, Math.min(max, Math.round(n)));
}

/**
 * Sélecteur de récurrence entièrement libre (7 types) :
 * - Quotidienne
 * - X fois par semaine (1–7)
 * - X fois par mois (1–31)
 * - Toutes les N semaines (1–52)
 * - Tous les N jours (2–365)
 * - Jours précis de la semaine (0=dim..6=sam)
 * - Jours précis du mois (1..31)
 */
export function RecurrencePicker({
  value,
  t,
  extra,
  onChange,
  compact = false,
}: RecurrencePickerProps) {
  const typeOptions: Array<{ type: Recurrence['type']; label: string }> = [
    { type: 'daily', label: extra.recTypeDaily },
    { type: 'weekly', label: extra.recTypeWeekly },
    { type: 'monthly', label: extra.recTypeMonthly },
    { type: 'everyNWeeks', label: extra.recTypeEveryNWeeks },
    { type: 'everyNDays', label: extra.recTypeEveryNDays },
    { type: 'specificWeekdays', label: extra.recTypeWeekdays },
    { type: 'specificMonthDays', label: extra.recTypeMonthDays },
  ];

  function selectType(nextType: Recurrence['type']) {
    if (nextType === value.type) return;
    switch (nextType) {
      case 'daily':
        onChange({ type: 'daily' });
        break;
      case 'weekly':
        onChange({ type: 'weekly', times: 3 });
        break;
      case 'monthly':
        onChange({ type: 'monthly', times: 4 });
        break;
      case 'everyNWeeks':
        onChange({ type: 'everyNWeeks', n: 2 });
        break;
      case 'everyNDays':
        onChange({ type: 'everyNDays', n: 2 });
        break;
      case 'specificWeekdays':
        onChange({ type: 'specificWeekdays', days: [1, 3, 5] });
        break;
      case 'specificMonthDays':
        onChange({ type: 'specificMonthDays', days: [1, 15] });
        break;
    }
  }

  function toggleWeekday(day: number) {
    if (value.type !== 'specificWeekdays') return;
    const exists = value.days.includes(day);
    if (exists && value.days.length <= 1) return; // garde au moins 1 jour
    const next = exists
      ? value.days.filter((d) => d !== day)
      : [...value.days, day].sort((a, b) => a - b);
    if (next.length === 7) {
      onChange({ type: 'daily' });
    } else {
      onChange({ type: 'specificWeekdays', days: next });
    }
  }

  function toggleMonthDay(day: number) {
    if (value.type !== 'specificMonthDays') return;
    const exists = value.days.includes(day);
    if (exists && value.days.length <= 1) return; // garde au moins 1 jour
    const next = exists
      ? value.days.filter((d) => d !== day)
      : [...value.days, day].sort((a, b) => a - b);
    onChange({ type: 'specificMonthDays', days: next });
  }

  const pillHeight = compact ? 'h-7 px-2.5 text-[11px]' : 'h-8 px-3 text-[12px]';

  return (
    <div
      data-swipe-ignore="true"
      className="space-y-2.5"
      role="group"
      aria-label={extra.recurrenceSectionTitle}
    >
      {/* Choix du type de récurrence */}
      <div className="flex flex-wrap gap-1.5">
        {typeOptions.map((opt) => {
          const active = value.type === opt.type;
          return (
            <button
              key={opt.type}
              type="button"
              aria-pressed={active}
              onClick={() => selectType(opt.type)}
              className={`btn-press ${pillHeight} rounded-full font-medium whitespace-nowrap transition-colors ${
                active
                  ? 'bg-[#5eb3f6]/20 text-[#7cc4ff] border border-[#5eb3f6]/45'
                  : 'bg-white/[0.04] text-white/60 border border-white/[0.08] hover:text-white'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {/* Sous-contrôles selon le type sélectionné */}
      {value.type === 'weekly' && (
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          {[1, 2, 3, 4, 5, 6, 7].map((n) => {
            const active = value.times === n;
            return (
              <button
                key={n}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  onChange(n === 7 ? { type: 'daily' } : { type: 'weekly', times: n })
                }
                className={`btn-press h-8 min-w-[36px] px-2.5 rounded-full text-[12px] font-medium tabular-nums transition-colors ${
                  active
                    ? 'bg-[#5eb3f6]/22 text-[#7cc4ff] border border-[#5eb3f6]/50'
                    : 'bg-[#060d16] text-white/65 border border-white/[0.08] hover:text-white'
                }`}
              >
                {n}
              </button>
            );
          })}
          <span className="text-[11px] text-white/50 ms-1">
            {extra.recTimesLabel}
          </span>
        </div>
      )}

      {value.type === 'monthly' && (
        <div className="flex flex-wrap items-center gap-2 pt-0.5">
          <NumberStepper
            value={value.times}
            min={1}
            max={31}
            ariaLabel={extra.recTypeMonthly}
            onChange={(n) => onChange({ type: 'monthly', times: n })}
          />
          <span className="text-[12px] text-white/60">{extra.recTimesLabel}</span>
        </div>
      )}

      {value.type === 'everyNWeeks' && (
        <div className="flex flex-wrap items-center gap-2 pt-0.5">
          <span className="text-[12px] text-white/60">{extra.recEveryLabel}</span>
          <NumberStepper
            value={value.n}
            min={1}
            max={52}
            ariaLabel={extra.recTypeEveryNWeeks}
            onChange={(n) => onChange({ type: 'everyNWeeks', n })}
          />
          <span className="text-[12px] text-white/60">{extra.recWeeksUnit}</span>
        </div>
      )}

      {value.type === 'everyNDays' && (
        <div className="flex flex-wrap items-center gap-2 pt-0.5">
          <span className="text-[12px] text-white/60">{extra.recEveryLabel}</span>
          <NumberStepper
            value={value.n}
            min={2}
            max={365}
            ariaLabel={extra.recTypeEveryNDays}
            onChange={(n) => onChange({ type: 'everyNDays', n })}
          />
          <span className="text-[12px] text-white/60">{extra.recDaysUnit}</span>
        </div>
      )}

      {value.type === 'specificWeekdays' && (
        <div className="space-y-1.5 pt-0.5">
          <p className="text-[11px] text-white/50">{extra.recSelectDaysHint}</p>
          <div className="grid grid-cols-7 gap-1.5">
            {MONDAY_FIRST_DAYS.map((dow) => {
              const active = value.days.includes(dow);
              return (
                <button
                  key={dow}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleWeekday(dow)}
                  className={`btn-press h-9 rounded-[10px] border text-[12px] font-semibold transition-colors ${
                    active
                      ? 'bg-[#5eb3f6]/20 border-[#5eb3f6]/55 text-[#7cc4ff]'
                      : 'bg-[#060d16] border-white/[0.08] text-white/55 hover:border-white/25 hover:text-white'
                  }`}
                >
                  {t.weekShort[dow]}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {value.type === 'specificMonthDays' && (
        <div className="space-y-1.5 pt-0.5">
          <p className="text-[11px] text-white/50">{extra.recSelectDaysHint}</p>
          <div className="grid grid-cols-7 gap-1">
            {MONTH_DAYS.map((day) => {
              const active = value.days.includes(day);
              return (
                <button
                  key={day}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleMonthDay(day)}
                  className={`btn-press h-8 rounded-[8px] border text-[11px] font-medium tabular-nums transition-colors ${
                    active
                      ? 'bg-[#5eb3f6]/20 border-[#5eb3f6]/55 text-[#7cc4ff]'
                      : 'bg-[#060d16] border-white/[0.07] text-white/55 hover:border-white/25 hover:text-white'
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function NumberStepper({
  value,
  min,
  max,
  ariaLabel,
  onChange,
}: {
  value: number;
  min: number;
  max: number;
  ariaLabel: string;
  onChange: (next: number) => void;
}) {
  return (
    <div className="inline-flex items-center gap-1 p-0.5 rounded-full bg-[#060d16] border border-white/[0.08]">
      <button
        type="button"
        disabled={value <= min}
        onClick={() => onChange(clamp(value - 1, min, max))}
        aria-label={`${ariaLabel} -`}
        className="btn-press w-7 h-7 rounded-full flex items-center justify-center text-white/70 hover:bg-white/[0.06] hover:text-white disabled:opacity-35"
      >
        <Minus className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
      </button>
      <input
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={value}
        aria-label={ariaLabel}
        onChange={(e) => {
          const parsed = Number.parseInt(e.target.value, 10);
          if (Number.isFinite(parsed)) {
            onChange(clamp(parsed, min, max));
          }
        }}
        className="w-12 h-7 bg-transparent text-center text-[13px] font-semibold text-[#f8fafc] tabular-nums focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
      />
      <button
        type="button"
        disabled={value >= max}
        onClick={() => onChange(clamp(value + 1, min, max))}
        aria-label={`${ariaLabel} +`}
        className="btn-press w-7 h-7 rounded-full flex items-center justify-center text-white/70 hover:bg-white/[0.06] hover:text-white disabled:opacity-35"
      >
        <Plus className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
      </button>
    </div>
  );
}
