import React, { useState, useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area
} from 'recharts';
import { useApp } from '../context/AppContext';
import { formatINR } from '../utils/formatters';
import { generateActionableInsights } from '../utils/finance';

export const InsightsView: React.FC = () => {
  const { transactions, categories, currentMonth, financialSummary, debts, recurringRules } = useApp();
  const [timeRange, setTimeRange] = useState<'this-month' | 'last-3-months' | 'all'>('this-month');

  const categoryMap = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);

  // Filter transactions based on range
  const filteredTx = useMemo(() => {
    if (timeRange === 'this-month') {
      return transactions.filter((t) => t.date.startsWith(currentMonth));
    }
    if (timeRange === 'last-3-months') {
      const now = new Date();
      const threeMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 2, 1);
      return transactions.filter((t) => new Date(t.date) >= threeMonthsAgo);
    }
    return transactions;
  }, [transactions, currentMonth, timeRange]);

  // Category breakdown data for Pie Chart
  const categoryData = useMemo(() => {
    const map: Record<string, { name: string; value: number; color: string; icon: string }> = {};

    for (const tx of filteredTx) {
      if (tx.type === 'expense') {
        const cat = categoryMap.get(tx.categoryId);
        const name = cat?.name || 'Other';
        const color = cat?.color || '#94a3b8';
        const icon = cat?.icon || 'Receipt';
        const rupees = tx.amountPaise / 100;

        if (!map[tx.categoryId]) {
          map[tx.categoryId] = { name, value: rupees, color, icon };
        } else {
          map[tx.categoryId].value += rupees;
        }
      }
    }

    return Object.values(map).sort((a, b) => b.value - a.value);
  }, [filteredTx, categoryMap]);

  // Income vs Expense Totals
  const incomeExpenseData = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const tx of filteredTx) {
      if (tx.type === 'income') income += tx.amountPaise / 100;
      if (tx.type === 'expense') expense += tx.amountPaise / 100;
    }
    return [
      { name: 'Income', amount: income, fill: '#10b981' },
      { name: 'Expense', amount: expense, fill: '#f43f5e' }
    ];
  }, [filteredTx]);

  // Daily Trend Data
  const dailyTrendData = useMemo(() => {
    const dayMap: Record<string, number> = {};
    for (const tx of filteredTx) {
      if (tx.type === 'expense') {
        const d = tx.date.slice(8, 10);
        dayMap[d] = (dayMap[d] || 0) + tx.amountPaise / 100;
      }
    }
    return Object.keys(dayMap)
      .sort((a, b) => Number(a) - Number(b))
      .map((day) => ({
        day: `D${day}`,
        amount: dayMap[day]
      }));
  }, [filteredTx]);

  // Largest transactions
  const largestExpenses = useMemo(() => {
    return filteredTx
      .filter((t) => t.type === 'expense')
      .sort((a, b) => b.amountPaise - a.amountPaise)
      .slice(0, 5);
  }, [filteredTx]);

  // Transparent rule-based insights
  const insights = useMemo(() => {
    return generateActionableInsights({
      transactions,
      categories,
      monthKey: currentMonth,
      summary: financialSummary,
      debts,
      recurringRules
    });
  }, [transactions, categories, currentMonth, financialSummary, debts, recurringRules]);

  return (
    <div className="divide-y divide-gray-100 dark:divide-white/[0.07] px-5 pb-8 max-w-md mx-auto">
      {/* Range Filter Segmented Control */}
      <div className="py-4">
        <div className="flex items-center bg-[#F3F4F6] dark:bg-[#161B22] p-1 rounded-full text-xs font-semibold">
          {[
            { id: 'this-month', label: 'This Month' },
            { id: 'last-3-months', label: '3 Months' },
            { id: 'all', label: 'All Time' }
          ].map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setTimeRange(r.id as any)}
              className={`flex-1 py-1.5 rounded-full transition-colors ${
                timeRange === r.id
                  ? 'bg-white dark:bg-[#21262D] text-[#111827] dark:text-white shadow-xs'
                  : 'text-gray-500 dark:text-gray-400 hover:text-[#111827] dark:hover:text-white'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* Income vs Expense Bar Chart */}
      <div className="py-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400">
            Income vs expenses
          </h3>
          <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
            Net {formatINR(
              Math.max(
                0,
                financialSummary.totalIncomeReceivedThisMonthPaise -
                  financialSummary.totalExpensesThisMonthPaise
              )
            )}
          </span>
        </div>

        <div className="h-44 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={incomeExpenseData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} />
              <YAxis stroke="#64748b" fontSize={10} tickLine={false} tickFormatter={(v) => `₹${v}`} />
              <Tooltip
                formatter={(val: any) => [`₹${val}`, 'Amount']}
                contentStyle={{
                  backgroundColor: '#111827',
                  border: '1px solid #1f293d',
                  borderRadius: '8px',
                  color: '#fff',
                  fontSize: '12px',
                  fontFamily: 'monospace'
                }}
              />
              <Bar dataKey="amount" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Category Breakdown Donut */}
      {categoryData.length > 0 && (
        <div className="py-5">
          <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-3">
            Spending by category
          </h3>

          <div className="h-48 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={72}
                  paddingAngle={2}
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} stroke="#111827" strokeWidth={2} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val: any) => [`₹${val}`, 'Spent']}
                  contentStyle={{
                    backgroundColor: '#111827',
                    border: '1px solid #1f293d',
                    borderRadius: '8px',
                    color: '#fff',
                    fontSize: '12px',
                    fontFamily: 'monospace'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Category Top List */}
          <div className="space-y-2.5 mt-3 pt-3 border-t border-gray-100 dark:border-white/[0.07]">
            {categoryData.slice(0, 4).map((cat) => (
              <div key={cat.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center space-x-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat.color }} />
                  <span className="text-gray-700 dark:text-gray-300 font-medium truncate max-w-[160px]">
                    {cat.name}
                  </span>
                </div>
                <span className="font-semibold text-[#111827] dark:text-white tabular-nums">
                  ₹{cat.value.toLocaleString('en-IN')}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Daily Spending Trend Area */}
      {dailyTrendData.length > 0 && (
        <div className="py-5">
          <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-3">
            Daily spending
          </h3>
          <div className="h-40 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" stroke="#64748b" fontSize={10} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={10} tickLine={false} tickFormatter={(v) => `₹${v}`} />
                <Tooltip
                  formatter={(val: any) => [`₹${val}`, 'Spent']}
                  contentStyle={{
                    backgroundColor: '#111827',
                    border: '1px solid #1f293d',
                    borderRadius: '8px',
                    color: '#fff',
                    fontSize: '12px',
                    fontFamily: 'monospace'
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="amount"
                  stroke="#f59e0b"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#trendGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Actionable Ways to Save */}
      <section className="py-5 space-y-2.5">
        <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400">
          Tips & observations
        </h3>

        {insights.length === 0 ? (
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Add a few more transactions to see spending patterns here.
          </p>
        ) : (
          <div className="space-y-2.5">
            {insights.map((tip) => (
              <div
                key={tip.id}
                className="p-3.5 bg-[#F3F4F6] dark:bg-[#161B22] rounded-2xl"
              >
                <div className="flex justify-between items-center gap-2 mb-1">
                  <h4 className="text-xs font-semibold text-[#111827] dark:text-white">{tip.title}</h4>
                  {tip.estimatedMonthlySavingsPaise && (
                    <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums shrink-0">
                      ~₹{Math.floor(tip.estimatedMonthlySavingsPaise / 100)}/mo
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">{tip.description}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Largest Outflows */}
      {largestExpenses.length > 0 && (
        <section className="py-5 space-y-2.5">
          <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400">
            Largest expenses
          </h3>
          <div className="divide-y divide-gray-100 dark:divide-white/[0.07]">
            {largestExpenses.map((tx) => (
              <div key={tx.id} className="py-2.5 flex items-center justify-between text-xs">
                <div>
                  <div className="font-semibold text-[#111827] dark:text-white truncate max-w-[180px] text-sm">{tx.merchant}</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">{tx.date.slice(0, 10)}</div>
                </div>
                <span className="font-semibold text-[#111827] dark:text-white tabular-nums text-sm">
                  {formatINR(tx.amountPaise)}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
