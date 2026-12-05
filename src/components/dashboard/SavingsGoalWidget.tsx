import React from 'react';
import { ChevronRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatINR } from '../../utils/formatters';
import { CategoryIcon } from '../common/CategoryIcon';

export const SavingsGoalWidget: React.FC = () => {
  const { savingsGoals, setSelectedTab } = useApp();

  if (savingsGoals.length === 0) return null;

  return (
    <section className="space-y-2.5">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-medium text-slate-400">
          Savings goals
        </h3>
        <button
          type="button"
          onClick={() => setSelectedTab('budgets')}
          className="text-xs font-medium text-slate-400 hover:text-white flex items-center gap-0.5 transition-colors"
        >
          <span>See all</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="bg-white/[0.03] border border-white/[0.06] rounded-2xl divide-y divide-white/[0.06]">
        {savingsGoals.slice(0, 2).map((goal) => {
          const pct = Math.min(
            100,
            Math.round((goal.currentAmountPaise / goal.targetAmountPaise) * 100)
          );

          return (
            <div key={goal.id} className="p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                    style={{ backgroundColor: `${goal.color}20`, color: goal.color }}
                  >
                    <CategoryIcon name={goal.icon} size={14} />
                  </div>
                  <span className="text-sm font-medium text-slate-100 truncate">
                    {goal.name}
                  </span>
                </div>
                <span className="text-xs font-medium text-slate-300 tabular-nums shrink-0">
                  {formatINR(goal.currentAmountPaise, { showPaise: false })}
                  <span className="text-slate-500"> / {formatINR(goal.targetAmountPaise, { showPaise: false })}</span>
                </span>
              </div>

              <div className="w-full h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-300"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
