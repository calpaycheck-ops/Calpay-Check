import { useState } from 'react';
import {
  DEFAULT_INPUT,
  FilingStatus,
  STATUS_LABELS,
  TAX_2026,
  calculatePaycheck,
  fmtMoney0,
  fmtPct,
} from '../lib/taxEngine';
import { AdSlot } from './AdSlot';
import { Breadcrumbs, handleSpaClick } from './Breadcrumbs';
import { BracketVisualizer } from './PaycheckCharts';
import { ScrollReveal } from './ScrollEffects';

interface TaxBracketsViewProps {
  onNavigate: (path: string) => void;
}

export function TaxBracketsView({ onNavigate }: TaxBracketsViewProps) {
  const [status, setStatus] = useState<FilingStatus>('single');
  const [sampleIncome, setSampleIncome] = useState<number>(115000);

  const result = calculatePaycheck({
    ...DEFAULT_INPUT,
    salary: sampleIncome,
    status,
  });

  const fedRows = TAX_2026.fed.brackets[status];
  const caRows = TAX_2026.ca.brackets[status];

  const formatRange = (floor: number, cap: number) =>
    cap === Infinity ? `Over ${fmtMoney0(floor)}` : `${fmtMoney0(floor)} – ${fmtMoney0(cap)}`;

  return (
    <div className="max-w-6xl mx-auto px-5 pt-8 space-y-12">
      <div>
        <Breadcrumbs
          items={[{ label: 'Calculator', href: '/' }, { label: 'Tax Brackets' }]}
          onNavigate={onNavigate}
        />
        <header className="max-w-3xl">
        <p className="text-xs font-medium text-[#4338CA] dark:text-[#C4B5FD] mb-2">
          IRS Rev. Proc. 2025-32 &amp; CA FTB Schedules X/Y/Z
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold tracking-tight text-[#0F1435] dark:text-[#F8FAFC]">
          2026 California &amp; Federal Tax Brackets
        </h1>
        <p className="mt-3 text-base text-[#3A426E] dark:text-[#CBD5E1] leading-relaxed">
          Explore exact 2026 marginal income tax brackets, standard deductions, exemption credits,
          and payroll tax limits. Drag the income slider below to see how your dollars fill each
          bracket.
        </p>
      </header>
      </div>

      <section className="glass-panel rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-[#0F1435] dark:text-[#F8FAFC]">
              Interactive Bracket Fill Explorer
            </h2>
            <p className="text-xs text-[#47507A] dark:text-[#A5B4D4] mt-1">
              Gross annual income:{' '}
              <span className="font-mono font-semibold text-[#0F1435] dark:text-[#F8FAFC]">
                {fmtMoney0(sampleIncome)}
              </span>{' '}
              · Effective rate:{' '}
              <span className="font-mono font-semibold text-[#4338CA] dark:text-[#8B5CF6]">
                {fmtPct(result.effectiveRate)}
              </span>
            </p>
          </div>
          <div className="inline-flex p-1 rounded-lg glass-pill-control gap-1 self-start">
            {(['single', 'hoh', 'mfj'] as FilingStatus[]).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatus(st)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  status === st
                    ? 'bg-[#4338CA] text-white dark:bg-[#8B5CF6] dark:text-[#F8FAFC]'
                    : 'text-[#47507A] dark:text-[#A5B4D4]'
                }`}
              >
                {STATUS_LABELS[st].split(' ')[0]}
              </button>
            ))}
          </div>
        </div>

        <div>
          <input
            type="range"
            min={20000}
            max={650000}
            step={5000}
            value={sampleIncome}
            onChange={(e) => setSampleIncome(Number(e.target.value))}
            aria-label="Sample gross annual income"
            className="journal-slider"
          />
          <div className="flex justify-between text-[11px] font-mono text-[#5B6489] dark:text-[#8E9DC0] mt-1.5">
            <span>$20k</span>
            <span>$150k</span>
            <span>$300k</span>
            <span>$475k</span>
            <span>$650k</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-2">
          <BracketVisualizer
            title={`Federal 2026 (${STATUS_LABELS[status]})`}
            taxableIncome={result.fedTaxable}
            slices={result.fedSlices}
            accentColor="#818CF8"
          />
          <BracketVisualizer
            title={`California 2026 (${STATUS_LABELS[status]})`}
            taxableIncome={result.caTaxable}
            slices={result.caSlices}
            accentColor="#A78BFA"
          />
        </div>
      </section>

      <AdSlot variant="leaderboard" slotId="brackets-mid" />

      <ScrollReveal>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <h2 className="font-serif text-2xl font-semibold mb-2 text-[#0F1435] dark:text-[#F8FAFC]">
              California income tax rates (2026)
            </h2>
            <p className="text-xs text-[#47507A] dark:text-[#A5B4D4] mb-4">
              Standard deduction: {fmtMoney0(TAX_2026.ca.std[status])} · Personal exemption credit:{' '}
              {fmtMoney0(TAX_2026.ca.exemption[status])} · Plus 1% Mental Health Services Tax over
              $1,000,000.
            </p>
            <div className="glass-panel rounded-2xl overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-xs text-[#5B6489] dark:text-[#8E9DC0] border-b border-[#4338CA]/15 dark:border-white/10 bg-[#4338CA]/5 dark:bg-white/5">
                    <th className="text-left font-semibold py-3 px-4">Rate</th>
                    <th className="text-right font-semibold py-3 px-4">
                      Taxable income ({STATUS_LABELS[status]})
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#4338CA]/10 dark:divide-white/8">
                  {caRows.map((row, idx) => (
                    <tr key={idx}>
                      <td className="py-2.5 px-4 font-mono font-semibold tabular-nums text-[#6D28D9] dark:text-[#C4B5FD]">
                        {fmtPct(row.rate, 1)}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums text-[#2A315A] dark:text-[#E2E8F8]">
                        {formatRange(idx === 0 ? 0 : caRows[idx - 1].cap, row.cap)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <h2 className="font-serif text-2xl font-semibold mb-2 text-[#0F1435] dark:text-[#F8FAFC]">
              Federal income tax rates (2026)
            </h2>
            <p className="text-xs text-[#47507A] dark:text-[#A5B4D4] mb-4">
              Standard deduction: {fmtMoney0(TAX_2026.fed.std[status])} · Child tax credit: $2,200 ·
              Other dependent credit: $500.
            </p>
            <div className="glass-panel rounded-2xl overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-xs text-[#5B6489] dark:text-[#8E9DC0] border-b border-[#4338CA]/15 dark:border-white/10 bg-[#4338CA]/5 dark:bg-white/5">
                    <th className="text-left font-semibold py-3 px-4">Rate</th>
                    <th className="text-right font-semibold py-3 px-4">
                      Taxable income ({STATUS_LABELS[status]})
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#4338CA]/10 dark:divide-white/8">
                  {fedRows.map((row, idx) => (
                    <tr key={idx}>
                      <td className="py-2.5 px-4 font-mono font-semibold tabular-nums text-[#4338CA] dark:text-[#818CF8]">
                        {fmtPct(row.rate, 1)}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums text-[#2A315A] dark:text-[#E2E8F8]">
                        {formatRange(idx === 0 ? 0 : fedRows[idx - 1].cap, row.cap)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </ScrollReveal>

      <ScrollReveal>
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Social Security (6.2%)', value: '$184,500', note: '2026 annual wage base cap' },
            { label: 'Medicare (1.45%)', value: '+0.9%', note: 'Surtax over $200,000 wages' },
            { label: 'California SDI', value: '1.3%', note: 'No cap (1.4% on Jan. 1, 2027)' },
            { label: '401(k) Deferral Limit', value: '$24,500', note: 'Before age 50+ catch-up' },
          ].map((item) => (
            <div key={item.label} className="glass-panel rounded-xl p-5">
              <span className="text-xs font-medium text-[#47507A] dark:text-[#A5B4D4]">
                {item.label}
              </span>
              <div className="font-mono text-2xl font-semibold tabular-nums mt-1 text-[#0F1435] dark:text-[#F8FAFC]">
                {item.value}
              </div>
              <p className="text-xs text-[#5B6489] dark:text-[#8E9DC0] mt-1">{item.note}</p>
            </div>
          ))}
        </section>
      </ScrollReveal>

      <div className="glass-panel rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4 text-sm">
        <p className="text-[#3A426E] dark:text-[#CBD5E1]">
          Want to see these brackets applied to your exact paycheck?
        </p>
        <div className="flex flex-wrap gap-3">
          <a
            href="/"
            onClick={(e) => handleSpaClick(e, '/', onNavigate)}
            className="font-semibold text-[#4338CA] dark:text-[#C4B5FD] hover:underline"
          >
            Open Paycheck Calculator →
          </a>
          <a
            href="/blog/california-paycheck-taxes-explained-2026"
            onClick={(e) =>
              handleSpaClick(e, '/blog/california-paycheck-taxes-explained-2026', onNavigate)
            }
            className="font-semibold text-[#4338CA] dark:text-[#C4B5FD] hover:underline"
          >
            Read Tax Guide →
          </a>
        </div>
      </div>
    </div>
  );
}
