import React, { useState } from 'react';
import {
  Wallet,
  ChevronDown,
  ChevronUp,
  Clock,
  Plus,
  Users,
  FileSpreadsheet,
  TrendingUp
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
    setIsImportStatementOpen,
    setSelectedTab
  } = useApp();
  const [showBreakdown, setShowBreakdown] = useState(false);

  const { balancesByAccount } = calculateAccountBalances(accounts, transactions);

  return (
    <section className="space-y-4">
      {/* Signature Hero Card */}
      <div className="relative rounded-3xl p-5 overflow-hidden bg-gradient-to-br from-[#1c2538] via-[#121826] to-[#0b0f18] border border-white/[0.12] shadow-[0_20px_50px_-15px_rgba(0,0,0,0.8),inset_0_1px_0_0_rgba(255,255,255,0.14)]">
        {/* Ambient Glow Accents */}
        <div className="pointer-events-none absolute -top-16 -right-12 w-48 h-48 rounded-full bg-amber-400/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-10 w-44 h-44 rounded-full bg-emerald-400/10 blur-3xl" />

        <div className="relative z-10">
          {/* Top Row */}
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-slate-300/80 tracking-wide">
              Available to spend
            </span>
            <button
              type="button"
              onClick={() => setShowBreakdown(!showBreakdown)}
              className="flex items-center gap-1 text-[11px] font-medium text-slate-200 bg-white/[0.08] hover:bg-white/[0.14] border border-white/[0.1] px-2.5 py-1 rounded-full transition-colors"
              aria-label="Toggle accounting details breakdown"
            >
              <span>Breakdown</span>
              {showBreakdown ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>
          </div>

          {/* Hero Figure */}
          <div className="mb-4">
            <div className="text-[2.5rem] leading-none font-bold text-white tabular-nums tracking-tight">
              {formatINR(financialSummary.availableToSpendPaise, {
                showPaise: settings.showPaise
              })}
            </div>
            {financialSummary.isOvercommitted ? (
              <p className="text-xs text-rose-300/90 mt-2 font-medium">
                Goals & bills exceed cash by {formatINR(financialSummary.overcommittedPaise)}
              </p>
            ) : (
              <p className="text-xs text-emerald-300/80 mt-2 font-medium">
                Safe to spend after goals & upcoming bills
              </p>
            )}
          </div>

          {/* Expandable Breakdown Drawer */}
          {showBreakdown && (
            <div className="mb-4 p-3.5 rounded-2xl bg-black/30 border border-white/[0.08] space-y-2 text-xs backdrop-blur-sm">
              <div className="flex justify-between items-center text-slate-200">
                <span className="flex items-center gap-1.5 text-slate-400">
                  <Wallet className="w-3.5 h-3.5" />
                  Total cash & bank
                </span>
                <span className="font-semibold text-white tabular-nums">
                  {formatINR(financialSummary.actualTotalBalancePaise)}
                </span>
              </div>

              <div className="flex justify-between items-center text-slate-300">
                <span>Set aside for goals</span>
                <span className="text-amber-300 tabular-nums">
                  -{formatINR(financialSummary.totalAllocatedToSavingsPaise)}
                </span>
              </div>

              <div className="flex justify-between items-center text-slate-300">
                <span>Reserved for bills & dues</span>
                <span className="text-rose-300 tabular-nums">
                  -{formatINR(financialSummary.reservedForBillsAndDebtPaise)}
                </span>
              </div>

              {financialSummary.expectedFutureIncomeThisMonthPaise > 0 && (
                <div className="flex justify-between items-center pt-2 border-t border-white/[0.08]">
                  <span className="flex items-center gap-1.5 text-slate-400">
                    <Clock className="w-3.5 h-3.5" />
                    Expected income
                  </span>
                  <span className="font-semibold text-emerald-400 tabular-nums">
                    +{formatINR(financialSummary.expectedFutureIncomeThisMonthPaise)}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Account Chips inside Card Footer */}
          <div className="flex gap-2 overflow-x-auto pt-3 border-t border-white/[0.08] no-scrollbar">
            {accounts.map((acc) => {
              const balanceInfo = balancesByAccount[acc.id];
              const bal = balanceInfo ? balanceInfo.currentBalancePaise : acc.openingBalancePaise;
              return (
                <div
                  key={acc.id}
                  className="flex items-center gap-2 bg-white/[0.06] border border-white/[0.08] rounded-xl px-2.5 py-1.5 shrink-0"
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: acc.color || '#3b82f6' }}
                  />
                  <span className="text-[11px] text-slate-300 truncate max-w-[95px]">
                    {acc.name}
                  </span>
                  <span className="text-[11px] font-semibold text-white tabular-nums">
                    {formatINR(bal, { showPaise: false })}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Quick Actions Row (Apple Wallet / Revolut style) */}
      <div className="grid grid-cols-4 gap-2.5">
        <button
          type="button"
          onClick={() => {
            setEditingTx(null);
            setIsAddTxOpen(true);
          }}
          className="flex flex-col items-center gap-1.5 py-2.5 rounded-2xl bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/25 text-amber-300 transition-all active:scale-95"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span className="text-[11px] font-medium text-amber-200">Add</span>
        </button>

        <button
          type="button"
          onClick={() => setIsSplitBillOpen(true)}
          className="flex flex-col items-center gap-1.5 py-2.5 rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.07] text-slate-200 transition-all active:scale-95"
        >
          <Users className="w-4 h-4 text-sky-400" />
          <span className="text-[11px] font-medium text-slate-300">Split</span>
        </button>

        <button
          type="button"
          onClick={() => setIsImportStatementOpen(true)}
          className="flex flex-col items-center gap-1.5 py-2.5 rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.07] text-slate-200 transition-all active:scale-95"
        >
          <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
          <span className="text-[11px] font-medium text-slate-300">Import</span>
        </button>

        <button
          type="button"
          onClick={() => setSelectedTab('insights')}
          className="flex flex-col items-center gap-1.5 py-2.5 rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.07] text-slate-200 transition-all active:scale-95"
        >
          <TrendingUp className="w-4 h-4 text-violet-400" />
          <span className="text-[11px] font-medium text-slate-300">Trends</span>
        </button>
      </div>
    </section>
  );
};
