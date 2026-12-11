import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

export const Settings = () => {
  const { user, profile, refreshProfile } = useAuth();
  
  const [phone, setPhone] = useState(profile?.phone || '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [phoneLoading, setPhoneLoading] = useState(false);
  const [passLoading, setPassLoading] = useState(false);
  
  const [phoneMsg, setPhoneMsg] = useState({ type: '', text: '' });
  const [passMsg, setPassMsg] = useState({ type: '', text: '' });

  const handleUpdatePhone = async (e: React.FormEvent) => {
    e.preventDefault();
    setPhoneLoading(true);
    setPhoneMsg({ type: '', text: '' });

    const { error } = await supabase.from('profiles').update({ phone }).eq('id', user?.id);
    
    if (error) setPhoneMsg({ type: 'error', text: error.message });
    else {
      setPhoneMsg({ type: 'success', text: 'Phone number updated successfully!' });
      await refreshProfile();
    }
    setPhoneLoading(false);
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) return setPassMsg({ type: 'error', text: 'Passwords do not match.' });
    if (newPassword.length < 6) return setPassMsg({ type: 'error', text: 'Password must be at least 6 characters.' });

    setPassLoading(true);
    setPassMsg({ type: '', text: '' });

    const { error } = await supabase.auth.updateUser({ password: newPassword });
    
    if (error) setPassMsg({ type: 'error', text: error.message });
    else {
      setPassMsg({ type: 'success', text: 'Password updated successfully!' });
      setNewPassword('');
      setConfirmPassword('');
    }
    setPassLoading(false);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-app-textMain">Account Settings</h1>
        <p className="text-app-textMuted text-sm">Manage your personal information and security.</p>
      </div>

      {/* Profile Info */}
      <div className="bg-app-card p-6 rounded-3xl shadow-card border border-app-border">
        <h2 className="text-lg font-bold text-app-textMain mb-4">Profile Information</h2>
        <div className="mb-4">
          <label className="text-xs font-bold text-app-textMuted mb-1 block">Full Name</label>
          <input type="text" value={profile?.full_name || ''} disabled className="w-full bg-app-bg border border-app-border rounded-xl px-4 py-3 text-app-textMuted cursor-not-allowed" />
          <p className="text-[10px] text-app-textMuted mt-1">Name cannot be changed. Contact support.</p>
        </div>
        <div className="mb-4">
          <label className="text-xs font-bold text-app-textMuted mb-1 block">Email</label>
          <input type="email" value={user?.email || ''} disabled className="w-full bg-app-bg border border-app-border rounded-xl px-4 py-3 text-app-textMuted cursor-not-allowed" />
        </div>
        
        <form onSubmit={handleUpdatePhone}>
          <label className="text-xs font-bold text-app-textMuted mb-1 block">Phone Number</label>
          <div className="flex gap-3">
            <input 
              type="tel" 
              value={phone} 
              onChange={(e) => setPhone(e.target.value)} 
              className="flex-1 bg-app-bg border border-app-border rounded-xl px-4 py-3 text-app-textMain focus:ring-2 focus:ring-brand-lime outline-none" 
            />
            <button type="submit" disabled={phoneLoading} className="bg-brand-dark text-white px-6 py-3 rounded-xl font-bold disabled:opacity-50">
              {phoneLoading ? <Loader2 className="animate-spin" size={18} /> : 'Save'}
            </button>
          </div>
          {phoneMsg.text && (
            <p className={`text-xs mt-2 flex items-center gap-1 ${phoneMsg.type === 'error' ? 'text-red-500' : 'text-status-success'}`}>
              {phoneMsg.type === 'error' ? <AlertCircle size={14} /> : <CheckCircle2 size={14} />} {phoneMsg.text}
            </p>
          )}
        </form>
      </div>

      {/* Security */}
      <div className="bg-app-card p-6 rounded-3xl shadow-card border border-app-border">
        <h2 className="text-lg font-bold text-app-textMain mb-4">Change Password</h2>
        <form onSubmit={handleUpdatePassword} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-app-textMuted mb-1 block">New Password</label>
            <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required className="w-full bg-app-bg border border-app-border rounded-xl px-4 py-3 text-app-textMain focus:ring-2 focus:ring-brand-lime outline-none" />
          </div>
          <div>
            <label className="text-xs font-bold text-app-textMuted mb-1 block">Confirm New Password</label>
            <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required className="w-full bg-app-bg border border-app-border rounded-xl px-4 py-3 text-app-textMain focus:ring-2 focus:ring-brand-lime outline-none" />
          </div>
          <button type="submit" disabled={passLoading} className="w-full bg-brand-lime text-brand-dark py-3 rounded-xl font-bold disabled:opacity-50 flex justify-center">
            {passLoading ? <Loader2 className="animate-spin" size={18} /> : 'Update Password'}
          </button>
          {passMsg.text && (
            <p className={`text-xs mt-2 flex items-center gap-1 ${passMsg.type === 'error' ? 'text-red-500' : 'text-status-success'}`}>
              {passMsg.type === 'error' ? <AlertCircle size={14} /> : <CheckCircle2 size={14} />} {passMsg.text}
            </p>
          )}
        </form>
      </div>
    </div>
  );
};