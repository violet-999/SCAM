import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { ShieldCheck, CheckCircle2, Loader2, LogOut, Phone, MessageCircle } from 'lucide-react';

export const Payment: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user, profile, refreshProfile } = useAuth();
  const navigate = useNavigate();

  const handleFinish = async () => {
    if (!user) return;
    setLoading(true);
    setError(null);

    try {
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ payment_status: 'pending_approval' })
        .eq('id', user.id);

      if (updateError) throw updateError;
      await refreshProfile();
      
    } catch (err: any) {
      setError(err.message || 'Failed to send request. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  if (profile?.payment_status === 'pending_approval') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-app-bg p-4">
        <div className="max-w-md w-full bg-app-card p-8 rounded-3xl shadow-card text-center">
          <Loader2 size={48} className="text-brand-lime animate-spin mx-auto mb-6" />
          <h2 className="text-2xl font-bold mb-2">Verification Pending</h2>
          <p className="text-app-textMuted mb-6">
            Your request has been sent to the Admin. They are verifying your payment.
          </p>
          <div className="flex flex-col gap-3">
            <button onClick={() => refreshProfile()} className="text-brand-dark font-semibold underline">
              Check Status Again
            </button>

            {/* WHATSAPP HELP LINE BUTTON */}
            <a 
              href="https://wa.me/250730099999?s=p" 
              target="_blank" 
              rel="noreferrer"
              className="w-full bg-[#25D366] text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-opacity-90 transition-all text-sm"
            >
              <MessageCircle size={18} /> WhatsApp Help Line
            </a>

            <button onClick={handleLogout} className="text-red-500 font-medium text-sm flex items-center justify-center gap-2 mt-4 hover:underline">
              <LogOut size={16} /> Back to Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  const ussdCode = "*182*1*2*0730099999*4700%23";

  return (
    <div className="min-h-screen flex items-center justify-center bg-app-bg p-4 sm:p-6">
      <div className="max-w-md w-full bg-app-card p-5 sm:p-8 rounded-3xl shadow-card relative">
        <div className="text-center mb-6 sm:mb-8">
          <div className="w-16 h-16 bg-brand-lime rounded-full flex items-center justify-center mx-auto mb-4">
            <ShieldCheck size={32} className="text-brand-dark" />
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-app-textMain">Activate OAZIS Account</h1>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl mb-4 text-sm">
            {error}
          </div>
        )}

        <div className="bg-brand-light/30 border border-brand-lime p-4 sm:p-5 rounded-2xl mb-6 text-center">
          <p className="text-sm font-medium text-brand-dark mb-3">
            To pay 4,700 RWF, dial this USSD code on your MTN phone:
          </p>
          
          <div className="bg-white/50 p-3 rounded-xl mb-4 border border-brand-lime/30">
            <div className="text-sm sm:text-lg font-bold font-mono text-brand-dark tracking-tight sm:tracking-wider mb-2 break-all leading-tight">
              *182*1*2*0730099999*4700#
            </div>
            <p className="text-xs font-semibold text-brand-dark/80">
              registered on Jian Chen
            </p>
          </div>

          <a 
            href={`tel:${ussdCode}`} 
            className="w-full bg-brand-lime text-brand-dark py-3 rounded-xl font-bold flex items-center justify-center gap-2 mb-4 hover:bg-opacity-80 transition-all text-sm sm:text-base"
          >
            <Phone size={18} /> Dial USSD Now
          </a>

          {/* WHATSAPP HELP LINE BUTTON */}
          <a 
            href="https://wa.me/250730099999?s=p" 
            target="_blank" 
            rel="noreferrer"
            className="w-full bg-[#25D366] text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-opacity-90 transition-all text-sm"
          >
            <MessageCircle size={18} /> WhatsApp Help Line
          </a>
        </div>

        <button 
          onClick={handleFinish} 
          disabled={loading} 
          className="w-full bg-brand-dark text-white py-3.5 sm:py-4 rounded-xl text-sm sm:text-base font-bold flex items-center justify-center gap-2 hover:bg-opacity-90 transition-all disabled:opacity-50"
        >
          {loading ? <Loader2 className="animate-spin" size={18} /> : <CheckCircle2 size={18} />} 
          I Have Finished Paying
        </button>

        <div className="mt-6 text-center border-t border-app-border pt-4">
          <button 
            onClick={handleLogout} 
            className="text-app-textMuted hover:text-red-500 text-xs sm:text-sm font-medium flex items-center justify-center gap-2 w-full transition-colors"
          >
            <LogOut size={16} /> Back to Login
          </button>
        </div>
      </div>
    </div>
  );
};