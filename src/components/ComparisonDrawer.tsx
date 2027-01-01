import { X, Trash2, ArrowRight } from 'lucide-react';
import {
  FREQUENCY_LABELS,
  PaycheckInput,
  STATUS_LABELS,
  calculatePaycheck,
  fmtMoney,
  fmtMoney0,
  fmtPct,
} from '../lib/taxEngine';
import { SavedScenario } from './CalculatorView';

interface ComparisonDrawerProps {
  open: boolean;
  onClose: () => void;
  scenarios: SavedScenario[];
  currentInput: PaycheckInput;
  onSaveCurrent: () => void;
  onRemove: (id: string) => void;
  onLoad: (inp: PaycheckInput) => void;
}

export function ComparisonDrawer({
  open,
  onClose,
  scenarios,
  currentInput,
  onSaveCurrent,
  onRemove,
  onLoad,
}: ComparisonDrawerProps) {
  if (!open) return null;

  const computed = scenarios.map((s) => ({
    ...s,
    result: calculatePaycheck(s.input),
  }));

  const currentResult = calculatePaycheck(currentInput);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#04071A]/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Compare saved paycheck scenarios"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl glass-panel border-l border-[#4338CA]/20 dark:border-white/15 h-full overflow-y-auto p-6 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#4338CA]/15 dark:border-white/10">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-[#0F1435] dark:text-[#F8FAFC]">
              Compare Scenarios
            </h2>
            <p className="text-xs text-[#47507A] dark:text-[#A5B4D4] mt-1">
              Save up to 3 job offers, filing statuses, or 401(k) rates side by side. Stored locally
              on your device.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close comparison drawer"
            className="p-2 rounded-md border border-[#4338CA]/20 dark:border-white/15 hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="py-5 border-b border-[#4338CA]/15 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm">
            <span className="text-[#47507A] dark:text-[#A5B4D4]">Current: </span>
            <span className="font-mono font-semibold text-[#0F1435] dark:text-[#F8FAFC]">
              {fmtMoney0(currentResult.annual.gross)}/yr
            </span>
            <span className="text-[#47507A] dark:text-[#A5B4D4]">
              {' '}
              → {fmtMoney0(currentResult.annual.net)} net
            </span>
          </div>
          <button
            type="button"
            onClick={onSaveCurrent}
            disabled={scenarios.length >= 3}
            className="px-4 py-2 text-xs font-semibold rounded-md bg-[#4338CA] text-white disabled:opacity-45 cursor-pointer hover:bg-[#3730A3] dark:bg-[#8B5CF6] dark:text-[#F8FAFC]"
          >
            {scenarios.length >= 3 ? '3 of 3 Slots Used' : 'Pin Current Estimate'}
          </button>
        </div>

        <div className="flex-1 py-6">
          {computed.length === 0 ? (
            <div className="border border-dashed border-[#4338CA]/25 dark:border-white/20 rounded-xl p-10 text-center">
              <p className="font-serif text-lg font-medium text-[#0F1435] dark:text-[#F8FAFC]">
                No saved scenarios yet
              </p>
              <p className="mt-2 text-sm text-[#47507A] dark:text-[#A5B4D4] max-w-sm mx-auto">
                Click &ldquo;Save Scenario&rdquo; on the calculator to pin a baseline paycheck, then
                tweak your salary, filing status, or 401(k) to compare net pay difference.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {computed.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl p-5 bg-white/45 dark:bg-white/5 border border-[#4338CA]/15 dark:border-white/12"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-sm text-[#0F1435] dark:text-[#F8FAFC]">
                        {item.label}
                      </h3>
                      <p className="text-xs text-[#5B6489] dark:text-[#8E9DC0] mt-0.5">
                        {STATUS_LABELS[item.input.status]} · {FREQUENCY_LABELS[item.input.frequency]} · Saved {item.savedAt}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemove(item.id)}
                      aria-label={`Remove ${item.label}`}
                      className="p-1.5 text-[#5B6489] dark:text-[#8E9DC0] hover:text-[#f87171] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-3 text-sm pt-3 border-t border-[#4338CA]/12 dark:border-white/10">
                    <div>
                      <span className="block text-[11px] text-[#5B6489] dark:text-[#8E9DC0]">
                        Net / check
                      </span>
                      <span className="font-mono font-semibold tabular-nums text-[#4338CA] dark:text-[#8B5CF6]">
                        {fmtMoney(item.result.annual.net / item.result.periods)}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11px] text-[#5B6489] dark:text-[#8E9DC0]">
                        Annual net
                      </span>
                      <span className="font-mono font-semibold tabular-nums text-[#0F1435] dark:text-[#F8FAFC]">
                        {fmtMoney0(item.result.annual.net)}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11px] text-[#5B6489] dark:text-[#8E9DC0]">
                        Eff. tax rate
                      </span>
                      <span className="font-mono font-semibold tabular-nums text-[#6D28D9] dark:text-[#C4B5FD]">
                        {fmtPct(item.result.effectiveRate)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        onLoad(item.input);
                        onClose();
                      }}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#4338CA] dark:text-[#C4B5FD] hover:underline cursor-pointer"
                    >
                      Load into calculator
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
