import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Copy, CheckCircle2, Users } from 'lucide-react';

export const Referrals = () => {
  const { profile } = useAuth();
  const [copied, setCopied] = useState(false);

  const referralLink = `https://oazis.dpdns.org/register?ref=${profile?.referral_code || 'OAZ123'}`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-app-card rounded-3xl p-8 shadow-card border border-app-border text-center">
        <div className="w-16 h-16 bg-brand-lime rounded-full flex items-center justify-center mx-auto mb-4">
          <Users size={32} className="text-brand-dark" />
        </div>
        <h1 className="text-2xl font-bold text-app-textMain mb-2">Invite & Earn</h1>
        <p className="text-app-textMuted mb-6">Earn 800 RWF for every friend who joins and gets approved.</p>
        
        <div className="flex flex-col md:flex-row items-center justify-center gap-4 max-w-lg mx-auto">
          <input 
            type="text" 
            readOnly 
            value={referralLink} 
            className="w-full bg-app-bg border border-app-border rounded-xl px-4 py-3 text-app-textMuted text-sm"
          />
          <button 
            onClick={copyToClipboard}
            className="w-full md:w-auto bg-brand-dark text-white px-6 py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-opacity-90"
          >
            {copied ? <CheckCircle2 size={18} /> : <Copy size={18} />} 
            {copied ? 'Copied!' : 'Copy Link'}
          </button>
        </div>
      </div>

      <div className="bg-app-card rounded-3xl p-6 shadow-card border border-app-border">
        <h3 className="font-bold text-lg text-app-textMain mb-4">Your Referral Stats</h3>
        <div className="grid grid-cols-3 gap-4 text-center">
          <div className="bg-app-bg p-4 rounded-xl">
            <p className="text-2xl font-bold text-app-textMain">0</p>
            <p className="text-xs text-app-textMuted font-medium">Total Invited</p>
          </div>
          <div className="bg-app-bg p-4 rounded-xl">
            <p className="text-2xl font-bold text-status-success">0</p>
            <p className="text-xs text-app-textMuted font-medium">Approved</p>
          </div>
          <div className="bg-app-bg p-4 rounded-xl">
            <p className="text-2xl font-bold text-brand-dark">0 RWF</p>
            <p className="text-xs text-app-textMuted font-medium">Earned</p>
          </div>
        </div>
      </div>
    </div>
  );
};