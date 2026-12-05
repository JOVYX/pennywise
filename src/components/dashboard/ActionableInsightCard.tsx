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
        return <AlertTriangle className="w-4 h-4 text-amber-400" />;
      case 'success':
        return <CheckCircle2 className="w-4 h-4 text-emerald-400" />;
      case 'opportunity':
        return <TrendingDown className="w-4 h-4 text-sky-400" />;
      default:
        return <Lightbulb className="w-4 h-4 text-amber-300" />;
    }
  };

  return (
    <div className="bg-white/[0.025] border border-white/[0.06] rounded-xl px-3.5 py-3 flex items-start gap-3">
      <div className="shrink-0 mt-0.5">
        {getIcon(topInsight.type)}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2 mb-0.5">
          <h4 className="text-xs font-medium text-slate-200 truncate">
            {topInsight.title}
          </h4>
          {topInsight.estimatedMonthlySavingsPaise && (
            <span className="text-[11px] font-medium text-emerald-400 tabular-nums shrink-0">
              ~₹{Math.floor(topInsight.estimatedMonthlySavingsPaise / 100)}/mo
            </span>
          )}
        </div>
        <p className="text-xs text-slate-400 leading-relaxed">
          {topInsight.description}
        </p>
      </div>
    </div>
  );
};
