import { useEffect, useState } from 'react';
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
  const { user, profile } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;

      const { data } = await supabase
        .from('transactions')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (data && data.length > 0) {
        setTransactions(data);
      } else {
        // DEMO DATA: Updated to 300 RWF
        setTransactions([
          { id: '1', type: 'deposit', amount: 4700, status: 'completed', description: 'Initial Investment', created_at: new Date().toISOString() },
          { id: '2', type: 'earning', amount: 300, status: 'completed', description: 'Daily Yield', created_at: new Date(Date.now() - 86400000).toISOString() },
        ]);
      }
      setLoading(false);
    };

    fetchData();
  }, [user]);

  return { transactions, loading, profile };
};