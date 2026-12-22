import { useState } from 'react';
import { PaycheckResult, fmtMoney, fmtMoney0, fmtPct } from '../lib/taxEngine';

export interface SegmentItem {
  id: string;
  label: string;
  amount: number;
  color: string;
}

interface PaycheckDonutProps {
  result: PaycheckResult;
  divisor: number;
  periodLabel: string;
}

export function buildSegments(result: PaycheckResult): SegmentItem[] {
  const { annual } = result;
  return [
    { id: 'net', label: 'Take-home pay', amount: Math.max(0, annual.net), color: '#10b981' },
    { id: 'fed', label: 'Federal income tax', amount: annual.fedTax, color: '#38bdf8' },
    { id: 'ca', label: 'CA income tax', amount: annual.caTax, color: '#f59e0b' },
    { id: 'fica', label: 'Social Security, Medicare & SDI', amount: annual.ss + annual.med + annual.sdi, color: '#fb7185' },
    { id: 'ded', label: 'Deductions (401k, Health, Post)', amount: annual.k401 + annual.health + annual.hsa + annual.post, color: '#cbd5e1' },
  ].filter((s) => s.amount > 0.5);
}

export function PaycheckDonut({ result, divisor, periodLabel }: PaycheckDonutProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const gross = result.annual.gross;
  const segments = buildSegments(result);

  if (gross <= 0) return null;

  const size = 192;
  const stroke = 24;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;

  let cumulativeOffset = 0;
  const arcs = segments.map((seg) => {
    const fraction = seg.amount / gross;
    const length = fraction * circumference;
    const dashOffset = -cumulativeOffset;
    cumulativeOffset += length;
    return { ...seg, fraction, length, dashOffset };
  });

  const activeSeg = arcs.find((a) => a.id === activeId);

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="-rotate-90"
          role="img"
          aria-label={`Paycheck breakdown showing ${fmtPct(result.takeHomeRatio)} take-home pay`}
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={stroke}
            className="text-[#0f4c5c]/12 dark:text-white/10"
          />
          {arcs.map((arc) => {
            const isHighlighted = activeId === null || activeId === arc.id;
            return (
              <circle
                key={arc.id}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={arc.color}
                strokeWidth={activeId === arc.id ? stroke + 4 : stroke}
                strokeDasharray={`${arc.length} ${circumference}`}
                strokeDashoffset={arc.dashOffset}
                className="transition-all duration-150 cursor-pointer"
                style={{ opacity: isHighlighted ? 1 : 0.35 }}
                onMouseEnter={() => setActiveId(arc.id)}
                onMouseLeave={() => setActiveId(null)}
                onFocus={() => setActiveId(arc.id)}
                onBlur={() => setActiveId(null)}
                tabIndex={0}
              />
            );
          })}
        </svg>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-4">
          <span className="text-[11px] font-medium text-[#38545e] dark:text-[#9cb6bf] leading-tight">
            {activeSeg ? activeSeg.label.split(' ')[0] : 'Kept'}
          </span>
          <span className="font-mono text-xl font-semibold tabular-nums text-[#0c222b] dark:text-[#f2fafb] mt-0.5">
            {activeSeg ? fmtPct(activeSeg.fraction) : fmtPct(result.takeHomeRatio)}
          </span>
          <span className="font-mono text-[11px] tabular-nums text-[#38545e] dark:text-[#9cb6bf] mt-0.5">
            {activeSeg ? fmtMoney0(activeSeg.amount / divisor) : fmtMoney0(Math.max(0, result.annual.net) / divisor)}
          </span>
        </div>
      </div>

      {/* Clean Legend List */}
      <div className="flex-1 w-full space-y-1.5">
        {arcs.map((seg) => (
          <button
            key={seg.id}
            type="button"
            onMouseEnter={() => setActiveId(seg.id)}
            onMouseLeave={() => setActiveId(null)}
            onFocus={() => setActiveId(seg.id)}
            onBlur={() => setActiveId(null)}
            className={`w-full flex items-center justify-between gap-3 py-1.5 px-2.5 rounded-md text-left transition-colors cursor-pointer ${
              activeId === seg.id ? 'bg-[#0f4c5c]/10 dark:bg-white/10' : ''
            }`}
          >
            <span className="flex items-center gap-2.5 text-xs font-medium text-[#223c45] dark:text-[#d1e5e8] min-w-0">
              <span
                className="w-2.5 h-2.5 rounded-xs shrink-0"
                style={{ backgroundColor: seg.color }}
                aria-hidden="true"
              />
              <span className="truncate">{seg.label}</span>
            </span>
            <span className="font-mono text-xs tabular-nums text-[#0c222b] dark:text-[#f2fafb] shrink-0">
              {fmtMoney(seg.amount / divisor)}{' '}
              <span className="text-[#4a656e] dark:text-[#84a2ab]">({fmtPct(seg.fraction)})</span>
            </span>
          </button>
        ))}
        <p className="text-[11px] text-[#4a656e] dark:text-[#7f9aa3] px-2.5 pt-1">
          Showing amounts {periodLabel.toLowerCase()}. Hover or tap any slice to inspect.
        </p>
      </div>
    </div>
  );
}

