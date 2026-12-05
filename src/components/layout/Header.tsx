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
    <header className="sticky top-0 z-30 bg-[#0b0f17]/85 backdrop-blur-xl border-b border-white/[0.06] px-4 py-3">
      <div className="max-w-md mx-auto flex items-center justify-between">
        {/* App Title */}
        <button
          type="button"
          onClick={() => setSelectedTab('home')}
          className="text-base font-semibold text-slate-100 tracking-tight hover:text-white transition-colors"
        >
          Pennywise
        </button>

        {/* Right Controls: Month Switcher & Settings */}
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-white/[0.04] border border-white/[0.07] rounded-lg p-0.5">
            <button
              id="btn-prev-month"
              type="button"
              onClick={handlePrevMonth}
              className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors"
              aria-label="Previous month"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>

            <button
              id="btn-current-month"
              type="button"
              onClick={() => setCurrentMonth(getCurrentMonthKey())}
              className={`px-2 py-1 text-xs font-medium rounded-md transition-colors tabular-nums ${
                isCurrentMonth
                  ? 'text-amber-400'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {formatMonthName(currentMonth)}
            </button>

            <button
              id="btn-next-month"
              type="button"
              onClick={handleNextMonth}
              className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors"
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
            className={`p-2 rounded-lg border transition-colors ${
              selectedTab === 'settings'
                ? 'bg-white/[0.08] border-white/[0.12] text-amber-400'
                : 'bg-white/[0.03] border-white/[0.07] text-slate-400 hover:text-white hover:bg-white/[0.06]'
            }`}
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
