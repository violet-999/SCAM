import React, { useEffect, useState } from 'react';
import { SpinWheel } from '../components/dashboard/SpinWheel';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Loader2 } from 'lucide-react';

export const Earn = () => {
  const { user } = useAuth();
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchHistory = async () => {
    const { data } = await supabase
      .from('spin_games')
      .select('*')
      .eq('user_id', user?.id)
      .order('created_at', { ascending: false })
      .limit(5);
    if (data) setHistory(data);
    setLoading(false);
  };

  useEffect(() => { fetchHistory(); }, [user]);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold text-app-textMain">Spin & Win</h1>
        <p className="text-app-textMuted text-sm">Try your luck to win up to 2,000 RWF!</p>
      </div>

      <SpinWheel onSpinComplete={fetchHistory} />

      {/* History Section */}
      <div className="bg-app-card rounded-3xl p-6 shadow-card border border-app-border">
        <h3 className="font-bold text-lg text-app-textMain mb-4">Recent Spins</h3>
        {loading ? (
          <div className="flex justify-center"><Loader2 className="animate-spin text-brand-dark" /></div>
        ) : history.length === 0 ? (
          <p className="text-center text-app-textMuted text-sm py-4">No spins yet.</p>
        ) : (
          <div className="space-y-3">
            {history.map(spin => (
              <div key={spin.id} className="flex justify-between items-center p-3 bg-app-bg rounded-xl border border-app-border text-sm">
                <div>
                  <p className="font-semibold text-app-textMain capitalize">{spin.result_type.replace('_', ' ')}</p>
                  <p className="text-xs text-app-textMuted">{new Date(spin.created_at).toLocaleString()} ({spin.entry_type})</p>
                </div>
                <span className={`font-bold ${spin.prize_amount > 0 ? 'text-status-success' : 'text-app-textMuted'}`}>
                  {spin.prize_amount > 0 ? `+${spin.prize_amount} RWF` : spin.result_type === 'free_spin' ? 'Free Spin' : 'No Prize'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};