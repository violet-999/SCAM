import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { X, Loader2, ArrowUpRight, AlertCircle, CheckCircle2, XCircle, ShieldCheck } from 'lucide-react';

interface Eligibility {
  eligible: boolean;
  balance: number;
  has_approved_referral: boolean;
  min_withdrawal: number;
  reasons: string[];
}

export const WithdrawModal = ({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) => {
  const { user, profile } = useAuth();
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [eligibility, setEligibility] = useState<Eligibility | null>(null);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    checkEligibility();
  }, [isOpen]);

  const checkEligibility = async () => {
    setChecking(true);
    const { data } = await supabase.rpc('check_withdrawal_eligibility');
    if (data) setEligibility(data as Eligibility);
    setChecking(false);
  };

  if (!isOpen) return null;

  const maxWithdrawable = Math.max(0, Number(profile?.balance ?? 0));

  const handleWithdraw = async () => {
    const numAmount = Number(amount);
    
    if (!eligibility?.eligible) {
      setError('You are not eligible for withdrawal. See reasons above.');
      return;
    }
    
    if (numAmount < (eligibility.min_withdrawal || 1000)) {
      setError(`Minimum withdrawal is ${eligibility.min_withdrawal.toLocaleString()} RWF`);
      return;
    }
    
    if (numAmount > maxWithdrawable) {
      setError('Insufficient withdrawable balance');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const { error } = await supabase.from('transactions').insert({
        user_id: user?.id,
        type: 'withdrawal',
        amount: numAmount,
        status: 'pending',
        description: 'Withdrawal Request'
      });

      if (error) throw error;
      console.log('Withdrawal request submitted for Admin approval.');
      onClose();
      setAmount('');
    } catch (err: any) {
      setError(err.message || 'Failed to submit request.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-app-card w-full max-w-md rounded-3xl p-6 shadow-2xl relative border border-app-border max-h-[90vh] overflow-y-auto">
        <button onClick={onClose} className="absolute top-4 right-4 text-app-textMuted hover:text-app-textMain">
          <X size={20} />
        </button>
        
        <h2 className="text-xl font-bold text-app-textMain mb-4">Withdraw Funds</h2>
        
        <div className="bg-app-bg p-4 rounded-xl mb-4 border border-app-border">
          <p className="text-xs text-app-textMuted font-medium mb-1">Available to Withdraw</p>
          <p className="text-2xl font-bold text-brand-dark">{maxWithdrawable.toLocaleString()} RWF</p>
        </div>

        {/* REDESIGNED ELIGIBILITY BANNER */}
        {checking ? (
          <div className="flex items-center gap-2 text-sm text-app-textMuted mb-4 p-4 bg-app-bg rounded-xl">
            <Loader2 className="animate-spin" size={16} /> Checking eligibility...
          </div>
        ) : eligibility && (
          eligibility.eligible ? (
            <div className="bg-green-50 border border-green-200 rounded-2xl p-4 mb-4">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-11 h-11 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <ShieldCheck size={22} className="text-status-success" />
                </div>
                <div>
                  <p className="font-bold text-status-success text-sm">You are eligible to withdraw</p>
                  <p className="text-xs text-green-700 mt-0.5">All requirements met</p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs text-green-700 bg-white/60 rounded-xl p-2.5">
                <CheckCircle2 size={14} className="flex-shrink-0" />
                <span>You have at least one approved referral</span>
              </div>
            </div>
          ) : (
            <div className="bg-red-50 border border-red-200 rounded-2xl p-4 mb-4">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-11 h-11 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <AlertCircle size={22} className="text-red-600" />
                </div>
                <div>
                  <p className="font-bold text-red-600 text-sm">Not eligible for withdrawal</p>
                  <p className="text-xs text-red-700 mt-0.5">Complete the requirements below</p>
                </div>
              </div>
              <div className="space-y-1.5">
                {eligibility.has_approved_referral ? (
                  <div className="flex items-center gap-2 text-xs text-green-700 bg-white/60 rounded-lg p-2">
                    <CheckCircle2 size={14} className="flex-shrink-0" />
                    <span>You have at least one approved referral</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-xs text-red-600 bg-white/60 rounded-lg p-2">
                    <XCircle size={14} className="flex-shrink-0" />
                    <span>You need at least 1 approved referral to withdraw</span>
                  </div>
                )}
                {eligibility.reasons
                  .filter(r => !r.includes('approved referral'))
                  .map((r, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs text-red-600 bg-white/60 rounded-lg p-2">
                      <XCircle size={14} className="flex-shrink-0" />
                      <span>{r}</span>
                    </div>
                  ))}
              </div>
            </div>
          )
        )}

        {error && <p className="text-red-500 text-sm mb-2 font-semibold">{error}</p>}

        <input
          type="number"
          placeholder={`Enter amount (Min ${eligibility?.min_withdrawal || 1000})`}
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          disabled={!eligibility?.eligible}
          className="w-full bg-app-bg border border-app-border rounded-xl px-4 py-3 mb-4 text-app-textMain focus:outline-none focus:ring-2 focus:ring-brand-lime disabled:opacity-50"
        />

        <button
          onClick={handleWithdraw}
          disabled={loading || !amount || !eligibility?.eligible}
          className="w-full bg-brand-dark text-white py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? <Loader2 className="animate-spin" /> : <><ArrowUpRight size={18} /> Submit Request</>}
        </button>
      </div>
    </div>
  );
};