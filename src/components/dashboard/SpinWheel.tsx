import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { Loader2, Sparkles } from 'lucide-react';

const PRIZES = [
  { label: 'Try Again', value: 'try_again', color: '#E5E7EB', textColor: '#374151' },
  { label: '120 RWF', value: 'prize_120', color: '#B8F279', textColor: '#174D2B' },
  { label: '500 RWF', value: 'prize_500', color: '#FFFFFF', textColor: '#374151' },
  { label: '2,000 RWF', value: 'prize_2000', color: '#174D2B', textColor: '#B8F279' },
  { label: 'Free Spin', value: 'free_spin', color: '#FCD34D', textColor: '#92400E' },
];

export const SpinWheel = ({ onSpinComplete }: { onSpinComplete: () => void }) => {
  const { user, profile, refreshProfile } = useAuth();
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [resultModal, setResultModal] = useState<any>(null);
  const [freeSpins, setFreeSpins] = useState(0);

  // Fetch available free spins from the database
  const fetchFreeSpins = async () => {
    if (!user) return;
    const { count, error } = await supabase
      .from('spin_entitlements')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .eq('status', 'available');
      
    if (!error && count !== null) {
      setFreeSpins(count);
    }
  };

  useEffect(() => {
    fetchFreeSpins();
  }, [user]);

  const spin = async () => {
    if (isSpinning) return;
    setIsSpinning(true);
    setResultModal(null);

    try {
      const idempotencyKey = crypto.randomUUID();
      const { data, error } = await supabase.rpc('process_spin', { idempotency_key: idempotencyKey });

      if (error) throw error;

      // Calculate target rotation based on backend result
      const prizeIndex = PRIZES.findIndex(p => p.value === data.result);
      const degreesPerSlice = 360 / 5;
      const targetAngle = (prizeIndex * degreesPerSlice) + (degreesPerSlice / 2);
      const newRotation = rotation + 1800 + (360 - targetAngle);

      setRotation(newRotation);

      // Wait for CSS animation to finish (4s)
      setTimeout(async () => {
        setIsSpinning(false);
        setResultModal(data);
        await refreshProfile(); // Update global balance
        await fetchFreeSpins(); // Update free spin count
        onSpinComplete(); // Trigger history refresh in parent
      }, 4000);

    } catch (err: any) {
      alert(err.message || 'Spin failed');
      setIsSpinning(false);
    }
  };

  const balance = Number(profile?.balance) || 0;

  return (
    <div className="flex flex-col items-center justify-center p-6 bg-app-card rounded-3xl shadow-card border border-app-border relative overflow-hidden">
      
      {/* Wheel Container */}
      <div className="relative w-72 h-72 sm:w-80 sm:h-80 mb-8 mt-4">
        
        {/* Pointer */}
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-20 w-0 h-0 border-l-[15px] border-l-transparent border-r-[15px] border-r-transparent border-t-[30px] border-t-brand-dark drop-shadow-md"></div>

        {/* Rotating Wheel */}
        <div 
          className="w-full h-full rounded-full border-4 border-brand-dark shadow-xl overflow-hidden relative"
          style={{
            background: `conic-gradient(
              ${PRIZES[0].color} 0deg 72deg, 
              ${PRIZES[1].color} 72deg 144deg, 
              ${PRIZES[2].color} 144deg 216deg, 
              ${PRIZES[3].color} 216deg 288deg, 
              ${PRIZES[4].color} 288deg 360deg
            )`,
            transform: `rotate(${rotation}deg)`,
            transition: isSpinning ? 'transform 4s cubic-bezier(0.25, 0.1, 0.1, 1)' : 'none'
          }}
        >
          {PRIZES.map((prize, i) => {
            const angle = (i * 72) + 36;
            return (
              <div 
                key={prize.value}
                className="absolute inset-0 flex items-center justify-center text-xs sm:text-sm font-bold"
                style={{
                  transform: `rotate(${angle}deg) translateY(-100px)`,
                  color: prize.textColor
                }}
              >
                {prize.label}
              </div>
            );
          })}
        </div>

        {/* Center Button */}
        <button 
          onClick={spin}
          disabled={isSpinning || (balance < 300 && freeSpins === 0)}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-20 h-20 sm:w-24 sm:h-24 bg-brand-dark text-white rounded-full font-bold shadow-xl border-4 border-white flex flex-col items-center justify-center hover:scale-105 transition-all disabled:opacity-50 disabled:scale-100 disabled:cursor-not-allowed"
        >
          {isSpinning ? <Loader2 className="animate-spin" size={24} /> : (
            <>
              <Sparkles size={20} className="mb-1 text-brand-lime" />
              SPIN
            </>
          )}
        </button>
      </div>

      {/* Info Banner */}
      <div className="text-center bg-app-bg px-6 py-3 rounded-full border border-app-border">
        <p className="text-sm text-app-textMuted font-medium">
          {freeSpins > 0 ? (
            <span className="text-brand-dark font-bold">🎉 You have {freeSpins} Free Spin(s)!</span>
          ) : (
            `Entry Fee: 300 RWF (Balance: ${balance.toLocaleString()})`
          )}
        </p>
      </div>

      {/* Result Modal */}
      {resultModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-app-card p-8 rounded-3xl shadow-2xl text-center max-w-sm w-full animate-bounce-in">
            <h2 className="text-2xl font-bold mb-2 text-app-textMain">You Won!</h2>
            {resultModal.result === 'try_again' ? (
              <p className="text-app-textMuted mb-6">Try Again next time.</p>
            ) : resultModal.result === 'free_spin' ? (
              <p className="text-brand-dark font-bold text-xl mb-6">A Free Spin!</p>
            ) : (
              <p className="text-status-success font-bold text-3xl mb-6">+{resultModal.prize_amount.toLocaleString()} RWF</p>
            )}
            <button onClick={() => setResultModal(null)} className="w-full bg-brand-dark text-white py-3 rounded-xl font-bold hover:bg-opacity-90">
              Continue
            </button>
          </div>
        </div>
      )}
    </div>
  );
};