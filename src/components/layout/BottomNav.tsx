import React from 'react';
import { Home, ReceiptText, PieChart, TrendingUp, Plus } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const BottomNav: React.FC = () => {
  const { selectedTab, setSelectedTab, setIsAddTxOpen, setEditingTx } = useApp();

  const handleOpenAdd = () => {
    setEditingTx(null);
    setIsAddTxOpen(true);
  };

  const navItems = [
    { id: 'home', label: 'Home', ariaLabel: 'Home', icon: Home },
    { id: 'transactions', label: 'Activity', ariaLabel: 'Transactions', icon: ReceiptText },
    { id: 'add', label: 'Add', isSpecial: true },
    { id: 'budgets', label: 'Budgets', ariaLabel: 'Budgets', icon: PieChart },
    { id: 'insights', label: 'Insights', ariaLabel: 'Insights', icon: TrendingUp },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/90 backdrop-blur-xl border-t border-gray-100 px-3 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1.5 select-none">
      <div className="max-w-md mx-auto grid grid-cols-5 items-center">
        {navItems.map((item) => {
          if (item.isSpecial) {
            return (
              <div key="add-button" className="flex justify-center">
                <button
                  id="btn-add-transaction"
                  type="button"
                  onClick={handleOpenAdd}
                  className="w-11 h-9 rounded-full bg-[#111827] hover:bg-[#1F2937] text-white flex items-center justify-center transition-colors focus:outline-none"
                  aria-label="Add transaction"
                >
                  <Plus className="w-5 h-5 stroke-[2.25]" />
                </button>
              </div>
            );
          }

          const Icon = item.icon!;
          const isActive = selectedTab === item.id;

          return (
            <button
              key={item.id}
              id={`nav-tab-${item.id}`}
              type="button"
              aria-label={item.ariaLabel}
              onClick={() => setSelectedTab(item.id as any)}
              className={`flex flex-col items-center justify-center py-1 rounded-lg transition-colors ${
                isActive
                  ? 'text-[#111827]'
                  : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              <Icon className={`w-5 h-5 mb-0.5 ${isActive ? 'text-[#111827] stroke-[2.2]' : 'stroke-[1.7]'}`} />
              <span className={`text-[10px] ${isActive ? 'text-[#111827] font-semibold' : 'text-gray-400 font-medium'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
