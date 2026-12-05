import React from 'react';
import { useApp } from '../../context/AppContext';
import { calculateDailyAllowance } from '../../utils/finance';
import { formatINR } from '../../utils/formatters';
import { BudgetAllowanceStrategy } from '../../types';

export const DailyAllowanceCard: React.FC = () => {
  const { financialSummary, settings, updateSettings, currentBudget } = useApp();

  const allowance = calculateDailyAllowance({
    availableToSpendPaise: financialSummary.availableToSpendPaise,
    remainingMonthlyBudgetPaise: currentBudget?.overallLimitPaise
      ? financialSummary.remainingMonthlyBudgetPaise
      : undefined,
    nextExpectedIncomeDate: settings.nextExpectedIncomeDate,
    strategy: settings.dailyAllowanceStrategy
  });

  const handleStrategyChange = (newStrategy: BudgetAllowanceStrategy) => {
    updateSettings({ dailyAllowanceStrategy: newStrategy });
  };

  return (
    <section className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-4">
      <span className="sr-only">Daily Spending Assistant</span>
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-xs text-slate-400 mb-0.5">
            Daily budget · <span className="tabular-nums">{allowance.daysRemaining}d left</span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-semibold text-amber-400 tabular-nums tracking-tight">
              {formatINR(allowance.dailyLimitPaise, { showPaise: false })}
            </span>
            <span className="text-xs text-slate-400">/ day</span>
          </div>
        </div>

        {/* Pace Segmented Control */}
        <div className="flex items-center bg-[#0b0f17] p-0.5 rounded-lg border border-white/[0.07] text-[11px] font-medium">
          {(['conservative', 'balanced', 'flexible'] as BudgetAllowanceStrategy[]).map((strat) => (
            <button
              key={strat}
              type="button"
              onClick={() => handleStrategyChange(strat)}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                settings.dailyAllowanceStrategy === strat
                  ? 'bg-white/[0.12] text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {strat === 'conservative' ? 'Safe' : strat === 'balanced' ? 'Balanced' : 'Flex'}
            </button>
          ))}
        </div>
      </div>

      <p className="text-xs text-slate-400 mt-2.5 leading-relaxed">
        {allowance.explanation}
      </p>
    </section>
  );
};
