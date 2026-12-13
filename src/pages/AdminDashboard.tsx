import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Check, X, User, LogOut, Loader2, RefreshCw, Edit2, DollarSign, List, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState<'pending' | 'users' | 'withdrawals' | 'transactions'>('pending');
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [pendingUsers, setPendingUsers] = useState<any[]>([]);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  
  // Edit Balance State
  const [editingUser, setEditingUser] = useState<any>(null);
  const [newBalance, setNewBalance] = useState('');
  const [editReason, setEditReason] = useState('');

  const navigate = useNavigate();

  const fetchData = async () => {
    setLoading(true);
    
    // 1. Fetch Pending Approvals
    const { data: pending } = await supabase
      .from('profiles')
      .select('*')
      .eq('payment_status', 'pending_approval');
    if (pending) setPendingUsers(pending);

    // 2. Fetch ONLY Active/Approved Users
    const { data: users } = await supabase
      .from('profiles')
      .select('*')
      .eq('payment_status', 'approved')
      .order('created_at', { ascending: false });
    if (users) setAllUsers(users);

    // 3. Fetch Pending Withdrawals
    const { data: wds } = await supabase
      .from('transactions')
      .select('*, profiles(email, full_name)')
      .eq('type', 'withdrawal')
      .eq('status', 'pending');
    if (wds) setWithdrawals(wds);

    // 4. Fetch Recent Transactions
    const { data: txs } = await supabase
      .from('transactions')
      .select('*, profiles(email)')
      .order('created_at', { ascending: false })
      .limit(50);
    if (txs) setTransactions(txs);

    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const handleApproveUser = async (userId: string, referredBy: string | null) => {
    setLoading(true);
    const { error } = await supabase.rpc('approve_user_and_reward_referrer', { target_user_id: userId });
    
    if (error) {
      console.error('Error: ' + error.message);
    } else {
      if (referredBy) {
        console.log('✅ User approved! 850 RWF has been added to the referrer\'s balance.');
      } else {
        console.log('✅ User approved! (No referrer found, so no bonus was paid).');
      }
      fetchData();
    }
    setLoading(false);
  };

  const handleRejectUser = async (userId: string) => {
    await supabase.from('profiles').update({ payment_status: 'unpaid' }).eq('id', userId);
    fetchData();
  };

  const handleUpdateBalance = async () => {
    if (!editingUser || !newBalance) return;
    const { error } = await supabase.rpc('admin_update_user_balance', {
      target_user_id: editingUser.id,
      new_balance: Number(newBalance),
      reason: editReason || 'Manual Admin Adjustment'
    });
    if (error) console.error(error.message);
    else {
      console.log('Balance updated successfully!');
      setEditingUser(null);
      fetchData();
    }
  };

  const handleProcessWithdrawal = async (txId: string, action: 'approve' | 'reject') => {
    const { error } = await supabase.rpc('admin_process_withdrawal', { target_tx_id: txId, action });
    if (error) console.error(error.message);
    else fetchData();
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  // Search Filter Logic
  const filteredUsers = allUsers.filter(u => {
    const query = searchQuery.toLowerCase();
    return (
      (u.full_name && u.full_name.toLowerCase().includes(query)) ||
      (u.email && u.email.toLowerCase().includes(query)) ||
      (u.phone && u.phone.includes(query)) ||
      (u.referral_code && u.referral_code.toLowerCase().includes(query))
    );
  });

  return (
    <div className="min-h-screen bg-app-bg p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-brand-dark">OAZIS Admin Portal</h1>
            <p className="text-app-textMuted text-sm">Manage users, balances, and withdrawals</p>
          </div>
          <div className="flex gap-4">
            <button onClick={fetchData} className="flex items-center gap-2 text-brand-dark font-semibold text-sm">
              <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Refresh
            </button>
            <button onClick={handleLogout} className="flex items-center gap-2 text-red-500 font-semibold text-sm">
              <LogOut size={16} /> Logout
            </button>
          </div>
        </div>

        {/* Tab Navigation with Dynamic Count Bubbles */}
        <div className="flex overflow-x-auto bg-app-card p-1.5 rounded-full mb-6 shadow-sm border border-app-border">
          {[
            { id: 'pending', label: 'Pending Approvals', icon: User, count: pendingUsers.length },
            { id: 'users', label: 'Active Users', icon: List, count: allUsers.length },
            { id: 'withdrawals', label: 'Withdrawals', icon: DollarSign, count: withdrawals.length },
            { id: 'transactions', label: 'Transactions', icon: List, count: transactions.length }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 min-w-[140px] flex items-center justify-center gap-2 px-4 py-2.5 rounded-full text-sm font-bold transition-all ${
                activeTab === tab.id ? 'bg-brand-lime text-brand-dark shadow-sm' : 'text-app-textMuted hover:text-app-textMain'
              }`}
            >
              <tab.icon size={16} /> {tab.label}
              
              {/* THE DYNAMIC BUBBLE */}
              {tab.count > 0 && (
                <span className={`ml-1 text-[10px] px-2 py-0.5 rounded-full font-bold flex items-center justify-center ${
                  activeTab === tab.id 
                    ? 'bg-brand-dark text-brand-lime' 
                    : 'bg-brand-lime text-brand-dark'
                }`}>
                  {loading ? '...' : tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* TAB 1: PENDING APPROVALS */}
        {activeTab === 'pending' && (
          <div className="bg-app-card rounded-3xl p-6 shadow-card border border-app-border">
            {loading ? <div className="flex justify-center py-8"><Loader2 className="animate-spin text-brand-lime" size={32} /></div> : 
             pendingUsers.length === 0 ? <p className="text-app-textMuted text-center py-8">No pending approvals right now.</p> : (
              <div className="flex flex-col gap-4">
                {pendingUsers.map(user => (
                  <div key={user.id} className="flex flex-col md:flex-row items-start md:items-center justify-between bg-app-bg p-4 rounded-xl border border-app-border gap-4">
                    <div>
                      <p className="font-semibold text-app-textMain">{user.full_name || 'Unknown'}</p>
                      <p className="text-sm text-app-textMuted">{user.email}</p>
                      <p className="text-xs text-app-textMuted mt-1"><strong>Phone:</strong> {user.phone || 'N/A'}</p>
                      
                      <p className={`text-[11px] font-bold mt-2 px-2 py-1 rounded-md inline-block ${
                        user.referred_by ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                      }`}>
                        {user.referred_by ? `Referred by ID: ${user.referred_by.slice(0,8)}...` : 'Direct Signup (No Referrer)'}
                      </p>
                    </div>
                    <div className="flex gap-2 w-full md:w-auto">
                      <button onClick={() => handleApproveUser(user.id, user.referred_by)} className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-2 bg-status-success text-white rounded-lg font-semibold hover:bg-opacity-90">
                        <Check size={16} /> Approve
                      </button>
                      <button onClick={() => handleRejectUser(user.id)} className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-2 bg-status-error text-white rounded-lg font-semibold hover:bg-opacity-90">
                        <X size={16} /> Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: ACTIVE USERS */}
        {activeTab === 'users' && (
          <div className="bg-app-card rounded-3xl p-6 shadow-card border border-app-border">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
              <h2 className="text-lg font-bold text-app-textMain">Confirmed Active Users</h2>
              
              <div className="relative w-full md:w-72">
                <Search className="absolute left-3 top-2.5 text-app-textMuted" size={18} />
                <input 
                  type="text"
                  placeholder="Search name, phone, ref code..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-app-bg border border-app-border rounded-xl pl-10 pr-4 py-2 text-sm text-app-textMain focus:outline-none focus:ring-2 focus:ring-brand-lime"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-app-border text-app-textMuted text-sm">
                    <th className="p-3">Name</th>
                    <th className="p-3">Contact</th>
                    <th className="p-3">Ref Code</th>
                    <th className="p-3">Balance</th>
                    <th className="p-3">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map(u => (
                    <tr key={u.id} className="border-b border-app-border/50 hover:bg-app-bg">
                      <td className="p-3 text-sm font-semibold">{u.full_name || 'N/A'}</td>
                      <td className="p-3 text-xs text-app-textMuted">
                        {u.email}<br/>{u.phone}
                      </td>
                      <td className="p-3 text-xs font-mono bg-app-bg rounded">{u.referral_code || 'N/A'}</td>
                      <td className="p-3 text-sm font-bold text-brand-dark">{Number(u.balance).toLocaleString()} RWF</td>
                      <td className="p-3">
                        <button onClick={() => { setEditingUser(u); setNewBalance(u.balance); }} className="p-2 text-brand-dark hover:bg-brand-lime/20 rounded-lg">
                          <Edit2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredUsers.length === 0 && (
                    <tr><td colSpan={5} className="text-center py-6 text-app-textMuted">No active users found matching "{searchQuery}"</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: WITHDRAWALS */}
        {activeTab === 'withdrawals' && (
          <div className="bg-app-card rounded-3xl p-6 shadow-card border border-app-border">
             {withdrawals.length === 0 ? <p className="text-app-textMuted text-center py-8">No pending withdrawals.</p> : (
              <div className="flex flex-col gap-4">
                {withdrawals.map(wd => (
                  <div key={wd.id} className="flex flex-col md:flex-row items-start md:items-center justify-between bg-app-bg p-4 rounded-xl border border-app-border gap-4">
                    <div>
                      <p className="font-semibold text-app-textMain">{wd.profiles?.full_name || wd.profiles?.email}</p>
                      <p className="text-brand-dark font-bold text-lg">{Number(wd.amount).toLocaleString()} RWF</p>
                      <p className="text-xs text-app-textMuted mt-1">{new Date(wd.created_at).toLocaleString()}</p>
                    </div>
                    <div className="flex gap-2 w-full md:w-auto">
                      <button onClick={() => handleProcessWithdrawal(wd.id, 'approve')} className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-status-success text-white rounded-lg font-semibold">
                        <Check size={16} /> Approve
                      </button>
                      <button onClick={() => handleProcessWithdrawal(wd.id, 'reject')} className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-status-error text-white rounded-lg font-semibold">
                        <X size={16} /> Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: TRANSACTIONS */}
        {activeTab === 'transactions' && (
          <div className="bg-app-card rounded-3xl p-6 shadow-card border border-app-border">
             <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-app-border text-app-textMuted text-sm">
                    <th className="p-3">User</th>
                    <th className="p-3">Type</th>
                    <th className="p-3">Amount</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map(tx => (
                    <tr key={tx.id} className="border-b border-app-border/50 hover:bg-app-bg">
                      <td className="p-3 text-sm">{tx.profiles?.email || 'Unknown'}</td>
                      <td className="p-3 text-sm font-semibold capitalize">{tx.type}</td>
                      <td className="p-3 text-sm font-bold text-brand-dark">{Number(tx.amount).toLocaleString()} RWF</td>
                      <td className="p-3">
                         <span className={`text-xs px-2 py-1 rounded-md font-bold ${
                          tx.status === 'completed' ? 'bg-green-100 text-green-700' : 
                          tx.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
                        }`}>{tx.status}</span>
                      </td>
                      <td className="p-3 text-xs text-app-textMuted">{new Date(tx.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>

      {/* EDIT BALANCE MODAL */}
      {editingUser && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-app-card w-full max-w-md p-6 rounded-3xl shadow-2xl">
            <h3 className="text-xl font-bold text-app-textMain mb-4">Edit Balance</h3>
            <p className="text-sm text-app-textMuted mb-4">User: <strong>{editingUser.email}</strong></p>
            
            <label className="text-xs font-bold text-app-textMuted">New Balance (RWF)</label>
            <input 
              type="number" 
              value={newBalance} 
              onChange={(e) => setNewBalance(e.target.value)}
              className="w-full bg-app-bg border border-app-border p-3 rounded-xl mb-4 mt-1"
            />

            <label className="text-xs font-bold text-app-textMuted">Reason for change (Logged in history)</label>
            <input 
              type="text" 
              placeholder="e.g., Manual deposit by Admin"
              value={editReason} 
              onChange={(e) => setEditReason(e.target.value)}
              className="w-full bg-app-bg border border-app-border p-3 rounded-xl mb-6 mt-1"
            />

            <div className="flex gap-3">
              <button onClick={() => setEditingUser(null)} className="flex-1 py-3 bg-app-bg border border-app-border rounded-xl font-bold">Cancel</button>
              <button onClick={handleUpdateBalance} className="flex-1 py-3 bg-brand-dark text-white rounded-xl font-bold">Save Changes</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};