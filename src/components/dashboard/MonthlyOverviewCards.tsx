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

  let progressColor = 'bg-emerald-500';
  if (budgetPct >= 85) {
    progressColor = 'bg-rose-500';
  } else if (budgetPct >= 70) {
    progressColor = 'bg-amber-400';
  }

  return (
    <section className="space-y-4">
      {/* Compact Monthly Summary Strip */}
      <div className="grid grid-cols-3 divide-x divide-white/[0.06] py-2 border-y border-white/[0.06]">
        <div className="pr-3">
          <div className="text-[11px] text-slate-400 mb-0.5">Income</div>
          <div className="text-sm font-semibold text-emerald-400 tabular-nums truncate">
            {formatINR(financialSummary.totalIncomeReceivedThisMonthPaise, {
              showPaise: false
            })}
          </div>
        </div>

        <div className="px-3">
          <div className="text-[11px] text-slate-400 mb-0.5">Spent</div>
          <div className="text-sm font-semibold text-white tabular-nums truncate">
            {formatINR(financialSummary.totalExpensesThisMonthPaise, {
              showPaise: false
            })}
          </div>
        </div>

        <div className="pl-3">
          <div className="text-[11px] text-slate-400 mb-0.5">Saved</div>
          <div className="text-sm font-semibold text-slate-200 tabular-nums">
            {financialSummary.savingsRatePercentage}%
          </div>
        </div>
      </div>

      {/* Monthly Budget Bar */}
      <div>
        <div className="flex items-center justify-between text-xs mb-2">
          <span className="font-medium text-slate-300">Monthly budget</span>
          {currentBudget?.overallLimitPaise ? (
            <span className="text-slate-400 tabular-nums">
              <span className="text-white font-medium">
                {formatINR(financialSummary.totalExpensesThisMonthPaise, { showPaise: false })}
              </span>
              {' / '}
              {formatINR(currentBudget.overallLimitPaise, { showPaise: false })}
              <span className="text-slate-500 ml-1.5">({budgetPct}%)</span>
            </span>
          ) : (
            <button
              type="button"
              onClick={() => setSelectedTab('budgets')}
              className="text-xs font-medium text-amber-400 hover:text-amber-300 transition-colors"
            >
              Set budget
            </button>
          )}
        </div>

        {currentBudget?.overallLimitPaise ? (
          <div className="w-full h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
            <div
              className={`h-full ${progressColor} rounded-full transition-all duration-300`}
              style={{ width: `${Math.min(100, budgetPct)}%` }}
            />
          </div>
        ) : (
          <p className="text-xs text-slate-500">
            No monthly spending limit set yet.
          </p>
        )}
      </div>
    </section>
  );
};
