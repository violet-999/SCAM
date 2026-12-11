import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Copy, CheckCircle2, Users, Loader2, Share2 } from 'lucide-react';

export const Referrals = () => {
  const { profile } = useAuth();
  const [copied, setCopied] = useState(false);
  const [referrals, setReferrals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Generate link, fallback to empty string if code isn't loaded yet
  const referralCode = profile?.referral_code || '';
  const referralLink = referralCode ? `https://oazis.dpdns.org/register?ref=${referralCode}` : '';

  const copyToClipboard = () => {
    if (!referralLink) return;
    
    // Fallback for older browsers/mobile
    try {
      navigator.clipboard.writeText(referralLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy', err);
    }
  };

  const handleShare = async () => {
    if (!referralLink) return;
    
    // Native Mobile Share (WhatsApp, SMS, etc.)
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Join OAZIS',
          text: 'Join me on OAZIS and start earning! Use my link:',
          url: referralLink,
        });
      } catch (err) {
        console.log('Share canceled or failed', err);
      }
    } else {
      // Fallback to copy if share isn't supported
      copyToClipboard();
    }
  };

  useEffect(() => {
    const fetchReferrals = async () => {
      if (!profile?.id) return;
      
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, email, payment_status, created_at')
        .eq('referred_by', profile.id);

      if (data) setReferrals(data);
      setLoading(false);
    };

    fetchReferrals();
  }, [profile?.id]);

  // Calculate stats
  const totalInvited = referrals.length;
  const approvedCount = referrals.filter(r => r.payment_status === 'approved').length;
  const totalEarned = approvedCount * 850;

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="animate-spin text-brand-dark" size={32} />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-4 sm:space-y-6">
      
      {/* Invite Card */}
      <div className="bg-app-card rounded-3xl p-5 sm:p-8 shadow-card border border-app-border text-center">
        <div className="w-12 h-12 sm:w-16 sm:h-16 bg-brand-lime rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4">
          <Users size={24} className="text-brand-dark sm:hidden" />
          <Users size={32} className="text-brand-dark hidden sm:block" />
        </div>
        <h1 className="text-xl sm:text-2xl font-bold text-app-textMain mb-1 sm:mb-2">Invite & Earn</h1>
        <p className="text-xs sm:text-sm text-app-textMuted mb-5 sm:mb-6 px-2">
          Earn 850 RWF for every friend who joins and gets approved by the Admin.
        </p>
        
        {referralLink ? (
          <div className="flex flex-col items-center gap-3 max-w-lg mx-auto">
            <div className="flex flex-col sm:flex-row w-full gap-2 sm:gap-3">
              {/* Read-Only Input with auto-select */}
              <input 
                type="text" 
                readOnly 
                value={referralLink} 
                onClick={(e) => e.currentTarget.select()}
                className="w-full bg-app-bg border border-app-border rounded-xl px-3 sm:px-4 py-2.5 sm:py-3 text-xs sm:text-sm text-app-textMain focus:outline-none focus:ring-2 focus:ring-brand-lime cursor-pointer"
                title="Tap to select all"
              />
              
              <div className="flex gap-2 w-full sm:w-auto">
                <button 
                  onClick={copyToClipboard}
                  className="flex-1 sm:flex-none bg-brand-dark text-white px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 hover:bg-opacity-90 transition-all"
                >
                  {copied ? <CheckCircle2 size={16} /> : <Copy size={16} />} 
                  {copied ? 'Copied!' : 'Copy'}
                </button>

                <button 
                  onClick={handleShare}
                  className="flex-1 sm:flex-none bg-app-bg text-app-textMain border border-app-border px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 hover:bg-gray-50 transition-all"
                >
                  <Share2 size={16} /> Share
                </button>
              </div>
            </div>
            <p className="text-[10px] sm:text-xs text-app-textMuted">
              Code: <span className="font-bold text-brand-dark">{referralCode}</span>
            </p>
          </div>
        ) : (
          <div className="bg-red-50 text-red-600 p-3 rounded-xl text-sm max-w-md mx-auto">
            Generating your referral code... Please refresh the page.
          </div>
        )}
      </div>

      {/* Stats Cards */}
      <div className="bg-app-card rounded-3xl p-5 sm:p-6 shadow-card border border-app-border">
        <h3 className="font-bold text-base sm:text-lg text-app-textMain mb-3 sm:mb-4">Your Referral Stats</h3>
        <div className="grid grid-cols-3 gap-2 sm:gap-4 text-center">
          <div className="bg-app-bg p-3 sm:p-4 rounded-xl">
            <p className="text-lg sm:text-2xl font-bold text-app-textMain">{totalInvited}</p>
            <p className="text-[10px] sm:text-xs text-app-textMuted font-medium">Invited</p>
          </div>
          <div className="bg-app-bg p-3 sm:p-4 rounded-xl">
            <p className="text-lg sm:text-2xl font-bold text-status-success">{approvedCount}</p>
            <p className="text-[10px] sm:text-xs text-app-textMuted font-medium">Approved</p>
          </div>
          <div className="bg-app-bg p-3 sm:p-4 rounded-xl">
            <p className="text-lg sm:text-2xl font-bold text-brand-dark">{totalEarned.toLocaleString()} <span className="text-xs">RWF</span></p>
            <p className="text-[10px] sm:text-xs text-app-textMuted font-medium">Earned</p>
          </div>
        </div>
      </div>
      
      {/* Referred Friends List */}
      <div className="bg-app-card rounded-3xl p-5 sm:p-6 shadow-card border border-app-border">
        <h3 className="font-bold text-base sm:text-lg text-app-textMain mb-3 sm:mb-4">Referred Friends</h3>
        {referrals.length === 0 ? (
          <p className="text-app-textMuted text-sm py-4 text-center">You haven't invited anyone yet.</p>
        ) : (
          <div className="space-y-2 sm:space-y-3">
            {referrals.map(ref => (
              <div key={ref.id} className="flex justify-between items-center p-3 border border-app-border rounded-xl bg-app-bg">
                <div>
                  <p className="font-semibold text-xs sm:text-sm text-app-textMain truncate max-w-[150px] sm:max-w-full">
                    {ref.full_name || ref.email}
                  </p>
                  <p className="text-[10px] sm:text-xs text-app-textMuted">
                    {new Date(ref.created_at).toLocaleDateString()}
                  </p>
                </div>
                <span className={`text-[10px] sm:text-xs font-bold px-2 py-1 rounded-md ${
                  ref.payment_status === 'approved' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                }`}>
                  {ref.payment_status === 'approved' ? 'Approved' : 'Pending'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};