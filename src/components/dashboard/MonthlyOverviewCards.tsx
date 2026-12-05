import React from 'react';
import { useApp } from '../../context/AppContext';
import { formatINR } from '../../utils/formatters';

export const MonthlyOverviewCards: React.FC = () => {
  const { financialSummary, currentBudget, setSelectedTab } = useApp();

  const budgetPct = currentBudget?.overallLimitPaise
    ? Math.round(
        (financialSummary.totalExpensesThisMonthPaise / currentBudget.overallLimitPaise) * 100
      )
    : 0;

  let ringColor = '#10b981';
  if (budgetPct >= 85) {
    ringColor = '#f43f5e';
  } else if (budgetPct >= 70) {
    ringColor = '#fbbf24';
  }

  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const clampedPct = Math.min(100, Math.max(0, budgetPct));
  const strokeDashoffset = circumference - (clampedPct / 100) * circumference;

  return (
    <section className="grid grid-cols-2 gap-3">
      {/* Left Card: Monthly Budget Ring */}
      <button
        type="button"
        onClick={() => setSelectedTab('budgets')}
        className="text-left bg-white/[0.03] hover:bg-white/[0.05] border border-white/[0.07] rounded-2xl p-4 flex items-center gap-3.5 transition-colors"
      >
        <div className="relative w-14 h-14 shrink-0 flex items-center justify-center">
          <svg className="w-14 h-14 -rotate-90" viewBox="0 0 64 64">
            <circle
              cx="32"
              cy="32"
              r={radius}
              fill="none"
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="5"
            />
            {currentBudget?.overallLimitPaise ? (
              <circle
                cx="32"
                cy="32"
                r={radius}
                fill="none"
                stroke={ringColor}
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-500"
              />
            ) : null}
          </svg>
          <span className="absolute text-xs font-bold text-white tabular-nums">
            {currentBudget?.overallLimitPaise ? `${budgetPct}%` : '—'}
          </span>
        </div>

        <div className="min-w-0">
          <div className="text-xs font-medium text-slate-400">Budget</div>
          {currentBudget?.overallLimitPaise ? (
            <>
              <div className="text-sm font-semibold text-white tabular-nums truncate mt-0.5">
                {formatINR(financialSummary.totalExpensesThisMonthPaise, { showPaise: false })}
              </div>
              <div className="text-[11px] text-slate-400 tabular-nums truncate">
                of {formatINR(currentBudget.overallLimitPaise, { showPaise: false })}
              </div>
            </>
          ) : (
            <div className="text-xs font-medium text-amber-400 mt-1">
              Set limit →
            </div>
          )}
        </div>
      </button>

      {/* Right Card: Cashflow & Savings */}
      <div className="bg-white/[0.03] border border-white/[0.07] rounded-2xl p-4 flex flex-col justify-between space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-400">Income</span>
          <span className="font-semibold text-emerald-400 tabular-nums">
            {formatINR(financialSummary.totalIncomeReceivedThisMonthPaise, {
              showPaise: false
            })}
          </span>
        </div>

        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-400">Spent</span>
          <span className="font-semibold text-white tabular-nums">
            {formatINR(financialSummary.totalExpensesThisMonthPaise, {
              showPaise: false
            })}
          </span>
        </div>

        <div className="flex items-center justify-between text-xs pt-1.5 border-t border-white/[0.06]">
          <span className="text-slate-400">Saved</span>
          <span className="font-semibold text-amber-300 tabular-nums">
            {financialSummary.savingsRatePercentage}%
          </span>
        </div>
      </div>
    </section>
  );
};
