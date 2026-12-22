import { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import {
  DEFAULT_INPUT,
  FilingStatus,
  STATUS_LABELS,
  calculatePaycheck,
  fmtMoney,
  fmtPct,
} from '../lib/taxEngine';
import { AdSlot } from './AdSlot';
import { Breadcrumbs, handleSpaClick } from './Breadcrumbs';
import { ScrollReveal } from './ScrollEffects';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const DEFAULT_HOURS = [9, 8.5, 8, 10, 8, 0, 0];

function computeCaliforniaWeeklyHours(daily: number[]) {
  const workedDays = daily.filter((h) => h > 0).length;
  const isSevenConsecutive = workedDays === 7;

  let regular = 0;
  let overtime = 0;
  let doubleTime = 0;

  const breakdown = daily.map((raw, idx) => {
    const h = Math.max(0, Number.isFinite(raw) ? raw : 0);
    let r = 0;
    let ot = 0;
    let dt = 0;

    if (isSevenConsecutive && idx === 6) {
      ot = Math.min(h, 8);
      dt = Math.max(0, h - 8);
    } else {
      r = Math.min(h, 8);
      ot = Math.min(Math.max(0, h - 8), 4);
      dt = Math.max(0, h - 12);
    }

    regular += r;
    overtime += ot;
    doubleTime += dt;
    return { day: DAYS[idx], total: h, r, ot, dt };
  });

  if (regular > 40) {
    const extraOt = regular - 40;
    regular = 40;
    overtime += extraOt;
  }

  return { regular, overtime, doubleTime, breakdown, isSevenConsecutive };
}

interface OvertimeViewProps {
  onNavigate: (path: string) => void;
}

export function OvertimeView({ onNavigate }: OvertimeViewProps) {
  const [hourlyRate, setHourlyRate] = useState(28);
  const [dailyHours, setDailyHours] = useState<number[]>(DEFAULT_HOURS);
  const [status, setStatus] = useState<FilingStatus>('single');

  const summary = useMemo(() => {
    const calc = computeCaliforniaWeeklyHours(dailyHours);
    const regPay = calc.regular * hourlyRate;
    const otPay = calc.overtime * hourlyRate * 1.5;
    const dtPay = calc.doubleTime * hourlyRate * 2;
    const weeklyGross = regPay + otPay + dtPay;

    const taxEst = calculatePaycheck({
      ...DEFAULT_INPUT,
      payType: 'hourly',
      rate: hourlyRate,
      hours: calc.regular,
      otHours: calc.overtime,
      dtHours: calc.doubleTime,
      frequency: 'weekly',
      status,
    });

    return {
      ...calc,
      regPay,
      otPay,
      dtPay,
      weeklyGross,
      weeklyNet: taxEst.annual.net / 52,
      weeklyTax: taxEst.annual.totalTax / 52,
      effRate: taxEst.effectiveRate,
    };
  }, [dailyHours, hourlyRate, status]);

  const setDay = (idx: number, val: string) => {
    const num = val === '' ? 0 : Math.min(24, Math.max(0, Number(val)));
    setDailyHours((prev) => prev.map((d, i) => (i === idx ? (Number.isFinite(num) ? num : 0) : d)));
  };

  return (
    <div className="max-w-6xl mx-auto px-5 pt-8 space-y-12">
      <div>
        <Breadcrumbs
          items={[{ label: 'Calculator', href: '/' }, { label: 'Overtime' }]}
          onNavigate={onNavigate}
        />
        <header className="max-w-3xl">
        <p className="text-xs font-medium text-[#0f4c5c] dark:text-[#5eead4] mb-2">
          California Labor Code § 510 · Daily &amp; Double-Time Math
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold tracking-tight text-[#0c222b] dark:text-[#f4fbfc]">
          California Overtime Calculator
        </h1>
        <p className="mt-3 text-base text-[#2c4a54] dark:text-[#a8c3cb] leading-relaxed">
          Unlike federal law, California requires overtime after 8 hours in a single day and double
          time after 12 hours. Enter your hours for each day of the workweek to calculate exact
          gross and estimated net pay.
        </p>
      </header>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        <div className="lg:col-span-7 glass-panel rounded-2xl p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-serif text-xl font-semibold text-[#0c222b] dark:text-[#f4fbfc]">
              Enter Workweek Hours
            </h2>
            <button
              type="button"
              onClick={() => {
                setHourlyRate(28);
                setDailyHours(DEFAULT_HOURS);
              }}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#38545e] dark:text-[#9cb6bf] hover:text-[#0f4c5c] dark:hover:text-[#5eead4] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset example
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="ot-rate" className="block text-xs font-semibold text-[#223c45] dark:text-[#cde0e4] mb-1.5">
                Regular hourly rate ($)
              </label>
              <input
                id="ot-rate"
                type="number"
                min="0"
                step="0.25"
                value={hourlyRate || ''}
                onChange={(e) => setHourlyRate(Math.max(0, Number(e.target.value)))}
                className="w-full px-3 py-2.5 font-mono text-base tabular-nums rounded-lg glass-input"
              />
            </div>
            <div>
              <label htmlFor="ot-status" className="block text-xs font-semibold text-[#223c45] dark:text-[#cde0e4] mb-1.5">
                Filing status (for tax estimate)
              </label>
              <select
                id="ot-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as FilingStatus)}
                className="w-full px-3 py-2.5 text-sm rounded-lg glass-input"
              >
                {(Object.keys(STATUS_LABELS) as FilingStatus[]).map((st) => (
                  <option key={st} value={st}>
                    {STATUS_LABELS[st]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-7 gap-2.5 pt-2">
            {summary.breakdown.map((d, idx) => (
              <div key={d.day} className="space-y-1.5">
                <label htmlFor={`day-${idx}`} className="block text-xs font-semibold text-center text-[#223c45] dark:text-[#cde0e4]">
                  {d.day}
                </label>
                <input
                  id={`day-${idx}`}
                  type="number"
                  min="0"
                  max="24"
                  step="0.5"
                  value={dailyHours[idx] || ''}
                  onChange={(e) => setDay(idx, e.target.value)}
                  className="w-full px-2 py-2 text-center font-mono text-sm tabular-nums rounded-lg glass-input"
                />
                <div className="text-[10px] font-mono text-center text-[#4a656e] dark:text-[#84a2ab] leading-tight">
                  {d.dt > 0 ? `${d.dt}h @2×` : d.ot > 0 ? `${d.ot}h @1.5×` : d.r > 0 ? 'Reg' : 'Off'}
                </div>
              </div>
            ))}
          </div>

          {summary.isSevenConsecutive && (
            <p className="text-xs text-[#b45309] dark:text-[#fbbf24] font-medium">
              7th consecutive workday detected: Sunday’s first 8 hours automatically count at 1.5×
              and hours above 8 at 2.0× under California law.
            </p>
          )}
        </div>

        <section className="lg:col-span-5 glass-panel rounded-2xl overflow-hidden">
          <div className="paystub-hero text-[#f4fbfc] p-6">
            <span className="text-xs text-[#d8eff2]">Estimated weekly take-home pay</span>
            <div className="font-mono text-4xl font-semibold tabular-nums mt-1">
              {fmtMoney(summary.weeklyNet)}
            </div>
            <div className="text-xs text-[#d8eff2] mt-1.5 tabular-nums">
              Weekly gross {fmtMoney(summary.weeklyGross)} · Est. tax {fmtMoney(summary.weeklyTax)} (
              {fmtPct(summary.effRate)})
            </div>
          </div>

          <div className="p-6 space-y-3 text-sm">
            <div className="flex justify-between py-2 border-b border-[#0f4c5c]/12 dark:border-white/10">
              <span>
                Regular (1.0×) ·{' '}
                <span className="font-mono">{summary.regular.toFixed(1)} hrs</span>
              </span>
              <span className="font-mono tabular-nums font-medium">{fmtMoney(summary.regPay)}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-[#0f4c5c]/12 dark:border-white/10">
              <span>
                Overtime (1.5×) ·{' '}
                <span className="font-mono">{summary.overtime.toFixed(1)} hrs</span>
              </span>
              <span className="font-mono tabular-nums font-medium text-[#b45309] dark:text-[#fbbf24]">
                {fmtMoney(summary.otPay)}
              </span>
            </div>
            <div className="flex justify-between py-2 border-b border-[#0f4c5c]/12 dark:border-white/10">
              <span>
                Double-time (2.0×) ·{' '}
                <span className="font-mono">{summary.doubleTime.toFixed(1)} hrs</span>
              </span>
              <span className="font-mono tabular-nums font-medium text-[#0369a1] dark:text-[#38bdf8]">
                {fmtMoney(summary.dtPay)}
              </span>
            </div>
            <div className="flex justify-between pt-2 font-semibold">
              <span>Total weekly gross</span>
              <span className="font-mono tabular-nums">{fmtMoney(summary.weeklyGross)}</span>
            </div>
          </div>
        </section>
      </div>

      <AdSlot variant="leaderboard" slotId="overtime-mid" />

      <ScrollReveal>
        <section className="max-w-3xl glass-panel rounded-2xl p-7 space-y-4 text-sm sm:text-base text-[#2c4a54] dark:text-[#a8c3cb] leading-relaxed">
          <h2 className="font-serif text-3xl font-semibold text-[#0c222b] dark:text-[#f4fbfc]">
            Key California overtime rules
          </h2>
          <p>
            For non-exempt employees in California, employers must pay overtime whenever daily or
            weekly thresholds are crossed—even if total weekly hours stay at or below 40:
          </p>
          <ul className="list-disc list-inside space-y-2 text-[#223c45] dark:text-[#cde0e4]">
            <li>
              <strong>1.5× Overtime:</strong> After 8 hours up to 12 hours in one workday, after 40
              straight-time hours in a workweek, and for the first 8 hours on a 7th consecutive day.
            </li>
            <li>
              <strong>2.0× Double time:</strong> After 12 hours in a single workday, and for all
              hours past 8 on a 7th consecutive workday in the same workweek.
            </li>
            <li>
              <strong>2026 minimum wage:</strong> $16.90/hr statewide (local city ordinances and
              specific sectors may require higher base pay).
            </li>
          </ul>
          <p className="pt-2 text-sm">
            Read the full breakdown in our{' '}
            <a
              href="/blog/california-overtime-pay-rules-guide"
              onClick={(e) =>
                handleSpaClick(e, '/blog/california-overtime-pay-rules-guide', onNavigate)
              }
              className="font-semibold text-[#0f4c5c] dark:text-[#5eead4] hover:underline"
            >
              California Overtime Pay Rules Guide
            </a>{' '}
            or compare full annual pay with the{' '}
            <a
              href="/"
              onClick={(e) => handleSpaClick(e, '/', onNavigate)}
              className="font-semibold text-[#0f4c5c] dark:text-[#5eead4] hover:underline"
            >
              California Paycheck Calculator
            </a>
            .
          </p>
        </section>
      </ScrollReveal>
    </div>
  );
}
