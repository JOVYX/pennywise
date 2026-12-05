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

  let barColor = 'bg-emerald-600';
  if (budgetPct >= 85) {
    barColor = 'bg-red-600';
  } else if (budgetPct >= 70) {
    barColor = 'bg-amber-500';
  }

  return (
    <section className="py-5 space-y-4">
      {/* Monthly Budget Bar */}
      <div>
        <div className="flex items-center justify-between text-xs mb-2">
          <span className="font-semibold text-[#111827]">Monthly budget</span>
          {currentBudget?.overallLimitPaise ? (
            <span className="text-gray-500 tabular-nums">
              <span className="font-semibold text-[#111827]">
                {formatINR(financialSummary.totalExpensesThisMonthPaise, { showPaise: false })}
              </span>
              {' of '}
              {formatINR(currentBudget.overallLimitPaise, { showPaise: false })}
              <span className="text-gray-400 ml-1.5">{budgetPct}%</span>
            </span>
          ) : (
            <button
              type="button"
              onClick={() => setSelectedTab('budgets')}
              className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 transition-colors"
            >
              Set limit
            </button>
          )}
        </div>

        {currentBudget?.overallLimitPaise ? (
          <div className="w-full h-2 bg-[#F3F4F6] rounded-full overflow-hidden">
            <div
              className={`h-full ${barColor} rounded-full transition-all duration-300`}
              style={{ width: `${Math.min(100, budgetPct)}%` }}
            />
          </div>
        ) : (
          <p className="text-xs text-gray-500">
            No spending limit set for this month.
          </p>
        )}
      </div>

      {/* Clean 3-column Cashflow Summary */}
      <div className="grid grid-cols-3 gap-4 pt-1">
        <div>
          <div className="text-xs text-gray-500">Income</div>
          <div className="text-sm font-bold text-emerald-700 tabular-nums mt-0.5">
            {formatINR(financialSummary.totalIncomeReceivedThisMonthPaise, {
              showPaise: false
            })}
          </div>
        </div>

        <div>
          <div className="text-xs text-gray-500">Spent</div>
          <div className="text-sm font-bold text-[#111827] tabular-nums mt-0.5">
            {formatINR(financialSummary.totalExpensesThisMonthPaise, {
              showPaise: false
            })}
          </div>
        </div>

        <div>
          <div className="text-xs text-gray-500">Saved</div>
          <div className="text-sm font-bold text-[#111827] tabular-nums mt-0.5">
            {financialSummary.savingsRatePercentage}%
          </div>
        </div>
      </div>
    </section>
  );
};
