import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Eye, EyeOff, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';

export const ResetPassword: React.FC = () => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isValidSession, setIsValidSession] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // 1. Check if the user is already in a recovery session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        setIsValidSession(true);
      }
    });

    // 2. Listen for the PASSWORD_RECOVERY event (fires when clicking the email link)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      console.log("Auth Event:", event);
      if (event === 'PASSWORD_RECOVERY' || session) {
        setIsValidSession(true);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      setLoading(false);
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      setLoading(false);
      return;
    }

    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      
      setSuccess(true);
      // Redirect to dashboard after 3 seconds
      setTimeout(() => navigate('/dashboard'), 3000);
      
    } catch (err: any) {
      setError(err.message || 'Failed to update password.');
    } finally {
      setLoading(false);
    }
  };

  // If the session hasn't been verified yet, show a loading screen
  if (!isValidSession && !error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-app-bg">
        <div className="text-center">
          <Loader2 className="animate-spin text-brand-dark mx-auto mb-4" size={32} />
          <p className="text-app-textMuted">Verifying your recovery link...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-app-bg p-4">
      <div className="w-full max-w-md bg-app-card p-8 rounded-3xl shadow-card">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-brand-lime rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Lock size={32} className="text-brand-dark" />
          </div>
          <h1 className="text-2xl font-bold text-app-textMain">Set New Password</h1>
          <p className="text-app-textMuted text-sm mt-2">Please enter your new password below.</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl mb-6 text-sm flex items-center gap-2">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {success ? (
          <div className="text-center">
            <div className="bg-green-50 border border-green-200 text-green-700 p-6 rounded-2xl mb-6">
              <CheckCircle2 size={32} className="mx-auto mb-3 text-status-success" />
              <h3 className="font-semibold text-lg mb-1">Password Updated!</h3>
              <p className="text-sm">Redirecting you to the dashboard...</p>
            </div>
            <Loader2 className="animate-spin text-brand-dark mx-auto" />
          </div>
        ) : (
          <form onSubmit={handleUpdatePassword} className="flex flex-col gap-5">
            <div>
              <label className="block text-sm font-medium text-app-textMain mb-2">New Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock size={18} className="text-app-textMuted" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  className="w-full bg-app-bg border border-app-border rounded-xl pl-11 pr-12 py-3 text-app-textMain focus:outline-none focus:ring-2 focus:ring-brand-lime transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-app-textMuted hover:text-app-textMain transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-app-textMain mb-2">Confirm New Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock size={18} className="text-app-textMuted" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  className="w-full bg-app-bg border border-app-border rounded-xl pl-11 pr-12 py-3 text-app-textMain focus:outline-none focus:ring-2 focus:ring-brand-lime transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-brand-dark text-white py-3.5 rounded-xl font-semibold hover:bg-opacity-90 transition-all flex items-center justify-center gap-2 mt-2 disabled:opacity-70"
            >
              {loading ? <><Loader2 size={18} className="animate-spin" /> Updating...</> : 'Update Password'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};