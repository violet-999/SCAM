import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ArrowDownLeft, Gift, Clock, Loader2, RefreshCw, Users, X, ArrowRight } from 'lucide-react';
import { useDashboardData } from '../hooks/useDashboardData';
import { WithdrawModal } from '../components/dashboard/WithdrawModal';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';

export const Dashboard = () => {
  const { transactions = [], loading, refreshData } = useDashboardData();
  const { profile, refreshProfile } = useAuth();
  
  const [showBalance, setShowBalance] = useState(true);
  const [isWithdrawOpen, setIsWithdrawOpen] = useState(false);
  
  // Popup state
  const [showReferralPopup, setShowReferralPopup] = useState(false);

  // Timer State
  const [timeLeft, setTimeLeft] = useState<string>('Calculating...');
  const [isClaiming, setIsClaiming] = useState(false);
  const hasAutoClaimed = useRef(false);
  
  const navigate = useNavigate();

  const balance = Number(profile?.balance) || 4700;
  
  // Safe calculation with fallback array
  const safeTransactions = Array.isArray(transactions) ? transactions : [];
  const referralEarnings = safeTransactions.filter(t => t.type === 'referral').reduce((a, b) => a + b.amount, 0);
  const dailyEarnings = safeTransactions.filter(t => t.type === 'earning').reduce((a, b) => a + b.amount, 0);
  const totalEarnings = referralEarnings + dailyEarnings;

  // --- POPUP LOGIC ---
  useEffect(() => {
    // Show popup 1 second after load
    const timer = setTimeout(() => {
      setShowReferralPopup(true);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  // --- 24 HOUR TIMER LOGIC ---
  useEffect(() => {
    const lastClaimTime = profile?.last_earning_claimed_at 
      ? new Date(profile.last_earning_claimed_at).getTime() 
      : 0;

    const interval = setInterval(() => {
      const nextClaim = lastClaimTime + (24 * 60 * 60 * 1000);
      const now = new Date().getTime();
      const distance = nextClaim - now;

      if (distance <= 0) {
        setTimeLeft('Ready to claim!');
        clearInterval(interval);
        
        if (!hasAutoClaimed.current) {
          hasAutoClaimed.current = true;
          claimDailyEarning(); 
        }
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
      const { data, error } = await supabase.rpc('claim_daily_earning');
      if (error) throw error;
      
      if (data === true) {
        await refreshProfile();
        await refreshData();
      }
    } catch (err) {
      console.error("Failed to claim daily earning:", err);
    } finally {
      setIsClaiming(false);
    }
  };

  const handleManualRefresh = async () => {
    await refreshProfile();
    await refreshData();
  };

  const handleGoToReferrals = () => {
    setShowReferralPopup(false);
    navigate('/referrals');
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="animate-spin text-brand-dark" size={32} />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-4 sm:space-y-8">
      
      {/* REFERRAL POPUP */}
      {showReferralPopup && (
        <div 
          className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          style={{ zIndex: 9999 }} 
        >
          <div className="bg-app-card w-full max-w-sm rounded-3xl p-6 sm:p-8 shadow-2xl relative text-center">
            <button 
              onClick={() => setShowReferralPopup(false)}
              className="absolute top-4 right-4 text-app-textMuted hover:text-app-textMain transition-colors bg-app-bg p-2 rounded-full"
            >
              <X size={20} />
            </button>
            
            <div className="w-20 h-20 bg-brand-lime rounded-full flex items-center justify-center mx-auto mb-6">
              <Users size={40} className="text-brand-dark" />
            </div>
            
            <h2 className="text-2xl font-bold text-app-textMain mb-2">Earn 850 RWF!</h2>
            <p className="text-app-textMuted text-sm mb-6">
              Invite your friends to join OAZIS. When they sign up and get approved by the Admin, you instantly earn 850 RWF added directly to your balance.
            </p>
            
            <button 
              onClick={handleGoToReferrals}
              className="w-full bg-brand-dark text-white py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-opacity-90 transition-all mb-3"
            >
              Start Referring <ArrowRight size={18} />
            </button>
            
            <button 
              onClick={() => setShowReferralPopup(false)}
              className="w-full bg-app-bg text-app-textMuted py-3 rounded-xl font-semibold text-sm hover:text-app-textMain transition-all"
            >
              Maybe Later
            </button>
          </div>
        </div>
      )}

      {/* HEADER & REFRESH */}
      <div className="flex justify-between items-center mb-2">
        <h1 className="text-xl sm:text-2xl font-bold text-app-textMain">Overview</h1>
        <button 
          onClick={handleManualRefresh} 
          className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-app-textMuted hover:text-brand-dark transition-colors"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      <WithdrawModal isOpen={isWithdrawOpen} onClose={() => setIsWithdrawOpen(false)} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        
        {/* LEFT: Active Balance Card */}
        <div className="bg-app-card rounded-3xl p-5 sm:p-6 shadow-card border border-app-border flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-4">
              <span className="bg-app-bg px-3 py-1 rounded-full text-xs font-bold text-app-textMain">RWF</span>
              <button onClick={() => setShowBalance(!showBalance)} className="text-app-textMuted hover:text-app-textMain transition-colors">
                {showBalance ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            <p className="text-xs sm:text-sm text-app-textMuted font-medium">Active Balance</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-app-textMain mt-2 mb-6">
              {showBalance ? `${balance.toLocaleString()} RWF` : '•••••• RWF'}
            </h2>
          </div>
          
          <div className="flex mt-2">
            <button onClick={() => setIsWithdrawOpen(true)} className="w-full bg-brand-dark text-white py-2.5 sm:py-3 rounded-xl text-sm sm:text-base font-semibold hover:bg-opacity-90 transition-all">
              Withdraw
            </button>
          </div>
        </div>

        {/* RIGHT: Rewards & Timer Card */}
        <div className="bg-brand-lime rounded-3xl p-5 sm:p-6 shadow-card flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -top-10 -right-10 w-32 h-32 bg-white opacity-20 rounded-full blur-2xl pointer-events-none"></div>

          <div>
            <div className="flex items-center gap-2 text-brand-dark font-bold text-xs uppercase mb-3 sm:mb-4">
              <Gift size={16} /> OAZIS Priority
            </div>
            
            <p className="text-brand-dark/80 text-xs sm:text-sm font-medium">Total Earnings (Referrals + Yield)</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-brand-dark mt-1">
              {totalEarnings.toLocaleString()} RWF
            </h2>
            
            {/* 24-Hour Live Timer */}
            <div className="mt-4 flex flex-col gap-2 text-brand-dark/90 text-xs sm:text-sm bg-white/30 p-2.5 sm:p-3 rounded-xl backdrop-blur-sm">
              <div className="flex items-center gap-2 font-semibold">
                <Clock size={16} className={timeLeft === 'Ready to claim!' ? 'animate-pulse text-brand-dark' : ''} /> 
                <span>
                  {isClaiming 
                    ? 'Adding 300 RWF to your balance...' 
                    : timeLeft === 'Ready to claim!' 
                      ? 'Claiming your 300 RWF...' 
                      : `Next 300 RWF yield in: ${timeLeft}`}
                </span>
              </div>
            </div>
          </div>
          
          {/* Card Footer Breakdown */}
          <div className="mt-5 sm:mt-6 pt-4 border-t border-brand-dark/10 flex justify-between">
            <div>
              <p className="text-[10px] sm:text-xs text-brand-dark/60 font-medium mb-1">Referral</p>
              <p className="font-bold text-brand-dark text-sm sm:text-base">{referralEarnings.toLocaleString()} RWF</p>
            </div>
            <div>
              <p className="text-[10px] sm:text-xs text-brand-dark/60 font-medium mb-1">Yields</p>
              <p className="font-bold text-brand-dark text-sm sm:text-base">{dailyEarnings.toLocaleString()} RWF</p>
            </div>
            <div>
              <p className="text-[10px] sm:text-xs text-brand-dark/60 font-medium mb-1">Principal</p>
              <p className="font-bold text-brand-dark text-sm sm:text-base">4,700 RWF</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity Section */}
      <div className="bg-app-card rounded-3xl p-5 sm:p-6 shadow-card border border-app-border">
        <div className="flex justify-between items-center mb-4 sm:mb-6">
          <h3 className="font-bold text-base sm:text-lg text-app-textMain">Recent Activity</h3>
          <button 
            onClick={() => navigate('/transactions')} 
            className="text-brand-dark font-semibold text-xs sm:text-sm hover:underline"
          >
            View All
          </button>
        </div>
        
        <div className="space-y-3 sm:space-y-4">
          {safeTransactions.length === 0 ? (
            <p className="text-center text-app-textMuted text-sm py-6">No recent activity.</p>
          ) : (
            safeTransactions.slice(0, 5).map(tx => (
              <div key={tx.id} className="flex items-center justify-between p-2 hover:bg-app-bg rounded-xl transition-colors">
                <div className="flex items-center gap-3 sm:gap-4">
                  <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center ${
                    tx.type === 'deposit' ? 'bg-green-100 text-green-600' : 
                    tx.type === 'referral' ? 'bg-blue-100 text-blue-600' :
                    'bg-brand-lime/30 text-brand-dark'
                  }`}>
                    {tx.type === 'deposit' ? <ArrowDownLeft size={18} /> : 
                     tx.type === 'referral' ? <Gift size={18} /> : <Clock size={18} />}
                  </div>
                  <div>
                    <p className="font-semibold text-app-textMain text-xs sm:text-sm truncate max-w-[120px] sm:max-w-full">{tx.description}</p>
                    <p className="text-[10px] sm:text-xs text-app-textMuted">
                      {new Date(tx.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`font-bold text-xs sm:text-sm ${
                    tx.type === 'withdrawal' ? 'text-app-textMain' : 'text-status-success'
                  }`}>
                    {tx.type === 'withdrawal' ? '-' : '+'}{tx.amount.toLocaleString()} RWF
                  </p>
                  <p className="text-[10px] sm:text-xs text-app-textMuted capitalize">{tx.status}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};