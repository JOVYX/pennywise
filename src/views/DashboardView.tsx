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
    <div className="space-y-6 px-4 pt-4 pb-6 max-w-md mx-auto">
      <BackupWarningBanner />
      <BalanceCard />
      <DailyAllowanceCard />
      <MonthlyOverviewCards />
      <ActionableInsightCard />
      <SavingsGoalWidget />
      <UpcomingBillsWidget />
      <RecentTransactionsWidget />
    </div>
  );
};
