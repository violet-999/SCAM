import React, { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { X, Loader2, ArrowUpRight } from 'lucide-react';

export const WithdrawModal = ({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) => {
  const { user, profile } = useAuth();
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const maxWithdrawable = (profile?.balance || 4700) - 4700; // Principal locked

  const handleWithdraw = async () => {
    const numAmount = Number(amount);
    if (numAmount < 1000) return setError('Minimum withdrawal is 1,000 RWF');
    if (numAmount > maxWithdrawable) return setError('Insufficient withdrawable balance');

    setLoading(true);
    // Insert pending withdrawal transaction
    const { error } = await supabase.from('transactions').insert({
      user_id: user?.id,
      type: 'withdrawal',
      amount: numAmount,
      status: 'pending',
      description: 'Withdrawal Request'
    });

    if (error) {
      setError(error.message);
    } else {
      alert('Withdrawal request submitted for Admin approval.');
      onClose();
    }
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-app-card w-full max-w-md rounded-3xl p-6 shadow-2xl relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-app-textMuted hover:text-app-textMain">
          <X size={20} />
        </button>
        
        <h2 className="text-xl font-bold text-app-textMain mb-4">Withdraw Funds</h2>
        
        <div className="bg-app-bg p-4 rounded-xl mb-4">
          <p className="text-xs text-app-textMuted">Available to Withdraw</p>
          <p className="text-2xl font-bold text-brand-dark">{maxWithdrawable.toLocaleString()} RWF</p>
        </div>

        {error && <p className="text-red-500 text-sm mb-2">{error}</p>}

        <input
          type="number"
          placeholder="Enter amount (Min 1,000)"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="w-full bg-app-bg border border-app-border rounded-xl px-4 py-3 mb-4 text-app-textMain focus:ring-2 focus:ring-brand-lime"
        />

        <button
          onClick={handleWithdraw}
          disabled={loading || !amount}
          className="w-full bg-brand-dark text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2"
        >
          {loading ? <Loader2 className="animate-spin" /> : <><ArrowUpRight size={18} /> Submit Request</>}
        </button>
      </div>
    </div>
  );
};