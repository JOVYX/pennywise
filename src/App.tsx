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
      <div className="min-h-screen bg-white flex flex-col items-center justify-center text-center p-4">
        <div className="w-11 h-11 rounded-2xl bg-[#111827] flex items-center justify-center text-white font-bold text-lg mb-3">
          ₹
        </div>
        <h2 className="text-sm font-semibold text-[#111827]">Pennywise</h2>
        <p className="text-xs text-gray-500 mt-1">Loading your data...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#111827] flex flex-col selection:bg-emerald-500/15 selection:text-emerald-900">
      {/* Mobile-first Viewport Shell */}
      <div className="w-full max-w-md mx-auto min-h-screen flex flex-col bg-white relative sm:border-x sm:border-gray-200/80 pb-[5rem]">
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
