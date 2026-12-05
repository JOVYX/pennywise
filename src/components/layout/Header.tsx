import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Settings, Sun, Moon } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatMonthName, getCurrentMonthKey } from '../../utils/formatters';

export const Header: React.FC = () => {
  const { currentMonth, setCurrentMonth, selectedTab, setSelectedTab, settings, updateSettings } = useApp();
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const checkDark = () => setIsDark(document.documentElement.classList.contains('dark'));
    checkDark();
    const observer = new MutationObserver(checkDark);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, [settings.theme]);

  const handleToggleTheme = () => {
    updateSettings({ theme: isDark ? 'light' : 'dark' });
  };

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
    <header className="sticky top-0 z-30 bg-white/90 dark:bg-[#0D1117]/90 backdrop-blur-xl border-b border-gray-100 dark:border-white/[0.07] px-5 py-3.5 transition-colors">
      <div className="max-w-md mx-auto flex items-center justify-between">
        {/* App Title */}
        <button
          type="button"
          onClick={() => setSelectedTab('home')}
          className="text-lg font-bold text-[#111827] dark:text-white tracking-tight"
        >
          Pennywise
        </button>

        {/* Right Controls: Month Switcher, Theme Toggle & Settings */}
        <div className="flex items-center gap-1.5">
          <div className="flex items-center bg-[#F3F4F6] dark:bg-[#161B22] rounded-full p-0.5">
            <button
              id="btn-prev-month"
              type="button"
              onClick={handlePrevMonth}
              className="p-1.5 rounded-full text-gray-500 dark:text-gray-400 hover:text-[#111827] dark:hover:text-white hover:bg-white dark:hover:bg-[#21262D] transition-colors"
              aria-label="Previous month"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>

            <button
              id="btn-current-month"
              type="button"
              onClick={() => setCurrentMonth(getCurrentMonthKey())}
              className={`px-2 py-1 text-xs font-semibold rounded-full transition-colors tabular-nums ${
                isCurrentMonth
                  ? 'text-[#111827] dark:text-white'
                  : 'text-gray-600 dark:text-gray-400 hover:text-[#111827] dark:hover:text-white'
              }`}
            >
              {formatMonthName(currentMonth)}
            </button>

            <button
              id="btn-next-month"
              type="button"
              onClick={handleNextMonth}
              className="p-1.5 rounded-full text-gray-500 dark:text-gray-400 hover:text-[#111827] dark:hover:text-white hover:bg-white dark:hover:bg-[#21262D] transition-colors"
              aria-label="Next month"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            id="btn-toggle-theme"
            type="button"
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            onClick={handleToggleTheme}
            className="p-2 rounded-full bg-[#F3F4F6] dark:bg-[#161B22] text-gray-600 dark:text-gray-300 hover:text-[#111827] dark:hover:text-white transition-colors"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            id="nav-tab-settings"
            type="button"
            aria-label="Settings"
            onClick={() => setSelectedTab('settings')}
            className={`p-2 rounded-full transition-colors ${
              selectedTab === 'settings'
                ? 'bg-[#111827] dark:bg-white text-white dark:text-[#0D1117]'
                : 'bg-[#F3F4F6] dark:bg-[#161B22] text-gray-600 dark:text-gray-300 hover:text-[#111827] dark:hover:text-white'
            }`}
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
