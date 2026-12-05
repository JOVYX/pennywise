import { BackupWarningBanner } from '../components/dashboard/BackupWarningBanner';
import { BalanceCard } from '../components/dashboard/BalanceCard';
import { DailyAllowanceCard } from '../components/dashboard/DailyAllowanceCard';
import { MonthlyOverviewCards } from '../components/dashboard/MonthlyOverviewCards';
import { ActionableInsightCard } from '../components/dashboard/ActionableInsightCard';
import { SavingsGoalWidget } from '../components/dashboard/SavingsGoalWidget';
import { UpcomingBillsWidget } from '../components/dashboard/UpcomingBillsWidget';
import { RecentTransactionsWidget } from '../components/dashboard/RecentTransactionsWidget';

export const DashboardView: React.FC = () => {
  return (
    <div className="divide-y divide-gray-100 dark:divide-white/[0.07] px-5 pb-8 max-w-md mx-auto">
      <BalanceCard />
      <DailyAllowanceCard />
      <MonthlyOverviewCards />
      <BackupWarningBanner />
      <ActionableInsightCard />
      <SavingsGoalWidget />
      <UpcomingBillsWidget />
      <RecentTransactionsWidget />
    </div>
  );
};
