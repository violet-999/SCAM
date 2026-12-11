import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, Users, Sun, Moon, Bell, Settings } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { supabase } from '../../lib/supabase';

export const TopNav = () => {
  const { profile } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const [notifications, setNotifications] = useState<any[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const tabs = [
    { name: 'Overview', path: '/dashboard' },
    { name: 'Earn', path: '/earn' },
    { name: 'Referrals', path: '/referrals' },
    { name: 'Transactions', path: '/transactions' }
  ];

  // Fetch Notifications & Listen for Realtime
  useEffect(() => {
    if (!profile?.id) return;

    const fetchNotifications = async () => {
      const { data } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', profile.id)
        .order('created_at', { ascending: false })
        .limit(10);
      if (data) setNotifications(data);
    };

    fetchNotifications();

    const sub = supabase.channel('notifications')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notifications', filter: `user_id=eq.${profile.id}` }, 
      () => fetchNotifications())
      .subscribe();

    return () => { supabase.removeChannel(sub); };
  }, [profile?.id]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const markAsRead = async () => {
    const unreadIds = notifications.filter(n => !n.is_read).map(n => n.id);
    if (unreadIds.length === 0) return;
    
    await supabase.from('notifications').update({ is_read: true }).in('id', unreadIds);
    setNotifications(notifications.map(n => ({ ...n, is_read: true })));
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;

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
        
        {/* THEME TOGGLE */}
        <button onClick={toggleTheme} className="p-2.5 rounded-full bg-app-card border border-app-border text-app-textMuted hover:text-app-textMain transition-colors">
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {/* NOTIFICATIONS BELL */}
        <div className="relative" ref={dropdownRef}>
          <button 
            onClick={() => { setShowDropdown(!showDropdown); if(!showDropdown) markAsRead(); }} 
            className="relative p-2.5 rounded-full bg-app-card border border-app-border text-app-textMuted hover:text-app-textMain transition-colors"
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="absolute top-0 right-0 w-3 h-3 bg-status-error rounded-full border-2 border-app-card"></span>
            )}
          </button>

          {/* DROPDOWN */}
          {showDropdown && (
            <div className="absolute right-0 mt-2 w-80 bg-app-card border border-app-border rounded-2xl shadow-xl z-50 overflow-hidden">
              <div className="p-4 border-b border-app-border bg-app-bg">
                <h3 className="font-bold text-sm text-app-textMain">Notifications</h3>
              </div>
              <div className="max-h-64 overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="p-4 text-sm text-center text-app-textMuted">No notifications yet.</p>
                ) : (
                  notifications.map(n => (
                    <div key={n.id} className={`p-4 border-b border-app-border last:border-0 ${!n.is_read ? 'bg-brand-lime/10' : ''}`}>
                      <p className="font-semibold text-sm text-app-textMain mb-1">{n.title}</p>
                      <p className="text-xs text-app-textMuted leading-relaxed">{n.message}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* SETTINGS LINK */}
        <Link to="/settings" className="p-2.5 rounded-full bg-app-card border border-app-border text-app-textMuted hover:text-app-textMain transition-colors">
          <Settings size={18} />
        </Link>

        {/* LOGOUT */}
        <button onClick={handleLogout} className="hidden md:flex items-center gap-2 text-red-500 font-semibold text-sm px-3 hover:underline">
          <LogOut size={18} />
        </button>
      </div>
    </div>
  );
};