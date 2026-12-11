import { useState } from 'react';
import { TopNav } from '../components/layout/TopNav';
import { BalanceCard } from '../components/dashboard/BalanceCard';
import { RewardsCard } from '../components/dashboard/RewardsCard';
import { SavingsActivity } from '../components/dashboard/SavingsActivity';
import { EarningsOverview } from '../components/dashboard/EarningsOverview';
import { RecentTransactions } from '../components/dashboard/RecentTransactions';

export function Dashboard() {
  const [activeTab, setActiveTab] = useState('Overview');

  const mockUser = {
    firstName: 'Heritier',
    lastName: 'Hakizimana',
    accountNumber: '0293 4920 1029',
  };

  return (
    <div className="w-full">
      <TopNav user={mockUser} activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Grid Layout */}
      <div className="flex flex-col gap-6">
        
        {/* Top Row: Balance & Rewards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <BalanceCard balance={2450000} />
          <RewardsCard rewards={53000} referral={12000} />
        </div>

        {/* Bottom Row: 3 Columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <SavingsActivity current={145000} total={500000} />
          <EarningsOverview />
          <RecentTransactions />
        </div>

      </div>
    </div>
  );
}