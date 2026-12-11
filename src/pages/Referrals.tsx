import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Copy, CheckCircle2, Users, Loader2 } from 'lucide-react';

export const Referrals = () => {
  const { profile } = useAuth();
  const [copied, setCopied] = useState(false);
  const [referrals, setReferrals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Generate link using the profile code
  const referralLink = `https://oazis.dpdns.org/register?ref=${profile?.referral_code || ''}`;

  const copyToClipboard = () => {
    if (!profile?.referral_code) return;
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  useEffect(() => {
    const fetchReferrals = async () => {
      // CRITICAL FIX: Wait until profile is loaded before fetching
      if (!profile?.id) return;
      
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, email, payment_status, created_at')
        .eq('referred_by', profile.id); // Find everyone referred by this user

      if (error) {
        console.error("Error fetching referrals:", error);
      } else if (data) {
        setReferrals(data);
      }
      setLoading(false);
    };

    fetchReferrals();
  }, [profile?.id]); // Re-run whenever the profile ID becomes available

  // Calculate stats
  const totalInvited = referrals.length;
  const approvedCount = referrals.filter(r => r.payment_status === 'approved').length;
  const totalEarned = approvedCount * 850;

  if (loading) return <div className="p-10 text-center"><Loader2 className="animate-spin mx-auto text-brand-dark" size={32} /></div>;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {/* Header Card */}
      <div className="bg-app-card rounded-3xl p-8 shadow-card border border-app-border text-center">
        <div className="w-16 h-16 bg-brand-lime rounded-full flex items-center justify-center mx-auto mb-4">
          <Users size={32} className="text-brand-dark" />
        </div>
        <h1 className="text-2xl font-bold text-app-textMain mb-2">Invite & Earn</h1>
        <p className="text-app-textMuted mb-6">Earn 850 RWF for every friend who joins and gets approved.</p>
        
        <div className="flex flex-col md:flex-row items-center justify-center gap-4 max-w-lg mx-auto">
          <input 
            type="text" 
            readOnly 
            value={referralLink} 
            className="w-full bg-app-bg border border-app-border rounded-xl px-4 py-3 text-app-textMuted text-sm focus:outline-none"
          />
          <button 
            onClick={copyToClipboard}
            className="w-full md:w-auto bg-brand-dark text-white px-6 py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-opacity-90 transition-all"
          >
            {copied ? <CheckCircle2 size={18} /> : <Copy size={18} />} 
            {copied ? 'Copied!' : 'Copy Link'}
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="bg-app-card rounded-3xl p-6 shadow-card border border-app-border">
        <h3 className="font-bold text-lg text-app-textMain mb-4">Your Referral Stats</h3>
        <div className="grid grid-cols-3 gap-4 text-center">
          <div className="bg-app-bg p-4 rounded-xl">
            <p className="text-2xl font-bold text-app-textMain">{totalInvited}</p>
            <p className="text-xs text-app-textMuted font-medium">Total Invited</p>
          </div>
          <div className="bg-app-bg p-4 rounded-xl">
            <p className="text-2xl font-bold text-status-success">{approvedCount}</p>
            <p className="text-xs text-app-textMuted font-medium">Approved</p>
          </div>
          <div className="bg-app-bg p-4 rounded-xl">
            <p className="text-2xl font-bold text-brand-dark">{totalEarned.toLocaleString()} RWF</p>
            <p className="text-xs text-app-textMuted font-medium">Earned</p>
          </div>
        </div>
      </div>
      
      {/* Referred Friends List */}
      <div className="bg-app-card rounded-3xl p-6 shadow-card border border-app-border">
        <h3 className="font-bold text-lg text-app-textMain mb-4">Referred Friends</h3>
        {referrals.length === 0 ? (
          <p className="text-app-textMuted text-sm py-4">You haven't invited anyone yet.</p>
        ) : (
          <div className="space-y-3">
            {referrals.map(ref => (
              <div key={ref.id} className="flex justify-between items-center p-3 border border-app-border rounded-xl bg-app-bg">
                <div>
                  <p className="font-semibold text-sm text-app-textMain">{ref.full_name || ref.email}</p>
                  <p className="text-xs text-app-textMuted">{new Date(ref.created_at).toLocaleDateString()}</p>
                </div>
                <span className={`text-xs font-bold px-3 py-1 rounded-md ${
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