interface AllocationBarProps {
  result: PaycheckResult;
}

export function AllocationBar({ result }: AllocationBarProps) {
  const gross = result.annual.gross;
  if (gross <= 0) return null;
  const segments = buildSegments(result);

  return (
    <div
      className="w-full h-3 rounded-full overflow-hidden flex bg-[#0f4c5c]/12 dark:bg-white/10"
      role="img"
      aria-label={`Income distribution bar showing ${fmtPct(result.takeHomeRatio)} take-home pay`}
    >
      {segments.map((seg) => (
        <div
          key={seg.id}
          title={`${seg.label}: ${fmtPct(seg.amount / gross)}`}
          style={{
            width: `${(seg.amount / gross) * 100}%`,
            backgroundColor: seg.color,
          }}
          className="h-full transition-all duration-200"
        />
      ))}
    </div>
  );
}

interface BracketVisualizerProps {
  title: string;
  taxableIncome: number;
  slices: PaycheckResult['fedSlices'];
  accentColor: string;
}

export function BracketVisualizer({
  title,
  taxableIncome,
  slices,
  accentColor,
}: BracketVisualizerProps) {
  const fmtCap = (cap: number) => (cap === Infinity ? '+' : fmtMoney0(cap));

  return (
    <div className="space-y-2.5">
      <div className="flex items-baseline justify-between gap-4">
        <h4 className="text-sm font-semibold text-[#0c222b] dark:text-[#f2fafb]">{title}</h4>
        <span className="font-mono text-xs tabular-nums text-[#38545e] dark:text-[#9cb6bf]">
          Taxable: {fmtMoney0(taxableIncome)}
        </span>
      </div>
      <div className="space-y-1.5">
        {slices.map((s, idx) => {
          const isCurrent = s.taxableInBracket > 0 && (s.cap >= taxableIncome || idx === slices.length - 1);
          const rangeLabel =
            s.cap === Infinity
              ? `Over ${fmtMoney0(s.floor)}`
              : `${fmtMoney0(s.floor)} – ${fmtCap(s.cap)}`;
          return (
            <div key={idx} className="grid grid-cols-12 items-center gap-2 text-xs">
              <div className="col-span-2 font-mono tabular-nums font-medium text-[#0c222b] dark:text-[#e6f3f5]">
                {fmtPct(s.rate, 1)}
              </div>
              <div className="col-span-6">
                <div className="h-2.5 rounded-full bg-[#0f4c5c]/12 dark:bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-200"
                    style={{
                      width: `${Math.max(s.taxableInBracket > 0 ? 4 : 0, s.fillRatio * 100)}%`,
                      backgroundColor: s.taxableInBracket > 0 ? accentColor : 'transparent',
                      opacity: isCurrent ? 1 : 0.72,
                    }}
                  />
                </div>
                <div className="text-[11px] font-mono tabular-nums text-[#4a656e] dark:text-[#7f9aa3] mt-0.5 truncate">
                  {rangeLabel}
                </div>
              </div>
              <div className="col-span-4 text-right font-mono tabular-nums text-[#223c45] dark:text-[#d1e5e8]">
                {s.taxInBracket > 0 ? fmtMoney0(s.taxInBracket) : '—'}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
