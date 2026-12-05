import React from 'react';
import { ChevronLeft, ChevronRight, Settings } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatMonthName, getCurrentMonthKey } from '../../utils/formatters';

export const Header: React.FC = () => {
  const { currentMonth, setCurrentMonth, selectedTab, setSelectedTab } = useApp();

  const handlePrevMonth = () => {
    const [year, month] = currentMonth.split('-').map(Number);
    const date = new Date(year, month - 2, 1);
    const newMonth = (date.getMonth() + 1).toString().padStart(2, '0');
    setCurrentMonth(`${date.getFullYear()}-${newMonth}`);
  };

  const handleNextMonth = () => {
    const [year, month] = currentMonth.split('-').map(Number);
    const date = new Date(year, month, 1);
    const newMonth = (date.getMonth() + 1).toString().padStart(2, '0');
    setCurrentMonth(`${date.getFullYear()}-${newMonth}`);
  };

  const isCurrentMonth = currentMonth === getCurrentMonthKey();

  return (
    <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-xl border-b border-gray-100 px-5 py-3.5">
      <div className="max-w-md mx-auto flex items-center justify-between">
        {/* App Title */}
        <button
          type="button"
          onClick={() => setSelectedTab('home')}
          className="text-lg font-bold text-[#111827] tracking-tight"
        >
          Pennywise
        </button>

        {/* Right Controls: Month Switcher & Settings */}
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-[#F3F4F6] rounded-full p-0.5">
            <button
              id="btn-prev-month"
              type="button"
              onClick={handlePrevMonth}
              className="p-1.5 rounded-full text-gray-500 hover:text-[#111827] hover:bg-white transition-colors"
              aria-label="Previous month"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>

            <button
              id="btn-current-month"
              type="button"
              onClick={() => setCurrentMonth(getCurrentMonthKey())}
              className={`px-2.5 py-1 text-xs font-semibold rounded-full transition-colors tabular-nums ${
                isCurrentMonth
                  ? 'text-[#111827]'
                  : 'text-gray-600 hover:text-[#111827]'
              }`}
            >
              {formatMonthName(currentMonth)}
            </button>

            <button
              id="btn-next-month"
              type="button"
              onClick={handleNextMonth}
              className="p-1.5 rounded-full text-gray-500 hover:text-[#111827] hover:bg-white transition-colors"
              aria-label="Next month"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            id="nav-tab-settings"
            type="button"
            aria-label="Settings"
            onClick={() => setSelectedTab('settings')}
            className={`p-2 rounded-full transition-colors ${
              selectedTab === 'settings'
                ? 'bg-[#111827] text-white'
                : 'bg-[#F3F4F6] text-gray-600 hover:text-[#111827]'
            }`}
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
