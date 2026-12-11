import React, { createContext, useContext, useEffect, useState } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
export interface Profile {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  payment_status: 'unpaid' | 'pending_approval' | 'approved';
  is_admin: boolean;
  balance?: number; 
  referral_code?: string;
  referred_by?: string;
  last_earning_claimed_at?: string; // ADD THIS
  created_at?: string;
}

// Define the shape of our Profile data
export interface Profile {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  payment_status: 'unpaid' | 'pending_approval' | 'approved';
  is_admin: boolean;
  created_at?: string;
}
// Inside src/contexts/AuthContext.tsx

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  payment_status: 'unpaid' | 'pending_approval' | 'approved';
  is_admin: boolean;
  // ADD THESE TWO LINES:
  balance?: number; 
  referral_code?: string;
  referred_by?: string;
  created_at?: string;
}

interface AuthContextType {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  session: null,
  user: null,
  profile: null,
  loading: true,
  refreshProfile: async () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  // Function to fetch the profile from the database
  const fetchProfile = async (userId: string, userEmail?: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) {
        // If profile doesn't exist yet (Race condition during signup), create it manually
        if (error.code === 'PGRST116') {
          const isAdmin = userEmail === 'imheritier9@gmail.com';
          
          const { data: newProfile, error: insertError } = await supabase
            .from('profiles')
            .insert([{ 
              id: userId, 
              email: userEmail || '', 
              full_name: userEmail?.split('@')[0] || 'New User',
              payment_status: isAdmin ? 'approved' : 'unpaid', 
              is_admin: isAdmin 
            }])
            .select()
            .single();
            
          if (!insertError && newProfile) {
            setProfile(newProfile as Profile);
          } else {
            console.error('Failed to auto-create profile:', insertError);
          }
        } else {
          console.error('Error fetching profile:', error.message);
        }
      } else if (data) {
        // FAILSAFE: Force admin flag for your email to prevent routing to payment
        if (userEmail === 'imheritier9@gmail.com') {
          data.is_admin = true;
          data.payment_status = 'approved'; 
        }
        setProfile(data as Profile);
      }
    } catch (err) {
      console.error('Unexpected error fetching profile:', err);
    } finally {
      // ALWAYS stop loading, no matter what happens
      setLoading(false);
    }
  };

  // Allow components (like the Payment page) to manually trigger a profile refresh
  const refreshProfile = async () => {
    if (user) {
      await fetchProfile(user.id, user.email);
    }
  };

  useEffect(() => {
    // 1. Check for active session on initial load
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      
      if (session?.user) {
        fetchProfile(session.user.id, session.user.email);
      } else {
        setLoading(false);
      }
    });

    // 2. Listen for auth changes (login, logout, email verification)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        
        if (session?.user) {
          await fetchProfile(session.user.id, session.user.email);
        } else {
          setProfile(null);
          setLoading(false);
        }
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  return (
    <AuthContext.Provider value={{ session, user, profile, loading, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};