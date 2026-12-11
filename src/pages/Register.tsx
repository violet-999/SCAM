import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import { PhoneInput } from '../components/auth/PhoneInput';
import { useAuth } from '../contexts/AuthContext';

export const Register = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth(); // Use this to redirect if already logged in

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!acceptedTerms) {
      setError('You must accept the Terms and Conditions to proceed.');
      return;
    }
    setLoading(true);
    setError(null);
    // Inside src/pages/Register.tsx

const handleRegister = async (e: React.FormEvent) => {
  e.preventDefault();
  
  // 1. Get the ref code from the URL
  const urlParams = new URLSearchParams(window.location.search);
  const refCode = urlParams.get('ref');

  // 2. Find the referrer's ID if a code exists
  let referredBy = null;
  if (refCode) {
    const { data: referrer } = await supabase
      .from('profiles')
      .select('id')
      .eq('referral_code', refCode)
      .single();
    if (referrer) referredBy = referrer.id;
  }
  // Inside src/pages/Register.tsx

const handleRegister = async (e: React.FormEvent) => {
  e.preventDefault();
  setLoading(true);
  setError(null);

  try {
    // 1. Get the ref code from the URL (e.g., ?ref=OAZ123)
    const urlParams = new URLSearchParams(window.location.search);
    const refCode = urlParams.get('ref');
    
    let referredBy = null;
    if (refCode) {
      // 2. Find the UUID of the person who owns this code
      const { data: referrer } = await supabase
        .from('profiles')
        .select('id')
        .eq('referral_code', refCode)
        .single();
        
      if (referrer) referredBy = referrer.id;
    }

    // 3. Sign up user and pass the referred_by ID in the metadata
    const { data, error } = await supabase.auth.signUp({
      email: email.toLowerCase().trim(),
      password,
      options: {
        data: {
          full_name: fullName,
          phone: phone,
          referred_by: referredBy, // <--- CRITICAL
        },
        emailRedirectTo: `${window.location.origin}/verify-email`,
      },
    });

    if (error) throw error;
    alert('Registration successful! Please check your email to verify your account.');
    
  } catch (err: any) {
    setError(err.message || 'Failed to register.');
  } finally {
    setLoading(false);
  }
};

  // 3. Sign up user with metadata
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
        phone: phone,
        referred_by: referredBy // <-- PASS REFERRER HERE
      }
    }
  });
  // ... rest of your registration logic
};

    // 1. Sign up the user with Supabase
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        // We pass custom data to be stored in the user's metadata
        data: {
          full_name: fullName,
          phone: phone,
        },
        // This is the URL the user will be redirected to after clicking the email link
        emailRedirectTo: `${window.location.origin}/verify-email`,
      },
    });

    if (error) {
      setError(error.message);
    } else {
      // 2. You would ideally also insert this data into a 'profiles' table here
      // (Requires a database trigger or a separate client-side insert)
      alert('Registration successful! Please check your email to verify your account.');
    }
    setLoading(false);
  };
  

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-app-card p-8 rounded-3xl shadow-card">
        <h1 className="text-3xl font-bold mb-2">Create an Account</h1>
        <p className="text-app-textMuted mb-8">Join OASIS and secure your future.</p>

        {error && <div className="bg-red-100 text-red-700 p-3 rounded-lg mb-4">{error}</div>}

        <form onSubmit={handleRegister} className="flex flex-col gap-4">
          <input
            type="text"
            placeholder="Full Name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
            className="w-full bg-app-bg border border-app-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-brand-lime"
          />
          <input
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full bg-app-bg border border-app-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-brand-lime"
          />
          <PhoneInput value={phone} onChange={setPhone} />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full bg-app-bg border border-app-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-brand-lime"
          />

          <label className="flex items-center gap-2 text-sm text-app-textMuted cursor-pointer">
            <input
              type="checkbox"
              checked={acceptedTerms}
              onChange={(e) => setAcceptedTerms(e.target.checked)}
              className="w-4 h-4 rounded text-brand-dark focus:ring-brand-lime"
            />
            I agree to the <a href="/terms" className="text-brand-dark underline">Terms and Conditions</a>
          </label>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-brand-dark text-white py-3 rounded-xl font-medium hover:bg-opacity-90 transition-all mt-4"
          >
            {loading ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>
      </div>
    </div>
  );
};