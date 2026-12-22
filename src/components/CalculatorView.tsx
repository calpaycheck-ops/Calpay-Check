import React, { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Copy,
  Check,
  Download,
  Printer,
  BookmarkPlus,
  RotateCcw,
  ArrowUpRight,
} from 'lucide-react';
import {
  DEFAULT_INPUT,
  FilingStatus,
  FREQUENCY_LABELS,
  PaycheckInput,
  PayFrequency,
  REFERENCE_SALARIES,
  STATUS_LABELS,
  TAX_2026,
  calculatePaycheck,
  fmtMoney,
  fmtMoney0,
  fmtPct,
} from '../lib/taxEngine';
import { FAQS } from '../data/faqs';
import { BLOG_POSTS } from '../data/blogPosts';
import { AdSlot } from './AdSlot';
import { handleSpaClick } from './Breadcrumbs';
import { AllocationBar, BracketVisualizer, PaycheckDonut } from './PaycheckCharts';
import { ScrollReveal } from './ScrollEffects';

export interface SavedScenario {
  id: string;
  label: string;
  input: PaycheckInput;
  savedAt: string;
}

interface CalculatorViewProps {
  input: PaycheckInput;
  onChange: (next: PaycheckInput) => void;
  onNavigate: (path: string) => void;
  onSaveScenario: (label: string) => void;
  savedCount: number;
}

type ViewPeriod = 'paycheck' | 'monthly' | 'annual';

const PRESET_SALARIES = [50000, 75000, 100000, 150000, 200000];

