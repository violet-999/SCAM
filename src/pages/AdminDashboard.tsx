import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Check, X, User, LogOut, Loader2, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const AdminDashboard = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchPendingUsers = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('payment_status', 'pending_approval');
    
    if (error) {
      console.error("Error fetching users:", error);
    } else {
      console.log("Fetched pending users:", data);
      setUsers(data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchPendingUsers();
  }, []);

  const handleApprove = async (userId: string) => {
    await supabase.from('profiles').update({ payment_status: 'approved' }).eq('id', userId);
    fetchPendingUsers();
  };

  const handleReject = async (userId: string) => {
    await supabase.from('profiles').update({ payment_status: 'unpaid' }).eq('id', userId);
    fetchPendingUsers();
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-app-bg p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-brand-dark">OAZIS Admin Portal</h1>
            <p className="text-app-textMuted">Manage user approvals and payments</p>
          </div>
          <div className="flex gap-4">
            <button onClick={fetchPendingUsers} className="flex items-center gap-2 text-brand-dark font-semibold hover:underline">
              <RefreshCw size={18} /> Refresh
            </button>
            <button onClick={handleLogout} className="flex items-center gap-2 text-red-500 font-semibold hover:underline">
              <LogOut size={18} /> Logout
            </button>
          </div>
        </div>
        
        <div className="bg-app-card rounded-3xl p-6 shadow-card">
          <h2 className="text-xl font-semibold mb-6">Pending Approvals</h2>
          
          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="animate-spin text-brand-lime" size={32} />
            </div>
          ) : users.length === 0 ? (
            <p className="text-app-textMuted text-center py-8">No pending approvals right now.</p>
          ) : (
            <div className="flex flex-col gap-4">
              {users.map(user => (
                <div key={user.id} className="flex items-center justify-between bg-app-bg p-4 rounded-xl border border-app-border">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-brand-lime rounded-full flex items-center justify-center">
                      <User size={20} className="text-brand-dark" />
                    </div>
                    <div>
                      <p className="font-semibold text-app-textMain">{user.full_name || 'Unknown Name'}</p>
                      <p className="text-sm text-app-textMuted">{user.email}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => handleApprove(user.id)} className="p-2 bg-status-success text-white rounded-lg hover:bg-opacity-80" title="Approve">
                      <Check size={18} />
                    </button>
                    <button onClick={() => handleReject(user.id)} className="p-2 bg-status-error text-white rounded-lg hover:bg-opacity-80" title="Reject">
                      <X size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};