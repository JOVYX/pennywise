import React, { useState } from 'react';
import {
  PieChart,
  PiggyBank,
  CreditCard,
  CalendarClock,
  Plus,
  AlertTriangle,
  X,
  Users
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useApp } from '../context/AppContext';
import { formatINR, rupeesToPaise } from '../utils/formatters';
import { CategoryIcon } from '../components/common/CategoryIcon';
import { db } from '../db';
import { GoalPriority, RecurringFrequency } from '../types';

export const BudgetsView: React.FC = () => {
  const {
    currentMonth,
    currentBudget,
    financialSummary,
    categories,
    savingsGoals,
    debts,
    recurringRules,
    accounts,
    updateSavingsGoalAllocation,
    recordDebtPayment,
    markRecurringProcessed,
    setIsSplitBillOpen
  } = useApp();

  const [activeSection, setActiveSection] = useState<'budget' | 'goals' | 'debts' | 'recurring'>('budget');

  // Modals
  const [isEditBudgetOpen, setIsEditBudgetOpen] = useState(false);
  const [budgetInputStr, setBudgetInputStr] = useState(
    currentBudget?.overallLimitPaise ? (currentBudget.overallLimitPaise / 100).toString() : '15000'
  );
  const [categoryLimitsState, setCategoryLimitsState] = useState<Record<string, string>>(
    () => {
      const res: Record<string, string> = {};
      if (currentBudget?.categoryLimits) {
        for (const [k, v] of Object.entries(currentBudget.categoryLimits)) {
          res[k] = (v / 100).toString();
        }
      }
      return res;
    }
  );

  // Goal modal
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [goalName, setGoalName] = useState('');
  const [goalTargetStr, setGoalTargetStr] = useState('');
  const [goalDate, setGoalDate] = useState('');
  const [goalPriority, setGoalPriority] = useState<GoalPriority>('medium');

  // Allocation modal
  const [allocatingGoalId, setAllocatingGoalId] = useState<string | null>(null);
  const [allocAmountStr, setAllocAmountStr] = useState('');
  const [allocType, setAllocType] = useState<'deposit' | 'withdrawal'>('deposit');

  // Debt payment modal
  const [payingDebtId, setPayingDebtId] = useState<string | null>(null);
  const [debtPayAmountStr, setDebtPayAmountStr] = useState('');
  const [debtPayAccountId, setDebtPayAccountId] = useState(accounts[0]?.id || '');

  // Add Debt Modal
  const [isAddDebtOpen, setIsAddDebtOpen] = useState(false);
  const [newDebtName, setNewDebtName] = useState('');
  const [newDebtLender, setNewDebtLender] = useState('');
  const [newDebtAmountStr, setNewDebtAmountStr] = useState('');
  const [newDebtDueDate, setNewDebtDueDate] = useState('');

  // Add Recurring Rule Modal
  const [isAddRecurringOpen, setIsAddRecurringOpen] = useState(false);
  const [recName, setRecName] = useState('');
  const [recAmountStr, setRecAmountStr] = useState('');
  const [recFrequency, setRecFrequency] = useState<RecurringFrequency>('monthly');
  const [recNextDueDate, setRecNextDueDate] = useState('');
  const [recCategoryId, setRecCategoryId] = useState('subscriptions');

  // Save budget handler
  const handleSaveBudget = async () => {
    const overallLimit = rupeesToPaise(budgetInputStr);
    const catLimitsPaise: Record<string, number> = {};
    for (const [catId, val] of Object.entries(categoryLimitsState)) {
      const p = rupeesToPaise(val);
      if (p > 0) catLimitsPaise[catId] = p;
    }

    await db.budgets.put({
      month: currentMonth,
      overallLimitPaise: overallLimit,
      categoryLimits: catLimitsPaise,
      warningThresholds: [70, 85, 100]
    });
    setIsEditBudgetOpen(false);
  };

  // Add goal handler
  const handleAddGoal = async () => {
    const target = rupeesToPaise(goalTargetStr);
    if (!goalName.trim() || target <= 0) return;

    await db.savingsGoals.put({
      id: `goal-${Date.now()}`,
      name: goalName.trim(),
      targetAmountPaise: target,
      currentAmountPaise: 0,
      targetDate: goalDate || undefined,
      priority: goalPriority,
      icon: 'ShieldCheck',
      color: '#10b981',
      history: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });

    setIsGoalModalOpen(false);
    setGoalName('');
    setGoalTargetStr('');
  };

  // Handle allocation submission
  const handleAllocationSubmit = async () => {
    if (!allocatingGoalId) return;
    const amount = rupeesToPaise(allocAmountStr);
    if (amount <= 0) return;

    await updateSavingsGoalAllocation({
      goalId: allocatingGoalId,
      amountPaise: amount,
      type: allocType,
      note: allocType === 'deposit' ? 'Manual savings allocation' : 'Savings withdrawal'
    });

    const updatedGoal = savingsGoals.find((g) => g.id === allocatingGoalId);
    if (updatedGoal && allocType === 'deposit') {
      const newTotal = updatedGoal.currentAmountPaise + amount;
      if (newTotal >= updatedGoal.targetAmountPaise) {
        if (typeof window !== 'undefined' && Boolean(document.createElement('canvas').getContext?.('2d'))) {
          try {
            confetti({
              particleCount: 80,
              spread: 70,
              origin: { y: 0.6 }
            });
          } catch {
            // ignore in jsdom / unsupported canvas environments
          }
        }
      }
    }

    setAllocatingGoalId(null);
    setAllocAmountStr('');
  };

  // Handle debt payment
  const handleDebtPaymentSubmit = async () => {
    if (!payingDebtId) return;
    const amount = rupeesToPaise(debtPayAmountStr);
    if (amount <= 0 || !debtPayAccountId) return;

    await recordDebtPayment({
      debtId: payingDebtId,
      amountPaise: amount,
      accountId: debtPayAccountId
    });

    setPayingDebtId(null);
    setDebtPayAmountStr('');
  };

  // Add Debt submit
  const handleAddDebtSubmit = async () => {
    const amount = rupeesToPaise(newDebtAmountStr);
    if (!newDebtName.trim() || amount <= 0) return;

    await db.debts.put({
      id: `debt-${Date.now()}`,
      name: newDebtName.trim(),
      lender: newDebtLender.trim() || 'Lender',
      type: 'personal_debt',
      originalAmountPaise: amount,
      currentBalancePaise: amount,
      minimumPaymentPaise: amount,
      dueDate: newDebtDueDate || undefined,
      payments: [],
      isPaidOff: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });

    setIsAddDebtOpen(false);
    setNewDebtName('');
    setNewDebtLender('');
    setNewDebtAmountStr('');
    setNewDebtDueDate('');
  };

  // Add Recurring submit
  const handleAddRecurringSubmit = async () => {
    const amount = rupeesToPaise(recAmountStr);
    if (!recName.trim() || amount <= 0 || !recNextDueDate) return;

    await db.recurringRules.put({
      id: `rec-${Date.now()}`,
      type: 'expense',
      name: recName.trim(),
      amountPaise: amount,
      accountId: accounts[0]?.id || 'acc-primary-bank',
      categoryId: recCategoryId,
      frequency: recFrequency,
      nextDueDate: recNextDueDate,
      isActive: true,
      paymentMethod: 'upi',
      merchant: recName.trim(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });

    setIsAddRecurringOpen(false);
    setRecName('');
    setRecAmountStr('');
    setRecNextDueDate('');
  };

  return (
    <div className="space-y-5 px-5 py-4 max-w-md mx-auto">
      {/* Segmented Section Picker */}
      <div className="grid grid-cols-4 gap-1 bg-[#F3F4F6] dark:bg-[#161B22] p-1 rounded-2xl">
        {[
          { id: 'budget', label: 'Budget', icon: PieChart },
          { id: 'goals', label: 'Goals', icon: PiggyBank },
          { id: 'debts', label: 'Debts', icon: CreditCard },
          { id: 'recurring', label: 'Bills', icon: CalendarClock }
        ].map((sec) => {
          const Icon = sec.icon;
          const isActive = activeSection === sec.id;
          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => setActiveSection(sec.id as any)}
              className={`flex flex-col items-center justify-center py-2 rounded-xl text-xs font-semibold transition-colors ${
                isActive
                  ? 'bg-white dark:bg-[#21262D] text-[#111827] dark:text-white shadow-xs'
                  : 'text-gray-500 dark:text-gray-400 hover:text-[#111827] dark:hover:text-white'
              }`}
            >
              <Icon className={`w-4 h-4 mb-1 ${isActive ? 'text-[#111827] dark:text-white' : ''}`} />
              <span className="text-[11px]">{sec.label}</span>
            </button>
          );
        })}
      </div>

      {/* SECTION 1: BUDGET */}
      {activeSection === 'budget' && (
        <div className="divide-y divide-gray-100 dark:divide-white/[0.07]">
          {/* Planning Workflow Summary */}
          <div className="py-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                Monthly spending allowance
              </h3>
              <button
                type="button"
                onClick={() => setIsEditBudgetOpen(true)}
                className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 transition-colors"
              >
                Edit
              </button>
            </div>

            <div className="flex items-baseline justify-between mb-1">
              <div>
                <span className="text-3xl font-bold text-[#111827] dark:text-white tabular-nums tracking-tight">
                  {formatINR(financialSummary.remainingMonthlyBudgetPaise)}
                </span>
                <span className="text-xs text-gray-500 dark:text-gray-400 ml-1.5 tabular-nums">
                  left of {formatINR(currentBudget?.overallLimitPaise || 0)}
                </span>
              </div>
              <span
                className={`text-xs font-semibold px-2.5 py-0.5 rounded-full tabular-nums ${
                  financialSummary.budgetUtilizationPercentage > 85
                    ? 'bg-red-50 dark:bg-rose-500/15 text-red-700 dark:text-rose-400'
                    : financialSummary.budgetUtilizationPercentage > 70
                    ? 'bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-400'
                    : 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                }`}
              >
                {financialSummary.budgetUtilizationPercentage}%
              </span>
            </div>

            {/* Overspending Shortfall Warning */}
            {currentBudget?.overallLimitPaise &&
              currentBudget.overallLimitPaise > financialSummary.actualTotalBalancePaise && (
                <div className="mt-3 p-3 bg-red-50 dark:bg-rose-500/10 rounded-xl flex items-start gap-2.5 text-xs text-red-700 dark:text-rose-300">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-red-600 dark:text-rose-400" />
                  <div>
                    <strong className="block font-semibold text-red-900 dark:text-rose-200 mb-0.5">Budget exceeds balance</strong>
                    Your planned budget ({formatINR(currentBudget.overallLimitPaise)}) is higher than your current cash ({formatINR(financialSummary.actualTotalBalancePaise)}) by {formatINR(currentBudget.overallLimitPaise - financialSummary.actualTotalBalancePaise)}.
                  </div>
                </div>
              )}
          </div>

          {/* Category Budget Breakdown */}
          <div className="py-5 space-y-2.5">
            <h4 className="text-xs font-semibold text-gray-500 dark:text-gray-400">
              Category limits
            </h4>

            <div className="divide-y divide-gray-100 dark:divide-white/[0.07]">
              {categories
                .filter((c) => c.type === 'expense')
                .map((cat) => {
                  const limit = currentBudget?.categoryLimits?.[cat.id] || cat.monthlyLimitPaise || 0;
                  return (
                    <div key={cat.id} className="py-3 flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div
                          className="w-8 h-8 rounded-full flex items-center justify-center"
                          style={{ backgroundColor: `${cat.color}18`, color: cat.color }}
                        >
                          <CategoryIcon name={cat.icon} size={15} />
                        </div>
                        <span className="text-sm font-semibold text-[#111827] dark:text-white">{cat.name}</span>
                      </div>
                      {limit > 0 ? (
                        <span className="text-xs font-semibold text-[#111827] dark:text-white tabular-nums">
                          {formatINR(limit, { showPaise: false })}
                        </span>
                      ) : (
                        <span className="text-xs text-gray-400 dark:text-gray-500">No limit</span>
                      )}
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      )}

      {/* SECTION 2: SAVINGS GOALS */}
      {activeSection === 'goals' && (
        <div className="space-y-3 animate-in fade-in duration-150">
          <div className="flex items-center justify-between">
            <h3 className="mono text-[10px] font-bold uppercase tracking-wider text-slate-400">
              SAVINGS & EMERGENCY RESERVES
            </h3>
            <button
              type="button"
              onClick={() => setIsGoalModalOpen(true)}
              className="px-3 py-1.5 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1 active:scale-95 transition-all shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              New Goal
            </button>
          </div>

          <div className="space-y-3">
            {savingsGoals.map((goal) => {
              const pct = Math.min(
                100,
                Math.round((goal.currentAmountPaise / goal.targetAmountPaise) * 100)
              );

              return (
                <div
                  key={goal.id}
                  className="bg-[#111827] border border-[#1f293d] rounded-xl p-4 shadow-sm space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2.5">
                      <div
                        className="w-9 h-9 rounded flex items-center justify-center text-white border border-[#28354b]"
                        style={{ backgroundColor: `${goal.color}25`, color: goal.color }}
                      >
                        <CategoryIcon name={goal.icon} size={18} />
                      </div>
                      <div>
                        <h4 className="text-[13px] font-bold text-white tracking-tight">{goal.name}</h4>
                        <div className="mono text-[11px] text-slate-400">
                          Priority: <span className="capitalize text-slate-200">{goal.priority}</span>
                          {goal.targetDate && ` • Target: ${goal.targetDate}`}
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="mono text-sm font-bold text-emerald-400 tabular-nums">
                        {pct}%
                      </span>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="w-full h-2 bg-[#0b0f17] border border-[#1f293d] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <div className="flex justify-between items-center mono text-xs">
                    <span className="text-slate-400">
                      Locked:{' '}
                      <strong className="text-white font-bold tabular-nums">
                        {formatINR(goal.currentAmountPaise)}
                      </strong>
                    </span>
                    <span className="text-slate-400">
                      Target:{' '}
                      <strong className="text-slate-300 font-bold tabular-nums">
                        {formatINR(goal.targetAmountPaise)}
                      </strong>
                    </span>
                  </div>

                  {/* Allocate / Withdraw Action */}
                  <div className="pt-2 border-t border-[#1f293d] flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setAllocatingGoalId(goal.id);
                        setAllocType('deposit');
                      }}
                      className="flex-1 py-1.5 rounded bg-[#161e2e] hover:bg-[#1f293d] border border-[#28354b] text-white font-semibold text-xs active:scale-95 transition-all"
                    >
                      + Allocate Cash
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAllocatingGoalId(goal.id);
                        setAllocType('withdrawal');
                      }}
                      className="flex-1 py-1.5 rounded bg-[#161e2e] hover:bg-[#1f293d] border border-[#28354b] text-slate-400 font-semibold text-xs active:scale-95 transition-all"
                    >
                      Withdraw
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SECTION 3: DEBT & LIABILITIES */}
      {activeSection === 'debts' && (
        <div className="space-y-3 animate-in fade-in duration-150">
          <div className="flex items-center justify-between">
            <h3 className="mono text-[10px] font-bold uppercase tracking-wider text-slate-400">
              DEBTS & REPAYMENTS
            </h3>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsSplitBillOpen(true)}
                className="px-3 py-1.5 rounded bg-[#161e2e] border border-[#28354b] text-slate-300 hover:text-white font-semibold text-xs flex items-center gap-1.5 active:scale-95 shadow-sm transition-all"
              >
                <Users className="w-3.5 h-3.5 text-amber-400" />
                Split Bill
              </button>
              <button
                type="button"
                onClick={() => setIsAddDebtOpen(true)}
                className="px-3 py-1.5 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1 active:scale-95 shadow-sm transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Debt
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {debts.map((debt) => (
              <div
                key={debt.id}
                className="bg-[#111827] border border-[#1f293d] rounded-xl p-4 shadow-sm space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-[13px] font-bold text-white tracking-tight">{debt.name}</h4>
                    <span className="mono text-[11px] text-slate-400">
                      Lender: {debt.lender} {debt.dueDate && `• Due: ${debt.dueDate}`}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="mono text-xs font-bold text-rose-400 tabular-nums block">
                      {formatINR(debt.currentBalancePaise)}
                    </span>
                    <span className="mono text-[10px] text-slate-500 tabular-nums">
                      Orig: {formatINR(debt.originalAmountPaise)}
                    </span>
                  </div>
                </div>

                {debt.payments && debt.payments.length > 0 && (
                  <div className="p-2 rounded bg-[#161e2e] border border-[#28354b] text-[11px] text-slate-400 mono">
                    Latest Payment: {formatINR(debt.payments[debt.payments.length - 1].amountPaise)} on{' '}
                    {debt.payments[debt.payments.length - 1].date.slice(0, 10)}
                  </div>
                )}

                <div className="pt-2 border-t border-[#1f293d]">
                  <button
                    type="button"
                    onClick={() => {
                      setPayingDebtId(debt.id);
                      setDebtPayAmountStr((debt.currentBalancePaise / 100).toString());
                    }}
                    className="w-full py-2 rounded bg-[#161e2e] hover:bg-[#1f293d] border border-[#28354b] text-white font-semibold text-xs active:scale-95 transition-all"
                  >
                    Record Repayment
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 4: RECURRING BILLS */}
      {activeSection === 'recurring' && (
        <div className="space-y-3 animate-in fade-in duration-150">
          <div className="flex items-center justify-between">
            <h3 className="mono text-[10px] font-bold uppercase tracking-wider text-slate-400">
              RECURRING BILLS & MESS PACKS
            </h3>
            <button
              type="button"
              onClick={() => setIsAddRecurringOpen(true)}
              className="px-3 py-1.5 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1 active:scale-95 shadow-sm transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Recurring
            </button>
          </div>

          <div className="space-y-2">
            {recurringRules.map((rule) => (
              <div
                key={rule.id}
                className="bg-[#111827] border border-[#1f293d] rounded-xl p-3.5 flex items-center justify-between hover:border-[#28354b] transition-colors shadow-sm"
              >
                <div>
                  <h4 className="text-[13px] font-bold text-white tracking-tight">{rule.name}</h4>
                  <div className="mono text-[11px] text-slate-400">
                    Due {rule.nextDueDate} • <span className="capitalize">{rule.frequency}</span>
                  </div>
                </div>
                <div className="flex items-center space-x-2.5">
                  <span className="mono text-[13px] font-bold text-white tabular-nums tracking-tight">
                    {formatINR(rule.amountPaise)}
                  </span>
                  <button
                    type="button"
                    onClick={() => markRecurringProcessed(rule.id, { recordTx: true })}
                    className="px-2.5 py-1 rounded bg-[#161e2e] text-slate-200 font-semibold text-[11px] hover:bg-emerald-500 hover:text-slate-950 border border-[#28354b] transition-all active:scale-95"
                  >
                    Mark Paid
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODAL: Configure Budget */}
      {isEditBudgetOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-sm bg-[#111827] border border-[#1f293d] rounded-xl p-6 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex justify-between items-center pb-3 border-b border-[#1f293d]">
              <h3 className="mono text-xs font-bold uppercase tracking-wider text-white">MONTHLY SPENDING CAP</h3>
              <button
                type="button"
                onClick={() => setIsEditBudgetOpen(false)}
                className="text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="mono text-[11px] font-bold text-slate-300 block mb-1">
                OVERALL MONTHLY LIMIT (₹)
              </label>
              <input
                type="number"
                value={budgetInputStr}
                onChange={(e) => setBudgetInputStr(e.target.value)}
                className="mono w-full bg-[#161e2e] border border-[#28354b] rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-400/50"
              />
            </div>

            {/* Category Limits */}
            <div>
              <label className="mono text-[11px] font-bold text-slate-300 block mb-1.5">
                CATEGORY CAPS (OPTIONAL)
              </label>
              <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                {categories.filter((c) => c.type === 'expense').slice(0, 6).map((c) => (
                  <div key={c.id} className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-slate-300 truncate max-w-[120px]">{c.name}</span>
                    <input
                      type="number"
                      placeholder="0"
                      value={categoryLimitsState[c.id] || ''}
                      onChange={(e) =>
                        setCategoryLimitsState((prev) => ({ ...prev, [c.id]: e.target.value }))
                      }
                      className="mono w-24 bg-[#161e2e] border border-[#28354b] rounded px-2 py-1 text-xs text-white text-right focus:outline-none focus:border-amber-400/50"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsEditBudgetOpen(false)}
                className="flex-1 py-2.5 rounded bg-[#161e2e] hover:bg-[#1f293d] border border-[#28354b] text-slate-300 text-xs font-semibold transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveBudget}
                className="flex-1 py-2.5 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold active:scale-95 transition-all shadow-sm"
              >
                Save Budget
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Add Savings Goal */}
      {isGoalModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-sm bg-[#111827] border border-[#1f293d] rounded-xl p-6 shadow-2xl space-y-3.5">
            <div className="flex justify-between items-center pb-3 border-b border-[#1f293d]">
              <h3 className="mono text-xs font-bold uppercase tracking-wider text-white">NEW SAVINGS GOAL</h3>
              <button
                type="button"
                onClick={() => setIsGoalModalOpen(false)}
                className="text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="mono text-[11px] font-bold text-slate-300 block mb-1">GOAL NAME</label>
              <input
                type="text"
                placeholder="e.g. Laptop Upgrade, Emergency Fund"
                value={goalName}
                onChange={(e) => setGoalName(e.target.value)}
                className="w-full bg-[#161e2e] border border-[#28354b] rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400/50"
              />
            </div>

            <div>
              <label className="mono text-[11px] font-bold text-slate-300 block mb-1">
                TARGET AMOUNT (₹)
              </label>
              <input
                type="number"
                placeholder="e.g. 50000"
                value={goalTargetStr}
                onChange={(e) => setGoalTargetStr(e.target.value)}
                className="mono w-full bg-[#161e2e] border border-[#28354b] rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400/50"
              />
            </div>

            <div>
              <label className="mono text-[11px] font-bold text-slate-300 block mb-1">PRIORITY</label>
              <select
                value={goalPriority}
                onChange={(e) => setGoalPriority(e.target.value as GoalPriority)}
                className="w-full bg-[#161e2e] border border-[#28354b] rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400/50"
              >
                <option value="high" className="bg-[#111827] text-white">High Priority</option>
                <option value="medium" className="bg-[#111827] text-white">Medium Priority</option>
                <option value="low" className="bg-[#111827] text-white">Low Priority</option>
              </select>
            </div>

            <div>
              <label className="mono text-[11px] font-bold text-slate-300 block mb-1">
                TARGET DATE (OPTIONAL)
              </label>
              <input
                type="date"
                value={goalDate}
                onChange={(e) => setGoalDate(e.target.value)}
                className="mono w-full bg-[#161e2e] border border-[#28354b] rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400/50"
              />
            </div>

            <div className="pt-2 flex gap-2">
              <button
                type="button"
                onClick={() => setIsGoalModalOpen(false)}
                className="flex-1 py-2.5 rounded bg-[#161e2e] hover:bg-[#1f293d] border border-[#28354b] text-slate-300 text-xs font-semibold transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleAddGoal}
                className="flex-1 py-2.5 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold active:scale-95 transition-all shadow-sm"
              >
                Create Goal
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Allocate to Goal */}
      {allocatingGoalId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-sm bg-[#111827] border border-[#1f293d] rounded-xl p-6 shadow-2xl space-y-3.5">
            <div className="flex justify-between items-center pb-3 border-b border-[#1f293d]">
              <h3 className="mono text-xs font-bold uppercase tracking-wider text-white capitalize">
                {allocType} SAVINGS ALLOCATION
              </h3>
              <button
                type="button"
                onClick={() => setAllocatingGoalId(null)}
                className="text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="mono text-[11px] font-bold text-slate-300 block mb-1">
                AMOUNT IN RUPEES (₹)
              </label>
              <input
                type="number"
                autoFocus
                placeholder="0"
                value={allocAmountStr}
                onChange={(e) => setAllocAmountStr(e.target.value)}
                className="mono w-full bg-[#161e2e] border border-[#28354b] rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-400/50"
              />
            </div>

            <p className="text-xs text-slate-400 leading-normal">
              Note: This reserves a portion of your existing cash for your goal. It is not an
              external expense and does not reduce your total bank balance.
            </p>

            <div className="pt-2 flex gap-2">
              <button
                type="button"
                onClick={() => setAllocatingGoalId(null)}
                className="flex-1 py-2.5 rounded bg-[#161e2e] hover:bg-[#1f293d] border border-[#28354b] text-slate-300 text-xs font-semibold transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleAllocationSubmit}
                className="flex-1 py-2.5 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold active:scale-95 transition-all shadow-sm"
              >
                Confirm {allocType}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Record Debt Payment */}
      {payingDebtId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-sm bg-[#111827] border border-[#1f293d] rounded-xl p-6 shadow-2xl space-y-3.5">
            <div className="flex justify-between items-center pb-3 border-b border-[#1f293d]">
              <h3 className="mono text-xs font-bold uppercase tracking-wider text-white">RECORD DEBT REPAYMENT</h3>
              <button
                type="button"
                onClick={() => setPayingDebtId(null)}
                className="text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="mono text-[11px] font-bold text-slate-300 block mb-1">
                PAYMENT AMOUNT (₹)
              </label>
              <input
                type="number"
                value={debtPayAmountStr}
                onChange={(e) => setDebtPayAmountStr(e.target.value)}
                className="mono w-full bg-[#161e2e] border border-[#28354b] rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-400/50"
              />
            </div>

            <div>
              <label className="mono text-[11px] font-bold text-slate-300 block mb-1">
                DISPATCH FROM ACCOUNT
              </label>
              <select
                value={debtPayAccountId}
                onChange={(e) => setDebtPayAccountId(e.target.value)}
                className="mono w-full bg-[#161e2e] border border-[#28354b] rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400/50"
              >
                {accounts.map((a) => (
                  <option key={a.id} value={a.id} className="bg-[#111827] text-white">
                    {a.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="pt-2 flex gap-2">
              <button
                type="button"
                onClick={() => setPayingDebtId(null)}
                className="flex-1 py-2.5 rounded bg-[#161e2e] hover:bg-[#1f293d] border border-[#28354b] text-slate-300 text-xs font-semibold transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDebtPaymentSubmit}
                className="flex-1 py-2.5 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold active:scale-95 transition-all shadow-sm"
              >
                Save Payment
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Add Debt */}
      {isAddDebtOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-sm bg-[#111827] border border-[#1f293d] rounded-xl p-6 shadow-2xl space-y-3.5">
            <div className="flex justify-between items-center pb-3 border-b border-[#1f293d]">
              <h3 className="mono text-xs font-bold uppercase tracking-wider text-white">TRACK DEBT / LOAN</h3>
              <button
                type="button"
                onClick={() => setIsAddDebtOpen(false)}
                className="text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="mono text-[11px] font-bold text-slate-300 block mb-1">DESCRIPTION</label>
              <input
                type="text"
                placeholder="e.g. Roommate Split, Laptop EMI"
                value={newDebtName}
                onChange={(e) => setNewDebtName(e.target.value)}
                className="w-full bg-[#161e2e] border border-[#28354b] rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400/50"
              />
            </div>

            <div>
              <label className="mono text-[11px] font-bold text-slate-300 block mb-1">LENDER / FRIEND</label>
              <input
                type="text"
                placeholder="e.g. Rohan, HDFC Bank, Slice"
                value={newDebtLender}
                onChange={(e) => setNewDebtLender(e.target.value)}
                className="w-full bg-[#161e2e] border border-[#28354b] rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400/50"
              />
            </div>

            <div>
              <label className="mono text-[11px] font-bold text-slate-300 block mb-1">AMOUNT (₹)</label>
              <input
                type="number"
                placeholder="0"
                value={newDebtAmountStr}
                onChange={(e) => setNewDebtAmountStr(e.target.value)}
                className="mono w-full bg-[#161e2e] border border-[#28354b] rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400/50"
              />
            </div>

            <div>
              <label className="mono text-[11px] font-bold text-slate-300 block mb-1">DUE DATE</label>
              <input
                type="date"
                value={newDebtDueDate}
                onChange={(e) => setNewDebtDueDate(e.target.value)}
                className="mono w-full bg-[#161e2e] border border-[#28354b] rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400/50"
              />
            </div>

            <div className="pt-2 flex gap-2">
              <button
                type="button"
                onClick={() => setIsAddDebtOpen(false)}
                className="flex-1 py-2.5 rounded bg-[#161e2e] hover:bg-[#1f293d] border border-[#28354b] text-slate-300 text-xs font-semibold transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleAddDebtSubmit}
                className="flex-1 py-2.5 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold active:scale-95 transition-all shadow-sm"
              >
                Save Debt
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Add Recurring */}
      {isAddRecurringOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-sm bg-[#111827] border border-[#1f293d] rounded-xl p-6 shadow-2xl space-y-3.5">
            <div className="flex justify-between items-center pb-3 border-b border-[#1f293d]">
              <h3 className="mono text-xs font-bold uppercase tracking-wider text-white">ADD RECURRING BILL</h3>
              <button
                type="button"
                onClick={() => setIsAddRecurringOpen(false)}
                className="text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="mono text-[11px] font-bold text-slate-300 block mb-1">BILL NAME</label>
              <input
                type="text"
                placeholder="e.g. PG Rent, Spotify, Mobile Pack"
                value={recName}
                onChange={(e) => setRecName(e.target.value)}
                className="w-full bg-[#161e2e] border border-[#28354b] rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400/50"
              />
            </div>

            <div>
              <label className="mono text-[11px] font-bold text-slate-300 block mb-1">AMOUNT (₹)</label>
              <input
                type="number"
                placeholder="0"
                value={recAmountStr}
                onChange={(e) => setRecAmountStr(e.target.value)}
                className="mono w-full bg-[#161e2e] border border-[#28354b] rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400/50"
              />
            </div>

            <div>
              <label className="mono text-[11px] font-bold text-slate-300 block mb-1">FREQUENCY</label>
              <select
                value={recFrequency}
                onChange={(e) => setRecFrequency(e.target.value as RecurringFrequency)}
                className="w-full bg-[#161e2e] border border-[#28354b] rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400/50"
              >
                <option value="monthly" className="bg-[#111827] text-white">Monthly</option>
                <option value="weekly" className="bg-[#111827] text-white">Weekly</option>
                <option value="daily" className="bg-[#111827] text-white">Daily</option>
              </select>
            </div>

            <div>
              <label className="mono text-[11px] font-bold text-slate-300 block mb-1">CATEGORY</label>
              <select
                value={recCategoryId}
                onChange={(e) => setRecCategoryId(e.target.value)}
                className="w-full bg-[#161e2e] border border-[#28354b] rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400/50"
              >
                {categories.filter((c) => c.type === 'expense').map((c) => (
                  <option key={c.id} value={c.id} className="bg-[#111827] text-white">
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mono text-[11px] font-bold text-slate-300 block mb-1">NEXT DUE DATE</label>
              <input
                type="date"
                value={recNextDueDate}
                onChange={(e) => setRecNextDueDate(e.target.value)}
                className="mono w-full bg-[#161e2e] border border-[#28354b] rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400/50"
              />
            </div>

            <div className="pt-2 flex gap-2">
              <button
                type="button"
                onClick={() => setIsAddRecurringOpen(false)}
                className="flex-1 py-2.5 rounded bg-[#161e2e] hover:bg-[#1f293d] border border-[#28354b] text-slate-300 text-xs font-semibold transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleAddRecurringSubmit}
                className="flex-1 py-2.5 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold active:scale-95 transition-all shadow-sm"
              >
                Save Bill
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
