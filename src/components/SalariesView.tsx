import { useMemo, useState } from 'react';
import { ArrowUpRight, SlidersHorizontal } from 'lucide-react';
import {
  DEFAULT_INPUT,
  FilingStatus,
  FREQUENCY_LABELS,
  PayFrequency,
  REFERENCE_SALARIES,
  STATUS_LABELS,
  calculatePaycheck,
  fmtMoney,
  fmtMoney0,
  fmtPct,
} from '../lib/taxEngine';
import { AdSlot } from './AdSlot';
import { Breadcrumbs, handleSpaClick } from './Breadcrumbs';
import { PaycheckDonut } from './PaycheckCharts';
import { ScrollReveal } from './ScrollEffects';

interface SalariesViewProps {
  selectedAmount: number | null;
  onNavigate: (path: string) => void;
  onLoadSalary: (amount: number, status: FilingStatus, freq: PayFrequency) => void;
}

export function SalariesView({ selectedAmount, onNavigate, onLoadSalary }: SalariesViewProps) {
  const [status, setStatus] = useState<FilingStatus>('single');
  const [frequency, setFrequency] = useState<PayFrequency>('biweekly');

  const tableData = useMemo(() => {
    return REFERENCE_SALARIES.map((amount) => {
      const r = calculatePaycheck({
        ...DEFAULT_INPUT,
        payType: 'salary',
        salary: amount,
        status,
        frequency,
      });
      return {
        amount,
        hourlyEq: amount / 2080,
        perCheck: r.annual.net / r.periods,
        monthly: r.annual.net / 12,
        annualNet: r.annual.net,
        totalTax: r.annual.totalTax,
        effRate: r.effectiveRate,
      };
    });
  }, [status, frequency]);

  if (selectedAmount && selectedAmount > 0) {
    const activeResult = calculatePaycheck({
      ...DEFAULT_INPUT,
      payType: 'salary',
      salary: selectedAmount,
      status,
      frequency,
    });
    const statusCompare = (['single', 'hoh', 'mfj'] as FilingStatus[]).map((st) => ({
      status: st,
      res: calculatePaycheck({
        ...DEFAULT_INPUT,
        payType: 'salary',
        salary: selectedAmount,
        status: st,
        frequency: 'biweekly',
      }),
    }));
    const monthlyNet = activeResult.annual.net / 12;
    const prevSal = [...REFERENCE_SALARIES].reverse().find((s) => s < selectedAmount);
    const nextSal = REFERENCE_SALARIES.find((s) => s > selectedAmount);

    return (
      <div className="max-w-6xl mx-auto px-5 pt-8">
        <Breadcrumbs
          items={[
            { label: 'Calculator', href: '/' },
            { label: 'Salaries', href: '/salaries' },
            { label: `${fmtMoney0(selectedAmount)}/year` },
          ]}
          onNavigate={onNavigate}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-8">
            <header>
              <p className="text-xs font-medium text-[#0f4c5c] dark:text-[#5eead4] mb-2">
                California Salary Breakdown · Tax Year 2026
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl font-semibold tracking-tight text-[#0c222b] dark:text-[#f4fbfc]">
                {fmtMoney0(selectedAmount)} After Taxes in California
              </h1>
              <p className="mt-3 text-base text-[#2c4a54] dark:text-[#a8c3cb] leading-relaxed">
                With a {fmtMoney0(selectedAmount)} annual salary ({fmtMoney(selectedAmount / 2080)}
                /hour full-time), a{' '}
                <strong className="text-[#0c222b] dark:text-[#f4fbfc]">
                  {STATUS_LABELS[status]}
                </strong>{' '}
                filer takes home{' '}
                <strong className="font-mono text-[#0f4c5c] dark:text-[#2dd4bf]">
                  {fmtMoney0(activeResult.annual.net)}
                </strong>{' '}
                per year in 2026—an effective tax rate of{' '}
                <strong className="font-mono text-[#b45309] dark:text-[#fbbf24]">
                  {fmtPct(activeResult.effectiveRate)}
                </strong>
                .
              </p>
            </header>

            <div className="flex flex-wrap items-center gap-3">
              <select
                aria-label="Filing status"
                value={status}
                onChange={(e) => setStatus(e.target.value as FilingStatus)}
                className="px-3 py-2 text-sm rounded-lg glass-input"
              >
                {(Object.keys(STATUS_LABELS) as FilingStatus[]).map((st) => (
                  <option key={st} value={st}>
                    {STATUS_LABELS[st]}
                  </option>
                ))}
              </select>
              <select
                aria-label="Pay frequency"
                value={frequency}
                onChange={(e) => setFrequency(e.target.value as PayFrequency)}
                className="px-3 py-2 text-sm rounded-lg glass-input"
              >
                {(Object.keys(FREQUENCY_LABELS) as PayFrequency[]).map((f) => (
                  <option key={f} value={f}>
                    {FREQUENCY_LABELS[f]}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => onLoadSalary(selectedAmount, status, frequency)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg bg-[#0f4c5c] text-white hover:bg-[#0a3642] dark:bg-[#2dd4bf] dark:text-[#041419] cursor-pointer"
              >
                <SlidersHorizontal className="w-4 h-4" />
                Add 401(k) &amp; Deductions
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'Annual take-home', value: fmtMoney0(activeResult.annual.net) },
                { label: 'Monthly net', value: fmtMoney0(monthlyNet) },
                {
                  label: FREQUENCY_LABELS[frequency],
                  value: fmtMoney(activeResult.annual.net / activeResult.periods),
                },
                { label: 'Total taxes', value: fmtMoney0(activeResult.annual.totalTax) },
              ].map((m) => (
                <div key={m.label} className="glass-panel rounded-xl p-4">
                  <span className="block text-xs text-[#4a656e] dark:text-[#84a2ab]">{m.label}</span>
                  <span className="block font-mono text-xl font-semibold tabular-nums mt-1 text-[#0c222b] dark:text-[#f4fbfc]">
                    {m.value}
                  </span>
                </div>
              ))}
            </div>

            <ScrollReveal className="glass-panel rounded-2xl p-6">
              <h2 className="font-serif text-xl font-semibold mb-5 text-[#0c222b] dark:text-[#f4fbfc]">
                Where your {fmtMoney0(selectedAmount)} goes
              </h2>
              <PaycheckDonut
                result={activeResult}
                divisor={activeResult.periods}
                periodLabel={`Per paycheck (${FREQUENCY_LABELS[frequency].toLowerCase()})`}
              />
            </ScrollReveal>

            <AdSlot variant="in-article" slotId="salary-detail-mid" />

            <ScrollReveal>
              <h2 className="font-serif text-2xl font-semibold mb-4 text-[#0c222b] dark:text-[#f4fbfc]">
                Filing status comparison at {fmtMoney0(selectedAmount)}
              </h2>
              <div className="glass-panel rounded-2xl overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-xs text-[#4a656e] dark:text-[#84a2ab] border-b border-[#0f4c5c]/15 dark:border-white/10 bg-[#0f4c5c]/5 dark:bg-white/5">
                      <th className="text-left font-semibold py-3 px-4">Filing status</th>
                      <th className="text-right font-semibold py-3 px-4">Federal tax</th>
                      <th className="text-right font-semibold py-3 px-4">CA tax</th>
                      <th className="text-right font-semibold py-3 px-4">FICA + SDI</th>
                      <th className="text-right font-semibold py-3 px-4">Annual net</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#0f4c5c]/10 dark:divide-white/8">
                    {statusCompare.map((row) => (
                      <tr key={row.status}>
                        <th scope="row" className="text-left py-3 px-4 font-medium">
                          {STATUS_LABELS[row.status]}
                        </th>
                        <td className="text-right py-3 px-4 font-mono tabular-nums">
                          {fmtMoney0(row.res.annual.fedTax)}
                        </td>
                        <td className="text-right py-3 px-4 font-mono tabular-nums">
                          {fmtMoney0(row.res.annual.caTax)}
                        </td>
                        <td className="text-right py-3 px-4 font-mono tabular-nums">
                          {fmtMoney0(row.res.annual.ss + row.res.annual.med + row.res.annual.sdi)}
                        </td>
                        <td className="text-right py-3 px-4 font-mono font-semibold tabular-nums text-[#0f4c5c] dark:text-[#2dd4bf]">
                          {fmtMoney0(row.res.annual.net)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </ScrollReveal>

            <ScrollReveal>
              <h2 className="font-serif text-2xl font-semibold mb-2 text-[#0c222b] dark:text-[#f4fbfc]">
                Sample monthly budget (50 / 30 / 20 rule)
              </h2>
              <p className="text-sm text-[#38545e] dark:text-[#9cb6bf] mb-4">
                Based on your estimated {fmtMoney0(monthlyNet)} monthly net deposit:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  { pct: '50% Needs', desc: 'Rent, utilities, groceries, transit', amt: monthlyNet * 0.5 },
                  { pct: '30% Wants', desc: 'Dining, travel, hobbies, subscriptions', amt: monthlyNet * 0.3 },
                  { pct: '20% Savings', desc: 'Emergency fund, IRA, debt payoff', amt: monthlyNet * 0.2 },
                ].map((b) => (
                  <div key={b.pct} className="glass-panel rounded-xl p-5">
                    <span className="text-xs font-semibold text-[#0f4c5c] dark:text-[#5eead4]">
                      {b.pct}
                    </span>
                    <div className="font-mono text-2xl font-semibold tabular-nums mt-1 text-[#0c222b] dark:text-[#f4fbfc]">
                      {fmtMoney0(b.amt)}
                    </div>
                    <p className="text-xs text-[#4a656e] dark:text-[#84a2ab] mt-1">{b.desc}</p>
                  </div>
                ))}
              </div>
            </ScrollReveal>

            <ScrollReveal>
              <section className="glass-panel rounded-2xl p-6 space-y-4">
                <h2 className="font-serif text-2xl font-semibold text-[#0c222b] dark:text-[#f4fbfc]">
                  {fmtMoney0(selectedAmount)} California salary FAQ
                </h2>
                <div className="space-y-3 text-sm leading-relaxed text-[#2c4a54] dark:text-[#cbe0e4]">
                  <div>
                    <h3 className="font-semibold text-[#0c222b] dark:text-[#f4fbfc]">
                      How much is {fmtMoney0(selectedAmount)} a year after taxes in California?
                    </h3>
                    <p className="mt-1">
                      In 2026, a {STATUS_LABELS[status]} filer earning {fmtMoney0(selectedAmount)}{' '}
                      with no pre-tax deductions keeps roughly{' '}
                      <strong>{fmtMoney0(activeResult.annual.net)}</strong> per year (
                      <strong>{fmtMoney0(monthlyNet)}</strong> per month) after federal tax, CA
                      income tax, 1.3% SDI, Social Security, and Medicare.
                    </p>
                  </div>
                  <div>
                    <h3 className="font-semibold text-[#0c222b] dark:text-[#f4fbfc]">
                      What is {fmtMoney0(selectedAmount)} a year per hour before and after taxes?
                    </h3>
                    <p className="mt-1">
                      At 2,080 hours per year (40 hrs/week), {fmtMoney0(selectedAmount)} equals{' '}
                      <strong>{fmtMoney(selectedAmount / 2080)}/hr</strong> gross, or about{' '}
                      <strong>{fmtMoney(activeResult.annual.net / 2080)}/hr</strong> net take-home.
                    </p>
                  </div>
                </div>
              </section>
            </ScrollReveal>

            <div className="flex items-center justify-between pt-6 border-t border-[#0f4c5c]/15 dark:border-white/10">
              {prevSal ? (
                <a
                  href={`/salary/${prevSal}`}
                  onClick={(e) => handleSpaClick(e, `/salary/${prevSal}`, onNavigate)}
                  className="text-sm font-semibold text-[#0f4c5c] dark:text-[#5eead4] hover:underline"
                >
                  ← {fmtMoney0(prevSal)} after taxes
                </a>
              ) : (
                <span />
              )}
              {nextSal && (
                <a
                  href={`/salary/${nextSal}`}
                  onClick={(e) => handleSpaClick(e, `/salary/${nextSal}`, onNavigate)}
                  className="text-sm font-semibold text-[#0f4c5c] dark:text-[#5eead4] hover:underline"
                >
                  {fmtMoney0(nextSal)} after taxes →
                </a>
              )}
            </div>
          </div>

          <aside className="lg:col-span-4 lg:sticky lg:top-20 space-y-6">
            <div className="glass-panel rounded-2xl p-5">
              <h3 className="font-serif text-lg font-semibold mb-3 text-[#0c222b] dark:text-[#f4fbfc]">
                Other Salaries
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {REFERENCE_SALARIES.map((amt) => (
                  <a
                    key={amt}
                    href={`/salary/${amt}`}
                    onClick={(e) => handleSpaClick(e, `/salary/${amt}`, onNavigate)}
                    className={`py-2 px-3 rounded-md text-xs font-mono tabular-nums text-left border transition-colors ${
                      amt === selectedAmount
                        ? 'bg-[#0f4c5c] text-white border-[#0f4c5c] dark:bg-[#2dd4bf] dark:text-[#041419] dark:border-[#2dd4bf]'
                        : 'border-[#0f4c5c]/15 dark:border-white/12 hover:border-[#2dd4bf]'
                    }`}
                  >
                    {fmtMoney0(amt)}
                  </a>
                ))}
              </div>
            </div>
            <AdSlot variant="sidebar" slotId="salary-detail-sidebar" />
          </aside>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-5 pt-8">
      <Breadcrumbs
        items={[{ label: 'Calculator', href: '/' }, { label: 'Salaries' }]}
        onNavigate={onNavigate}
      />
      <header className="max-w-3xl mb-8">
        <p className="text-xs font-medium text-[#0f4c5c] dark:text-[#5eead4] mb-2">
          California Salary Table · Tax Year 2026
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold tracking-tight text-[#0c222b] dark:text-[#f4fbfc]">
          California Salary After Taxes
        </h1>
        <p className="mt-3 text-base text-[#2c4a54] dark:text-[#a8c3cb] leading-relaxed">
          Compare take-home pay from $30,000 to $250,000 in California after 2026 federal tax, state
          income tax, 1.3% uncapped SDI, Social Security, and Medicare.
        </p>
      </header>

      <div className="flex flex-wrap items-center gap-3 mb-6">
        <div className="inline-flex p-1 rounded-lg glass-pill-control gap-1">
          {(['single', 'hoh', 'mfj'] as FilingStatus[]).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatus(st)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                status === st
                  ? 'bg-[#0f4c5c] text-white dark:bg-[#2dd4bf] dark:text-[#041419]'
                  : 'text-[#38545e] dark:text-[#9cb6bf]'
              }`}
            >
              {STATUS_LABELS[st]}
            </button>
          ))}
        </div>
        <select
          aria-label="Pay frequency"
          value={frequency}
          onChange={(e) => setFrequency(e.target.value as PayFrequency)}
          className="px-3 py-2 text-xs font-semibold rounded-lg glass-input"
        >
          {(Object.keys(FREQUENCY_LABELS) as PayFrequency[]).map((f) => (
            <option key={f} value={f}>
              {FREQUENCY_LABELS[f]}
            </option>
          ))}
        </select>
      </div>

      <ScrollReveal className="glass-panel rounded-2xl overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-xs text-[#4a656e] dark:text-[#84a2ab] border-b border-[#0f4c5c]/15 dark:border-white/10 bg-[#0f4c5c]/5 dark:bg-white/5">
              <th className="text-left font-semibold py-3.5 px-4">Salary</th>
              <th className="text-right font-semibold py-3.5 px-4 hidden md:table-cell">Hourly eq.</th>
              <th className="text-right font-semibold py-3.5 px-4">{FREQUENCY_LABELS[frequency]}</th>
              <th className="text-right font-semibold py-3.5 px-4 hidden sm:table-cell">Monthly net</th>
              <th className="text-right font-semibold py-3.5 px-4">Annual net</th>
              <th className="text-right font-semibold py-3.5 px-4">Eff. tax</th>
              <th className="py-3.5 px-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-[#0f4c5c]/10 dark:divide-white/8">
            {tableData.map((row) => (
              <tr
                key={row.amount}
                className="hover:bg-[#0f4c5c]/8 dark:hover:bg-[#2dd4bf]/10 transition-colors"
              >
                <td className="py-3.5 px-4 font-mono font-semibold tabular-nums">
                  <a
                    href={`/salary/${row.amount}`}
                    onClick={(e) => handleSpaClick(e, `/salary/${row.amount}`, onNavigate)}
                    className="text-[#0f4c5c] dark:text-[#5eead4] hover:underline"
                  >
                    {fmtMoney0(row.amount)}
                  </a>
                </td>
                <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#4a656e] dark:text-[#84a2ab] hidden md:table-cell">
                  {fmtMoney(row.hourlyEq)}/hr
                </td>
                <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#0c222b] dark:text-[#eef6f7]">
                  {fmtMoney0(row.perCheck)}
                </td>
                <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#223c45] dark:text-[#d1e5e8] hidden sm:table-cell">
                  {fmtMoney0(row.monthly)}
                </td>
                <td className="py-3.5 px-4 text-right font-mono font-semibold tabular-nums text-[#0f4c5c] dark:text-[#2dd4bf]">
                  {fmtMoney0(row.annualNet)}
                </td>
                <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#b45309] dark:text-[#fbbf24]">
                  {fmtPct(row.effRate)}
                </td>
                <td className="py-3.5 px-3 text-right">
                  <a
                    href={`/salary/${row.amount}`}
                    aria-label={`View ${fmtMoney0(row.amount)} California salary breakdown`}
                    onClick={(e) => handleSpaClick(e, `/salary/${row.amount}`, onNavigate)}
                    className="text-[#4a656e] dark:text-[#84a2ab] hover:text-[#0f4c5c] dark:hover:text-[#5eead4]"
                  >
                    <ArrowUpRight className="w-4 h-4 inline" />
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </ScrollReveal>

      <AdSlot variant="leaderboard" slotId="salaries-index-bottom" />
    </div>
  );
}
