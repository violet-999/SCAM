import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Search, Bell, Menu, LogOut, Users, Sun, Moon } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { supabase } from '../../lib/supabase';

export const TopNav = () => {
  const { profile } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const tabs = [
    { name: 'Overview', path: '/dashboard' },
    { name: 'Earn', path: '/earn' },
    { name: 'Referrals', path: '/referrals' },
    { name: 'Transactions', path: '/transactions' }
  ];

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  return (
    <div className="flex flex-col md:flex-row items-center justify-between w-full pb-8 border-b border-app-border mb-8 gap-4">
      
      {/* Left: User Profile */}
      <div className="flex items-center gap-4 w-full md:w-auto">
        <div className="w-12 h-12 rounded-full bg-brand-light flex items-center justify-center text-brand-dark font-bold text-lg">
          {profile?.full_name?.charAt(0) || 'U'}
        </div>
        <div>
          <p className="text-sm text-app-textMuted font-medium">Hello,</p>
          <h2 className="text-xl font-bold text-app-textMain">{profile?.full_name || 'User'}</h2>
        </div>
      </div>

      {/* Center: Navigation Tabs */}
      <div className="flex items-center bg-app-bg p-1.5 rounded-full overflow-x-auto w-full md:w-auto">
        {tabs.map((tab) => (
          <Link
            key={tab.name}
            to={tab.path}
            className={`px-5 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap ${
              location.pathname === tab.path 
                ? 'bg-brand-lime text-brand-dark shadow-sm' 
                : 'text-app-textMuted hover:text-app-textMain'
            }`}
          >
            {tab.name}
          </Link>
        ))}
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-3">
        <button onClick={toggleTheme} className="p-2.5 rounded-full bg-app-card border border-app-border text-app-textMuted hover:text-app-textMain transition-colors">
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        
        <Link to="/referrals" className="hidden md:flex items-center gap-2 bg-brand-lime text-brand-dark px-4 py-2.5 rounded-full text-sm font-bold hover:bg-opacity-90 transition-all">
          <Users size={16} /> Refer & Earn
        </Link>

        <button onClick={handleLogout} className="flex items-center gap-2 text-red-500 font-semibold text-sm px-3 hover:underline">
          <LogOut size={18} /> Logout
        </button>
      </div>
    </div>
  );
};