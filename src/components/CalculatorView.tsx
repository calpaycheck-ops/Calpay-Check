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
  ArrowRight,
  ShieldCheck,
  Target,
  BarChart3,
  Zap,
  Lock,
  Landmark,
  FileCheck2,
  Eye,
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
import { AnimatedNumber } from './AnimatedNumber';
import { TiltCard } from './TiltCard';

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

const WHY_CHOOSE_ITEMS = [
  {
    icon: Target,
    title: 'Accurate Estimates',
    desc: 'Built on published IRS federal brackets, California FTB Schedules X, Y, and Z, and verified California payroll rules updated for 2027 planning.',
  },
  {
    icon: Lock,
    title: 'Privacy First',
    desc: 'Every calculation runs directly inside your browser. Your salary, deductions, and tax settings are never sent to any server.',
  },
  {
    icon: BarChart3,
    title: 'Detailed Tax Breakdown',
    desc: 'Inspect federal tax, California state income tax, Social Security, Medicare, SDI, and HSA rules side by side with interactive charts.',
  },
  {
    icon: Zap,
    title: 'Quick Results',
    desc: 'Instant updates as you switch between salary, hourly, overtime, pay frequencies, filing statuses, and pre tax 401(k) contributions.',
  },
];

const POPULAR_RESOURCES = [
  {
    title: 'California Tax Brackets',
    desc: 'Review IRS federal and California FTB marginal tax rates, standard deductions, and exemption credits across every filing status.',
    href: '/tax-brackets',
    webp: '/src/assets/images/resource_tax_brackets_1798804653506.webp',
    img: '/src/assets/images/resource_tax_brackets_1798804653506.jpg',
    alt: 'Abstract ascending smoked glass tiers representing progressive California tax brackets',
    cta: 'View Brackets',
  },
  {
    title: 'Salary After Taxes',
    desc: 'See how much of a $75,000 California salary actually reaches your bank account after federal, state, FICA, and SDI deductions.',
    href: '/salary/75000',
    webp: '/src/assets/images/resource_salary_after_tax_1798804652407.webp',
    img: '/src/assets/images/resource_salary_after_tax_1798804652407.jpg',
    alt: 'Layered frosted glass cards illustrating paycheck deductions and net pay',
    cta: 'Inspect Breakdown',
  },
  {
    title: 'Overtime Calculator',
    desc: 'Apply California daily 8 hour (1.5×) and 12 hour (2×) overtime rules with a clear weekly paystub estimate.',
    href: '/overtime',
    webp: '/src/assets/images/resource_overtime_calc_1798804652872.webp',
    img: '/src/assets/images/resource_overtime_calc_1798804652872.jpg',
    alt: 'Minimal smoked glass dial representing California daily overtime hours',
    cta: 'Calculate Overtime',
  },
  {
    title: 'California Salary Examples',
    desc: 'Compare take home pay side by side across California incomes from $30,000 up to $500,000 with effective tax rates.',
    href: '/salaries',
    webp: '/src/assets/images/resource_salary_examples_1798804653930.webp',
    img: '/src/assets/images/resource_salary_examples_1798804653930.jpg',
    alt: 'Modern California glass skyline at twilight representing salary benchmarks',
    cta: 'Browse Salaries',
  },
];

