import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, Loader2, ArrowRight, User, Phone } from 'lucide-react';
import { supabase } from '../lib/supabase';

export const Register: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Extract the ref code from the URL (e.g., ?ref=OAZ123)
  const refCode = searchParams.get('ref');
  const navigate = useNavigate();

  useEffect(() => {
    if (refCode) {
      console.log("Referral code detected in URL:", refCode);
    }
  }, [refCode]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      let referrerId = null;
      
      // 1. If there is a ref code, use the secure RPC to find the referrer's ID
      // This bypasses the RLS policy that blocks logged-out users from reading profiles
      if (refCode) {
        const { data, error: rpcError } = await supabase.rpc('get_referrer_id', { 
          ref_code: refCode 
        });
        
        if (data) {
          referrerId = data;
          console.log("✅ Referrer found! ID:", referrerId);
        } else {
          console.log("❌ Invalid referral code:", refCode);
        }
      }

      // 2. Sign up the user and pass the referred_by UUID
      const { error } = await supabase.auth.signUp({
        email: email.toLowerCase().trim(),
        password,
        options: {
          data: {
            full_name: fullName,
            phone: phone,
            referred_by: referrerId, // Sent to Supabase Trigger
          },
          emailRedirectTo: `${window.location.origin}/verify-email`,
        },
      });

      if (error) throw error;
      
      alert('Registration successful! Please check your email to verify your account.');
      navigate('/login');
      
    } catch (err: any) {
      setError(err.message || 'Failed to register. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-app-bg p-4 sm:p-6">
      <div className="w-full max-w-md bg-app-card p-5 sm:p-8 rounded-3xl shadow-card border border-app-border">
        
        <div className="text-center mb-6 sm:mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-app-textMain mb-1 sm:mb-2">Create Account</h2>
          {refCode ? (
            <p className="text-status-success text-xs sm:text-sm font-semibold">
              🎉 You were invited by a friend!
            </p>
          ) : (
            <p className="text-app-textMuted text-xs sm:text-sm">Join OAZIS and start building your future.</p>
          )}
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-3 py-2.5 sm:px-4 sm:py-3 rounded-xl mb-4 text-xs sm:text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleRegister} className="flex flex-col gap-3 sm:gap-4">
          
          {/* Full Name */}
          <div className="relative flex items-center">
            <User className="absolute left-3.5 sm:left-4 text-app-textMuted" size={16} />
            <input 
              type="text" 
              placeholder="Full Name" 
              value={fullName} 
              onChange={(e) => setFullName(e.target.value)} 
              required 
              className="w-full bg-app-bg border border-app-border rounded-xl pl-10 sm:pl-11 pr-4 py-2.5 sm:py-3 text-sm sm:text-base text-app-textMain focus:outline-none focus:ring-2 focus:ring-brand-lime transition-all" 
            />
          </div>

          {/* Email */}
          <div className="relative flex items-center">
            <Mail className="absolute left-3.5 sm:left-4 text-app-textMuted" size={16} />
            <input 
              type="email" 
              placeholder="Email Address" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              required 
              className="w-full bg-app-bg border border-app-border rounded-xl pl-10 sm:pl-11 pr-4 py-2.5 sm:py-3 text-sm sm:text-base text-app-textMain focus:outline-none focus:ring-2 focus:ring-brand-lime transition-all" 
            />
          </div>

          {/* Phone */}
          <div className="relative flex items-center">
            <Phone className="absolute left-3.5 sm:left-4 text-app-textMuted" size={16} />
            <input 
              type="tel" 
              placeholder="Phone Number" 
              value={phone} 
              onChange={(e) => setPhone(e.target.value)} 
              required 
              className="w-full bg-app-bg border border-app-border rounded-xl pl-10 sm:pl-11 pr-4 py-2.5 sm:py-3 text-sm sm:text-base text-app-textMain focus:outline-none focus:ring-2 focus:ring-brand-lime transition-all" 
            />
          </div>

          {/* Password */}
          <div className="relative flex items-center">
            <Lock className="absolute left-3.5 sm:left-4 text-app-textMuted" size={16} />
            <input 
              type={showPassword ? 'text' : 'password'} 
              placeholder="Password (Min 6 chars)" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              required 
              minLength={6}
              className="w-full bg-app-bg border border-app-border rounded-xl pl-10 sm:pl-11 pr-10 sm:pr-12 py-2.5 sm:py-3 text-sm sm:text-base text-app-textMain focus:outline-none focus:ring-2 focus:ring-brand-lime transition-all" 
            />
            <button 
              type="button" 
              onClick={() => setShowPassword(!showPassword)} 
              className="absolute right-3.5 sm:right-4 text-app-textMuted hover:text-app-textMain transition-colors"
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          {/* Submit Button */}
          <button 
            type="submit" 
            disabled={loading} 
            className="w-full bg-brand-dark text-white py-3 sm:py-3.5 rounded-xl text-sm sm:text-base font-bold mt-2 flex justify-center items-center gap-2 hover:bg-opacity-90 transition-all disabled:opacity-70"
          >
            {loading ? <Loader2 className="animate-spin" size={18} /> : <>Sign Up <ArrowRight size={18} /></>}
          </button>
        </form>

        <p className="text-center text-app-textMuted text-xs sm:text-sm mt-6">
          Already have an account? <Link to="/login" className="text-brand-dark dark:text-brand-lime font-bold hover:underline">Log in</Link>
        </p>
      </div>
    </div>
  );
};