import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, Loader2, ArrowRight, User, Phone } from 'lucide-react';
import { supabase } from '../lib/supabase';

export const Register: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const urlParams = new URLSearchParams(window.location.search);
      const refCode = urlParams.get('ref');
      let referredBy = null;

      if (refCode) {
        const { data: referrer } = await supabase.from('profiles').select('id').eq('referral_code', refCode).single();
        if (referrer) referredBy = referrer.id;
      }

      const { error } = await supabase.auth.signUp({
        email: email.toLowerCase().trim(),
        password,
        options: {
          data: { full_name: fullName, phone: phone, referred_by: referredBy },
          emailRedirectTo: `${window.location.origin}/verify-email`,
        },
      });

      if (error) throw error;
      alert('Registration successful! Please check your email to verify.');
      navigate('/login');
    } catch (err: any) {
      setError(err.message || 'Failed to register');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-app-bg p-4">
      <div className="w-full max-w-md bg-app-card p-8 rounded-3xl shadow-card border border-app-border">
        <h2 className="text-3xl font-bold text-app-textMain text-center mb-6">Create Account</h2>
        {error && <div className="bg-red-50 text-red-600 p-3 rounded-xl mb-4 text-sm">{error}</div>}
        
        <form onSubmit={handleRegister} className="flex flex-col gap-4">
          <div className="relative">
            <User className="absolute left-4 top-3.5 text-app-textMuted" size={18} />
            <input type="text" placeholder="Full Name" value={fullName} onChange={(e) => setFullName(e.target.value)} required className="w-full bg-app-bg border border-app-border rounded-xl pl-11 pr-4 py-3 text-app-textMain" />
          </div>

          <div className="relative">
            <Mail className="absolute left-4 top-3.5 text-app-textMuted" size={18} />
            <input type="email" placeholder="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full bg-app-bg border border-app-border rounded-xl pl-11 pr-4 py-3 text-app-textMain" />
          </div>

          <div className="relative">
            <Phone className="absolute left-4 top-3.5 text-app-textMuted" size={18} />
            <input type="tel" placeholder="Phone Number" value={phone} onChange={(e) => setPhone(e.target.value)} required className="w-full bg-app-bg border border-app-border rounded-xl pl-11 pr-4 py-3 text-app-textMain" />
          </div>

          {/* PASSWORD FIELD */}
          <div className="relative">
            <Lock className="absolute left-4 top-3.5 text-app-textMuted" size={18} />
            <input 
              type={showPassword ? 'text' : 'password'} 
              placeholder="Password (Min 6 chars)" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              required 
              minLength={6}
              className="w-full bg-app-bg border border-app-border rounded-xl pl-11 pr-12 py-3 text-app-textMain focus:outline-none focus:ring-2 focus:ring-brand-lime" 
            />
            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-3.5 text-app-textMuted">
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          <button type="submit" disabled={loading} className="w-full bg-brand-dark text-white py-3.5 rounded-xl font-bold mt-2 flex justify-center items-center gap-2">
            {loading ? <Loader2 className="animate-spin" /> : <>Sign Up <ArrowRight size={18} /></>}
          </button>
        </form>

        <p className="text-center text-app-textMuted mt-6">
          Already have an account? <Link to="/login" className="text-brand-dark dark:text-brand-lime font-bold">Log in</Link>
        </p>
      </div>
    </div>
  );
};