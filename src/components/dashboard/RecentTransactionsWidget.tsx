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
    <section className="space-y-2.5">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-medium text-slate-400">
          Recent transactions
        </h3>
        {transactions.length > 0 && (
          <button
            type="button"
            onClick={() => setSelectedTab('transactions')}
            className="text-xs font-medium text-slate-400 hover:text-white flex items-center gap-0.5 transition-colors"
          >
            <span>See all</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {recent.length === 0 ? (
        <div className="py-8 px-4 text-center rounded-2xl bg-white/[0.025] border border-white/[0.06]">
          <h4 className="text-sm font-medium text-slate-200 mb-1">No transactions yet</h4>
          <p className="text-xs text-slate-400 mb-4 max-w-xs mx-auto">
            Add your first expense or income to start tracking your month.
          </p>
          <button
            type="button"
            onClick={() => {
              setEditingTx(null);
              setIsAddTxOpen(true);
            }}
            className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-xs transition-colors"
          >
            Add transaction
          </button>
        </div>
      ) : (
        <div className="divide-y divide-white/[0.06] border-t border-white/[0.06]">
          {recent.map((tx) => {
            const cat = categoryMap.get(tx.categoryId);
            const isExpense = tx.type === 'expense';
            const isIncome = tx.type === 'income';

            return (
              <button
                key={tx.id}
                type="button"
                onClick={() => handleTxClick(tx)}
                className="w-full py-3 flex items-center justify-between text-left hover:bg-white/[0.02] px-1 -mx-1 rounded-lg transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: cat ? `${cat.color}18` : 'rgba(255,255,255,0.05)',
                      color: cat?.color || '#94a3b8'
                    }}
                  >
                    <CategoryIcon name={cat?.icon || 'Receipt'} size={16} />
                  </div>

                  <div className="min-w-0">
                    <div className="text-sm font-medium text-slate-100 truncate">
                      {tx.merchant || cat?.name || 'Transaction'}
                    </div>
                    <div className="text-xs text-slate-400 flex items-center gap-1.5">
                      <span>{formatFriendlyDate(tx.date)}</span>
                      <span className="text-slate-600">·</span>
                      <span className="uppercase text-[11px]">{tx.paymentMethod}</span>
                    </div>
                  </div>
                </div>

                <div
                  className={`text-sm font-medium tabular-nums shrink-0 pl-3 ${
                    isIncome
                      ? 'text-emerald-400'
                      : isExpense
                      ? 'text-slate-100'
                      : 'text-slate-400'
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
