import React, { useState } from 'react';
import { Wallet, ChevronDown, ChevronUp, Clock } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatINR } from '../../utils/formatters';
import { calculateAccountBalances } from '../../utils/finance';

export const BalanceCard: React.FC = () => {
  const { financialSummary, accounts, transactions, settings } = useApp();
  const [showBreakdown, setShowBreakdown] = useState(false);

  const { balancesByAccount } = calculateAccountBalances(accounts, transactions);

  return (
    <section className="pt-1 pb-2">
      {/* Top Label & Breakdown Toggle */}
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-xs font-medium text-slate-400">
          Available to spend
        </span>
        <button
          type="button"
          onClick={() => setShowBreakdown(!showBreakdown)}
          className="flex items-center gap-1 text-xs font-medium text-slate-400 hover:text-slate-200 transition-colors"
          aria-label="Toggle accounting details breakdown"
        >
          <span>Breakdown</span>
          {showBreakdown ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Hero Balance Figure */}
      <div className="mb-3">
        <div className="text-4xl font-semibold text-white tabular-nums tracking-tight">
          {formatINR(financialSummary.availableToSpendPaise, {
            showPaise: settings.showPaise
          })}
        </div>
        {financialSummary.isOvercommitted && (
          <p className="text-xs text-rose-400 mt-1.5">
            Committed goals and bills exceed current cash by {formatINR(financialSummary.overcommittedPaise)}.
          </p>
        )}
      </div>

      {/* Expandable Breakdown Drawer */}
      {showBreakdown && (
        <div className="mb-4 p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.06] space-y-2 text-xs">
          <div className="flex justify-between items-center text-slate-300">
            <span className="flex items-center gap-1.5 text-slate-400">
              <Wallet className="w-3.5 h-3.5" />
              Total cash & bank
            </span>
            <span className="font-medium text-white tabular-nums">
              {formatINR(financialSummary.actualTotalBalancePaise)}
            </span>
          </div>

          <div className="flex justify-between items-center text-slate-400">
            <span>Set aside for goals</span>
            <span className="text-amber-400 tabular-nums">
              -{formatINR(financialSummary.totalAllocatedToSavingsPaise)}
            </span>
          </div>

          <div className="flex justify-between items-center text-slate-400">
            <span>Reserved for bills & dues</span>
            <span className="text-rose-400 tabular-nums">
              -{formatINR(financialSummary.reservedForBillsAndDebtPaise)}
            </span>
          </div>

          {financialSummary.expectedFutureIncomeThisMonthPaise > 0 && (
            <div className="flex justify-between items-center pt-2 border-t border-white/[0.06]">
              <span className="flex items-center gap-1.5 text-slate-400">
                <Clock className="w-3.5 h-3.5" />
                Expected income
              </span>
              <span className="font-medium text-emerald-400 tabular-nums">
                +{formatINR(financialSummary.expectedFutureIncomeThisMonthPaise)}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Accounts Strip */}
      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        {accounts.map((acc) => {
          const balanceInfo = balancesByAccount[acc.id];
          const bal = balanceInfo ? balanceInfo.currentBalancePaise : acc.openingBalancePaise;
          return (
            <div
              key={acc.id}
              className="flex items-center gap-2 bg-white/[0.03] border border-white/[0.06] rounded-lg px-3 py-1.5 shrink-0"
            >
              <span
                className="w-1.5 h-1.5 rounded-full shrink-0"
                style={{ backgroundColor: acc.color || '#3b82f6' }}
              />
              <span className="text-xs text-slate-400 truncate max-w-[90px]">
                {acc.name}
              </span>
              <span className="text-xs font-medium text-slate-100 tabular-nums">
                {formatINR(bal, { showPaise: false })}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
};
