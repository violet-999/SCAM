import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, Loader2, ArrowRight, Sun, Moon } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useTheme } from '../contexts/ThemeContext';

export const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Normalize the email to prevent "User@email.com" vs "user@email.com" issues
    const normalizedEmail = email.toLowerCase().trim();

    try {
      // 1. Set a 10-second timeout to prevent infinite loading if Supabase is paused
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Connection timed out. Please check if your Supabase project is paused.')), 10000)
      );

      // 2. Attempt Sign In
      const signInPromise = supabase.auth.signInWithPassword({ 
        email: normalizedEmail, 
        password 
      });
      
      const { data, error } = await Promise.race([signInPromise, timeoutPromise]) as any;
      
      if (error) throw error;

      // 3. HARDCODED ADMIN BYPASS
      // If this is the admin email, bypass all database checks and go straight to admin portal.
      if (normalizedEmail === 'imheritier9@gmail.com') {
        navigate('/admin');
        return; // Stop execution here so it doesn't check the profile
      }

      // 4. For normal users, fetch their profile to check payment status
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .single();

      // 5. Route based on their payment status
      if (profile?.payment_status === 'approved') {
        navigate('/dashboard');
      } else {
        navigate('/payment');
      }

    } catch (err: any) {
      console.error("Login Error:", err);
      setError(err.message || 'Failed to log in. Please check your credentials.');
    } finally {
      // THIS IS CRITICAL: Ensures the button ALWAYS stops loading, no matter what happens
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-app-bg relative">
      
      {/* Theme Toggle Button (Top Right) */}
      <button
        onClick={toggleTheme}
        className="absolute top-6 right-6 z-50 p-3 rounded-full bg-app-card border border-app-border text-app-textMain shadow-sm hover:scale-105 transition-all"
        aria-label="Toggle Dark Mode"
      >
        {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
      </button>

      {/* LEFT SIDE - Branding (Hidden on Mobile) */}
      <div className="hidden lg:flex w-1/2 bg-brand-dark p-12 flex-col justify-between relative overflow-hidden">
        {/* Decorative background circles */}
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-brand-lime opacity-10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-brand-lime opacity-10 rounded-full blur-3xl"></div>
        
        <div className="relative z-10">
          <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-brand-lime text-brand-dark flex items-center justify-center text-xl">O</span>
            OAZIS
          </h1>
        </div>

        <div className="relative z-10 max-w-md">
          <h2 className="text-5xl font-bold text-white leading-tight mb-6">
            Your Money.<br />Your Future.
          </h2>
          <p className="text-brand-light text-lg opacity-80">
            Securely manage your savings, track your rewards, and build a better financial future with OAZIS.
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-4 text-sm text-brand-light opacity-60">
          <p>© {new Date().getFullYear()} OAZIS Finance. All rights reserved.</p>
        </div>
      </div>

      {/* RIGHT SIDE - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 md:p-12">
        <div className="w-full max-w-md">
          
          {/* Mobile Logo */}
          <div className="lg:hidden flex justify-center mb-8">
            <h1 className="text-3xl font-bold text-brand-dark dark:text-brand-lime tracking-tight flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl bg-brand-lime text-brand-dark flex items-center justify-center text-xl">O</span>
              OAZIS
            </h1>
          </div>

          <div className="mb-10 text-center lg:text-left">
            <h2 className="text-3xl font-bold text-app-textMain mb-2">Welcome back</h2>
            <p className="text-app-textMuted">Enter your credentials to access your account.</p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl mb-6 text-sm flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-600 flex-shrink-0"></span>
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="flex flex-col gap-5">
            
            {/* Email Field */}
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
                  className="w-full bg-app-card border border-app-border rounded-xl pl-11 pr-4 py-3 text-app-textMain focus:outline-none focus:ring-2 focus:ring-brand-lime focus:border-transparent transition-all"
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-sm font-medium text-app-textMain">Password</label>
                <Link to="/forgot-password" className="text-sm font-medium text-brand-dark dark:text-brand-lime hover:underline">
                  Forgot password?
                </Link>
              </div>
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
                  className="w-full bg-app-card border border-app-border rounded-xl pl-11 pr-12 py-3 text-app-textMain focus:outline-none focus:ring-2 focus:ring-brand-lime focus:border-transparent transition-all"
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

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-brand-dark text-white py-3.5 rounded-xl font-semibold hover:bg-opacity-90 transition-all flex items-center justify-center gap-2 mt-2 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign In
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          {/* Register Link */}
          <p className="text-center text-app-textMuted mt-8">
            Don't have an account?{' '}
            <Link to="/register" className="text-brand-dark dark:text-brand-lime font-semibold hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};