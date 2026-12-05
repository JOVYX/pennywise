import React from 'react';
import { ChevronRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatINR } from '../../utils/formatters';
import { CategoryIcon } from '../common/CategoryIcon';

export const SavingsGoalWidget: React.FC = () => {
  const { savingsGoals, setSelectedTab } = useApp();

  if (savingsGoals.length === 0) return null;

  return (
    <section className="py-5 space-y-3.5">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400">
          Savings goals
        </h3>
        <button
          type="button"
          onClick={() => setSelectedTab('budgets')}
          className="text-xs font-semibold text-gray-500 dark:text-gray-400 hover:text-[#111827] dark:hover:text-white flex items-center gap-0.5 transition-colors"
        >
          <span>See all</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="space-y-4">
        {savingsGoals.slice(0, 2).map((goal) => {
          const pct = Math.min(
            100,
            Math.round((goal.currentAmountPaise / goal.targetAmountPaise) * 100)
          );

          return (
            <div key={goal.id} className="space-y-2">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                    style={{ backgroundColor: `${goal.color}18`, color: goal.color }}
                  >
                    <CategoryIcon name={goal.icon} size={15} />
                  </div>
                  <span className="text-sm font-semibold text-[#111827] dark:text-white truncate">
                    {goal.name}
                  </span>
                </div>
                <span className="text-xs font-semibold text-[#111827] dark:text-white tabular-nums shrink-0">
                  {formatINR(goal.currentAmountPaise, { showPaise: false })}
                  <span className="text-gray-400 dark:text-gray-500 font-normal"> / {formatINR(goal.targetAmountPaise, { showPaise: false })}</span>
                </span>
              </div>

              <div className="w-full h-1.5 bg-[#F3F4F6] dark:bg-[#161B22] rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-600 rounded-full transition-all duration-300"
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
