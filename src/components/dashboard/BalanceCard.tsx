import React, { useState } from 'react';
import {
  Wallet,
  ChevronDown,
  ChevronUp,
  Clock,
  Plus,
  Users,
  FileSpreadsheet
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatINR } from '../../utils/formatters';
import { calculateAccountBalances } from '../../utils/finance';

export const BalanceCard: React.FC = () => {
  const {
    financialSummary,
    accounts,
    transactions,
    settings,
    setIsAddTxOpen,
    setEditingTx,
    setIsSplitBillOpen,
    setIsImportStatementOpen
  } = useApp();
  const [showBreakdown, setShowBreakdown] = useState(false);

  const { balancesByAccount } = calculateAccountBalances(accounts, transactions);

  return (
    <section className="py-6 space-y-5">
      {/* Top Label & Breakdown */}
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
          Available to spend
        </span>
        <button
          type="button"
          onClick={() => setShowBreakdown(!showBreakdown)}
          className="flex items-center gap-1 text-xs font-semibold text-gray-600 dark:text-gray-300 hover:text-[#111827] dark:hover:text-white transition-colors"
          aria-label="Toggle accounting details breakdown"
        >
          <span>Breakdown</span>
          {showBreakdown ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Hero Balance */}
      <div>
        <div className="text-[2.75rem] leading-none font-extrabold text-[#111827] dark:text-white tabular-nums tracking-tight">
          {formatINR(financialSummary.availableToSpendPaise, {
            showPaise: settings.showPaise
          })}
        </div>
        {financialSummary.isOvercommitted ? (
          <p className="text-xs text-red-600 dark:text-rose-400 mt-2 font-medium">
            Goals and bills exceed cash by {formatINR(financialSummary.overcommittedPaise)}
          </p>
        ) : (
          <p className="text-xs text-emerald-700 dark:text-emerald-400 mt-2 font-medium">
            Ready to spend after goals and upcoming bills
          </p>
        )}
      </div>

      {/* Expandable Breakdown */}
      {showBreakdown && (
        <div className="p-4 rounded-2xl bg-[#F3F4F6] dark:bg-[#161B22] space-y-2.5 text-xs">
          <div className="flex justify-between items-center text-gray-700 dark:text-gray-200">
            <span className="flex items-center gap-1.5 text-gray-500 dark:text-gray-400">
              <Wallet className="w-3.5 h-3.5" />
              Total cash & bank
            </span>
            <span className="font-semibold text-[#111827] dark:text-white tabular-nums">
              {formatINR(financialSummary.actualTotalBalancePaise)}
            </span>
          </div>

          <div className="flex justify-between items-center text-gray-600 dark:text-gray-300">
            <span>Set aside for goals</span>
            <span className="font-medium text-amber-700 dark:text-amber-400 tabular-nums">
              -{formatINR(financialSummary.totalAllocatedToSavingsPaise)}
            </span>
          </div>

          <div className="flex justify-between items-center text-gray-600 dark:text-gray-300">
            <span>Reserved for bills & dues</span>
            <span className="font-medium text-red-600 dark:text-rose-400 tabular-nums">
              -{formatINR(financialSummary.reservedForBillsAndDebtPaise)}
            </span>
          </div>

          {financialSummary.expectedFutureIncomeThisMonthPaise > 0 && (
            <div className="flex justify-between items-center pt-2 border-t border-gray-200 dark:border-white/[0.08]">
              <span className="flex items-center gap-1.5 text-gray-500 dark:text-gray-400">
                <Clock className="w-3.5 h-3.5" />
                Expected income
              </span>
              <span className="font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                +{formatINR(financialSummary.expectedFutureIncomeThisMonthPaise)}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Account Chips */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar">
        {accounts.map((acc) => {
          const balanceInfo = balancesByAccount[acc.id];
          const bal = balanceInfo ? balanceInfo.currentBalancePaise : acc.openingBalancePaise;
          return (
            <div
              key={acc.id}
              className="flex items-center gap-2 bg-[#F3F4F6] dark:bg-[#161B22] rounded-full px-3 py-1.5 shrink-0"
            >
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: acc.color || '#059669' }}
              />
              <span className="text-xs font-medium text-gray-600 dark:text-gray-400 truncate max-w-[100px]">
                {acc.name}
              </span>
              <span className="text-xs font-semibold text-[#111827] dark:text-white tabular-nums">
                {formatINR(bal, { showPaise: false })}
              </span>
            </div>
          );
        })}
      </div>

      {/* Primary Action Row */}
      <div className="flex items-center gap-2.5 pt-1">
        <button
          type="button"
          onClick={() => {
            setEditingTx(null);
            setIsAddTxOpen(true);
          }}
          className="flex-1 flex items-center justify-center gap-1.5 py-3 px-4 rounded-full bg-[#111827] dark:bg-white hover:bg-[#1F2937] dark:hover:bg-gray-200 text-white dark:text-[#0D1117] text-xs font-semibold transition-colors"
        >
          <Plus className="w-4 h-4 stroke-[2.25]" />
          <span>Add</span>
        </button>

        <button
          type="button"
          onClick={() => setIsSplitBillOpen(true)}
          className="flex items-center justify-center gap-1.5 py-3 px-4 rounded-full bg-[#F3F4F6] dark:bg-[#161B22] hover:bg-gray-200 dark:hover:bg-[#21262D] text-[#111827] dark:text-gray-200 text-xs font-semibold transition-colors"
        >
          <Users className="w-4 h-4 text-gray-600 dark:text-gray-400" />
          <span>Split</span>
        </button>

        <button
          type="button"
          onClick={() => setIsImportStatementOpen(true)}
          className="flex items-center justify-center gap-1.5 py-3 px-4 rounded-full bg-[#F3F4F6] dark:bg-[#161B22] hover:bg-gray-200 dark:hover:bg-[#21262D] text-[#111827] dark:text-gray-200 text-xs font-semibold transition-colors"
        >
          <FileSpreadsheet className="w-4 h-4 text-gray-600 dark:text-gray-400" />
          <span>Import</span>
        </button>
      </div>
    </section>
  );
};
