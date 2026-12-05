import React from 'react';
import { Lightbulb, TrendingDown, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { generateActionableInsights } from '../../utils/finance';

export const ActionableInsightCard: React.FC = () => {
  const { transactions, categories, currentMonth, financialSummary, debts, recurringRules } = useApp();

  const insights = generateActionableInsights({
    transactions,
    categories,
    monthKey: currentMonth,
    summary: financialSummary,
    debts,
    recurringRules
  });

  if (insights.length === 0) return null;

  const topInsight = insights[0];

  const getIcon = (type: string) => {
    switch (type) {
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-amber-600" />;
      case 'success':
        return <CheckCircle2 className="w-4 h-4 text-emerald-600" />;
      case 'opportunity':
        return <TrendingDown className="w-4 h-4 text-sky-600" />;
      default:
        return <Lightbulb className="w-4 h-4 text-amber-600" />;
    }
  };

  return (
    <div className="py-4 flex items-start gap-3">
      <div className="shrink-0 mt-0.5">
        {getIcon(topInsight.type)}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2 mb-0.5">
          <h4 className="text-xs font-semibold text-[#111827] dark:text-white truncate">
            {topInsight.title}
          </h4>
          {topInsight.estimatedMonthlySavingsPaise && (
            <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums shrink-0">
              ~₹{Math.floor(topInsight.estimatedMonthlySavingsPaise / 100)}/mo
            </span>
          )}
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
          {topInsight.description}
        </p>
      </div>
    </div>
  );
};
