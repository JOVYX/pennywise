import React, { useState, useMemo } from 'react';
import {
  Search,
  Trash2,
  Copy,
  Edit2,
  X,
  Users,
  FileSpreadsheet
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Transaction } from '../types';
import { formatINR, formatFriendlyDate } from '../utils/formatters';
import { CategoryIcon } from '../components/common/CategoryIcon';

export const TransactionsView: React.FC = () => {
  const {
    transactions,
    categories,
    accounts,
    currentMonth,
    setIsAddTxOpen,
    setEditingTx,
    saveTransaction,
    deleteTransaction,
    setIsSplitBillOpen,
    setIsImportStatementOpen
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedAccount, setSelectedAccount] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc'>('date-desc');
  const [activeTxDetail, setActiveTxDetail] = useState<Transaction | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const categoryMap = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);
  const accountMap = useMemo(() => new Map(accounts.map((a) => [a.id, a.name])), [accounts]);

  // Filter transactions
  const filtered = useMemo(() => {
    return transactions.filter((tx) => {
      // Month match
      if (!tx.date.startsWith(currentMonth)) return false;

      // Type match
      if (selectedType !== 'all' && tx.type !== selectedType) return false;

      // Account match
      if (selectedAccount !== 'all' && tx.accountId !== selectedAccount && tx.toAccountId !== selectedAccount) {
        return false;
      }

      // Category match
      if (selectedCategory !== 'all' && tx.categoryId !== selectedCategory) return false;

      // Search match
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const merchantMatch = tx.merchant?.toLowerCase().includes(q);
        const notesMatch = tx.notes?.toLowerCase().includes(q);
        const catName = categoryMap.get(tx.categoryId)?.name.toLowerCase();
        const subCatMatch = tx.subCategory?.toLowerCase().includes(q);
        if (!merchantMatch && !notesMatch && !catName?.includes(q) && !subCatMatch) {
          return false;
        }
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'date-desc') return new Date(b.date).getTime() - new Date(a.date).getTime();
      if (sortBy === 'date-asc') return new Date(a.date).getTime() - new Date(b.date).getTime();
      if (sortBy === 'amount-desc') return b.amountPaise - a.amountPaise;
      if (sortBy === 'amount-asc') return a.amountPaise - b.amountPaise;
      return 0;
    });
  }, [transactions, currentMonth, selectedType, selectedAccount, selectedCategory, searchQuery, sortBy, categoryMap]);

  // Group transactions by date string (YYYY-MM-DD)
  const groupedByDay = useMemo(() => {
    const groups: { dateKey: string; items: Transaction[]; dailyExpensePaise: number }[] = [];
    const dateMap = new Map<string, Transaction[]>();

    for (const tx of filtered) {
      const day = tx.date.slice(0, 10);
      if (!dateMap.has(day)) {
        dateMap.set(day, []);
      }
      dateMap.get(day)!.push(tx);
    }

    for (const [dateKey, items] of dateMap.entries()) {
      const dailyExpense = items
        .filter((i) => i.type === 'expense')
        .reduce((sum, i) => sum + i.amountPaise, 0);

      groups.push({
        dateKey,
        items,
        dailyExpensePaise: dailyExpense
      });
    }

    return groups;
  }, [filtered]);

  const handleDuplicate = async (tx: Transaction) => {
    const now = new Date().toISOString();
    await saveTransaction({
      type: tx.type,
      amountPaise: tx.amountPaise,
      accountId: tx.accountId,
      toAccountId: tx.toAccountId,
      categoryId: tx.categoryId,
      subCategory: tx.subCategory,
      merchant: `${tx.merchant} (Copy)`,
      paymentMethod: tx.paymentMethod,
      date: now,
      notes: tx.notes
    });
    setActiveTxDetail(null);
  };

  const handleDelete = async (id: string) => {
    await deleteTransaction(id);
    setConfirmDeleteId(null);
    setActiveTxDetail(null);
  };

  return (
    <div className="space-y-4 px-5 py-4 max-w-md mx-auto">
      {/* Search & Tool Bar */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-400 dark:text-gray-500 absolute left-3.5 top-2.5" />
            <input
              id="input-search-transactions"
              type="text"
              placeholder="Search merchant, notes, category..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#F3F4F6] dark:bg-[#161B22] rounded-full pl-10 pr-4 py-2 text-xs text-[#111827] dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-gray-200 dark:focus:ring-white/10 transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-2 text-gray-400 hover:text-[#111827] dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => setIsImportStatementOpen(true)}
            title="Import Bank Statement (CSV / Excel)"
            aria-label="Import Bank Statement"
            id="btn-import-statement"
            className="p-2 rounded-full bg-[#F3F4F6] dark:bg-[#161B22] text-gray-600 dark:text-gray-300 hover:text-[#111827] dark:hover:text-white hover:bg-gray-200 dark:hover:bg-[#21262D] transition-colors shrink-0 flex items-center justify-center"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
          </button>
          <button
            type="button"
            id="btn-split-bill"
            aria-label="Split a bill with friends"
            onClick={() => setIsSplitBillOpen(true)}
            title="Split Bill with Friends"
            className="p-2 rounded-full bg-[#F3F4F6] dark:bg-[#161B22] text-gray-600 dark:text-gray-300 hover:text-[#111827] dark:hover:text-white hover:bg-gray-200 dark:hover:bg-[#21262D] transition-colors shrink-0 flex items-center justify-center"
          >
            <Users className="w-4 h-4 text-[#111827] dark:text-white" />
          </button>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {(['all', 'expense', 'income', 'transfer'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setSelectedType(t)}
              className={`px-3 py-1 rounded-full text-xs font-semibold capitalize shrink-0 transition-colors ${
                selectedType === t
                  ? 'bg-[#111827] dark:bg-white text-white dark:text-[#0D1117]'
                  : 'bg-[#F3F4F6] dark:bg-[#161B22] text-gray-600 dark:text-gray-400 hover:text-[#111827] dark:hover:text-white'
              }`}
            >
              {t}
            </button>
          ))}

          {/* Account Filter Dropdown */}
          <select
            value={selectedAccount}
            onChange={(e) => setSelectedAccount(e.target.value)}
            className="bg-[#F3F4F6] dark:bg-[#161B22] text-gray-700 dark:text-gray-300 text-xs font-medium rounded-full px-3 py-1 focus:outline-none shrink-0"
          >
            <option value="all" className="dark:bg-[#161B22]">All Accounts</option>
            {accounts.map((a) => (
              <option key={a.id} value={a.id} className="dark:bg-[#161B22]">
                {a.name}
              </option>
            ))}
          </select>

          {/* Category Filter Dropdown */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-[#F3F4F6] dark:bg-[#161B22] text-gray-700 dark:text-gray-300 text-xs font-medium rounded-full px-3 py-1 focus:outline-none shrink-0"
          >
            <option value="all" className="dark:bg-[#161B22]">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id} className="dark:bg-[#161B22]">
                {c.name}
              </option>
            ))}
          </select>

          {/* Sort Dropdown */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="bg-[#F3F4F6] dark:bg-[#161B22] text-gray-700 dark:text-gray-300 text-xs font-medium rounded-full px-3 py-1 focus:outline-none shrink-0"
          >
            <option value="date-desc" className="dark:bg-[#161B22]">Newest First</option>
            <option value="date-asc" className="dark:bg-[#161B22]">Oldest First</option>
            <option value="amount-desc" className="dark:bg-[#161B22]">Amount: High to Low</option>
            <option value="amount-asc" className="dark:bg-[#161B22]">Amount: Low to High</option>
          </select>
        </div>
      </div>

      {/* Transaction Day Groupings */}
      {filtered.length === 0 ? (
        <div className="py-10 px-4 text-center bg-[#F3F4F6] dark:bg-[#161B22] rounded-2xl mt-4">
          <h3 className="text-sm font-semibold text-[#111827] dark:text-white mb-1">No matching transactions</h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-4 max-w-xs mx-auto">
            Try clearing your search or filters, or add a new transaction.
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
        <div className="space-y-5 pt-1">
          {groupedByDay.map(({ dateKey, items, dailyExpensePaise }) => {
            const dateObj = new Date(dateKey + 'T00:00:00');
            const formattedDateHeader = dateObj.toLocaleDateString('en-IN', {
              weekday: 'short',
              day: 'numeric',
              month: 'short'
            });

            return (
              <div key={dateKey}>
                {/* Day Header with Daily Total */}
                <div className="flex items-center justify-between pb-2 border-b border-gray-100 dark:border-white/[0.07] text-xs">
                  <span className="font-semibold text-gray-500 dark:text-gray-400">{formattedDateHeader}</span>
                  {dailyExpensePaise > 0 && (
                    <span className="text-xs text-gray-400 dark:text-gray-500 tabular-nums">
                      -{formatINR(dailyExpensePaise)}
                    </span>
                  )}
                </div>

                {/* Items in day */}
                <div className="divide-y divide-gray-100 dark:divide-white/[0.07]">
                  {items.map((tx) => {
                    const cat = categoryMap.get(tx.categoryId);
                    const isExpense = tx.type === 'expense';
                    const isIncome = tx.type === 'income';

                    return (
                      <button
                        key={tx.id}
                        type="button"
                        onClick={() => setActiveTxDetail(tx)}
                        className="w-full py-3 flex items-center justify-between text-left hover:bg-gray-50 dark:hover:bg-white/[0.03] px-1.5 -mx-1.5 rounded-xl transition-colors"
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
                            <div className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1.5">
                              <span className="truncate max-w-[110px]">{accountMap.get(tx.accountId) || 'Account'}</span>
                              <span className="text-gray-300 dark:text-gray-600">·</span>
                              <span className="uppercase text-[11px]">{tx.paymentMethod}</span>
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
              </div>
            );
          })}
        </div>
      )}

      {/* Detail / Action Bottom Sheet Modal */}
      {activeTxDetail && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="w-full max-w-md bg-[#111827] border-t sm:border border-[#1f293d] rounded-t-2xl sm:rounded-xl p-6 shadow-2xl">
            {/* Grab Handle */}
            <div className="w-10 h-1 rounded-full bg-slate-700 mx-auto mb-4 sm:hidden" />

            <div className="flex items-center justify-between pb-3 border-b border-[#1f293d]">
              <h3 className="mono text-xs font-bold uppercase tracking-wider text-slate-300">MANIFEST ENTRY AUDIT</h3>
              <button
                type="button"
                onClick={() => setActiveTxDetail(null)}
                className="p-1 rounded text-slate-400 hover:text-white hover:bg-[#161e2e] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="py-4 space-y-3.5">
              <div className="text-center py-2 bg-[#161e2e] border border-[#28354b] rounded-lg">
                <span className="mono text-[10px] uppercase font-bold text-slate-400 block mb-0.5 tracking-wider">
                  ENTRY TYPE: {activeTxDetail.type}
                </span>
                <span
                  className={`mono text-3xl font-extrabold tabular-nums tracking-tight ${
                    activeTxDetail.type === 'income'
                      ? 'text-emerald-400'
                      : activeTxDetail.type === 'expense'
                      ? 'text-rose-400'
                      : 'text-slate-200'
                  }`}
                >
                  {formatINR(activeTxDetail.amountPaise, { showPaise: true })}
                </span>
              </div>

              <div className="bg-[#161e2e] rounded-lg p-3.5 space-y-2 text-xs border border-[#28354b]">
                <div className="flex justify-between">
                  <span className="text-slate-400">Merchant / Title</span>
                  <span className="font-bold text-white">{activeTxDetail.merchant}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Category</span>
                  <span className="font-semibold text-white">
                    {categoryMap.get(activeTxDetail.categoryId)?.name || activeTxDetail.categoryId}
                  </span>
                </div>
                {activeTxDetail.subCategory && (
                  <div className="flex justify-between">
                    <span className="text-slate-400">Subcategory</span>
                    <span className="font-medium text-white">{activeTxDetail.subCategory}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-slate-400">Account</span>
                  <span className="mono font-semibold text-white">
                    {accountMap.get(activeTxDetail.accountId) || activeTxDetail.accountId}
                  </span>
                </div>
                {activeTxDetail.toAccountId && (
                  <div className="flex justify-between">
                    <span className="text-slate-400">To Account</span>
                    <span className="mono font-semibold text-white">
                      {accountMap.get(activeTxDetail.toAccountId) || activeTxDetail.toAccountId}
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-slate-400">Payment Method</span>
                  <span className="mono font-semibold text-amber-400 uppercase">
                    {activeTxDetail.paymentMethod}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Date</span>
                  <span className="mono font-medium text-white">
                    {formatFriendlyDate(activeTxDetail.date)}
                  </span>
                </div>
                {activeTxDetail.notes && (
                  <div className="pt-2 border-t border-[#1f293d]">
                    <span className="mono text-[10px] text-slate-400 block mb-0.5">NOTES</span>
                    <p className="text-slate-300">{activeTxDetail.notes}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Action buttons */}
            <div className="grid grid-cols-3 gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setEditingTx(activeTxDetail);
                  setActiveTxDetail(null);
                  setIsAddTxOpen(true);
                }}
                className="py-2 rounded bg-[#161e2e] hover:bg-[#1f293d] border border-[#28354b] text-white font-semibold text-xs flex items-center justify-center gap-1.5 active:scale-95 transition-all"
              >
                <Edit2 className="w-3.5 h-3.5 text-amber-400" />
                Edit
              </button>

              <button
                type="button"
                onClick={() => handleDuplicate(activeTxDetail)}
                className="py-2 rounded bg-[#161e2e] hover:bg-[#1f293d] border border-[#28354b] text-white font-semibold text-xs flex items-center justify-center gap-1.5 active:scale-95 transition-all"
              >
                <Copy className="w-3.5 h-3.5 text-slate-300" />
                Duplicate
              </button>

              {confirmDeleteId === activeTxDetail.id ? (
                <button
                  type="button"
                  onClick={() => handleDelete(activeTxDetail.id)}
                  className="py-2 rounded bg-rose-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 active:scale-95 transition-all animate-pulse"
                >
                  Confirm
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDeleteId(activeTxDetail.id)}
                  className="py-2 rounded bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 font-semibold text-xs flex items-center justify-center gap-1.5 border border-rose-500/30 active:scale-95 transition-all"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
