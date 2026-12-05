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
    <section className="bg-white/[0.03] border border-white/[0.07] rounded-2xl p-4 space-y-3">
      <span className="sr-only">Daily Spending Assistant</span>

      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <span className="text-xs font-medium text-slate-400">Daily budget</span>
            <span className="text-[11px] font-medium text-amber-300/90 bg-amber-400/10 px-2 py-0.5 rounded-full tabular-nums">
              {allowance.daysRemaining}d left
            </span>
          </div>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-2xl font-bold text-white tabular-nums tracking-tight">
              {formatINR(allowance.dailyLimitPaise, { showPaise: false })}
            </span>
            <span className="text-xs text-slate-400">/ day</span>
          </div>
        </div>

        {/* 7-day Spend Sparkline */}
        {sparkline.hasData && (
          <div className="flex flex-col items-end">
            <svg width="96" height="28" viewBox="0 0 96 28" className="overflow-visible">
              <defs>
                <linearGradient id="sparkGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d={sparkline.areaPath} fill="url(#sparkGrad)" />
              <path
                d={sparkline.linePath}
                fill="none"
                stroke="#fbbf24"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="text-[10px] text-slate-500 mt-0.5">7d spend</span>
          </div>
        )}
      </div>

      {/* Pace Segmented Control */}
      <div className="flex items-center justify-between gap-3 pt-2 border-t border-white/[0.06]">
        <span className="text-[11px] text-slate-400 truncate">
          {allowance.explanation}
        </span>
        <div className="flex items-center bg-black/30 p-0.5 rounded-lg border border-white/[0.07] text-[11px] font-medium shrink-0">
          {(['conservative', 'balanced', 'flexible'] as BudgetAllowanceStrategy[]).map((strat) => (
            <button
              key={strat}
              type="button"
              onClick={() => handleStrategyChange(strat)}
              className={`px-2 py-1 rounded-md transition-colors ${
                settings.dailyAllowanceStrategy === strat
                  ? 'bg-white/[0.14] text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {strat === 'conservative' ? 'Safe' : strat === 'balanced' ? 'Bal' : 'Flex'}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
