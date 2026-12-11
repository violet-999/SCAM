import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

export const VerifyEmail = () => {
  const [verifying, setVerifying] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleEmailVerification = async () => {
      // Supabase automatically parses the URL hash for the token
      const { data, error } = await supabase.auth.getSession();

      if (error) {
        setError(error.message);
        setVerifying(false);
        return;
      }

      if (data.session) {
        // Email verified and user is now logged in
        // Redirect to the mandatory payment page
        navigate('/payment');
      } else {
        setError('Invalid or expired verification link.');
        setVerifying(false);
      }
    };

    handleEmailVerification();
  }, [navigate]);

  if (verifying) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-lg">Verifying your email...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="bg-red-100 text-red-700 p-4 rounded-xl">
        {error || 'Something went wrong.'}
      </div>
    </div>
  );
};