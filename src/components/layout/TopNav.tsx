import { Search, Bell, Menu } from 'lucide-react';
import { UserProfile } from '../../types';

interface TopNavProps {
  user: UserProfile;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export function TopNav({ user, activeTab, setActiveTab }: TopNavProps) {
  const tabs = ['Overview', 'Earn', 'Referrals', 'Transactions'];

  return (
    <div className="flex flex-col md:flex-row items-center justify-between w-full pb-8 border-b border-app-border mb-8 gap-4">
      
      {/* Left: User Profile */}
      <div className="flex items-center gap-4 w-full md:w-auto">
        <div className="w-12 h-12 rounded-full overflow-hidden bg-brand-light flex items-center justify-center text-brand-dark font-bold text-lg">
          {user.firstName[0]}
        </div>
        <div>
          <p className="text-sm text-app-textMuted font-medium">Hello,</p>
          <h2 className="text-xl font-bold text-app-textMain">{user.firstName}</h2>
        </div>
      </div>

      {/* Center: Navigation Tabs */}
      <div className="flex items-center bg-app-bg p-1.5 rounded-full overflow-x-auto w-full md:w-auto no-scrollbar">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-5 py-2 rounded-full text-sm font-medium transition-all duration-200 whitespace-nowrap ${
              activeTab === tab 
                ? 'bg-brand-lime text-brand-dark shadow-sm' 
                : 'text-app-textMuted hover:text-app-textMain'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Right: Actions */}
      <div className="hidden md:flex items-center gap-4">
        <button className="p-2.5 rounded-full bg-white border border-app-border text-app-textMuted hover:text-app-textMain transition-colors">
          <Search size={18} />
        </button>
        <button className="relative p-2.5 rounded-full bg-white border border-app-border text-app-textMuted hover:text-app-textMain transition-colors">
          <Bell size={18} />
          <span className="absolute top-2 right-2 w-2 h-2 bg-status-error rounded-full border-2 border-white"></span>
        </button>
        <button className="p-2.5 rounded-full bg-white border border-app-border text-app-textMuted hover:text-app-textMain transition-colors md:hidden">
          <Menu size={18} />
        </button>
      </div>
    </div>
  );
}