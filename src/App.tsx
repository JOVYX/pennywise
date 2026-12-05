import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/layout/Header';
import { BottomNav } from './components/layout/BottomNav';
import { DashboardView } from './views/DashboardView';
import { TransactionsView } from './views/TransactionsView';
import { BudgetsView } from './views/BudgetsView';
import { InsightsView } from './views/InsightsView';
import { SettingsView } from './views/SettingsView';
import { TransactionModal } from './components/transactions/TransactionModal';
import { OnboardingModal } from './components/onboarding/OnboardingModal';
import { BillSplitterModal } from './components/splitter/BillSplitterModal';
import { BankStatementModal } from './components/importer/BankStatementModal';
import { LockScreen } from './components/security/LockScreen';

const AppContent: React.FC = () => {
  const { selectedTab, isLoading } = useApp();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white dark:bg-[#0D1117] flex flex-col items-center justify-center text-center p-4">
        <div className="w-11 h-11 rounded-2xl bg-[#111827] dark:bg-white flex items-center justify-center text-white dark:text-[#0D1117] font-bold text-lg mb-3">
          ₹
        </div>
        <h2 className="text-sm font-semibold text-[#111827] dark:text-white">Pennywise</h2>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Loading your data...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#090C10] text-[#111827] dark:text-gray-100 flex flex-col selection:bg-emerald-500/15 selection:text-emerald-900 dark:selection:text-emerald-200 transition-colors">
      {/* Mobile-first Viewport Shell */}
      <div className="w-full max-w-md mx-auto min-h-screen flex flex-col bg-white dark:bg-[#0D1117] relative sm:border-x sm:border-gray-200/80 dark:sm:border-white/[0.07] pb-[5rem] transition-colors">
        {/* Sticky Header with month switcher */}
        <Header />

        {/* Main Tab Screen */}
        <main className="flex-1 overflow-x-hidden">
          {selectedTab === 'home' && <DashboardView />}
          {selectedTab === 'transactions' && <TransactionsView />}
          {selectedTab === 'budgets' && <BudgetsView />}
          {selectedTab === 'insights' && <InsightsView />}
          {selectedTab === 'settings' && <SettingsView />}
        </main>

        {/* Fixed iOS Bottom Navigation Bar with Floating Add button */}
        <BottomNav />

        {/* Global Modals */}
        <TransactionModal />
        <BillSplitterModal />
        <BankStatementModal />
        <OnboardingModal />
        <LockScreen />
      </div>
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
