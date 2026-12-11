import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ArrowDownLeft, Gift, Clock, Loader2 } from 'lucide-react';
import { useDashboardData } from '../hooks/useDashboardData';
import { WithdrawModal } from '../components/dashboard/WithdrawModal';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';

export const Dashboard = () => {
  const { transactions, loading } = useDashboardData();
  const { profile, refreshProfile } = useAuth();
  
  const [showBalance, setShowBalance] = useState(true);
  const [isWithdrawOpen, setIsWithdrawOpen] = useState(false);
  
  // Timer State
  const [timeLeft, setTimeLeft] = useState<string>('Calculating...');
  const [isClaiming, setIsClaiming] = useState(false);
  
  const navigate = useNavigate();

  // Ensure balance is a number and defaults to 4700
  const balance = Number(profile?.balance) || 4700;
  
  // Calculate Total Earnings dynamically (Referrals + Daily Yields)
  const referralEarnings = transactions.filter(t => t.type === 'referral').reduce((a, b) => a + b.amount, 0);
  const dailyEarnings = transactions.filter(t => t.type === 'earning').reduce((a, b) => a + b.amount, 0);
  const totalEarnings = referralEarnings + dailyEarnings;

  // --- 24 HOUR TIMER LOGIC ---
  useEffect(() => {
    if (!profile?.last_earning_claimed_at) return;

    const interval = setInterval(() => {
      const lastClaim = new Date(profile.last_earning_claimed_at!).getTime();
      const nextClaim = lastClaim + (24 * 60 * 60 * 1000); // 24 hours in milliseconds
      const now = new Date().getTime();
      const distance = nextClaim - now;

      if (distance <= 0) {
        setTimeLeft('Ready to claim!');
        clearInterval(interval);
        claimDailyEarning(); // Auto-trigger secure database claim when it hits 0
      } else {
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);
        setTimeLeft(`${hours}h ${minutes}m ${seconds}s`);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [profile?.last_earning_claimed_at]);

  const claimDailyEarning = async () => {
    if (isClaiming) return;
    setIsClaiming(true);
    try {
      // Call the secure database function we created in SQL
      const { data, error } = await supabase.rpc('claim_daily_earning');
      
      if (error) throw error;
      
      if (data === true) {
        // Refresh the UI to show the new 300 RWF balance and reset the timer
        await refreshProfile();
      }
    } catch (err) {
      console.error("Failed to claim daily earning:", err);
    } finally {
      setIsClaiming(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="animate-spin text-brand-dark" size={32} />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <WithdrawModal isOpen={isWithdrawOpen} onClose={() => setIsWithdrawOpen(false)} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* LEFT: Active Balance Card */}
        <div className="bg-app-card rounded-3xl p-6 shadow-card border border-app-border flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-4">
              <span className="bg-app-bg px-3 py-1 rounded-full text-xs font-bold text-app-textMain">RWF</span>
              <button onClick={() => setShowBalance(!showBalance)} className="text-app-textMuted hover:text-app-textMain transition-colors">
                {showBalance ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            <p className="text-sm text-app-textMuted font-medium">Active Balance</p>
            <h2 className="text-4xl font-bold text-app-textMain mt-2 mb-6">
              {showBalance ? `${balance.toLocaleString()} RWF` : '•••••• RWF'}
            </h2>
          </div>
          
          {/* Withdraw Button (Deposit Removed) */}
          <div className="flex">
            <button onClick={() => setIsWithdrawOpen(true)} className="w-full bg-brand-dark text-white py-3 rounded-xl font-semibold hover:bg-opacity-90 transition-all">
              Withdraw
            </button>
          </div>
        </div>

        {/* RIGHT: Rewards & Timer Card */}
        <div className="bg-brand-lime rounded-3xl p-6 shadow-card flex flex-col justify-between relative overflow-hidden">
          {/* Subtle background decoration */}
          <div className="absolute -top-10 -right-10 w-32 h-32 bg-white opacity-20 rounded-full blur-2xl pointer-events-none"></div>

          <div>
            <div className="flex items-center gap-2 text-brand-dark font-bold text-xs uppercase mb-4">
              <Gift size={16} /> OAZIS Priority
            </div>
            
            <p className="text-brand-dark/80 text-sm font-medium">Total Earnings (Referrals + Yield)</p>
            <h2 className="text-3xl font-bold text-brand-dark mt-1">
              {totalEarnings.toLocaleString()} RWF
            </h2>
            
            {/* 24-Hour Live Timer */}
            <div className="mt-5 flex flex-col gap-2 text-brand-dark/90 text-sm bg-white/30 p-3 rounded-xl backdrop-blur-sm">
              <div className="flex items-center gap-2 font-semibold">
                <Clock size={16} className={timeLeft === 'Ready to claim!' ? 'animate-pulse text-brand-dark' : ''} /> 
                <span>
                  {timeLeft === 'Ready to claim!' 
                    ? 'Claiming your 300 RWF...' 
                    : `Next 300 RWF yield in: ${timeLeft}`}
                </span>
              </div>
            </div>
          </div>
          
          {/* Card Footer Breakdown */}
          <div className="mt-6 pt-4 border-t border-brand-dark/10 flex justify-between">
            <div>
              <p className="text-xs text-brand-dark/60 font-medium mb-1">Referral Bonus</p>
              <p className="font-bold text-brand-dark">{referralEarnings.toLocaleString()} RWF</p>
            </div>
            <div>
              <p className="text-xs text-brand-dark/60 font-medium mb-1">Daily Yields</p>
              <p className="font-bold text-brand-dark">{dailyEarnings.toLocaleString()} RWF</p>
            </div>
            <div>
              <p className="text-xs text-brand-dark/60 font-medium mb-1">Principal</p>
              <p className="font-bold text-brand-dark">4,700 RWF</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity Section */}
      <div className="bg-app-card rounded-3xl p-6 shadow-card border border-app-border">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-bold text-lg text-app-textMain">Recent Activity</h3>
          <button 
            onClick={() => navigate('/transactions')} 
            className="text-brand-dark font-semibold text-sm hover:underline"
          >
            View All
          </button>
        </div>
        
        <div className="space-y-4">
          {transactions.length === 0 ? (
            <p className="text-center text-app-textMuted py-6">No recent activity.</p>
          ) : (
            transactions.slice(0, 5).map(tx => (
              <div key={tx.id} className="flex items-center justify-between p-2 hover:bg-app-bg rounded-xl transition-colors">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                    tx.type === 'deposit' ? 'bg-green-100 text-green-600' : 
                    tx.type === 'referral' ? 'bg-blue-100 text-blue-600' :
                    'bg-brand-lime/30 text-brand-dark'
                  }`}>
                    {tx.type === 'deposit' ? <ArrowDownLeft size={20} /> : 
                     tx.type === 'referral' ? <Gift size={20} /> : <Clock size={20} />}
                  </div>
                  <div>
                    <p className="font-semibold text-app-textMain">{tx.description}</p>
                    <p className="text-xs text-app-textMuted">
                      {new Date(tx.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`font-bold ${
                    tx.type === 'withdrawal' ? 'text-app-textMain' : 'text-status-success'
                  }`}>
                    {tx.type === 'withdrawal' ? '-' : '+'}{tx.amount.toLocaleString()} RWF
                  </p>
                  <p className="text-xs text-app-textMuted capitalize">{tx.status}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};