const TRUST_PILLARS = [
  {
    icon: Landmark,
    title: 'Published Statutory Sources',
    desc: 'Rates and thresholds are verified against IRS publications, Social Security Administration wage caps, California FTB, EDD, and DIR.',
  },
  {
    icon: Eye,
    title: 'Transparent Methodology',
    desc: 'We show the exact order of operations, including California HSA rules and uncapped SDI withholding.',
  },
  {
    icon: ShieldCheck,
    title: 'Client Side Privacy',
    desc: 'No accounts required, no salary tracking, and no server storage. Saved scenarios remain strictly in your local browser storage.',
  },
  {
    icon: FileCheck2,
    title: 'Updated for 2027 Planning',
    desc: 'Documents verified 2027 changes including the 1.4% SDI rate, $192,300 Social Security cap, and $17.40 minimum wage alongside our verified bracket engine.',
  },
];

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
  const [replayKey, setReplayKey] = useState(0);
  const [pulseResults, setPulseResults] = useState(false);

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

  const scrollToCalculator = () => {
    document
      .getElementById('calculator-workbench')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleCalculateClick = () => {
    setReplayKey((k) => k + 1);
    setPulseResults(true);
    setTimeout(() => setPulseResults(false), 950);
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      document
        .getElementById('results-dashboard')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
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

  const taxMiniCards = [
    {
      label: 'Federal Tax',
      amount: annual.fedTax / divisor,
      pct: annual.gross > 0 ? annual.fedTax / annual.gross : 0,
      color: '#6366F1',
    },
    {
      label: 'CA State Tax',
      amount: annual.caTax / divisor,
      pct: annual.gross > 0 ? annual.caTax / annual.gross : 0,
      color: '#C4B5FD',
    },
    {
      label: 'Social Security',
      amount: annual.ss / divisor,
      pct: annual.gross > 0 ? annual.ss / annual.gross : 0,
      color: '#38BDF8',
    },
    {
      label: 'Medicare',
      amount: annual.med / divisor,
      pct: annual.gross > 0 ? annual.med / annual.gross : 0,
      color: '#60A5FA',
    },
    {
      label: 'California SDI',
      amount: annual.sdi / divisor,
      pct: annual.gross > 0 ? annual.sdi / annual.gross : 0,
      color: '#A78BFA',
    },
    {
      label: 'Deductions',
      amount: (annual.k401 + annual.health + annual.hsa + annual.post) / divisor,
      pct:
        annual.gross > 0
          ? (annual.k401 + annual.health + annual.hsa + annual.post) / annual.gross
          : 0,
      color: '#64748B',
    },
  ];

  const handleCopy = async () => {
    const text = [
      `California Paycheck Estimate (2027 Planning) · ${STATUS_LABELS[input.status]}`,
      `Gross Pay: ${fmtMoney(annual.gross / periods)}/check (${fmtMoney0(annual.gross)}/yr)`,
      `Federal Tax: -${fmtMoney(annual.fedTax / periods)}/check`,
      `Social Security: -${fmtMoney(annual.ss / periods)}/check`,
      `Medicare: -${fmtMoney(annual.med / periods)}/check`,
      `CA Income Tax: -${fmtMoney(annual.caTax / periods)}/check`,
      `CA SDI (${fmtPct(TAX_2026.ca.sdiRate)}): -${fmtMoney(annual.sdi / periods)}/check`,
      `Estimated Take Home: ${fmtMoney(annual.net / periods)}/check (${fmtMoney0(annual.net)}/yr)`,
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
    const total = `\n"Take home pay",${(annual.net / periods).toFixed(2)},${(annual.net / 12).toFixed(2)},${annual.net.toFixed(2)}\n`;
    const blob = new Blob([header + body + total], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `calpaycheck-2027-${input.payType === 'salary' ? input.salary : `${input.rate}hr`}.csv`;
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
      {/* Atmospheric Hero with California Skyline & Glowing State Outline */}
      <section className="relative overflow-hidden -mt-[76px] pt-[120px] pb-16 sm:pt-[136px] sm:pb-20 border-b border-[#4338CA]/15 dark:border-[#C4B5FD]/15">
        {/* Background Skyline Image + Luxury Indigo Atmospheric Scrim */}
        <div className="absolute inset-0 z-0 pointer-events-none" aria-hidden="true">
          <picture>
            <source
              type="image/webp"
              srcSet="/src/assets/images/hero_california_skyline_1798804652315.webp"
            />
            <img
              src="/src/assets/images/hero_california_skyline_1798804652315.jpg"
              alt=""
              width="1280"
              height="714"
              fetchPriority="high"
              decoding="sync"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center opacity-55"
            />
          </picture>
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(125deg, rgba(7, 11, 36, 0.92) 0%, rgba(13, 18, 51, 0.80) 48%, rgba(67, 56, 202, 0.45) 100%)',
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(to bottom, rgba(7, 11, 36, 0.55) 0%, rgba(7, 11, 36, 0.15) 45%, rgba(7, 11, 36, 0.96) 100%)',
            }}
          />
          <div
            className="hidden sm:block absolute right-[-4%] top-[8%] w-[520px] h-[520px] rounded-full blur-3xl opacity-35"
            style={{
              background: 'radial-gradient(circle, rgba(139, 92, 246, 0.65) 0%, transparent 70%)',
            }}
          />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Copy Column */}
            <div className="lg:col-span-7 hero-fade-in">
              <p className="text-xs sm:text-sm font-medium tracking-wide text-[#C4B5FD] mb-4">
                California Payroll 2027 · Updated January 2027
              </p>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[58px] font-bold tracking-tight leading-[1.07] text-[#F8FAFC]">
                Know Your Paycheck.
                <span className="block bg-gradient-to-r from-[#C4B5FD] via-[#A78BFA] to-[#38BDF8] bg-clip-text text-transparent">
                  Plan Your Future.
                </span>
              </h1>

              <p className="mt-5 text-base sm:text-lg text-[#CBD5E1] leading-relaxed max-w-xl">
                Calculate your California take home pay with a clear breakdown of taxes,
                deductions, and earnings.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={scrollToCalculator}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold rounded-xl indigo-cta cursor-pointer"
                >
                  Calculate My Paycheck
                  <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href="#popular-resources"
                  onClick={(e) => {
                    e.preventDefault();
                    document
                      .getElementById('popular-resources')
                      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold rounded-xl border border-[#C4B5FD]/30 bg-white/8 hover:bg-white/14 backdrop-blur-md text-[#F8FAFC] transition-colors"
                >
                  Explore Calculators
                </a>
              </div>

              <div className="mt-10 pt-6 border-t border-white/12 flex flex-wrap gap-x-8 gap-y-4">
                <div>
                  <span className="block font-mono text-lg font-semibold tabular-nums text-[#C4B5FD]">
                    1.4%
                  </span>
                  <span className="text-xs text-[#A5B4D4]">2027 CA SDI (no wage cap)</span>
                </div>
                <div>
                  <span className="block font-mono text-lg font-semibold tabular-nums text-[#38BDF8]">
                    $192,300
                  </span>
                  <span className="text-xs text-[#A5B4D4]">2027 Social Security cap</span>
                </div>
                <div>
                  <span className="block font-mono text-lg font-semibold tabular-nums text-[#F8FAFC]">
                    $17.40/hr
                  </span>
                  <span className="text-xs text-[#A5B4D4]">2027 CA minimum wage</span>
                </div>
              </div>
            </div>

            {/* Right Visual: Glowing California Outline + Floating Glass Live Preview Card */}
            <div className="lg:col-span-5 relative flex items-center justify-center">
              {/* Glowing California State Silhouette */}
              <svg
                viewBox="0 0 260 360"
                className="pointer-events-none select-none w-[290px] sm:w-[340px] h-auto absolute -right-4 sm:right-0 top-1/2 -translate-y-1/2 opacity-45"
                aria-hidden="true"
                fill="none"
              >
                <defs>
                  <linearGradient id="caOutlineGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#C4B5FD" stopOpacity="0.9" />
                    <stop offset="55%" stopColor="#8B5CF6" stopOpacity="0.7" />
                    <stop offset="100%" stopColor="#4338CA" stopOpacity="0.45" />
                  </linearGradient>
                  <filter id="caGlow" x="-30%" y="-30%" width="160%" height="160%">
                    <feGaussianBlur stdDeviation="5" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>
                <path
                  d="M44 18 L122 24 L118 118 L216 244 L232 276 L208 320 L194 338 L142 332 L134 300 L98 272 L86 246 L60 220 L54 186 L34 150 L40 112 L24 72 L30 34 Z"
                  fill="rgba(139, 92, 246, 0.08)"
                  stroke="url(#caOutlineGrad)"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                  filter="url(#caGlow)"
                />
              </svg>

              {/* Floating Glass Live Paycheck Preview Card */}
              <TiltCard maxTilt={3.5} className="w-full max-w-md rounded-2xl float-subtle">
                <div className="relative w-full rounded-2xl p-6 border border-[#C4B5FD]/25 bg-[#191F4B]/60 backdrop-blur-xl shadow-[0_24px_60px_-14px_rgba(7,11,36,0.85),inset_0_1px_0_rgba(255,255,255,0.18)]">
                  <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#C4B5FD]/15">
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-wider text-[#C4B5FD]">
                        Live Preview · {FREQUENCY_LABELS[input.frequency]}
                      </p>
                      <p className="text-xs text-[#A5B4D4] mt-0.5">
                        {STATUS_LABELS[input.status]} · {fmtMoney0(annual.gross)}/yr gross
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={scrollToCalculator}
                      className="text-xs font-semibold text-[#C4B5FD] hover:text-white cursor-pointer whitespace-nowrap"
                    >
                      Customize →
                    </button>
                  </div>

                  <div className="mt-5">
                    <span className="block text-xs text-[#A5B4D4]">Estimated Net Paycheck</span>
                    <div className="mt-1 font-mono text-4xl font-semibold tabular-nums text-[#F8FAFC] tracking-tight">
                      {fmtMoney(annual.net / periods)}
                    </div>
                  </div>

                  <div className="mt-5">
                    <AllocationBar result={result} />
                    <div className="mt-4 grid grid-cols-3 gap-3 text-xs">
                      <div className="rounded-xl p-2.5 bg-white/5 border border-white/10">
                        <span className="block text-[10px] text-[#A5B4D4]">Federal</span>
                        <span className="font-mono font-semibold tabular-nums text-[#F8FAFC]">
                          {fmtMoney0(annual.fedTax / periods)}
                        </span>
                      </div>
                      <div className="rounded-xl p-2.5 bg-white/5 border border-white/10">
                        <span className="block text-[10px] text-[#A5B4D4]">CA State</span>
                        <span className="font-mono font-semibold tabular-nums text-[#F8FAFC]">
                          {fmtMoney0(annual.caTax / periods)}
                        </span>
                      </div>
                      <div className="rounded-xl p-2.5 bg-white/5 border border-white/10">
                        <span className="block text-[10px] text-[#A5B4D4]">FICA + SDI</span>
                        <span className="font-mono font-semibold tabular-nums text-[#F8FAFC]">
                          {fmtMoney0((annual.ss + annual.med + annual.sdi) / periods)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3.5 border-t border-[#C4B5FD]/15 flex items-center justify-between text-xs">
                    <span className="text-[#A5B4D4]">Effective tax rate</span>
                    <span className="font-mono font-semibold tabular-nums text-[#38BDF8]">
                      {fmtPct(result.effectiveRate)}
                    </span>
                  </div>
                </div>
              </TiltCard>
            </div>
          </div>
        </div>
      </section>

      {/* Centerpiece Main Paycheck Calculator Workbench */}
      <section
        id="calculator-workbench"
        className="max-w-7xl mx-auto px-5 pt-14 scroll-mt-24"
      >
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#4338CA] dark:text-[#C4B5FD] mb-1.5">
              Interactive Workbench
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F1435] dark:text-[#F8FAFC]">
              California Paycheck Calculator
            </h2>
          </div>
          <p className="text-sm text-[#47507A] dark:text-[#A5B4D4] max-w-md">
            Adjust salary or hourly inputs, overtime, filing status, and deductions below. Results
            update live using our verified IRS and California bracket engine for 2027 planning.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* LEFT: Premium Glass Calculator Inputs */}
          <TiltCard maxTilt={2} glare={false} className="lg:col-span-5 rounded-2xl">
          <form
            className="glass-panel rounded-2xl p-6 sm:p-7"
            onSubmit={(e) => {
              e.preventDefault();
              handleCalculateClick();
            }}
            noValidate
          >
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-display text-xl font-semibold text-[#0F1435] dark:text-[#F8FAFC]">
                Income &amp; Tax Inputs
              </h3>
              <button
                type="button"
                onClick={() => onChange(DEFAULT_INPUT)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5B6489] dark:text-[#A5B4D4] hover:text-[#4338CA] dark:hover:text-[#C4B5FD] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            </div>

            {/* Pay Type Segmented Control */}
            <fieldset className="mb-5">
              <legend className="text-xs font-semibold text-[#2A315A] dark:text-[#E2E8F8] mb-2">
                Pay Type
              </legend>
              <div className="grid grid-cols-2 p-1 rounded-xl glass-pill-control gap-1">
                {(['salary', 'hourly'] as const).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => update('payType', type)}
                    className={`py-2.5 text-sm font-semibold rounded-lg transition-all duration-150 cursor-pointer ${
                      input.payType === type
                        ? 'bg-gradient-to-r from-[#4338CA] to-[#8B5CF6] text-[#F8FAFC] shadow-[0_6px_20px_-6px_rgba(139,92,246,0.6)]'
                        : 'text-[#47507A] dark:text-[#A5B4D4] hover:text-[#0F1435] dark:hover:text-[#F8FAFC]'
                    }`}
                  >
                    {type === 'salary' ? 'Annual Salary' : 'Hourly Wage'}
                  </button>
                ))}
              </div>
            </fieldset>

            {input.payType === 'salary' ? (
              <div className="mb-5">
                <label
                  htmlFor="salary-input"
                  className="block text-xs font-semibold text-[#2A315A] dark:text-[#E2E8F8] mb-1.5"
                >
                  Annual gross salary ($)
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-sm text-[#5B6489] dark:text-[#A5B4D4]">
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
                    className="w-full pl-8 pr-3 py-2.5 font-mono text-base font-medium tabular-nums rounded-xl glass-input"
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
                      className={`px-2.5 py-1.5 text-xs font-mono tabular-nums rounded-lg border transition-colors cursor-pointer ${
                        input.salary === amt
                          ? 'bg-[#4338CA] text-[#F8FAFC] border-[#8B5CF6]/60'
                          : 'bg-[#4338CA]/5 dark:bg-white/5 border-[#4338CA]/18 dark:border-[#C4B5FD]/18 text-[#2A315A] dark:text-[#E2E8F8] hover:border-[#8B5CF6]'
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
                    <label
                      htmlFor="rate-input"
                      className="block text-xs font-semibold text-[#2A315A] dark:text-[#E2E8F8] mb-1.5"
                    >
                      Hourly wage ($)
                    </label>
                    <input
                      id="rate-input"
                      type="number"
                      min="0"
                      step="0.25"
                      value={input.rate || ''}
                      onChange={numChange('rate')}
                      className="w-full px-3 py-2.5 font-mono text-sm tabular-nums rounded-xl glass-input"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="hours-input"
                      className="block text-xs font-semibold text-[#2A315A] dark:text-[#E2E8F8] mb-1.5"
                    >
                      Regular hrs / wk
                    </label>
                    <input
                      id="hours-input"
                      type="number"
                      min="0"
                      step="1"
                      value={input.hours || ''}
                      onChange={numChange('hours')}
                      className="w-full px-3 py-2.5 font-mono text-sm tabular-nums rounded-xl glass-input"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="ot-input"
                      className="block text-xs font-semibold text-[#2A315A] dark:text-[#E2E8F8] mb-1.5"
                    >
                      Overtime (1.5×) hrs
                    </label>
                    <input
                      id="ot-input"
                      type="number"
                      min="0"
                      step="0.5"
                      value={input.otHours || ''}
                      onChange={numChange('otHours')}
                      className="w-full px-3 py-2.5 font-mono text-sm tabular-nums rounded-xl glass-input"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="dt-input"
                      className="block text-xs font-semibold text-[#2A315A] dark:text-[#E2E8F8] mb-1.5"
                    >
                      Double-time (2×) hrs
                    </label>
                    <input
                      id="dt-input"
                      type="number"
                      min="0"
                      step="0.5"
                      value={input.dtHours || ''}
                      onChange={numChange('dtHours')}
                      className="w-full px-3 py-2.5 font-mono text-sm tabular-nums rounded-xl glass-input"
                    />
                  </div>
                </div>
                <p className="text-xs text-[#47507A] dark:text-[#A5B4D4]">
                  California triggers 1.5× after 8 hrs/day. Need daily math?{' '}
                  <a
                    href="/overtime"
                    onClick={(e) => handleSpaClick(e, '/overtime', onNavigate)}
                    className="text-[#4338CA] dark:text-[#C4B5FD] underline font-medium"
                  >
                    Open Overtime Calculator
                  </a>
                  .
                </p>
              </div>
            )}

            {/* Pay Frequency & Filing Status */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
              <div>
                <label
                  htmlFor="freq-select"
                  className="block text-xs font-semibold text-[#2A315A] dark:text-[#E2E8F8] mb-1.5"
                >
                  Pay frequency
                </label>
                <select
                  id="freq-select"
                  value={input.frequency}
                  onChange={(e) => update('frequency', e.target.value as PayFrequency)}
                  className="w-full px-3 py-2.5 text-sm rounded-xl glass-input"
                >
                  {(Object.keys(FREQUENCY_LABELS) as PayFrequency[]).map((f) => (
                    <option key={f} value={f}>
                      {FREQUENCY_LABELS[f]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="status-select"
                  className="block text-xs font-semibold text-[#2A315A] dark:text-[#E2E8F8] mb-1.5"
                >
                  Filing status
                </label>
                <select
                  id="status-select"
                  value={input.status}
                  onChange={(e) => update('status', e.target.value as FilingStatus)}
                  className="w-full px-3 py-2.5 text-sm rounded-xl glass-input"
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
            <div className="border-t border-[#4338CA]/12 dark:border-[#C4B5FD]/15 pt-4">
              <button
                type="button"
                onClick={() => setShowDeductions((prev) => !prev)}
                aria-expanded={showDeductions}
                className="w-full flex items-center justify-between text-sm font-semibold text-[#0F1435] dark:text-[#F8FAFC] cursor-pointer py-1"
              >
                <span>
                  Deductions &amp; dependents{' '}
                  <span className="font-normal text-[#5B6489] dark:text-[#A5B4D4]">(optional)</span>
                </span>
                {showDeductions ? (
                  <ChevronUp className="w-4 h-4 text-[#4338CA] dark:text-[#C4B5FD]" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#5B6489] dark:text-[#A5B4D4]" />
                )}
              </button>

              {showDeductions && (
                <div className="mt-4 space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="k401-input" className="block text-xs font-medium text-[#47507A] dark:text-[#CBD5E1] mb-1">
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
                        className="w-full px-3 py-2 font-mono text-sm tabular-nums rounded-xl glass-input"
                      />
                    </div>
                    <div>
                      <label htmlFor="health-input" className="block text-xs font-medium text-[#47507A] dark:text-[#CBD5E1] mb-1">
                        Health ($ / check)
                      </label>
                      <input
                        id="health-input"
                        type="number"
                        min="0"
                        step="10"
                        value={input.health || ''}
                        onChange={numChange('health')}
                        className="w-full px-3 py-2 font-mono text-sm tabular-nums rounded-xl glass-input"
                      />
                    </div>
                    <div>
                      <label htmlFor="hsa-input" className="block text-xs font-medium text-[#47507A] dark:text-[#CBD5E1] mb-1">
                        HSA ($ / check)
                      </label>
                      <input
                        id="hsa-input"
                        type="number"
                        min="0"
                        step="10"
                        value={input.hsa || ''}
                        onChange={numChange('hsa')}
                        className="w-full px-3 py-2 font-mono text-sm tabular-nums rounded-xl glass-input"
                      />
                    </div>
                    <div>
                      <label htmlFor="post-input" className="block text-xs font-medium text-[#47507A] dark:text-[#CBD5E1] mb-1">
                        Post-tax ($ / check)
                      </label>
                      <input
                        id="post-input"
                        type="number"
                        min="0"
                        step="10"
                        value={input.postTax || ''}
                        onChange={numChange('postTax')}
                        className="w-full px-3 py-2 font-mono text-sm tabular-nums rounded-xl glass-input"
                      />
                    </div>
                    <div>
                      <label htmlFor="extra-fed" className="block text-xs font-medium text-[#47507A] dark:text-[#CBD5E1] mb-1">
                        Extra fed. ($ / check)
                      </label>
                      <input
                        id="extra-fed"
                        type="number"
                        min="0"
                        step="10"
                        value={input.extraFed || ''}
                        onChange={numChange('extraFed')}
                        className="w-full px-3 py-2 font-mono text-sm tabular-nums rounded-xl glass-input"
                      />
                    </div>
                    <div>
                      <label htmlFor="kids-input" className="block text-xs font-medium text-[#47507A] dark:text-[#CBD5E1] mb-1">
                        Children under 17
                      </label>
                      <input
                        id="kids-input"
                        type="number"
                        min="0"
                        step="1"
                        value={input.children || ''}
                        onChange={numChange('children')}
                        className="w-full px-3 py-2 font-mono text-sm tabular-nums rounded-xl glass-input"
                      />
                    </div>
                    <div className="col-span-2">
                      <label htmlFor="other-deps" className="block text-xs font-medium text-[#47507A] dark:text-[#CBD5E1] mb-1">
                        Other dependents
                      </label>
                      <input
                        id="other-deps"
                        type="number"
                        min="0"
                        step="1"
                        value={input.otherDeps || ''}
                        onChange={numChange('otherDeps')}
                        className="w-full px-3 py-2 font-mono text-sm tabular-nums rounded-xl glass-input"
                      />
                    </div>
                  </div>
                  {annual.k401Capped && (
                    <p className="text-xs font-medium text-[#4338CA] dark:text-[#C4B5FD]">
                      401(k) capped at the calculator baseline of $24,500 per year (2027 IRS limit is $25,500).
                    </p>
                  )}
                  <p className="text-[11px] leading-relaxed text-[#5B6489] dark:text-[#A5B4D4]">
                    California taxes HSA contributions even though they are federal &amp; FICA
                    pre-tax. Dependents reduce federal tax by $2,200/child ($500 other) and CA tax
                    by $491 each.
                  </p>
                </div>
              )}
            </div>

            {/* Primary CTA + Secondary Save */}
            <div className="mt-6 pt-5 border-t border-[#4338CA]/12 dark:border-[#C4B5FD]/15 space-y-2.5">
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 text-sm font-semibold rounded-xl indigo-cta cursor-pointer"
              >
                Calculate Take-Home Pay
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold rounded-xl border border-[#4338CA]/20 dark:border-[#C4B5FD]/22 bg-[#4338CA]/5 dark:bg-white/5 text-[#0F1435] dark:text-[#F8FAFC] hover:border-[#8B5CF6]/60 transition-colors cursor-pointer"
              >
                {savedToast ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#8B5CF6] dark:text-[#C4B5FD]" />
                    Saved to Compare
                  </>
                ) : (
                  <>
                    <BookmarkPlus className="w-3.5 h-3.5" />
                    Save Scenario{savedCount > 0 ? ` (${savedCount}/3)` : ''}
                  </>
                )}
              </button>
            </div>
          </form>
          </TiltCard>

          {/* RIGHT: Sticky Glass Results Dashboard */}
          <section
            id="results-dashboard"
            aria-live="polite"
            className={`lg:col-span-7 lg:sticky lg:top-24 glass-panel rounded-2xl overflow-hidden scroll-mt-24 ${
              pulseResults ? 'result-pulse' : ''
            }`}
          >
            {/* Luxury Indigo → Electric Purple Header Band */}
            <div className="paystub-hero text-[#F8FAFC] px-6 py-6 sm:px-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-medium text-[#E0E7FF]">
                  Estimated Net Income · {FREQUENCY_LABELS[input.frequency]}
                </span>
                <div className="inline-flex p-0.5 rounded-xl bg-black/25 backdrop-blur-sm border border-white/15">
                  {(['paycheck', 'monthly', 'annual'] as const).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setViewPeriod(p)}
                      className={`px-3 py-1 text-[11px] font-semibold rounded-lg transition-colors capitalize cursor-pointer ${
                        viewPeriod === p
                          ? 'bg-[#F8FAFC] text-[#1E1B4B]'
                          : 'text-[#E0E7FF] hover:text-white'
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
                    {annual.gross > 0 ? (
                      <AnimatedNumber
                        value={annual.net / divisor}
                        formatter={fmtMoney}
                        replayKey={replayKey}
                      />
                    ) : (
                      '$0.00'
                    )}
                  </div>
                  <div className="mt-2 text-xs text-[#E0E7FF] tabular-nums">
                    {periodLabel} · Gross {fmtMoney(annual.gross / divisor)}
                  </div>
                </div>

                <div className="flex items-center gap-6 border-t sm:border-t-0 pt-3 sm:pt-0 border-white/20">
                  <div>
                    <span className="block text-[11px] text-[#E0E7FF]">Annual net</span>
                    <span className="font-mono text-lg font-semibold tabular-nums">
                      <AnimatedNumber
                        value={annual.net}
                        formatter={fmtMoney0}
                        replayKey={replayKey}
                      />
                    </span>
                  </div>
                  <div>
                    <span className="block text-[11px] text-[#E0E7FF]">Total tax rate</span>
                    <span className="font-mono text-lg font-semibold tabular-nums">
                      {fmtPct(result.effectiveRate)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 sm:p-7 space-y-6">
              {annual.gross <= 0 ? (
                <p className="text-sm text-[#47507A] dark:text-[#A5B4D4] py-10 text-center">
                  Enter a salary or hourly rate on the left to estimate your California take home
                  pay for 2027 planning.
                </p>
              ) : (
                <>
                  {/* Compact Glass Tax Summary Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {taxMiniCards.map((card) => (
                      <div
                        key={card.label}
                        className="rounded-xl p-3.5 bg-[#4338CA]/5 dark:bg-white/[0.04] border border-[#4338CA]/12 dark:border-[#C4B5FD]/15"
                      >
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <span className="text-[11px] font-medium text-[#5B6489] dark:text-[#A5B4D4] truncate">
                            {card.label}
                          </span>
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: card.color }}
                            aria-hidden="true"
                          />
                        </div>
                        <div className="font-mono text-sm sm:text-base font-semibold tabular-nums text-[#0F1435] dark:text-[#F8FAFC]">
                          <AnimatedNumber
                            value={card.amount}
                            formatter={fmtMoney}
                            replayKey={replayKey}
                          />
                        </div>
                        <div className="mt-2 h-1.5 rounded-full bg-[#4338CA]/12 dark:bg-white/10 overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-300 ease-out"
                            style={{
                              width: `${Math.min(100, Math.max(card.amount > 0 ? 3 : 0, card.pct * 100))}%`,
                              backgroundColor: card.color,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Donut Chart */}
                  <div className="pt-4 border-t border-[#4338CA]/12 dark:border-[#C4B5FD]/15">
                    <PaycheckDonut
                      result={result}
                      divisor={divisor}
                      periodLabel={periodLabel}
                    />
                  </div>

                  {/* Detailed Paystub Ledger Table */}
                  <div className="border-t border-[#4338CA]/12 dark:border-[#C4B5FD]/15 pt-5 overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-[11px] text-[#5B6489] dark:text-[#A5B4D4] border-b border-[#4338CA]/12 dark:border-[#C4B5FD]/15">
                          <th className="text-left font-semibold pb-2.5 pr-3">Paystub line item</th>
                          <th className="text-right font-semibold pb-2.5 px-3">Per paycheck</th>
                          <th className="text-right font-semibold pb-2.5 px-3 hidden sm:table-cell">
                            Per month
                          </th>
                          <th className="text-right font-semibold pb-2.5 pl-3">Per year</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#4338CA]/10 dark:divide-white/8">
                        {ledgerRows.map((row) => (
                          <tr
                            key={row.label}
                            className="hover:bg-[#4338CA]/5 dark:hover:bg-white/5 transition-colors"
                          >
                            <th
                              scope="row"
                              className={`text-left py-2.5 pr-3 font-medium ${
                                row.kind === 'gross'
                                  ? 'text-[#0F1435] dark:text-[#F8FAFC]'
                                  : 'text-[#2A315A] dark:text-[#E2E8F8]'
                              }`}
                            >
                              {row.label}
                            </th>
                            <td className="text-right py-2.5 px-3 font-mono tabular-nums text-[#0F1435] dark:text-[#F8FAFC]">
                              {fmtMoney(row.value / periods)}
                            </td>
                            <td className="text-right py-2.5 px-3 font-mono tabular-nums text-[#5B6489] dark:text-[#A5B4D4] hidden sm:table-cell">
                              {fmtMoney(row.value / 12)}
                            </td>
                            <td className="text-right py-2.5 pl-3 font-mono tabular-nums text-[#2A315A] dark:text-[#CBD5E1]">
                              {fmtMoney(row.value)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr className="border-t-2 border-[#4338CA]/30 dark:border-[#C4B5FD]/30">
                          <th
                            scope="row"
                            className="text-left py-3 pr-3 font-semibold text-[#0F1435] dark:text-[#F8FAFC]"
                          >
                            Estimated Net Pay
                          </th>
                          <td className="text-right py-3 px-3 font-mono font-semibold tabular-nums text-[#4338CA] dark:text-[#C4B5FD]">
                            {fmtMoney(annual.net / periods)}
                          </td>
                          <td className="text-right py-3 px-3 font-mono font-semibold tabular-nums text-[#4338CA] dark:text-[#C4B5FD] hidden sm:table-cell">
                            {fmtMoney(annual.net / 12)}
                          </td>
                          <td className="text-right py-3 pl-3 font-mono font-semibold tabular-nums text-[#4338CA] dark:text-[#C4B5FD]">
                            {fmtMoney(annual.net)}
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>

                  {/* Marginal Brackets Visualizer */}
                  <div className="border-t border-[#4338CA]/12 dark:border-[#C4B5FD]/15 pt-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="text-xs text-[#47507A] dark:text-[#A5B4D4]">
                        Marginal brackets: Federal{' '}
                        <span className="font-mono font-semibold text-[#4338CA] dark:text-[#818CF8]">
                          {fmtPct(result.fedMarginal)}
                        </span>{' '}
                        · California{' '}
                        <span className="font-mono font-semibold text-[#7C3AED] dark:text-[#C4B5FD]">
                          {fmtPct(result.caMarginal)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowBrackets((prev) => !prev)}
                        className="text-xs font-semibold text-[#4338CA] dark:text-[#C4B5FD] hover:underline cursor-pointer"
                      >
                        {showBrackets ? 'Hide bracket fill chart' : 'Show bracket fill chart'}
                      </button>
                    </div>

                    {showBrackets && (
                      <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-[#4338CA]/10 dark:border-white/10">
                        <BracketVisualizer
                          title="Federal Tax Brackets"
                          taxableIncome={result.fedTaxable}
                          slices={result.fedSlices}
                          accentColor="#6366F1"
                        />
                        <BracketVisualizer
                          title="California Tax Brackets"
                          taxableIncome={result.caTaxable}
                          slices={result.caSlices}
                          accentColor="#C4B5FD"
                        />
                      </div>
                    )}
                  </div>

                  {/* Utility Actions */}
                  <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#4338CA]/12 dark:border-[#C4B5FD]/15 no-print">
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-xl border border-[#4338CA]/18 dark:border-[#C4B5FD]/20 bg-[#4338CA]/5 dark:bg-white/5 text-[#0F1435] dark:text-[#E2E8F8] hover:border-[#8B5CF6] transition-colors cursor-pointer"
                    >
                      {copied ? (
                        <Check className="w-3.5 h-3.5 text-[#8B5CF6] dark:text-[#C4B5FD]" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      {copied ? 'Copied' : 'Copy Summary'}
                    </button>
                    <button
                      type="button"
                      onClick={handleCsv}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-xl border border-[#4338CA]/18 dark:border-[#C4B5FD]/20 bg-[#4338CA]/5 dark:bg-white/5 text-[#0F1435] dark:text-[#E2E8F8] hover:border-[#8B5CF6] transition-colors cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Download CSV
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-xl border border-[#4338CA]/18 dark:border-[#C4B5FD]/20 bg-[#4338CA]/5 dark:bg-white/5 text-[#0F1435] dark:text-[#E2E8F8] hover:border-[#8B5CF6] transition-colors cursor-pointer"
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

      {/* Why Choose CalPaycheck? — 4 Glass Feature Cards */}
      <section className="max-w-7xl mx-auto px-5 pt-20">
        <ScrollReveal>
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#4338CA] dark:text-[#C4B5FD] mb-2">
              Built for Clarity
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F1435] dark:text-[#F8FAFC]">
              Why Choose CalPaycheck?
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-[#47507A] dark:text-[#A5B4D4] leading-relaxed">
              Designed for California employees, freelancers, and job seekers who want trustworthy
              payroll math without sign-ups or clutter.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {WHY_CHOOSE_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <TiltCard
                  key={item.title}
                  maxTilt={4.5}
                  className="stagger-child rounded-2xl h-full"
                >
                  <div className="glass-panel glass-panel-hover rounded-2xl p-6 flex flex-col h-full">
                    <div className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-gradient-to-br from-[#4338CA]/20 via-[#6366F1]/22 to-[#38BDF8]/20 border border-[#C4B5FD]/30 text-[#C4B5FD] shadow-[0_0_24px_-6px_rgba(139,92,246,0.55)] mb-5">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-display text-lg font-semibold text-[#0F1435] dark:text-[#F8FAFC]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm text-[#47507A] dark:text-[#A5B4D4] leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </TiltCard>
              );
            })}
          </div>
        </ScrollReveal>
      </section>

      {/* Popular Resources — 4 Bespoke Image Cards */}
      <section id="popular-resources" className="max-w-7xl mx-auto px-5 pt-20 scroll-mt-24">
        <ScrollReveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#4338CA] dark:text-[#C4B5FD] mb-2">
                Calculators &amp; References
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F1435] dark:text-[#F8FAFC]">
                Popular Resources
              </h2>
            </div>
            <a
              href="/blog"
              onClick={(e) => handleSpaClick(e, '/blog', onNavigate)}
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#4338CA] dark:text-[#C4B5FD] hover:underline whitespace-nowrap shrink-0"
            >
              Explore all guides
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {POPULAR_RESOURCES.map((res) => (
              <TiltCard key={res.title} maxTilt={4.5} className="stagger-child rounded-2xl h-full">
                <a
                  href={res.href}
                  onClick={(e) => handleSpaClick(e, res.href, onNavigate)}
                  className="group glass-panel glass-panel-hover rounded-2xl overflow-hidden flex flex-col h-full"
                >
                  <div
                    className="aspect-[4/3] w-full overflow-hidden relative"
                    style={{
                      background: 'linear-gradient(135deg, #0D1233 0%, #312E81 100%)',
                    }}
                  >
                    <picture>
                      <source type="image/webp" srcSet={res.webp} />
                      <img
                        src={res.img}
                        alt={res.alt}
                        width="800"
                        height="597"
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                      />
                    </picture>
                    <div
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        background:
                          'linear-gradient(to top, rgba(7, 11, 36, 0.7) 0%, transparent 55%)',
                      }}
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-display text-lg font-semibold text-[#0F1435] dark:text-[#F8FAFC] group-hover:text-[#C4B5FD] transition-colors">
                        {res.title}
                      </h3>
                      <p className="mt-2 text-sm text-[#47507A] dark:text-[#A5B4D4] leading-relaxed">
                        {res.desc}
                      </p>
                    </div>
                    <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#C4B5FD] group-hover:text-[#38BDF8] transition-colors">
                      <span>{res.cta}</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </div>
                </a>
              </TiltCard>
            ))}
          </div>
        </ScrollReveal>
      </section>

      {/* Why People Trust CalPaycheck — Methodology & Transparency */}
      <section className="max-w-7xl mx-auto px-5 pt-20">
        <ScrollReveal>
          <div className="glass-panel rounded-3xl p-7 sm:p-10 lg:p-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#4338CA] dark:text-[#C4B5FD] mb-2">
                  Methodology &amp; Transparency
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F1435] dark:text-[#F8FAFC]">
                  Why People Trust CalPaycheck
                </h2>
                <p className="mt-3 text-sm sm:text-base text-[#47507A] dark:text-[#A5B4D4] leading-relaxed">
                  We publish every tax assumption openly, rely solely on verified government
                  sources, and run all calculations privately on your device. No paid rankings, no
                  hidden formulas, and no fabricated reviews.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <a
                    href="/about"
                    onClick={(e) => handleSpaClick(e, '/about', onNavigate)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-xl border border-[#4338CA]/22 dark:border-[#C4B5FD]/25 bg-[#4338CA]/6 dark:bg-white/6 text-[#0F1435] dark:text-[#F8FAFC] hover:border-[#8B5CF6] transition-colors"
                  >
                    Read About Us
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href="/editorial-policy"
                    onClick={(e) => handleSpaClick(e, '/editorial-policy', onNavigate)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-xl text-[#4338CA] dark:text-[#C4B5FD] hover:underline"
                  >
                    Editorial Standards
                  </a>
                </div>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {TRUST_PILLARS.map((pillar) => {
                  const Icon = pillar.icon;
                  return (
                    <div
                      key={pillar.title}
                      className="stagger-child rounded-2xl p-5 bg-[#4338CA]/4 dark:bg-white/[0.035] border border-[#4338CA]/12 dark:border-[#C4B5FD]/14 transition-transform duration-300 hover:-translate-y-0.5"
                    >
                      <Icon className="w-5 h-5 text-[#4338CA] dark:text-[#C4B5FD] mb-3" />
                      <h3 className="font-display text-base font-semibold text-[#0F1435] dark:text-[#F8FAFC]">
                        {pillar.title}
                      </h3>
                      <p className="mt-1.5 text-xs sm:text-sm text-[#47507A] dark:text-[#A5B4D4] leading-relaxed">
                        {pillar.desc}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* Preserved Editorial SEO Sections */}
      <section className="max-w-7xl mx-auto px-5 pt-20 space-y-20">
        {/* Salary Examples Table */}
        <ScrollReveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-display text-3xl font-bold tracking-tight text-[#0F1435] dark:text-[#F8FAFC]">
                Take-home pay in California by salary
              </h2>
              <p className="mt-1.5 text-sm text-[#47507A] dark:text-[#A5B4D4]">
                Calculated for a{' '}
                <strong className="text-[#0F1435] dark:text-[#F8FAFC]">
                  {STATUS_LABELS[input.status]}
                </strong>{' '}
                filer, paid every two weeks, with no pre-tax deductions. Select any row for a full
                breakdown.
              </p>
            </div>
            <a
              href="/salaries"
              onClick={(e) => handleSpaClick(e, '/salaries', onNavigate)}
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#4338CA] dark:text-[#C4B5FD] hover:underline whitespace-nowrap shrink-0"
            >
              View all salaries
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>

          <div className="glass-panel rounded-2xl overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-[#5B6489] dark:text-[#A5B4D4] border-b border-[#4338CA]/12 dark:border-[#C4B5FD]/15 bg-[#4338CA]/5 dark:bg-white/[0.04]">
                  <th className="text-left font-semibold py-3.5 px-4">Annual salary</th>
                  <th className="text-right font-semibold py-3.5 px-4">Take-home / year</th>
                  <th className="text-right font-semibold py-3.5 px-4">Every 2 weeks</th>
                  <th className="text-right font-semibold py-3.5 px-4 hidden sm:table-cell">
                    Per month
                  </th>
                  <th className="text-right font-semibold py-3.5 px-4">Total tax rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#4338CA]/10 dark:divide-white/8">
                {salaryExamples.map((row) => (
                  <tr
                    key={row.salary}
                    className="hover:bg-[#4338CA]/6 dark:hover:bg-[#8B5CF6]/12 transition-colors"
                  >
                    <td className="py-3 px-4 font-mono font-semibold tabular-nums">
                      <a
                        href={`/salary/${row.salary}`}
                        onClick={(e) => handleSpaClick(e, `/salary/${row.salary}`, onNavigate)}
                        className="text-[#4338CA] dark:text-[#C4B5FD] hover:underline"
                      >
                        {fmtMoney0(row.salary)}
                      </a>
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#0F1435] dark:text-[#F8FAFC]">
                      {fmtMoney0(row.netYear)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#2A315A] dark:text-[#E2E8F8]">
                      {fmtMoney0(row.biweekly)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#47507A] dark:text-[#A5B4D4] hidden sm:table-cell">
                      {fmtMoney0(row.monthly)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#4338CA] dark:text-[#A78BFA]">
                      {fmtPct(row.effRate)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ScrollReveal>

        {/* Featured Blog Guides */}
        <ScrollReveal delayMs={60}>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-display text-3xl font-bold tracking-tight text-[#0F1435] dark:text-[#F8FAFC]">
                From the CalPaycheck Blog
              </h2>
              <p className="mt-1.5 text-sm text-[#47507A] dark:text-[#A5B4D4]">
                Plain-language articles on California paycheck calculation, tax brackets, SDI
                withholding, and overtime math.
              </p>
            </div>
            <a
              href="/blog"
              onClick={(e) => handleSpaClick(e, '/blog', onNavigate)}
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#4338CA] dark:text-[#C4B5FD] hover:underline whitespace-nowrap shrink-0"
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
                <p className="text-xs text-[#5B6489] dark:text-[#A5B4D4]">
                  {leadPost.category} · {leadPost.updated} · {leadPost.readTime}
                </p>
                <h3 className="mt-3 font-display text-2xl sm:text-3xl font-bold leading-snug text-[#0F1435] dark:text-[#F8FAFC]">
                  {leadPost.title}
                </h3>
                <p className="mt-3 text-sm sm:text-base text-[#47507A] dark:text-[#A5B4D4] leading-relaxed">
                  {leadPost.excerpt}
                </p>
              </div>
              <div className="mt-6 pt-5 border-t border-[#4338CA]/12 dark:border-[#C4B5FD]/15">
                <AllocationBar result={result} />
                <div className="mt-3 flex items-center justify-between text-xs text-[#4338CA] dark:text-[#C4B5FD] font-semibold">
                  <span>Read full guide</span>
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
                    <p className="text-xs text-[#5B6489] dark:text-[#A5B4D4]">
                      {post.category} · {post.readTime}
                    </p>
                    <h3 className="mt-1.5 font-display text-lg font-semibold leading-snug text-[#0F1435] dark:text-[#F8FAFC]">
                      {post.title}
                    </h3>
                  </div>
                  <p className="mt-2 text-xs font-medium text-[#4338CA] dark:text-[#C4B5FD]">
                    Read article →
                  </p>
                </a>
              ))}
            </div>
          </div>
        </ScrollReveal>

        {/* How Withholding Works + 2027 Figures at a Glance */}
        <ScrollReveal delayMs={60}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-6 space-y-5">
              <h2 className="font-display text-3xl font-bold tracking-tight text-[#0F1435] dark:text-[#F8FAFC]">
                How California paycheck withholding works
              </h2>
              <p className="text-sm sm:text-base text-[#47507A] dark:text-[#A5B4D4] leading-relaxed">
                This calculator follows the exact order of operations used by payroll departments in
                California:
              </p>
              <ol className="space-y-3 text-sm text-[#2A315A] dark:text-[#CBD5E1] leading-relaxed list-decimal list-inside">
                <li>
                  <strong className="text-[#0F1435] dark:text-[#F8FAFC]">Gross pay:</strong> Annual
                  salary divided by pay periods, or hourly wages including 1.5× overtime and 2× double
                  time.
                </li>
                <li>
                  <strong className="text-[#0F1435] dark:text-[#F8FAFC]">Pre tax deductions:</strong>{' '}
                  401(k) deferrals lower federal and state income tax; Section 125 health premiums
                  also reduce Social Security, Medicare, and SDI wages.
                </li>
                <li>
                  <strong className="text-[#0F1435] dark:text-[#F8FAFC]">Federal income tax:</strong>{' '}
                  Applied using published IRS tax brackets after standard deductions and dependent credits.
                </li>
                <li>
                  <strong className="text-[#0F1435] dark:text-[#F8FAFC]">FICA payroll taxes:</strong>{' '}
                  6.2% Social Security (wage cap rises to $192,300 in 2027) plus 1.45% Medicare (+0.9% over $200,000).
                </li>
                <li>
                  <strong className="text-[#0F1435] dark:text-[#F8FAFC]">California income tax &amp; SDI:</strong>{' '}
                  Franchise Tax Board Schedules X, Y, and Z with exemption credits, plus uncapped
                  SDI (1.4% starting January 1, 2027).
                </li>
                <li>
                  <strong className="text-[#0F1435] dark:text-[#F8FAFC]">Post tax deductions:</strong>{' '}
                  Roth contributions, union dues, and garnishments leave your final net deposit.
                </li>
              </ol>
            </div>

            <div className="lg:col-span-6">
              <h2 className="font-display text-3xl font-bold tracking-tight text-[#0F1435] dark:text-[#F8FAFC] mb-5">
                2027 figures at a glance
              </h2>
              <div className="glass-panel rounded-2xl overflow-hidden">
                <table className="w-full text-sm">
                  <tbody className="divide-y divide-[#4338CA]/10 dark:divide-white/8">
                    {[
                      ['California SDI rate (2027)', '1.4% uncapped'],
                      ['Social Security wage cap (2027)', '$192,300 (6.2% employee)'],
                      ['Medicare tax', '1.45% (+0.9% over $200k)'],
                      ['CA statewide min. wage (2027)', '$17.40 / hour'],
                      ['CA exempt salary floor (2027)', '$72,384 / year'],
                      ['401(k) employee limit (2027)', '$25,500 (before catch up)'],
                      ['CA income tax rates', '1% to 12.3% (+1% over $1M)'],
                      ['Engine standard deductions', '$16,100 fed / $5,900 CA (single)'],
                    ].map(([label, val]) => (
                      <tr key={label}>
                        <th
                          scope="row"
                          className="text-left py-3 px-4 font-medium text-[#2A315A] dark:text-[#E2E8F8]"
                        >
                          {label}
                        </th>
                        <td className="text-right py-3 px-4 font-mono text-xs sm:text-sm tabular-nums text-[#4338CA] dark:text-[#C4B5FD]">
                          {val}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-2.5 text-xs text-[#5B6489] dark:text-[#A5B4D4] leading-relaxed">
                Sources: IRS, SSA, California FTB, CA EDD, and CA DIR. Note: Our interactive
                calculator engine preserves its verified published bracket schedules (including
                1.3% baseline SDI) for consistent comparisons while full 2027 tax tables are
                finalized.
              </p>
            </div>
          </div>
        </ScrollReveal>

        {/* Interactive FAQ Accordion */}
        <ScrollReveal className="max-w-3xl">
          <h2 className="font-display text-3xl font-bold tracking-tight text-[#0F1435] dark:text-[#F8FAFC] mb-6">
            Frequently asked questions
          </h2>
          <div className="glass-panel rounded-2xl px-6 divide-y divide-[#4338CA]/12 dark:divide-[#C4B5FD]/14">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.question}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full py-4 flex items-center justify-between gap-4 text-left font-semibold text-base text-[#0F1435] dark:text-[#F8FAFC] hover:text-[#4338CA] dark:hover:text-[#C4B5FD] transition-colors cursor-pointer"
                  >
                    <span>{item.question}</span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 shrink-0 text-[#4338CA] dark:text-[#C4B5FD]" />
                    ) : (
                      <ChevronDown className="w-4 h-4 shrink-0 text-[#5B6489] dark:text-[#A5B4D4]" />
                    )}
                  </button>
                  {isOpen && (
                    <p className="pb-5 text-sm sm:text-base text-[#47507A] dark:text-[#A5B4D4] leading-relaxed">
                      {item.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </ScrollReveal>

        {/* Final Luxury Indigo CTA */}
        <ScrollReveal>
          <div className="relative overflow-hidden rounded-3xl border border-[#C4B5FD]/25 p-10 sm:p-14 text-center shadow-[0_24px_70px_-20px_rgba(67,56,202,0.5)]">
            <div
              className="absolute inset-0 pointer-events-none"
              aria-hidden="true"
              style={{
                background:
                  'linear-gradient(135deg, rgba(25, 31, 75, 0.90) 0%, rgba(67, 56, 202, 0.72) 52%, rgba(139, 92, 246, 0.56) 100%)',
              }}
            />
            <div
              className="absolute -top-24 left-1/2 -translate-x-1/2 w-[520px] h-[280px] rounded-full blur-3xl opacity-45 pointer-events-none"
              aria-hidden="true"
              style={{
                background: 'radial-gradient(circle, rgba(196, 181, 253, 0.55) 0%, transparent 72%)',
              }}
            />
            <div className="relative z-10 max-w-2xl mx-auto">
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F8FAFC]">
                Take Control of Your Paycheck.
              </h2>
              <p className="mt-3 text-base sm:text-lg text-[#E0E7FF] leading-relaxed">
                Understand your earnings, plan your finances, and make smarter financial decisions.
              </p>
              <div className="mt-7">
                <button
                  type="button"
                  onClick={scrollToCalculator}
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 text-sm font-semibold rounded-xl indigo-cta cursor-pointer"
                >
                  Calculate Your Paycheck
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
}
