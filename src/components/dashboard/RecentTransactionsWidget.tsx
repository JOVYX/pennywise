import React from 'react';
import { ChevronRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatINR, formatFriendlyDate } from '../../utils/formatters';
import { CategoryIcon } from '../common/CategoryIcon';

export const RecentTransactionsWidget: React.FC = () => {
  const { transactions, categories, setSelectedTab, setIsAddTxOpen, setEditingTx } = useApp();

  const categoryMap = new Map(categories.map((c) => [c.id, c]));
  const recent = transactions.slice(0, 5);

  const handleTxClick = (tx: any) => {
    setEditingTx(tx);
    setIsAddTxOpen(true);
  };

  return (
    <section className="py-5 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400">
          Recent transactions
        </h3>
        {transactions.length > 0 && (
          <button
            type="button"
            onClick={() => setSelectedTab('transactions')}
            className="text-xs font-semibold text-gray-500 dark:text-gray-400 hover:text-[#111827] dark:hover:text-white flex items-center gap-0.5 transition-colors"
          >
            <span>See all</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {recent.length === 0 ? (
        <div className="py-8 px-4 text-center rounded-2xl bg-[#F3F4F6] dark:bg-[#161B22]">
          <h4 className="text-sm font-semibold text-[#111827] dark:text-white mb-1">No transactions yet</h4>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-4 max-w-xs mx-auto">
            Add your first expense or income to start tracking your month.
          </p>
          <button
            type="button"
            onClick={() => {
              setEditingTx(null);
              setIsAddTxOpen(true);
            }}
            className="px-4 py-2 rounded-full bg-[#111827] dark:bg-white hover:bg-[#1F2937] dark:hover:bg-gray-200 text-white dark:text-[#0D1117] font-semibold text-xs transition-colors"
          >
            Add transaction
          </button>
        </div>
      ) : (
        <div className="divide-y divide-gray-100 dark:divide-white/[0.07]">
          {recent.map((tx) => {
            const cat = categoryMap.get(tx.categoryId);
            const isExpense = tx.type === 'expense';
            const isIncome = tx.type === 'income';

            return (
              <button
                key={tx.id}
                type="button"
                onClick={() => handleTxClick(tx)}
                className="w-full py-3 first:pt-1 last:pb-1 flex items-center justify-between text-left hover:bg-gray-50 dark:hover:bg-white/[0.03] px-1.5 -mx-1.5 rounded-xl transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: cat ? `${cat.color}18` : 'rgba(156,163,175,0.15)',
                      color: cat?.color || '#6B7280'
                    }}
                  >
                    <CategoryIcon name={cat?.icon || 'Receipt'} size={16} />
                  </div>

                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#111827] dark:text-white truncate">
                      {tx.merchant || cat?.name || 'Transaction'}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      {formatFriendlyDate(tx.date)} · <span className="uppercase text-[11px]">{tx.paymentMethod}</span>
                    </div>
                  </div>
                </div>

                <div
                  className={`text-sm font-semibold tabular-nums shrink-0 pl-3 ${
                    isIncome
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : isExpense
                      ? 'text-[#111827] dark:text-white'
                      : 'text-gray-500 dark:text-gray-400'
                  }`}
                >
                  {isIncome ? '+' : isExpense ? '-' : ''}
                  {formatINR(tx.amountPaise)}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
};
