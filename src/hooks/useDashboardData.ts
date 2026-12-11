import { useEffect, useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

export interface Transaction {
  id: string;
  type: string;
  amount: number;
  status: string;
  description: string;
  created_at: string;
}

export const useDashboardData = () => {
  const { user, profile, refreshProfile } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  // 1. The function to fetch all data
  const fetchData = useCallback(async () => {
    if (!user) return;

    const { data } = await supabase
      .from('transactions')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (data) setTransactions(data);
    
    // This updates the AuthContext balance
    await refreshProfile();
    setLoading(false);
  }, [user, refreshProfile]);

  // 2. Run on load & set up Realtime Listeners
  useEffect(() => {
    fetchData();

    if (!user) return;

    // Listen for new transactions (Deposits, Rewards, Referrals)
    const txSubscription = supabase
      .channel('public:transactions')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'transactions', filter: `user_id=eq.${user.id}` },
        () => {
          console.log('Realtime: New transaction detected! Updating dashboard...');
          fetchData();
        }
      )
      .subscribe();

    // Listen for profile changes (like balance updates from Admin)
    const profileSubscription = supabase
      .channel('public:profiles')
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'profiles', filter: `id=eq.${user.id}` },
        () => {
          console.log('Realtime: Profile balance updated! Updating dashboard...');
          fetchData();
        }
      )
      .subscribe();

    // Cleanup when user leaves the page
    return () => {
      supabase.removeChannel(txSubscription);
      supabase.removeChannel(profileSubscription);
    };
  }, [user, fetchData]);

  return { transactions, loading, profile, refreshData: fetchData };
};