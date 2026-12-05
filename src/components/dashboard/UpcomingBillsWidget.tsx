import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { formatINR } from '../../utils/formatters';

export const UpcomingBillsWidget: React.FC = () => {
  const { recurringRules, debts, accounts, markRecurringProcessed, recordDebtPayment } = useApp();
  const [processingId, setProcessingId] = useState<string | null>(null);

  const activeBills = recurringRules.filter(
    (r) => r.isActive && r.type === 'expense'
  );
  const activeDebts = debts.filter((d) => !d.isPaidOff && d.currentBalancePaise > 0);

  if (activeBills.length === 0 && activeDebts.length === 0) {
    return null;
  }

  const defaultAccount = accounts.find((a) => a.isDefault) || accounts[0];

  const handlePayBill = async (ruleId: string) => {
    setProcessingId(ruleId);
    try {
      await markRecurringProcessed(ruleId, { recordTx: true });
    } finally {
      setProcessingId(null);
    }
  };

  const handlePayDebt = async (debtId: string, amountPaise: number) => {
    if (!defaultAccount) return;
    setProcessingId(debtId);
    try {
      await recordDebtPayment({
        debtId,
        amountPaise,
        accountId: defaultAccount.id
      });
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <section className="space-y-2.5">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-medium text-slate-400">
          Upcoming bills & dues
        </h3>
        <span className="text-xs text-slate-500 tabular-nums">
          {activeBills.length + activeDebts.length} due
        </span>
      </div>

      <div className="bg-white/[0.03] border border-white/[0.06] rounded-2xl divide-y divide-white/[0.06]">
        {/* Recurring Bills */}
        {activeBills.slice(0, 3).map((bill) => (
          <div
            key={bill.id}
            className="flex items-center justify-between px-3.5 py-3"
          >
            <div className="min-w-0 pr-3">
              <div className="text-sm font-medium text-slate-100 truncate">
                {bill.name}
              </div>
              <div className="text-xs text-slate-400">
                Due {bill.nextDueDate} · <span className="capitalize">{bill.frequency}</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <span className="text-sm font-medium text-white tabular-nums">
                {formatINR(bill.amountPaise, { showPaise: false })}
              </span>
              <button
                type="button"
                disabled={processingId === bill.id}
                onClick={() => handlePayBill(bill.id)}
                className="px-2.5 py-1 text-xs font-medium rounded-lg bg-white/[0.06] hover:bg-emerald-500 hover:text-slate-950 text-slate-200 transition-colors"
              >
                Paid
              </button>
            </div>
          </div>
        ))}

        {/* Active Debts Due */}
        {activeDebts.slice(0, 2).map((debt) => {
          const dueAmount = debt.minimumPaymentPaise || debt.emiAmountPaise || debt.currentBalancePaise;
          return (
            <div
              key={debt.id}
              className="flex items-center justify-between px-3.5 py-3"
            >
              <div className="min-w-0 pr-3">
                <div className="text-sm font-medium text-slate-100 truncate">
                  {debt.name}
                </div>
                <div className="text-xs text-slate-400 tabular-nums">
                  Balance {formatINR(debt.currentBalancePaise, { showPaise: false })}
                </div>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <span className="text-sm font-medium text-white tabular-nums">
                  {formatINR(dueAmount, { showPaise: false })}
                </span>
                <button
                  type="button"
                  disabled={processingId === debt.id}
                  onClick={() => handlePayDebt(debt.id, dueAmount)}
                  className="px-2.5 py-1 text-xs font-medium rounded-lg bg-white/[0.06] hover:bg-amber-400 hover:text-slate-950 text-slate-200 transition-colors"
                >
                  Settle
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
