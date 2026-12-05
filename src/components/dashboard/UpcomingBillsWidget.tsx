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
    <section className="py-5 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400">
          Upcoming bills & dues
        </h3>
        <span className="text-xs font-medium text-gray-400 dark:text-gray-500 tabular-nums">
          {activeBills.length + activeDebts.length} due
        </span>
      </div>

      <div className="divide-y divide-gray-100 dark:divide-white/[0.07]">
        {/* Recurring Bills */}
        {activeBills.slice(0, 3).map((bill) => (
          <div
            key={bill.id}
            className="flex items-center justify-between py-3 first:pt-1 last:pb-1"
          >
            <div className="min-w-0 pr-3">
              <div className="text-sm font-semibold text-[#111827] dark:text-white truncate">
                {bill.name}
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400">
                Due {bill.nextDueDate} (<span className="capitalize">{bill.frequency}</span>)
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <span className="text-sm font-semibold text-[#111827] dark:text-white tabular-nums">
                {formatINR(bill.amountPaise, { showPaise: false })}
              </span>
              <button
                type="button"
                disabled={processingId === bill.id}
                onClick={() => handlePayBill(bill.id)}
                className="px-3 py-1 text-xs font-semibold rounded-full bg-[#F3F4F6] dark:bg-[#161B22] hover:bg-emerald-600 hover:text-white text-[#111827] dark:text-gray-200 transition-colors"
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
              className="flex items-center justify-between py-3 first:pt-1 last:pb-1"
            >
              <div className="min-w-0 pr-3">
                <div className="text-sm font-semibold text-[#111827] dark:text-white truncate">
                  {debt.name}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400 tabular-nums">
                  Balance {formatINR(debt.currentBalancePaise, { showPaise: false })}
                </div>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <span className="text-sm font-semibold text-[#111827] dark:text-white tabular-nums">
                  {formatINR(dueAmount, { showPaise: false })}
                </span>
                <button
                  type="button"
                  disabled={processingId === debt.id}
                  onClick={() => handlePayDebt(debt.id, dueAmount)}
                  className="px-3 py-1 text-xs font-semibold rounded-full bg-[#F3F4F6] dark:bg-[#161B22] hover:bg-[#111827] dark:hover:bg-white hover:text-white dark:hover:text-[#0D1117] text-[#111827] dark:text-gray-200 transition-colors"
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
