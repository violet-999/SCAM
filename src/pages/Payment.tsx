import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';

export const Payment = () => {
  const [momoNumber, setMomoNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();
  const INVESTMENT_AMOUNT = 4700;

  const handlePayment = async () => {
    setLoading(true);
    // --- MTN MOMO INTEGRATION ---
    // This is where you will call your backend Edge Function to initiate the payment
    // We will implement this once you provide the MTN API details
    console.log(`Initiating payment of ${INVESTMENT_AMOUNT} RWF for ${momoNumber}`);
    
    // For now, we simulate a successful payment after 2 seconds
    setTimeout(async () => {
      // In the real app, this update would be handled by a webhook/callback from MTN
      // to update the user's profile in the database
      alert('Payment simulated as successful! (MTN API pending)');
      
      // Navigate the user to the dashboard
      navigate('/dashboard');
      setLoading(false);
    }, 2000);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-app-bg">
      <div className="w-full max-w-md bg-app-card p-8 rounded-3xl shadow-card text-center">
        <div className="w-16 h-16 bg-brand-lime rounded-full flex items-center justify-center mx-auto mb-6">
          <span className="text-2xl">💸</span>
        </div>
        <h1 className="text-2xl font-bold mb-2">Activate Your Account</h1>
        <p className="text-app-textMuted mb-6">
          To access your OASIS dashboard, please complete your mandatory initial investment.
        </p>

        <div className="bg-app-bg p-6 rounded-xl mb-6">
          <p className="text-sm text-app-textMuted mb-1">Investment Amount</p>
          <p className="text-3xl font-bold text-brand-dark">{INVESTMENT_AMOUNT.toLocaleString()} RWF</p>
        </div>

        <div className="flex flex-col gap-4 mb-6">
          <input
            type="tel"
            placeholder="MTN Mobile Money Number"
            value={momoNumber}
            onChange={(e) => setMomoNumber(e.target.value)}
            className="w-full bg-app-bg border border-app-border rounded-xl px-4 py-3 text-center focus:outline-none focus:ring-2 focus:ring-brand-lime"
          />
          <button
            onClick={handlePayment}
            disabled={loading || !momoNumber}
            className="w-full bg-brand-dark text-white py-3 rounded-xl font-medium hover:bg-opacity-90 transition-all"
          >
            {loading ? 'Processing...' : `Pay ${INVESTMENT_AMOUNT.toLocaleString()} RWF`}
          </button>
        </div>
        
        <p className="text-xs text-app-textMuted">
          A payment prompt will be sent to your phone. Please enter your PIN to confirm.
        </p>
      </div>
    </div>
  );
};