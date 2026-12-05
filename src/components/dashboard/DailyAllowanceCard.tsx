import React, { useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { calculateDailyAllowance } from '../../utils/finance';
import { formatINR } from '../../utils/formatters';
import { BudgetAllowanceStrategy } from '../../types';

export const DailyAllowanceCard: React.FC = () => {
  const { financialSummary, settings, updateSettings, currentBudget, transactions } = useApp();

  const allowance = calculateDailyAllowance({
    availableToSpendPaise: financialSummary.availableToSpendPaise,
    remainingMonthlyBudgetPaise: currentBudget?.overallLimitPaise
      ? financialSummary.remainingMonthlyBudgetPaise
      : undefined,
    nextExpectedIncomeDate: settings.nextExpectedIncomeDate,
    strategy: settings.dailyAllowanceStrategy
  });

  // Build 7-day daily expense sparkline
  const sparkline = useMemo(() => {
    const days: number[] = Array(7).fill(0);
    const now = new Date();
    for (const tx of transactions) {
      if (tx.type !== 'expense') continue;
      const diffDays = Math.floor(
        (now.getTime() - new Date(tx.date).getTime()) / (1000 * 60 * 60 * 24)
      );
      if (diffDays >= 0 && diffDays < 7) {
        days[6 - diffDays] += tx.amountPaise;
      }
    }
    const maxVal = Math.max(...days, 1);
    const width = 96;
    const height = 28;
    const pts = days.map((val, i) => {
      const x = (i / 6) * width;
      const y = height - (val / maxVal) * (height - 4) - 2;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });
    const linePath = `M ${pts.join(' L ')}`;
    const areaPath = `${linePath} L ${width},${height} L 0,${height} Z`;
    return { linePath, areaPath, hasData: days.some((d) => d > 0) };
  }, [transactions]);

  const handleStrategyChange = (newStrategy: BudgetAllowanceStrategy) => {
    updateSettings({ dailyAllowanceStrategy: newStrategy });
  };

  return (
    <section className="py-5 space-y-3">
      <span className="sr-only">Daily Spending Assistant</span>

      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-xs font-medium text-gray-500 dark:text-gray-400">
            Daily budget ({allowance.daysRemaining} days left)
          </div>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-2xl font-bold text-[#111827] dark:text-white tabular-nums tracking-tight">
              {formatINR(allowance.dailyLimitPaise, { showPaise: false })}
            </span>
            <span className="text-xs text-gray-500 dark:text-gray-400">/ day</span>
          </div>
        </div>

        {/* 7-day Spend Sparkline */}
        {sparkline.hasData && (
          <div className="flex flex-col items-end">
            <svg width="96" height="28" viewBox="0 0 96 28" className="overflow-visible">
              <defs>
                <linearGradient id="sparkGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d={sparkline.areaPath} fill="url(#sparkGrad)" />
              <path
                d={sparkline.linePath}
                fill="none"
                stroke="#10b981"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="text-[11px] text-gray-400 dark:text-gray-500 mt-0.5">Last 7 days</span>
          </div>
        )}
      </div>

      {/* Pace Segmented Control */}
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs text-gray-500 dark:text-gray-400 truncate">
          {allowance.explanation}
        </span>
        <div className="flex items-center bg-[#F3F4F6] dark:bg-[#161B22] p-0.5 rounded-full text-[11px] font-medium shrink-0">
          {(['conservative', 'balanced', 'flexible'] as BudgetAllowanceStrategy[]).map((strat) => (
            <button
              key={strat}
              type="button"
              onClick={() => handleStrategyChange(strat)}
              className={`px-2.5 py-1 rounded-full transition-colors ${
                settings.dailyAllowanceStrategy === strat
                  ? 'bg-white dark:bg-[#21262D] text-[#111827] dark:text-white font-semibold shadow-xs'
                  : 'text-gray-500 dark:text-gray-400 hover:text-[#111827] dark:hover:text-white'
              }`}
            >
              {strat === 'conservative' ? 'Safe' : strat === 'balanced' ? 'Balanced' : 'Flex'}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