export function CalculatorView({
  input,
  onChange,
  onNavigate,
  onSaveScenario,
  savedCount,
}: CalculatorViewProps) {
  const [showDeductions, setShowDeductions] = useState(false);
  const [showBrackets, setShowBrackets] = useState(false);
  const [viewPeriod, setViewPeriod] = useState<ViewPeriod>('paycheck');
  const [copied, setCopied] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const result = useMemo(() => calculatePaycheck(input), [input]);
  const { annual, periods } = result;

  const divisor =
    viewPeriod === 'paycheck' ? periods : viewPeriod === 'monthly' ? 12 : 1;
  const periodLabel =
    viewPeriod === 'paycheck'
      ? `Per paycheck (${FREQUENCY_LABELS[input.frequency].toLowerCase()})`
      : viewPeriod === 'monthly'
        ? 'Per month'
        : 'Per year';

  const update = <K extends keyof PaycheckInput>(key: K, value: PaycheckInput[K]) => {
    onChange({ ...input, [key]: value });
  };

  const numChange = (key: keyof PaycheckInput) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value === '' ? 0 : Math.max(0, Number(e.target.value));
    update(key, (Number.isFinite(val) ? val : 0) as PaycheckInput[typeof key]);
  };

  const ledgerRows = [
    { label: 'Gross pay', value: annual.gross, kind: 'gross' as const },
    { label: 'Pre-tax 401(k)', value: -annual.k401, kind: 'ded' as const },
    { label: 'Pre-tax health (Section 125)', value: -annual.health, kind: 'ded' as const },
    { label: 'HSA (federal & FICA pre-tax)', value: -annual.hsa, kind: 'ded' as const },
    { label: 'Federal income tax', value: -annual.fedTax, kind: 'tax' as const },
    { label: 'Social Security (6.2%)', value: -annual.ss, kind: 'tax' as const },
    {
      label: annual.addlMed > 0 ? 'Medicare (1.45% + 0.9% addl.)' : 'Medicare (1.45%)',
      value: -annual.med,
      kind: 'tax' as const,
    },
    {
      label: annual.caMhst > 0 ? 'California income tax (incl. 1% MHST)' : 'California income tax',
      value: -annual.caTax,
      kind: 'tax' as const,
    },
    { label: `California SDI (${fmtPct(TAX_2026.ca.sdiRate)})`, value: -annual.sdi, kind: 'tax' as const },
    { label: 'Post-tax deductions', value: -annual.post, kind: 'ded' as const },
  ].filter((row) => row.kind === 'gross' || row.kind === 'tax' || Math.abs(row.value) > 0.01);

  const handleCopy = async () => {
    const text = [
      `California Paycheck Estimate (2026) — ${STATUS_LABELS[input.status]}`,
      `Gross Pay: ${fmtMoney(annual.gross / periods)}/check (${fmtMoney0(annual.gross)}/yr)`,
      `Federal Tax: -${fmtMoney(annual.fedTax / periods)}/check`,
      `Social Security: -${fmtMoney(annual.ss / periods)}/check`,
      `Medicare: -${fmtMoney(annual.med / periods)}/check`,
      `CA Income Tax: -${fmtMoney(annual.caTax / periods)}/check`,
      `CA SDI (1.3%): -${fmtMoney(annual.sdi / periods)}/check`,
      `Estimated Take-Home: ${fmtMoney(annual.net / periods)}/check (${fmtMoney0(annual.net)}/yr)`,
      `Effective Tax Rate: ${fmtPct(result.effectiveRate)}`,
      `Calculated at https://calpaycheck.online/`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleCsv = () => {
    const header = 'Item,Per Paycheck,Per Month,Per Year\n';
    const body = ledgerRows
      .map(
        (r) =>
          `"${r.label}",${(r.value / periods).toFixed(2)},${(r.value / 12).toFixed(2)},${r.value.toFixed(2)}`
      )
      .join('\n');
    const total = `\n"Take-home pay",${(annual.net / periods).toFixed(2)},${(annual.net / 12).toFixed(2)},${annual.net.toFixed(2)}\n`;
    const blob = new Blob([header + body + total], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `calpaycheck-2026-${input.payType === 'salary' ? input.salary : `${input.rate}hr`}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleSave = () => {
    const baseLabel =
      input.payType === 'salary'
        ? `${fmtMoney0(input.salary)} · ${STATUS_LABELS[input.status].split(' ')[0]}`
        : `$${input.rate}/hr · ${input.hours + input.otHours + input.dtHours}h/wk`;
    const extra = input.k401Pct > 0 ? ` · ${input.k401Pct}% 401k` : '';
    onSaveScenario(baseLabel + extra);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 1800);
  };

  const salaryExamples = useMemo(() => {
    return REFERENCE_SALARIES.slice(0, 12).map((sal) => {
      const r = calculatePaycheck({
        ...DEFAULT_INPUT,
        payType: 'salary',
        salary: sal,
        status: input.status,
        frequency: 'biweekly',
      });
      return {
        salary: sal,
        netYear: r.annual.net,
        biweekly: r.annual.net / 26,
        monthly: r.annual.net / 12,
        effRate: r.effectiveRate,
      };
    });
  }, [input.status]);

  const leadPost = BLOG_POSTS[0];
  const secondaryPosts = BLOG_POSTS.slice(1, 4);

  return (
    <div>
      {/* Atmospheric Glass Hero */}
      <section className="paper-grid border-b border-[#0f4c5c]/15 dark:border-white/10">
        <div className="max-w-6xl mx-auto px-5 pt-10 pb-8 md:pt-14 md:pb-10">
          <p className="text-xs font-medium tracking-wide text-[#0f4c5c] dark:text-[#5eead4] mb-3">
            Tax Year {TAX_2026.year} · Updated {TAX_2026.updated} · Runs privately in your browser
          </p>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
            <div className="lg:col-span-8">
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-[56px] font-semibold tracking-tight leading-[1.06] text-[#0c222b] dark:text-[#f4fbfc]">
                California Paycheck Calculator
              </h1>
              <p className="mt-4 text-base sm:text-lg text-[#2c4a54] dark:text-[#a8c3cb] leading-relaxed max-w-2xl">
                Estimate your exact 2026 take-home pay after federal tax, California state income
                tax, uncapped 1.3% SDI, Social Security, and Medicare—for salary or hourly pay with
                overtime.
              </p>
            </div>
            <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-x-6 gap-y-2 text-xs text-[#38545e] dark:text-[#9cb6bf] border-t lg:border-t-0 pt-4 lg:pt-0 border-[#0f4c5c]/15 dark:border-white/10">
              <div>
                <span className="block font-mono text-sm font-semibold tabular-nums text-[#0f4c5c] dark:text-[#5eead4]">
                  1.3%
                </span>
                CA SDI (no cap)
              </div>
              <div>
                <span className="block font-mono text-sm font-semibold tabular-nums text-[#0c222b] dark:text-[#f4fbfc]">
                  $184,500
                </span>
                Social Security cap
              </div>
              <div>
                <span className="block font-mono text-sm font-semibold tabular-nums text-[#b45309] dark:text-[#fbbf24]">
                  $16.90/hr
                </span>
                CA min. wage
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Flagship Frosted Glass Calculator Workbench */}
      <section className="max-w-6xl mx-auto px-5 pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* LEFT: Interactive Glass Controls */}
          <form
            className="lg:col-span-5 glass-panel rounded-2xl p-6"
            onSubmit={(e) => e.preventDefault()}
            noValidate
          >
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-serif text-xl font-semibold text-[#0c222b] dark:text-[#f4fbfc]">
                Your Pay Details
              </h2>
              <button
                type="button"
                onClick={() => onChange(DEFAULT_INPUT)}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#38545e] dark:text-[#9cb6bf] hover:text-[#0f4c5c] dark:hover:text-[#5eead4] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            </div>

            {/* Pay Type Segmented Control */}
            <fieldset className="mb-5">
              <legend className="text-xs font-semibold text-[#223c45] dark:text-[#cde0e4] mb-2">
                How are you paid?
              </legend>
              <div className="grid grid-cols-2 p-1 rounded-lg glass-pill-control gap-1">
                {(['salary', 'hourly'] as const).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => update('payType', type)}
                    className={`py-2 text-sm font-semibold rounded-md transition-colors duration-150 cursor-pointer ${
                      input.payType === type
                        ? 'bg-[#0f4c5c] text-white dark:bg-[#2dd4bf] dark:text-[#041419] shadow-xs'
                        : 'text-[#38545e] dark:text-[#9cb6bf] hover:text-[#0c222b] dark:hover:text-[#eef6f7]'
                    }`}
                  >
                    {type === 'salary' ? 'Salary' : 'Hourly'}
                  </button>
                ))}
              </div>
            </fieldset>

            {input.payType === 'salary' ? (
              <div className="mb-5">
                <label
                  htmlFor="salary-input"
                  className="block text-xs font-semibold text-[#223c45] dark:text-[#cde0e4] mb-1.5"
                >
                  Annual gross salary ($)
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-sm text-[#4a656e] dark:text-[#84a2ab]">
                    $
                  </span>
                  <input
                    id="salary-input"
                    type="number"
                    min="0"
                    step="500"
                    inputMode="decimal"
                    value={input.salary || ''}
                    onChange={numChange('salary')}
                    className="w-full pl-8 pr-3 py-2.5 font-mono text-base font-medium tabular-nums rounded-lg glass-input"
                    placeholder="75000"
                  />
                </div>
                <input
                  type="range"
                  min={20000}
                  max={300000}
                  step={2500}
                  value={Math.min(300000, Math.max(20000, input.salary))}
                  onChange={(e) => update('salary', Number(e.target.value))}
                  aria-label="Adjust annual salary"
                  className="journal-slider mt-3.5"
                />
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {PRESET_SALARIES.map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => update('salary', amt)}
                      className={`px-2.5 py-1 text-xs font-mono tabular-nums rounded-md border transition-colors cursor-pointer ${
                        input.salary === amt
                          ? 'bg-[#0f4c5c] text-white border-[#0f4c5c] dark:bg-[#2dd4bf] dark:text-[#041419] dark:border-[#2dd4bf]'
                          : 'bg-white/40 dark:bg-white/5 border-[#0f4c5c]/20 dark:border-white/15 text-[#223c45] dark:text-[#cde0e4] hover:border-[#2dd4bf]'
                      }`}
                    >
                      ${amt / 1000}k
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="mb-5 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="rate-input" className="block text-xs font-semibold text-[#223c45] dark:text-[#cde0e4] mb-1.5">
                      Hourly rate ($)
                    </label>
                    <input
                      id="rate-input"
                      type="number"
                      min="0"
                      step="0.25"
                      value={input.rate || ''}
                      onChange={numChange('rate')}
                      className="w-full px-3 py-2 font-mono text-sm tabular-nums rounded-lg glass-input"
                    />
                  </div>
                  <div>
                    <label htmlFor="hours-input" className="block text-xs font-semibold text-[#223c45] dark:text-[#cde0e4] mb-1.5">
                      Regular hrs / wk
                    </label>
                    <input
                      id="hours-input"
                      type="number"
                      min="0"
                      step="1"
                      value={input.hours || ''}
                      onChange={numChange('hours')}
                      className="w-full px-3 py-2 font-mono text-sm tabular-nums rounded-lg glass-input"
                    />
                  </div>
                  <div>
                    <label htmlFor="ot-input" className="block text-xs font-semibold text-[#223c45] dark:text-[#cde0e4] mb-1.5">
                      Overtime (1.5×) hrs
                    </label>
                    <input
                      id="ot-input"
                      type="number"
                      min="0"
                      step="0.5"
                      value={input.otHours || ''}
                      onChange={numChange('otHours')}
                      className="w-full px-3 py-2 font-mono text-sm tabular-nums rounded-lg glass-input"
                    />
                  </div>
                  <div>
                    <label htmlFor="dt-input" className="block text-xs font-semibold text-[#223c45] dark:text-[#cde0e4] mb-1.5">
                      Double-time (2×) hrs
                    </label>
                    <input
                      id="dt-input"
                      type="number"
                      min="0"
                      step="0.5"
                      value={input.dtHours || ''}
                      onChange={numChange('dtHours')}
                      className="w-full px-3 py-2 font-mono text-sm tabular-nums rounded-lg glass-input"
                    />
                  </div>
                </div>
                <p className="text-xs text-[#38545e] dark:text-[#9cb6bf]">
                  California triggers 1.5× after 8 hrs/day. Need day-by-day math?{' '}
                  <button
                    type="button"
                    onClick={() => onNavigate('/overtime')}
                    className="text-[#0f4c5c] dark:text-[#5eead4] underline cursor-pointer"
                  >
                    Open Daily Overtime Tool
                  </button>
                  .
                </p>
              </div>
            )}

            {/* Pay Frequency & Filing Status */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
              <div>
                <label htmlFor="freq-select" className="block text-xs font-semibold text-[#223c45] dark:text-[#cde0e4] mb-1.5">
                  Pay frequency
                </label>
                <select
                  id="freq-select"
                  value={input.frequency}
                  onChange={(e) => update('frequency', e.target.value as PayFrequency)}
                  className="w-full px-3 py-2.5 text-sm rounded-lg glass-input"
                >
                  {(Object.keys(FREQUENCY_LABELS) as PayFrequency[]).map((f) => (
                    <option key={f} value={f}>
                      {FREQUENCY_LABELS[f]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="status-select" className="block text-xs font-semibold text-[#223c45] dark:text-[#cde0e4] mb-1.5">
                  Filing status
                </label>
                <select
                  id="status-select"
                  value={input.status}
                  onChange={(e) => update('status', e.target.value as FilingStatus)}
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

            {/* Collapsible Deductions & Dependents */}
            <div className="border-t border-[#0f4c5c]/15 dark:border-white/10 pt-4">
              <button
                type="button"
                onClick={() => setShowDeductions((prev) => !prev)}
                aria-expanded={showDeductions}
                className="w-full flex items-center justify-between text-sm font-semibold text-[#0c222b] dark:text-[#eef6f7] cursor-pointer py-1"
              >
                <span>
                  Deductions &amp; dependents{' '}
                  <span className="font-normal text-[#4a656e] dark:text-[#84a2ab]">(optional)</span>
                </span>
                {showDeductions ? (
                  <ChevronUp className="w-4 h-4 text-[#4a656e] dark:text-[#84a2ab]" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#4a656e] dark:text-[#84a2ab]" />
                )}
              </button>

              {showDeductions && (
                <div className="mt-4 space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="k401-input" className="block text-xs font-medium text-[#2c4a54] dark:text-[#bfd6dc] mb-1">
                        401(k) pre-tax (%)
                      </label>
                      <input
                        id="k401-input"
                        type="number"
                        min="0"
                        max="100"
                        step="0.5"
                        value={input.k401Pct || ''}
                        onChange={numChange('k401Pct')}
                        className="w-full px-3 py-2 font-mono text-sm tabular-nums rounded-lg glass-input"
                      />
                    </div>
                    <div>
                      <label htmlFor="health-input" className="block text-xs font-medium text-[#2c4a54] dark:text-[#bfd6dc] mb-1">
                        Health ($ / check)
                      </label>
                      <input
                        id="health-input"
                        type="number"
                        min="0"
                        step="10"
                        value={input.health || ''}
                        onChange={numChange('health')}
                        className="w-full px-3 py-2 font-mono text-sm tabular-nums rounded-lg glass-input"
                      />
                    </div>
                    <div>
                      <label htmlFor="hsa-input" className="block text-xs font-medium text-[#2c4a54] dark:text-[#bfd6dc] mb-1">
                        HSA ($ / check)
                      </label>
                      <input
                        id="hsa-input"
                        type="number"
                        min="0"
                        step="10"
                        value={input.hsa || ''}
                        onChange={numChange('hsa')}
                        className="w-full px-3 py-2 font-mono text-sm tabular-nums rounded-lg glass-input"
                      />
                    </div>
                    <div>
                      <label htmlFor="post-input" className="block text-xs font-medium text-[#2c4a54] dark:text-[#bfd6dc] mb-1">
                        Post-tax ($ / check)
                      </label>
                      <input
                        id="post-input"
                        type="number"
                        min="0"
                        step="10"
                        value={input.postTax || ''}
                        onChange={numChange('postTax')}
                        className="w-full px-3 py-2 font-mono text-sm tabular-nums rounded-lg glass-input"
                      />
                    </div>
                    <div>
                      <label htmlFor="extra-fed" className="block text-xs font-medium text-[#2c4a54] dark:text-[#bfd6dc] mb-1">
                        Extra fed. ($ / check)
                      </label>
                      <input
                        id="extra-fed"
                        type="number"
                        min="0"
                        step="10"
                        value={input.extraFed || ''}
                        onChange={numChange('extraFed')}
                        className="w-full px-3 py-2 font-mono text-sm tabular-nums rounded-lg glass-input"
                      />
                    </div>
                    <div>
                      <label htmlFor="kids-input" className="block text-xs font-medium text-[#2c4a54] dark:text-[#bfd6dc] mb-1">
                        Children under 17
                      </label>
                      <input
                        id="kids-input"
                        type="number"
                        min="0"
                        step="1"
                        value={input.children || ''}
                        onChange={numChange('children')}
                        className="w-full px-3 py-2 font-mono text-sm tabular-nums rounded-lg glass-input"
                      />
                    </div>
                    <div className="col-span-2">
                      <label htmlFor="other-deps" className="block text-xs font-medium text-[#2c4a54] dark:text-[#bfd6dc] mb-1">
                        Other dependents
                      </label>
                      <input
                        id="other-deps"
                        type="number"
                        min="0"
                        step="1"
                        value={input.otherDeps || ''}
                        onChange={numChange('otherDeps')}
                        className="w-full px-3 py-2 font-mono text-sm tabular-nums rounded-lg glass-input"
                      />
                    </div>
                  </div>
                  {annual.k401Capped && (
                    <p className="text-xs font-medium text-[#b45309] dark:text-[#fbbf24]">
                      401(k) capped at the 2026 employee limit of $24,500/year.
                    </p>
                  )}
                  <p className="text-[11px] leading-relaxed text-[#4a656e] dark:text-[#84a2ab]">
                    California taxes HSA contributions even though they are federal &amp; FICA
                    pre-tax. Dependents reduce federal tax by $2,200/child ($500 other) and CA tax
                    by $491 each.
                  </p>
                </div>
              )}
            </div>

            {/* Save Scenario Action */}
            <div className="mt-5 pt-4 border-t border-[#0f4c5c]/15 dark:border-white/10">
              <button
                type="button"
                onClick={handleSave}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold rounded-lg bg-[#0f4c5c] text-white hover:bg-[#0a3642] dark:bg-[#2dd4bf] dark:text-[#041419] dark:hover:bg-[#5eead4] transition-colors cursor-pointer"
              >
                {savedToast ? (
                  <>
                    <Check className="w-4 h-4" />
                    Saved to Compare
                  </>
                ) : (
                  <>
                    <BookmarkPlus className="w-4 h-4" />
                    Save Scenario{savedCount > 0 ? ` (${savedCount}/3)` : ''}
                  </>
                )}
              </button>
            </div>
          </form>

          {/* RIGHT: Sticky Luminous Glass Paystub */}
          <section
            aria-live="polite"
            className="lg:col-span-7 lg:sticky lg:top-20 glass-panel rounded-2xl overflow-hidden"
          >
            {/* Horizon Twilight Header */}
            <div className="paystub-hero text-[#f4fbfc] px-6 py-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-medium text-[#d8eff2]">
                  Estimated take-home pay · {FREQUENCY_LABELS[input.frequency]}
                </span>
                <div className="inline-flex p-0.5 rounded-md bg-black/25 backdrop-blur-sm">
                  {(['paycheck', 'monthly', 'annual'] as const).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setViewPeriod(p)}
                      className={`px-2.5 py-1 text-[11px] font-semibold rounded-sm transition-colors capitalize cursor-pointer ${
                        viewPeriod === p
                          ? 'bg-[#f4fbfc] text-[#08242e]'
                          : 'text-[#d9edf0] hover:text-white'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex flex-col sm:flex-row sm:items-end justify-between gap-5">
                <div>
                  <div className="font-mono text-4xl sm:text-5xl font-semibold tracking-tight tabular-nums leading-none">
                    {annual.gross > 0 ? fmtMoney(annual.net / divisor) : '$0.00'}
                  </div>
                  <div className="mt-2 text-xs text-[#d8eff2] tabular-nums">
                    {periodLabel} · Gross {fmtMoney(annual.gross / divisor)}
                  </div>
                </div>

                <div className="flex items-center gap-6 border-t sm:border-t-0 pt-3 sm:pt-0 border-white/20">
                  <div>
                    <span className="block text-[11px] text-[#d8eff2]">Annual net</span>
                    <span className="font-mono text-lg font-semibold tabular-nums">
                      {fmtMoney0(annual.net)}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[11px] text-[#d8eff2]">Total tax rate</span>
                    <span className="font-mono text-lg font-semibold tabular-nums">
                      {fmtPct(result.effectiveRate)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {annual.gross <= 0 ? (
                <p className="text-sm text-[#38545e] dark:text-[#9cb6bf] py-8 text-center">
                  Enter a salary or hourly rate on the left to calculate your 2026 California
                  take-home pay.
                </p>
              ) : (
                <>
                  <PaycheckDonut
                    result={result}
                    divisor={divisor}
                    periodLabel={periodLabel}
                  />

                  <div className="border-t border-[#0f4c5c]/15 dark:border-white/10 pt-5 overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-[11px] text-[#4a656e] dark:text-[#84a2ab] border-b border-[#0f4c5c]/15 dark:border-white/10">
                          <th className="text-left font-semibold pb-2 pr-3">Paystub line item</th>
                          <th className="text-right font-semibold pb-2 px-3">Per paycheck</th>
                          <th className="text-right font-semibold pb-2 px-3 hidden sm:table-cell">
                            Per month
                          </th>
                          <th className="text-right font-semibold pb-2 pl-3">Per year</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#0f4c5c]/10 dark:divide-white/8">
                        {ledgerRows.map((row) => (
                          <tr key={row.label} className="hover:bg-[#0f4c5c]/5 dark:hover:bg-white/5 transition-colors">
                            <th
                              scope="row"
                              className={`text-left py-2.5 pr-3 font-medium ${
                                row.kind === 'gross'
                                  ? 'text-[#0c222b] dark:text-[#f4fbfc]'
                                  : 'text-[#223c45] dark:text-[#d1e5e8]'
                              }`}
                            >
                              {row.label}
                            </th>
                            <td className="text-right py-2.5 px-3 font-mono tabular-nums text-[#0c222b] dark:text-[#eef6f7]">
                              {fmtMoney(row.value / periods)}
                            </td>
                            <td className="text-right py-2.5 px-3 font-mono tabular-nums text-[#4a656e] dark:text-[#9cb6bf] hidden sm:table-cell">
                              {fmtMoney(row.value / 12)}
                            </td>
                            <td className="text-right py-2.5 pl-3 font-mono tabular-nums text-[#223c45] dark:text-[#d1e5e8]">
                              {fmtMoney(row.value)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr className="border-t-2 border-[#0f4c5c]/40 dark:border-white/30">
                          <th scope="row" className="text-left py-3 pr-3 font-semibold text-[#0c222b] dark:text-[#f4fbfc]">
                            Take-home pay
                          </th>
                          <td className="text-right py-3 px-3 font-mono font-semibold tabular-nums text-[#0f4c5c] dark:text-[#2dd4bf]">
                            {fmtMoney(annual.net / periods)}
                          </td>
                          <td className="text-right py-3 px-3 font-mono font-semibold tabular-nums text-[#0f4c5c] dark:text-[#2dd4bf] hidden sm:table-cell">
                            {fmtMoney(annual.net / 12)}
                          </td>
                          <td className="text-right py-3 pl-3 font-mono font-semibold tabular-nums text-[#0f4c5c] dark:text-[#2dd4bf]">
                            {fmtMoney(annual.net)}
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>

                  {/* Marginal Brackets Expandable Drawer */}
                  <div className="border-t border-[#0f4c5c]/15 dark:border-white/10 pt-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="text-xs text-[#38545e] dark:text-[#9cb6bf]">
                        Marginal brackets: Federal{' '}
                        <span className="font-mono font-semibold text-[#0369a1] dark:text-[#38bdf8]">
                          {fmtPct(result.fedMarginal)}
                        </span>{' '}
                        · California{' '}
                        <span className="font-mono font-semibold text-[#b45309] dark:text-[#fbbf24]">
                          {fmtPct(result.caMarginal)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowBrackets((prev) => !prev)}
                        className="text-xs font-semibold text-[#0f4c5c] dark:text-[#5eead4] hover:underline cursor-pointer"
                      >
                        {showBrackets ? 'Hide bracket fill chart' : 'Show bracket fill chart'}
                      </button>
                    </div>

                    {showBrackets && (
                      <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-[#0f4c5c]/10 dark:border-white/10">
                        <BracketVisualizer
                          title="Federal 2026 Brackets"
                          taxableIncome={result.fedTaxable}
                          slices={result.fedSlices}
                          accentColor="#38bdf8"
                        />
                        <BracketVisualizer
                          title="California 2026 Brackets"
                          taxableIncome={result.caTaxable}
                          slices={result.caSlices}
                          accentColor="#f59e0b"
                        />
                      </div>
                    )}
                  </div>

                  {/* Utility Actions */}
                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#0f4c5c]/15 dark:border-white/10 no-print">
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-[#0f4c5c]/20 dark:border-white/15 bg-white/30 dark:bg-white/5 text-[#223c45] dark:text-[#d1e5e8] hover:border-[#2dd4bf] cursor-pointer"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-[#2dd4bf]" /> : <Copy className="w-3.5 h-3.5" />}
                      {copied ? 'Copied' : 'Copy Summary'}
                    </button>
                    <button
                      type="button"
                      onClick={handleCsv}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-[#0f4c5c]/20 dark:border-white/15 bg-white/30 dark:bg-white/5 text-[#223c45] dark:text-[#d1e5e8] hover:border-[#2dd4bf] cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Download CSV
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-[#0f4c5c]/20 dark:border-white/15 bg-white/30 dark:bg-white/5 text-[#223c45] dark:text-[#d1e5e8] hover:border-[#2dd4bf] cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      Print Stub
                    </button>
                  </div>
                </>
              )}
            </div>
          </section>
        </div>

        <ScrollReveal className="mt-10">
          <AdSlot variant="leaderboard" slotId="home-below-calc" />
        </ScrollReveal>
      </section>

      {/* Scroll-Revealed Editorial SEO Content Column */}
      <section className="max-w-6xl mx-auto px-5 pt-10 space-y-16">
        <ScrollReveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-serif text-3xl font-semibold tracking-tight text-[#0c222b] dark:text-[#f4fbfc]">
                Take-home pay in California by salary
              </h2>
              <p className="mt-1.5 text-sm text-[#38545e] dark:text-[#9cb6bf]">
                Calculated for a <strong className="text-[#0c222b] dark:text-[#eef6f7]">{STATUS_LABELS[input.status]}</strong> filer, paid every two weeks, with no pre-tax deductions. Select any row for a full breakdown.
              </p>
            </div>
            <a
              href="/salaries"
              onClick={(e) => handleSpaClick(e, '/salaries', onNavigate)}
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#0f4c5c] dark:text-[#5eead4] hover:underline whitespace-nowrap shrink-0"
            >
              View all salaries
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>

          <div className="glass-panel rounded-2xl overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-[#4a656e] dark:text-[#84a2ab] border-b border-[#0f4c5c]/15 dark:border-white/10 bg-[#0f4c5c]/5 dark:bg-white/5">
                  <th className="text-left font-semibold py-3.5 px-4">Annual salary</th>
                  <th className="text-right font-semibold py-3.5 px-4">Take-home / year</th>
                  <th className="text-right font-semibold py-3.5 px-4">Every 2 weeks</th>
                  <th className="text-right font-semibold py-3.5 px-4 hidden sm:table-cell">Per month</th>
                  <th className="text-right font-semibold py-3.5 px-4">Total tax rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0f4c5c]/10 dark:divide-white/8">
                {salaryExamples.map((row) => (
                  <tr
                    key={row.salary}
                    className="hover:bg-[#0f4c5c]/8 dark:hover:bg-[#2dd4bf]/10 transition-colors"
                  >
                    <td className="py-3 px-4 font-mono font-semibold tabular-nums">
                      <a
                        href={`/salary/${row.salary}`}
                        onClick={(e) => handleSpaClick(e, `/salary/${row.salary}`, onNavigate)}
                        className="text-[#0f4c5c] dark:text-[#5eead4] hover:underline"
                      >
                        {fmtMoney0(row.salary)}
                      </a>
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#0c222b] dark:text-[#eef6f7]">
                      {fmtMoney0(row.netYear)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#223c45] dark:text-[#d1e5e8]">
                      {fmtMoney0(row.biweekly)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#38545e] dark:text-[#9cb6bf] hidden sm:table-cell">
                      {fmtMoney0(row.monthly)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#b45309] dark:text-[#fbbf24]">
                      {fmtPct(row.effRate)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ScrollReveal>

        {/* 3-Tier Editorial Featured Guides */}
        <ScrollReveal delayMs={80}>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-serif text-3xl font-semibold tracking-tight text-[#0c222b] dark:text-[#f4fbfc]">
                From the CalPaycheck Blog
              </h2>
              <p className="mt-1.5 text-sm text-[#38545e] dark:text-[#9cb6bf]">
                Plain-language articles on California paycheck calculation, tax brackets, SDI withholding, and overtime math.
              </p>
            </div>
            <a
              href="/blog"
              onClick={(e) => handleSpaClick(e, '/blog', onNavigate)}
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#0f4c5c] dark:text-[#5eead4] hover:underline whitespace-nowrap shrink-0"
            >
              Visit Blog ({BLOG_POSTS.length} posts)
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <a
              href={`/blog/${leadPost.slug}`}
              onClick={(e) => handleSpaClick(e, `/blog/${leadPost.slug}`, onNavigate)}
              className="lg:col-span-7 glass-panel glass-panel-hover rounded-2xl p-7 flex flex-col justify-between"
            >
              <div>
                <p className="text-xs text-[#38545e] dark:text-[#9cb6bf]">
                  {leadPost.category} · {leadPost.updated} · {leadPost.readTime}
                </p>
                <h3 className="mt-3 font-serif text-2xl sm:text-3xl font-semibold leading-snug text-[#0c222b] dark:text-[#f4fbfc]">
                  {leadPost.title}
                </h3>
                <p className="mt-3 text-sm sm:text-base text-[#2c4a54] dark:text-[#a8c3cb] leading-relaxed">
                  {leadPost.excerpt}
                </p>
              </div>
              <div className="mt-6 pt-5 border-t border-[#0f4c5c]/12 dark:border-white/10">
                <AllocationBar result={result} />
                <div className="mt-3 flex items-center justify-between text-xs text-[#0f4c5c] dark:text-[#5eead4] font-semibold">
                  <span>Read full 2026 guide</span>
                  <ArrowUpRight className="w-4 h-4" />
                </div>
              </div>
            </a>

            <div className="lg:col-span-5 flex flex-col gap-4">
              {secondaryPosts.map((post) => (
                <a
                  key={post.slug}
                  href={`/blog/${post.slug}`}
                  onClick={(e) => handleSpaClick(e, `/blog/${post.slug}`, onNavigate)}
                  className="flex-1 glass-panel glass-panel-hover rounded-2xl p-5 flex flex-col justify-between"
                >
                  <div>
                    <p className="text-xs text-[#4a656e] dark:text-[#84a2ab]">
                      {post.category} · {post.readTime}
                    </p>
                    <h3 className="mt-1.5 font-serif text-lg font-semibold leading-snug text-[#0c222b] dark:text-[#f4fbfc]">
                      {post.title}
                    </h3>
                  </div>
                  <p className="mt-2 text-xs font-medium text-[#0f4c5c] dark:text-[#5eead4]">
                    Read article
                  </p>
                </a>
              ))}
            </div>
          </div>
        </ScrollReveal>

        {/* How It Works + Taxes at a Glance */}
        <ScrollReveal delayMs={80}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-6 space-y-5">
              <h2 className="font-serif text-3xl font-semibold tracking-tight text-[#0c222b] dark:text-[#f4fbfc]">
                How California paycheck withholding works
              </h2>
              <p className="text-sm sm:text-base text-[#2c4a54] dark:text-[#a8c3cb] leading-relaxed">
                This calculator follows the exact order of operations used by payroll departments in
                California:
              </p>
              <ol className="space-y-3 text-sm text-[#223c45] dark:text-[#cde0e4] leading-relaxed list-decimal list-inside">
                <li>
                  <strong className="text-[#0c222b] dark:text-[#f4fbfc]">Gross pay:</strong> Annual
                  salary divided by pay periods, or hourly wages including 1.5× overtime and 2× double
                  time.
                </li>
                <li>
                  <strong className="text-[#0c222b] dark:text-[#f4fbfc]">Pre-tax deductions:</strong>{' '}
                  401(k) deferrals lower federal and state income tax; Section 125 health premiums
                  also reduce Social Security, Medicare, and SDI wages.
                </li>
                <li>
                  <strong className="text-[#0c222b] dark:text-[#f4fbfc]">Federal income tax:</strong>{' '}
                  Applied using IRS 2026 tax brackets after standard deductions and dependent credits.
                </li>
                <li>
                  <strong className="text-[#0c222b] dark:text-[#f4fbfc]">FICA payroll taxes:</strong>{' '}
                  6.2% Social Security (up to $184,500) plus 1.45% Medicare (+0.9% over $200,000).
                </li>
                <li>
                  <strong className="text-[#0c222b] dark:text-[#f4fbfc]">CA income tax &amp; SDI:</strong>{' '}
                  Franchise Tax Board 2026 Schedules X/Y/Z with exemption credits, plus 1.3% uncapped
                  SDI.
                </li>
                <li>
                  <strong className="text-[#0c222b] dark:text-[#f4fbfc]">Post-tax deductions:</strong>{' '}
                  Roth contributions, union dues, and garnishments leave your final net deposit.
                </li>
              </ol>
            </div>

            <div className="lg:col-span-6">
              <h2 className="font-serif text-3xl font-semibold tracking-tight text-[#0c222b] dark:text-[#f4fbfc] mb-5">
                2026 figures at a glance
              </h2>
              <div className="glass-panel rounded-2xl overflow-hidden">
                <table className="w-full text-sm">
                  <tbody className="divide-y divide-[#0f4c5c]/10 dark:divide-white/8">
                    {[
                      ['Federal standard deduction', '$16,100 / $24,150 / $32,200'],
                      ['Social Security wage cap', '$184,500 (6.2% employee)'],
                      ['Medicare tax', '1.45% (+0.9% over $200k)'],
                      ['California SDI rate', '1.3% uncapped (1.4% in 2027)'],
                      ['CA standard deduction', '$5,900 single / $11,800 joint'],
                      ['CA income tax rates', '1%–12.3% (+1% over $1M)'],
                      ['CA statewide min. wage', '$16.90 / hour'],
                      ['401(k) employee limit', '$24,500 (before catch-up)'],
                    ].map(([label, val]) => (
                      <tr key={label}>
                        <th scope="row" className="text-left py-3 px-4 font-medium text-[#223c45] dark:text-[#d1e5e8]">
                          {label}
                        </th>
                        <td className="text-right py-3 px-4 font-mono text-xs sm:text-sm tabular-nums text-[#0c222b] dark:text-[#5eead4]">
                          {val}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-2.5 text-xs text-[#4a656e] dark:text-[#84a2ab]">
                Sources: IRS Rev. Proc. 2025-32, SSA, California FTB Tax News (Oct. 2026), and CA EDD.
              </p>
            </div>
          </div>
        </ScrollReveal>

        {/* Interactive FAQ Accordion */}
        <ScrollReveal className="max-w-3xl">
          <h2 className="font-serif text-3xl font-semibold tracking-tight text-[#0c222b] dark:text-[#f4fbfc] mb-6">
            Frequently asked questions
          </h2>
          <div className="glass-panel rounded-2xl px-6 divide-y divide-[#0f4c5c]/12 dark:divide-white/10">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.question}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full py-4 flex items-center justify-between gap-4 text-left font-semibold text-base text-[#0c222b] dark:text-[#f4fbfc] hover:text-[#0f4c5c] dark:hover:text-[#5eead4] cursor-pointer"
                  >
                    <span>{item.question}</span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 shrink-0 text-[#0f4c5c] dark:text-[#5eead4]" />
                    ) : (
                      <ChevronDown className="w-4 h-4 shrink-0 text-[#4a656e] dark:text-[#84a2ab]" />
                    )}
                  </button>
                  {isOpen && (
                    <p className="pb-5 text-sm sm:text-base text-[#2c4a54] dark:text-[#a8c3cb] leading-relaxed">
                      {item.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
}
