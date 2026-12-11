import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, Loader2, CheckCircle2 } from 'lucide-react';
import { supabase } from '../lib/supabase';

export const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleResetRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // We use window.location.origin to ensure it works on both localhost and Vercel
      const redirectUrl = `${window.location.origin}/reset-password`;
      console.log("Sending reset link with redirect to:", redirectUrl);

      const { error } = await supabase.auth.resetPasswordForEmail(email.toLowerCase().trim(), {
        redirectTo: redirectUrl,
      });

      if (error) throw error;
      setSuccess(true);
    } catch (err: any) {
      setError(err.message || 'Failed to send reset link.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-app-bg p-4">
      <div className="w-full max-w-md bg-app-card p-8 rounded-3xl shadow-card relative">
        <Link to="/login" className="absolute top-8 left-8 text-app-textMuted hover:text-app-textMain transition-colors flex items-center gap-2 text-sm font-medium">
          <ArrowLeft size={16} /> Back to Login
        </Link>

        <div className="text-center mb-8 mt-6">
          <div className="w-16 h-16 bg-brand-lime rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Mail size={32} className="text-brand-dark" />
          </div>
          <h1 className="text-2xl font-bold text-app-textMain">Forgot Password?</h1>
          <p className="text-app-textMuted text-sm mt-2">
            Enter your email and we'll send you a secure link to reset it.
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl mb-6 text-sm">
            {error}
          </div>
        )}

        {success ? (
          <div className="text-center">
            <div className="bg-green-50 border border-green-200 text-green-700 p-6 rounded-2xl mb-6">
              <CheckCircle2 size={32} className="mx-auto mb-3 text-status-success" />
              <h3 className="font-semibold text-lg mb-1">Check your email</h3>
              <p className="text-sm">We've sent a password reset link to <strong>{email}</strong>.</p>
            </div>
            <p className="text-sm text-app-textMuted">
              Didn't receive it? Check your spam folder or{' '}
              <button onClick={() => setSuccess(false)} className="text-brand-dark font-semibold hover:underline">
                try again
              </button>.
            </p>
          </div>
        ) : (
          <form onSubmit={handleResetRequest} className="flex flex-col gap-5">
            <div>
              <label className="block text-sm font-medium text-app-textMain mb-2">Email Address</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Mail size={18} className="text-app-textMuted" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="you@example.com"
                  className="w-full bg-app-bg border border-app-border rounded-xl pl-11 pr-4 py-3 text-app-textMain focus:outline-none focus:ring-2 focus:ring-brand-lime transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-brand-dark text-white py-3.5 rounded-xl font-semibold hover:bg-opacity-90 transition-all flex items-center justify-center gap-2 mt-2 disabled:opacity-70"
            >
              {loading ? <><Loader2 size={18} className="animate-spin" /> Sending Link...</> : 'Send Reset Link'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};