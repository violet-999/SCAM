import React, { useEffect, useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useNavigate } from 'react-router-dom';
import {
  Check, X, User, LogOut, Loader2, RefreshCw, Edit2, DollarSign, List, Search,
  FileText, Gift, MessageSquare, Users, Send, Eye, Trash2, Plus, Pause, Play,
  TrendingUp, BarChart3, Clock, AlertCircle, Download, MessageCircle
} from 'lucide-react';

type TabId = 'overview' | 'pending' | 'users' | 'withdrawals' | 'surveys' | 'referrals' | 'rewards' | 'messaging' | 'transactions';

const TABS: { id: TabId; label: string; icon: any }[] = [
  { id: 'overview', label: 'Overview', icon: TrendingUp },
  { id: 'pending', label: 'New Users', icon: User },
  { id: 'users', label: 'Active Users', icon: Users },
  { id: 'withdrawals', label: 'Withdrawals', icon: DollarSign },
  { id: 'surveys', label: 'Surveys', icon: FileText },
  { id: 'referrals', label: 'Referrals', icon: Gift },
  { id: 'rewards', label: 'Rewards', icon: BarChart3 },
  { id: 'messaging', label: 'Messaging', icon: MessageSquare },
  { id: 'transactions', label: 'Transactions', icon: List },
];

const downloadCSV = (data: any[], filename: string) => {
  if (!data.length) return;
  const headers = Object.keys(data[0]);
  const csv = [
    headers.join(','),
    ...data.map(row => headers.map(h => {
      const val = row[h];
      const str = typeof val === 'object' ? JSON.stringify(val) : String(val ?? '');
      return `"${str.replace(/"/g, '""')}"`;
    }).join(','))
  ].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

// ============================================================
// MAIN
// ============================================================
export const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const navigate = useNavigate();
  const handleLogout = async () => { await supabase.auth.signOut(); navigate('/login'); };

  return (
    <div className="min-h-screen bg-app-bg p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-brand-dark flex items-center justify-center text-white font-bold text-xl">C</div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-brand-dark">Admin Portal</h1>
              <p className="text-sm text-app-textMuted">Welcome, Chen</p>
            </div>
          </div>
          <button onClick={handleLogout} className="flex items-center gap-2 text-red-500 font-semibold text-sm">
            <LogOut size={16} /> Logout
          </button>
        </div>

        <div className="flex overflow-x-auto bg-app-card p-1.5 rounded-full mb-6 shadow-sm border border-app-border gap-1">
          {TABS.map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-full text-sm font-bold transition-all whitespace-nowrap ${
                activeTab === tab.id ? 'bg-brand-lime text-brand-dark shadow-sm' : 'text-app-textMuted hover:text-app-textMain'
              }`}>
              <tab.icon size={16} /> {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'overview' && <OverviewSection />}
        {activeTab === 'pending' && <PendingSection />}
        {activeTab === 'users' && <ActiveUsersSection />}
        {activeTab === 'withdrawals' && <WithdrawalsSection />}
        {activeTab === 'surveys' && <SurveysSection />}
        {activeTab === 'referrals' && <ReferralsSection />}
        {activeTab === 'rewards' && <RewardsSection />}
        {activeTab === 'messaging' && <MessagingSection />}
        {activeTab === 'transactions' && <TransactionsSection />}
      </div>
    </div>
  );
};

// ============================================================
// SHARED: ERROR BANNER
// ============================================================
const ErrorBanner = ({ msg }: { msg: string | null }) => {
  if (!msg) return null;
  return (
    <div className="bg-red-50 border border-red-200 text-red-600 p-3 rounded-xl mb-4 text-xs flex items-start gap-2">
      <AlertCircle size={14} className="flex-shrink-0 mt-0.5" />
      <span>{msg}</span>
    </div>
  );
};

// ============================================================
// OVERVIEW (WITH REALTIME AUTO-REFRESH)
// ============================================================
const OverviewSection = () => {
  const [stats, setStats] = useState<any>(null);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');
  const [err, setErr] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchData = useCallback(async () => {
    try {
      const { data: s, error: sErr } = await supabase.rpc('admin_overview_stats');
      if (sErr) throw sErr;
      setStats(s);

      const { data: txs, error: tErr } = await supabase
        .from('transactions').select('*')
        .order('created_at', { ascending: false }).limit(200);
      if (tErr) throw tErr;

      const userIds = new Set<string>();
      (txs || []).forEach(t => { if (t.user_id) userIds.add(t.user_id); });

      const { data: profiles } = await supabase
        .from('profiles').select('id, email, full_name')
        .in('id', Array.from(userIds));

      const map = new Map((profiles || []).map(p => [p.id, p]));
      setTransactions((txs || []).map(t => ({ ...t, profiles: map.get(t.user_id) })));
      setLastUpdated(new Date());
      setErr(null);
    } catch (e: any) {
      setErr(e.message || 'Failed to load overview');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();

    // Realtime: refresh instantly when money moves
    const sub = supabase.channel('admin-overview')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'transactions' }, () => fetchData())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, () => fetchData())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'referrals' }, () => fetchData())
      .subscribe();

    // Fallback polling every 10 seconds
    const interval = setInterval(fetchData, 10000);

    return () => {
      supabase.removeChannel(sub);
      clearInterval(interval);
    };
  }, [fetchData]);

  const filtered = filter === 'all' ? transactions : transactions.filter(t => t.type === filter);
  const fmt = (n: any) => Number(n || 0).toLocaleString();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-app-textMain">Financial Overview</h2>
          {lastUpdated && (
            <p className="text-[10px] text-app-textMuted mt-1">
              Live • Last updated {lastUpdated.toLocaleTimeString()}
            </p>
          )}
        </div>
        <button onClick={fetchData} className="flex items-center gap-2 text-brand-dark font-semibold text-sm">
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      <ErrorBanner msg={err} />

      {loading || !stats ? (
        <div className="flex justify-center py-12"><Loader2 className="animate-spin text-brand-dark" size={32} /></div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <StatCard label="Total Deposited" value={`${fmt(stats.total_deposited)} RWF`} icon={DollarSign} color="green" />
            <StatCard label="Total Withdrawn" value={`${fmt(stats.total_withdrawn)} RWF`} icon={DollarSign} color="red" />
            <StatCard label="Platform Cash" value={`${fmt(stats.platform_cash)} RWF`} icon={BarChart3} color="brand" />
            <StatCard label="User Liabilities" value={`${fmt(stats.total_user_balance)} RWF`} icon={AlertCircle} color="orange" />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <StatCard label="Pending Withdrawals" value={`${stats.pending_withdrawals_count} (${fmt(stats.pending_withdrawals_amount)} RWF)`} icon={Clock} color="orange" />
            <StatCard label="Successful Transactions" value={fmt(stats.successful_transactions)} icon={Check} color="green" />
            <StatCard label="Registered Users" value={fmt(stats.total_registered_users)} icon={Users} color="brand" />
            <StatCard label="Active Users" value={fmt(stats.total_active_users)} icon={Users} color="green" />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <StatCard label="Referral Rewards" value={`${fmt(stats.total_referral_rewards)} RWF`} icon={Gift} color="blue" />
            <StatCard label="Joining Bonuses" value={`${fmt(stats.total_joining_bonuses)} RWF`} icon={Gift} color="purple" />
            <StatCard label="Survey Rewards" value={`${fmt(stats.total_survey_rewards)} RWF`} icon={FileText} color="brand" />
            <StatCard label="Daily Rewards" value={`${fmt(stats.total_daily_rewards)} RWF`} icon={Clock} color="green" />
          </div>

          <div className="bg-app-card rounded-3xl p-6 shadow-card border border-app-border">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 mb-4">
              <h3 className="font-bold text-app-textMain">Recent Financial Activity</h3>
              <div className="flex gap-2 flex-wrap">
                {['all', 'deposit', 'withdrawal', 'referral', 'survey', 'joining_bonus', 'earning', 'adjustment'].map(f => (
                  <button key={f} onClick={() => setFilter(f)}
                    className={`px-3 py-1 rounded-full text-xs font-bold ${
                      filter === f ? 'bg-brand-dark text-white' : 'bg-app-bg text-app-textMuted'
                    }`}>
                    {f === 'all' ? 'All' : f.replace('_', ' ')}
                  </button>
                ))}
                <button onClick={() => downloadCSV(filtered.map(t => ({
                  id: t.id, user: t.profiles?.email || '', type: t.type,
                  amount: t.amount, status: t.status, description: t.description, date: t.created_at
                })), `transactions-${filter}.csv`)}
                  className="flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-brand-lime text-brand-dark">
                  <Download size={12} /> CSV
                </button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-app-border text-app-textMuted">
                    <th className="p-2">ID</th>
                    <th className="p-2">User</th>
                    <th className="p-2">Type</th>
                    <th className="p-2">Amount</th>
                    <th className="p-2">Status</th>
                    <th className="p-2">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.slice(0, 50).map(tx => (
                    <tr key={tx.id} className="border-b border-app-border/30 hover:bg-app-bg">
                      <td className="p-2 font-mono text-[10px]">{tx.id.slice(0, 8)}</td>
                      <td className="p-2">{tx.profiles?.email || 'N/A'}</td>
                      <td className="p-2 capitalize font-semibold">{tx.type.replace('_', ' ')}</td>
                      <td className="p-2 font-bold">{Number(tx.amount).toLocaleString()} RWF</td>
                      <td className="p-2">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          tx.status === 'completed' ? 'bg-green-100 text-green-700' :
                          tx.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
                        }`}>{tx.status}</span>
                      </td>
                      <td className="p-2 text-app-textMuted">{new Date(tx.created_at).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

const StatCard = ({ label, value, icon: Icon, color }: any) => {
  const colors: any = {
    green: 'bg-green-100 text-green-700', red: 'bg-red-100 text-red-700',
    brand: 'bg-brand-lime/30 text-brand-dark', orange: 'bg-orange-100 text-orange-700',
    blue: 'bg-blue-100 text-blue-700', purple: 'bg-purple-100 text-purple-700'
  };
  return (
    <div className="bg-app-card rounded-2xl p-4 shadow-card border border-app-border">
      <div className={`w-8 h-8 rounded-lg ${colors[color]} flex items-center justify-center mb-2`}>
        <Icon size={16} />
      </div>
      <p className="text-[10px] text-app-textMuted font-medium uppercase mb-1">{label}</p>
      <p className="text-sm font-bold text-app-textMain">{value}</p>
    </div>
  );
};

// ============================================================
// PENDING
// ============================================================
const PendingSection = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true); setErr(null);
    try {
      const { data, error } = await supabase.from('profiles').select('*').eq('payment_status', 'pending_approval');
      if (error) throw error;
      setUsers(data || []);
    } catch (e: any) { setErr(e.message); }
    finally { setLoading(false); }
  };
  useEffect(() => { fetchData(); }, []);

  const handleApprove = async (userId: string) => {
    const { error } = await supabase.rpc('approve_user_and_reward_referrer', { target_user_id: userId });
    if (error) setErr(error.message);
    fetchData();
  };
  const handleReject = async (userId: string) => {
    await supabase.from('profiles').update({ payment_status: 'unpaid' }).eq('id', userId);
    fetchData();
  };

  return (
    <div className="bg-app-card rounded-3xl p-6 shadow-card border border-app-border">
      <h2 className="text-xl font-bold text-app-textMain mb-4">Pending Approvals</h2>
      <ErrorBanner msg={err} />
      {loading ? <div className="flex justify-center py-8"><Loader2 className="animate-spin" size={24} /></div> :
       users.length === 0 ? <p className="text-app-textMuted text-center py-8">No pending approvals.</p> : (
        <div className="flex flex-col gap-3">
          {users.map(user => (
            <div key={user.id} className="flex flex-col md:flex-row justify-between bg-app-bg p-4 rounded-xl border border-app-border gap-3">
              <div>
                <p className="font-semibold text-app-textMain">{user.full_name || 'Unknown'}</p>
                <p className="text-sm text-app-textMuted">{user.email}</p>
                <p className="text-xs text-app-textMuted mt-1">📞 {user.phone || 'N/A'}</p>
                <p className={`text-[11px] font-bold mt-2 px-2 py-1 rounded inline-block ${
                  user.referred_by ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                }`}>
                  {user.referred_by ? `Referred by: ${user.referred_by.slice(0, 8)}...` : 'Direct Signup'}
                </p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => handleApprove(user.id)} className="flex items-center gap-1 px-4 py-2 bg-status-success text-white rounded-lg font-semibold text-sm">
                  <Check size={14} /> Approve
                </button>
                <button onClick={() => handleReject(user.id)} className="flex items-center gap-1 px-4 py-2 bg-status-error text-white rounded-lg font-semibold text-sm">
                  <X size={14} /> Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ============================================================
// ACTIVE USERS (WITH ANONYMOUS BALANCE EDIT)
// ============================================================
const ActiveUsersSection = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<any>(null);
  const [newBalance, setNewBalance] = useState('');
  const [reason, setReason] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [messageTo, setMessageTo] = useState<any>(null);
  const [err, setErr] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true); setErr(null);
    try {
      const { data, error } = await supabase.from('profiles').select('*').eq('payment_status', 'approved').order('created_at', { ascending: false });
      if (error) throw error;
      setUsers(data || []);
    } catch (e: any) { setErr(e.message); }
    finally { setLoading(false); }
  };
  useEffect(() => { fetchData(); }, []);

  const handleUpdateBalance = async () => {
    if (!editing) return;
    const { error } = await supabase.rpc('admin_update_user_balance', {
      target_user_id: editing.id,
      new_balance: Number(newBalance),
      reason: reason || 'Manual Admin Adjustment',
      is_anonymous: isAnonymous
    });
    if (error) setErr(error.message);
    else {
      setEditing(null);
      setIsAnonymous(false);
      setReason('');
      fetchData();
    }
  };

  const filtered = users.filter(u => {
    const q = search.toLowerCase();
    return !q || (u.full_name?.toLowerCase().includes(q)) || (u.email?.toLowerCase().includes(q))
      || (u.phone?.includes(search)) || (u.referral_code?.toLowerCase().includes(q));
  });

  return (
    <div className="bg-app-card rounded-3xl p-6 shadow-card border border-app-border">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 gap-3">
        <h2 className="text-xl font-bold text-app-textMain">Active Users ({users.length})</h2>
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-2.5 text-app-textMuted" size={16} />
          <input type="text" placeholder="Search name, email, phone..." value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full bg-app-bg border border-app-border rounded-xl pl-10 pr-4 py-2 text-sm text-app-textMain" />
        </div>
      </div>

      <ErrorBanner msg={err} />

      {loading ? <div className="flex justify-center py-8"><Loader2 className="animate-spin" size={24} /></div> : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead><tr className="border-b border-app-border text-app-textMuted text-xs">
              <th className="p-2">Name</th><th className="p-2">Contact</th><th className="p-2">Ref Code</th>
              <th className="p-2">Balance</th><th className="p-2">Actions</th>
            </tr></thead>
            <tbody>
              {filtered.map(u => (
                <tr key={u.id} className="border-b border-app-border/30 hover:bg-app-bg">
                  <td className="p-2 font-semibold text-xs">{u.full_name || 'N/A'}</td>
                  <td className="p-2 text-xs text-app-textMuted">{u.email}<br/>{u.phone}</td>
                  <td className="p-2 text-xs font-mono">{u.referral_code || 'N/A'}</td>
                  <td className="p-2 font-bold text-brand-dark text-xs">{Number(u.balance).toLocaleString()} RWF</td>
                  <td className="p-2">
                    <div className="flex gap-1">
                      <button onClick={() => {
                        setEditing(u);
                        setNewBalance(String(u.balance));
                        setIsAnonymous(false);
                        setReason('');
                      }}
                        className="p-1.5 text-brand-dark hover:bg-brand-lime/20 rounded" title="Edit Balance">
                        <Edit2 size={14} />
                      </button>
                      <button onClick={() => setMessageTo(u)}
                        className="p-1.5 text-blue-600 hover:bg-blue-50 rounded" title="Message">
                        <MessageCircle size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* EDIT BALANCE MODAL (WITH ANONYMOUS OPTION) */}
      {editing && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-app-card w-full max-w-md p-6 rounded-3xl shadow-2xl border border-app-border">
            <h3 className="text-xl font-bold mb-4">Edit Balance</h3>
            <p className="text-sm text-app-textMuted mb-4">
              User: <strong>{editing.email}</strong>
            </p>
            
            <label className="text-xs font-bold text-app-textMuted">New Balance (RWF)</label>
            <input
              type="number"
              value={newBalance}
              onChange={e => setNewBalance(e.target.value)}
              className="w-full bg-app-bg border border-app-border p-3 rounded-xl mb-3 mt-1"
            />
            
            <label className="text-xs font-bold text-app-textMuted">Reason (internal)</label>
            <input
              type="text"
              placeholder="e.g., Manual deposit / correction"
              value={reason}
              onChange={e => setReason(e.target.value)}
              className="w-full bg-app-bg border border-app-border p-3 rounded-xl mb-4 mt-1"
            />

            {/* Anonymous option */}
            <label className="flex items-start gap-3 p-3 bg-app-bg rounded-xl border border-app-border cursor-pointer mb-4">
              <input
                type="checkbox"
                checked={isAnonymous}
                onChange={e => setIsAnonymous(e.target.checked)}
                className="w-4 h-4 accent-brand-dark mt-0.5"
              />
              <div className="flex-1">
                <p className="text-sm font-semibold text-app-textMain">Edit anonymously</p>
                <p className="text-[11px] text-app-textMuted mt-0.5">
                  The user sees only "Account balance increased" or "decreased" in their history.
                  The real admin identity is still recorded in internal audit logs.
                </p>
              </div>
            </label>

            <div className="flex gap-3">
              <button
                onClick={() => { setEditing(null); setIsAnonymous(false); setReason(''); }}
                className="flex-1 py-3 bg-app-bg border border-app-border rounded-xl font-bold"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdateBalance}
                className="flex-1 py-3 bg-brand-dark text-white rounded-xl font-bold"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {messageTo && <MessageModal user={messageTo} onClose={() => setMessageTo(null)} onSent={() => {}} />}
    </div>
  );
};

// ============================================================
// MESSAGE MODAL
// ============================================================
const MessageModal = ({ user, onClose, onSent }: { user: any; onClose: () => void; onSent: () => void }) => {
  const [subject, setSubject] = useState('');
  const [content, setContent] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSend = async () => {
    if (!subject.trim() || !content.trim()) { setError('Subject and content required'); return; }
    setSending(true); setError('');
    try {
      const { data, error } = await supabase.rpc('send_admin_message', {
        recipient_id_param: user.id,
        subject_param: subject.trim(),
        content_param: content.trim()
      });
      if (error) throw error;
      console.log('Message sent:', data);
      setSuccess(true);
      setTimeout(() => { onSent(); onClose(); }, 1000);
    } catch (err: any) {
      setError(err.message || 'Failed to send');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-app-card w-full max-w-md rounded-3xl p-6 shadow-2xl border border-app-border">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold">Send Message</h3>
          <button onClick={onClose} className="text-app-textMuted"><X size={20} /></button>
        </div>
        <p className="text-sm text-app-textMuted mb-4">
          To: <strong className="text-app-textMain">{user.full_name || user.email}</strong>
        </p>

        {error && <div className="bg-red-50 border border-red-200 text-red-600 p-2 rounded-lg mb-3 text-xs">{error}</div>}
        {success && <div className="bg-green-50 border border-green-200 text-green-700 p-2 rounded-lg mb-3 text-xs">Message sent successfully!</div>}

        <input type="text" placeholder="Subject" value={subject} onChange={e => setSubject(e.target.value)}
          className="w-full bg-app-bg border border-app-border rounded-xl px-4 py-2.5 mb-3 text-sm" />
        <textarea placeholder="Message content..." value={content} onChange={e => setContent(e.target.value)} rows={5}
          className="w-full bg-app-bg border border-app-border rounded-xl px-4 py-2.5 mb-4 text-sm resize-none" />
        <div className="flex gap-2">
          <button onClick={onClose} className="flex-1 py-3 bg-app-bg border border-app-border rounded-xl font-bold">Cancel</button>
          <button onClick={handleSend} disabled={sending || success}
            className="flex-1 py-3 bg-brand-dark text-white rounded-xl font-bold flex justify-center items-center gap-2 disabled:opacity-50">
            {sending ? <Loader2 className="animate-spin" size={16} /> : <><Send size={16} /> Send</>}
          </button>
        </div>
      </div>
    </div>
  );
};

// ============================================================
// WITHDRAWALS
// ============================================================
const WithdrawalsSection = () => {
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true); setErr(null);
    try {
      const { data: wds, error } = await supabase.from('transactions').select('*')
        .eq('type', 'withdrawal').eq('status', 'pending');
      if (error) throw error;

      const userIds = new Set<string>();
      (wds || []).forEach(w => { if (w.user_id) userIds.add(w.user_id); });

      const { data: profiles } = await supabase
        .from('profiles').select('id, email, full_name').in('id', Array.from(userIds));

      const map = new Map((profiles || []).map(p => [p.id, p]));
      setWithdrawals((wds || []).map(w => ({ ...w, profiles: map.get(w.user_id) })));
    } catch (e: any) { setErr(e.message); }
    finally { setLoading(false); }
  };
  useEffect(() => { fetchData(); }, []);

  const handleProcess = async (txId: string, action: 'approve' | 'reject') => {
    const { error } = await supabase.rpc('admin_process_withdrawal', { target_tx_id: txId, action });
    if (error) setErr(error.message);
    fetchData();
  };

  return (
    <div className="bg-app-card rounded-3xl p-6 shadow-card border border-app-border">
      <h2 className="text-xl font-bold text-app-textMain mb-4">Pending Withdrawals</h2>
      <ErrorBanner msg={err} />
      {loading ? <div className="flex justify-center py-8"><Loader2 className="animate-spin" size={24} /></div> :
       withdrawals.length === 0 ? <p className="text-app-textMuted text-center py-8">No pending withdrawals.</p> : (
        <div className="flex flex-col gap-3">
          {withdrawals.map(wd => (
            <div key={wd.id} className="flex flex-col md:flex-row justify-between bg-app-bg p-4 rounded-xl border border-app-border gap-3">
              <div>
                <p className="font-semibold text-app-textMain">{wd.profiles?.full_name || wd.profiles?.email || 'Unknown'}</p>
                <p className="text-brand-dark font-bold text-lg">{Number(wd.amount).toLocaleString()} RWF</p>
                <p className="text-xs text-app-textMuted">{new Date(wd.created_at).toLocaleString()}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => handleProcess(wd.id, 'approve')} className="flex items-center gap-1 px-4 py-2 bg-status-success text-white rounded-lg font-semibold text-sm">
                  <Check size={14} /> Approve
                </button>
                <button onClick={() => handleProcess(wd.id, 'reject')} className="flex items-center gap-1 px-4 py-2 bg-status-error text-white rounded-lg font-semibold text-sm">
                  <X size={14} /> Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ============================================================
// SURVEYS
// ============================================================
const SurveysSection = () => {
  const [surveys, setSurveys] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<any>(null);
  const [creating, setCreating] = useState(false);
  const [viewing, setViewing] = useState<any>(null);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newReward, setNewReward] = useState(500);
  const [newDay, setNewDay] = useState('');
  const [err, setErr] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true); setErr(null);
    try {
      const { data, error } = await supabase.rpc('get_survey_stats');
      if (error) throw error;
      setSurveys(data || []);
    } catch (e: any) { setErr(e.message || 'Failed to load surveys'); }
    finally { setLoading(false); }
  };
  useEffect(() => { fetchData(); }, []);

  const handleCreate = async () => {
    if (!newTitle.trim()) return;
    const { error } = await supabase.rpc('create_survey', {
      p_title: newTitle, p_description: newDesc,
      p_reward_amount: newReward, p_rotation_day: newDay === '' ? null : Number(newDay)
    });
    if (error) setErr(error.message);
    else { setCreating(false); setNewTitle(''); setNewDesc(''); fetchData(); }
  };

  const handleUpdate = async () => {
    if (!editing) return;
    const { error } = await supabase.rpc('update_survey', {
      p_survey_id: editing.id, p_title: editing.title, p_description: editing.description,
      p_reward_amount: Number(editing.reward_amount), p_is_active: editing.is_active
    });
    if (error) setErr(error.message);
    else { setEditing(null); fetchData(); }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this survey? Only possible if no responses exist.')) return;
    const { error } = await supabase.rpc('delete_survey', { p_survey_id: id });
    if (error) setErr(error.message);
    fetchData();
  };

  const handleToggle = async (survey: any) => {
    await supabase.rpc('update_survey', {
      p_survey_id: survey.id, p_title: null, p_description: null,
      p_reward_amount: null, p_is_active: !survey.is_active
    });
    fetchData();
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-app-textMain">Survey Management</h2>
        <button onClick={() => setCreating(true)} className="flex items-center gap-2 bg-brand-dark text-white px-4 py-2 rounded-xl font-bold text-sm">
          <Plus size={16} /> New Survey
        </button>
      </div>

      <ErrorBanner msg={err} />

      {loading ? <div className="flex justify-center py-8"><Loader2 className="animate-spin" size={24} /></div> :
       surveys.length === 0 ? <p className="text-app-textMuted text-center py-8 bg-app-card rounded-2xl border border-app-border">No surveys yet.</p> : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {surveys.map(s => (
            <div key={s.id} className="bg-app-card rounded-2xl p-4 shadow-card border border-app-border">
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-bold text-app-textMain text-sm">{s.title}</h3>
                <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                  s.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                }`}>{s.is_active ? 'Active' : 'Paused'}</span>
              </div>
              <p className="text-xs text-app-textMuted mb-3">{s.description}</p>
              <div className="grid grid-cols-3 gap-2 mb-3 text-xs">
                <div><p className="text-app-textMuted">Questions</p><p className="font-bold">{s.question_count}</p></div>
                <div><p className="text-app-textMuted">Responses</p><p className="font-bold">{s.response_count}</p></div>
                <div><p className="text-app-textMuted">Reward</p><p className="font-bold">{Number(s.reward_amount).toLocaleString()}</p></div>
              </div>
              <div className="flex gap-1 flex-wrap">
                <button onClick={() => handleToggle(s)} className="flex items-center gap-1 text-xs px-2 py-1 bg-app-bg rounded-lg border border-app-border font-semibold">
                  {s.is_active ? <><Pause size={12} /> Pause</> : <><Play size={12} /> Resume</>}
                </button>
                <button onClick={() => setEditing(s)} className="flex items-center gap-1 text-xs px-2 py-1 bg-app-bg rounded-lg border border-app-border font-semibold">
                  <Edit2 size={12} /> Edit
                </button>
                <button onClick={() => setViewing(s)} className="flex items-center gap-1 text-xs px-2 py-1 bg-app-bg rounded-lg border border-app-border font-semibold">
                  <Eye size={12} /> Responses ({s.response_count})
                </button>
                <button onClick={() => handleDelete(s.id)} className="flex items-center gap-1 text-xs px-2 py-1 bg-red-50 rounded-lg border border-red-200 font-semibold text-red-600">
                  <Trash2 size={12} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {creating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-app-card w-full max-w-md rounded-3xl p-6 shadow-2xl border border-app-border">
            <h3 className="text-xl font-bold mb-4">Create Survey</h3>
            <input type="text" placeholder="Title" value={newTitle} onChange={e => setNewTitle(e.target.value)}
              className="w-full bg-app-bg border border-app-border rounded-xl px-4 py-2.5 mb-3 text-sm" />
            <textarea placeholder="Description" value={newDesc} onChange={e => setNewDesc(e.target.value)} rows={3}
              className="w-full bg-app-bg border border-app-border rounded-xl px-4 py-2.5 mb-3 text-sm resize-none" />
            <label className="text-xs font-bold text-app-textMuted">Reward (RWF)</label>
            <input type="number" value={newReward} onChange={e => setNewReward(Number(e.target.value))}
              className="w-full bg-app-bg border border-app-border rounded-xl px-4 py-2.5 mb-3 mt-1 text-sm" />
            <label className="text-xs font-bold text-app-textMuted">Rotation Day (0=Sun ... 6=Sat, empty = manual)</label>
            <input type="number" placeholder="0-6" min={0} max={6} value={newDay} onChange={e => setNewDay(e.target.value)}
              className="w-full bg-app-bg border border-app-border rounded-xl px-4 py-2.5 mb-4 mt-1 text-sm" />
            <div className="flex gap-2">
              <button onClick={() => setCreating(false)} className="flex-1 py-3 bg-app-bg border border-app-border rounded-xl font-bold">Cancel</button>
              <button onClick={handleCreate} className="flex-1 py-3 bg-brand-dark text-white rounded-xl font-bold">Create</button>
            </div>
          </div>
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-app-card w-full max-w-md rounded-3xl p-6 shadow-2xl border border-app-border">
            <h3 className="text-xl font-bold mb-4">Edit Survey</h3>
            <input type="text" value={editing.title} onChange={e => setEditing({...editing, title: e.target.value})}
              className="w-full bg-app-bg border border-app-border rounded-xl px-4 py-2.5 mb-3 text-sm" />
            <textarea value={editing.description || ''} onChange={e => setEditing({...editing, description: e.target.value})} rows={3}
              className="w-full bg-app-bg border border-app-border rounded-xl px-4 py-2.5 mb-3 text-sm resize-none" />
            <label className="text-xs font-bold text-app-textMuted">Reward (RWF)</label>
            <input type="number" value={editing.reward_amount} onChange={e => setEditing({...editing, reward_amount: e.target.value})}
              className="w-full bg-app-bg border border-app-border rounded-xl px-4 py-2.5 mb-4 mt-1 text-sm" />
            <div className="flex gap-2">
              <button onClick={() => setEditing(null)} className="flex-1 py-3 bg-app-bg border border-app-border rounded-xl font-bold">Cancel</button>
              <button onClick={handleUpdate} className="flex-1 py-3 bg-brand-dark text-white rounded-xl font-bold">Save</button>
            </div>
          </div>
        </div>
      )}

      {viewing && <ViewResponsesModal survey={viewing} onClose={() => setViewing(null)} />}
    </div>
  );
};

const ViewResponsesModal = ({ survey, onClose }: { survey: any; onClose: () => void }) => {
  const [responses, setResponses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const { data, error } = await supabase.rpc('get_survey_responses_detail', { p_survey_id: survey.id });
        if (error) throw error;
        setResponses(data || []);
      } catch (e: any) { setErr(e.message); }
      finally { setLoading(false); }
    };
    load();
  }, [survey.id]);

  const handleExport = () => {
    downloadCSV(responses.map(r => ({
      user_email: r.user_email, user_name: r.user_name,
      submitted_at: r.submitted_at, reward_paid: r.reward_paid,
      answers: JSON.stringify(r.answers)
    })), `survey-${survey.title.replace(/\s+/g, '_')}-responses.csv`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-app-card w-full max-w-4xl max-h-[90vh] rounded-3xl shadow-2xl border border-app-border flex flex-col">
        <div className="p-4 border-b border-app-border flex justify-between items-center">
          <div>
            <h3 className="font-bold text-lg">{survey.title} — Responses ({responses.length})</h3>
            <p className="text-xs text-app-textMuted">{survey.response_count} submitted · {survey.dismissal_count} dismissed</p>
          </div>
          <div className="flex gap-2">
            <button onClick={handleExport} className="flex items-center gap-1 px-3 py-1.5 bg-brand-lime text-brand-dark rounded-lg text-xs font-bold">
              <Download size={12} /> Export CSV
            </button>
            <button onClick={onClose} className="text-app-textMuted"><X size={20} /></button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          <ErrorBanner msg={err} />
          {loading ? <div className="flex justify-center py-8"><Loader2 className="animate-spin" size={24} /></div> :
           responses.length === 0 ? <p className="text-center text-app-textMuted py-8">No responses yet.</p> : (
            <div className="space-y-3">
              {responses.map(r => (
                <div key={r.id} className="bg-app-bg p-3 rounded-xl border border-app-border">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-semibold text-sm">{r.user_name || r.user_email}</p>
                      <p className="text-xs text-app-textMuted">{r.user_email}</p>
                    </div>
                    <p className="text-xs text-app-textMuted">{new Date(r.submitted_at).toLocaleString()}</p>
                  </div>
                  <details>
                    <summary className="text-xs font-semibold text-brand-dark cursor-pointer">View Answers</summary>
                    <pre className="text-[10px] mt-2 bg-white p-2 rounded overflow-x-auto">{JSON.stringify(r.answers, null, 2)}</pre>
                  </details>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================
// REFERRALS
// ============================================================
const ReferralsSection = () => {
  const [referrals, setReferrals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('pending');
  const [err, setErr] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true); setErr(null);
    try {
      const { data: refs, error } = await supabase
        .from('referrals').select('*').order('created_at', { ascending: false });
      if (error) throw error;

      if (!refs || refs.length === 0) { setReferrals([]); setLoading(false); return; }

      const userIds = new Set<string>();
      refs.forEach(r => { userIds.add(r.referrer_id); userIds.add(r.referred_id); });

      const { data: profiles } = await supabase
        .from('profiles').select('id, email, full_name, payment_status')
        .in('id', Array.from(userIds));

      const map = new Map((profiles || []).map(p => [p.id, p]));
      setReferrals(refs.map(r => ({
        ...r,
        referrer: map.get(r.referrer_id),
        referred: map.get(r.referred_id)
      })));
    } catch (e: any) {
      setErr(e.message || 'Failed to load referrals');
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { fetchData(); }, []);

  const handleApprove = async (id: string) => {
    const { error } = await supabase.rpc('approve_referral', { referral_id_param: id });
    if (error) setErr(error.message);
    fetchData();
  };
  const handleReject = async (id: string) => {
    const reason = window.prompt('Reason for rejection (optional):');
    const { error } = await supabase.rpc('reject_referral', { referral_id_param: id, reason: reason || null });
    if (error) setErr(error.message);
    fetchData();
  };

  const filtered = filter === 'all' ? referrals : referrals.filter(r => r.status === filter);

  return (
    <div className="bg-app-card rounded-3xl p-6 shadow-card border border-app-border">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 gap-3">
        <h2 className="text-xl font-bold text-app-textMain">Referral Management ({filtered.length})</h2>
        <div className="flex gap-2">
          {['pending', 'approved', 'rejected', 'all'].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3 py-1 rounded-full text-xs font-bold ${
                filter === f ? 'bg-brand-dark text-white' : 'bg-app-bg text-app-textMuted'
              }`}>{f}</button>
          ))}
        </div>
      </div>

      <ErrorBanner msg={err} />

      {loading ? <div className="flex justify-center py-8"><Loader2 className="animate-spin" size={24} /></div> :
       filtered.length === 0 ? <p className="text-app-textMuted text-center py-8">No referrals in this filter.</p> : (
        <div className="space-y-3">
          {filtered.map(ref => (
            <div key={ref.id} className="bg-app-bg p-4 rounded-xl border border-app-border">
              <div className="flex flex-col md:flex-row justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                      ref.status === 'approved' ? 'bg-green-100 text-green-700' :
                      ref.status === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                    }`}>{ref.status.toUpperCase()}</span>
                    <span className="text-xs text-app-textMuted">{new Date(ref.created_at).toLocaleString()}</span>
                  </div>
                  <p className="text-xs text-app-textMuted">Referrer: <strong className="text-app-textMain">{ref.referrer?.full_name || ref.referrer?.email || 'Unknown'}</strong></p>
                  <p className="text-xs text-app-textMuted">Referred: <strong className="text-app-textMain">{ref.referred?.full_name || ref.referred?.email || 'Unknown'}</strong> ({ref.referred?.payment_status || '—'})</p>
                </div>
                {ref.status === 'pending' && (
                  <div className="flex gap-2">
                    <button onClick={() => handleApprove(ref.id)} className="flex items-center gap-1 px-3 py-2 bg-status-success text-white rounded-lg font-bold text-xs">
                      <Check size={14} /> Approve + 850 RWF
                    </button>
                    <button onClick={() => handleReject(ref.id)} className="flex items-center gap-1 px-3 py-2 bg-status-error text-white rounded-lg font-bold text-xs">
                      <X size={14} /> Reject
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ============================================================
// REWARDS
// ============================================================
const RewardsSection = () => {
  const [config, setConfig] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<any>(null);
  const [newVal, setNewVal] = useState('');
  const [err, setErr] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true); setErr(null);
    try {
      const { data, error } = await supabase.from('reward_config').select('*').order('config_key');
      if (error) throw error;
      setConfig(data || []);
    } catch (e: any) { setErr(e.message); }
    finally { setLoading(false); }
  };
  useEffect(() => { fetchData(); }, []);

  const handleUpdate = async () => {
    if (!editing || !newVal) return;
    const { error } = await supabase.rpc('update_reward_config', { p_key: editing.config_key, p_value: Number(newVal) });
    if (error) setErr(error.message);
    else { setEditing(null); setNewVal(''); fetchData(); }
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-app-textMain">Reward Management</h2>
      <ErrorBanner msg={err} />
      {loading ? <div className="flex justify-center py-8"><Loader2 className="animate-spin" size={24} /></div> :
       config.length === 0 ? <p className="text-app-textMuted text-center py-8 bg-app-card rounded-2xl border border-app-border">No reward configuration found.</p> : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {config.map(c => (
            <div key={c.config_key} className="bg-app-card p-4 rounded-2xl shadow-card border border-app-border">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <p className="font-bold text-app-textMain capitalize text-sm">{c.config_key.replace('_', ' ')}</p>
                  <p className="text-xs text-app-textMuted">{c.description}</p>
                </div>
                <button onClick={() => { setEditing(c); setNewVal(String(c.config_value)); }}
                  className="p-1.5 text-brand-dark hover:bg-brand-lime/20 rounded">
                  <Edit2 size={14} />
                </button>
              </div>
              <p className="text-2xl font-bold text-brand-dark mt-2">{Number(c.config_value).toLocaleString()} RWF</p>
              <p className="text-[10px] text-app-textMuted mt-1">Updated {new Date(c.updated_at).toLocaleString()}</p>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-app-card w-full max-w-md rounded-3xl p-6 shadow-2xl border border-app-border">
            <h3 className="text-xl font-bold mb-4">Update {editing.config_key.replace('_', ' ')}</h3>
            <label className="text-xs font-bold text-app-textMuted">New Value (RWF)</label>
            <input type="number" value={newVal} onChange={e => setNewVal(e.target.value)}
              className="w-full bg-app-bg border border-app-border rounded-xl px-4 py-3 mb-4 mt-1 text-sm" />
            <div className="flex gap-2">
              <button onClick={() => { setEditing(null); setNewVal(''); }} className="flex-1 py-3 bg-app-bg border border-app-border rounded-xl font-bold">Cancel</button>
              <button onClick={handleUpdate} className="flex-1 py-3 bg-brand-dark text-white rounded-xl font-bold">Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================
// MESSAGING
// ============================================================
const MessagingSection = () => {
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [subject, setSubject] = useState('');
  const [content, setContent] = useState('');
  const [sending, setSending] = useState(false);
  const [recipientCount, setRecipientCount] = useState(0);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchData = async () => {
    setLoading(true);
    const [{ data: msgs }, { count }] = await Promise.all([
      supabase.from('admin_messages').select('*').order('created_at', { ascending: false }).limit(50),
      supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('payment_status', 'approved')
    ]);
    setMessages(msgs || []);
    setRecipientCount(count || 0);
    setLoading(false);
  };
  useEffect(() => { fetchData(); }, []);

  const handleBroadcast = async () => {
    if (!subject.trim() || !content.trim()) { setError('Subject and content required'); return; }
    if (!window.confirm(`Send broadcast to ${recipientCount} users?`)) return;
    setSending(true); setError(''); setSuccess('');
    try {
      const { data, error } = await supabase.rpc('broadcast_message', { subject_param: subject.trim(), content_param: content.trim() });
      if (error) throw error;
      setSuccess(`Broadcast sent to ${data} users`);
      setSubject(''); setContent('');
      fetchData();
    } catch (err: any) { setError(err.message || 'Failed'); }
    finally { setSending(false); }
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-app-textMain">User Messaging</h2>

      <div className="bg-app-card rounded-3xl p-6 shadow-card border border-app-border">
        <h3 className="font-bold mb-3">Broadcast Message</h3>
        <p className="text-xs text-app-textMuted mb-4">Recipients: <strong className="text-brand-dark">{recipientCount} active users</strong></p>
        {error && <div className="bg-red-50 border border-red-200 text-red-600 p-2 rounded-lg mb-3 text-xs">{error}</div>}
        {success && <div className="bg-green-50 border border-green-200 text-green-700 p-2 rounded-lg mb-3 text-xs">{success}</div>}
        <input type="text" placeholder="Subject" value={subject} onChange={e => setSubject(e.target.value)}
          className="w-full bg-app-bg border border-app-border rounded-xl px-4 py-2.5 mb-3 text-sm" />
        <textarea placeholder="Message content..." value={content} onChange={e => setContent(e.target.value)} rows={4}
          className="w-full bg-app-bg border border-app-border rounded-xl px-4 py-2.5 mb-4 text-sm resize-none" />
        <button onClick={handleBroadcast} disabled={sending}
          className="w-full bg-brand-dark text-white py-3 rounded-xl font-bold flex justify-center items-center gap-2 disabled:opacity-50">
          {sending ? <Loader2 className="animate-spin" size={16} /> : <><Send size={16} /> Send Broadcast to {recipientCount} Users</>}
        </button>
      </div>

      <div className="bg-app-card rounded-3xl p-6 shadow-card border border-app-border">
        <h3 className="font-bold mb-4">Message History</h3>
        {loading ? <div className="flex justify-center py-8"><Loader2 className="animate-spin" size={24} /></div> :
         messages.length === 0 ? <p className="text-app-textMuted text-center py-8">No messages sent.</p> : (
          <div className="space-y-3">
            {messages.map(m => (
              <div key={m.id} className="bg-app-bg p-3 rounded-xl border border-app-border">
                <div className="flex justify-between items-start mb-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-brand-dark">{m.sender_name || 'Chen'}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                      m.is_broadcast ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'
                    }`}>{m.is_broadcast ? 'BROADCAST' : 'DIRECT'}</span>
                  </div>
                  <span className="text-[10px] text-app-textMuted">{new Date(m.created_at).toLocaleString()}</span>
                </div>
                <p className="font-bold text-sm text-app-textMain">{m.subject}</p>
                <p className="text-xs text-app-textMuted mt-1">{m.content}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// ============================================================
// TRANSACTIONS
// ============================================================
const TransactionsSection = () => {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [err, setErr] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true); setErr(null);
    try {
      const { data: txs, error } = await supabase
        .from('transactions').select('*')
        .order('created_at', { ascending: false }).limit(200);
      if (error) throw error;

      const userIds = new Set<string>();
      (txs || []).forEach(t => { if (t.user_id) userIds.add(t.user_id); });

      const { data: profiles } = await supabase
        .from('profiles').select('id, email, full_name')
        .in('id', Array.from(userIds));

      const map = new Map((profiles || []).map(p => [p.id, p]));
      setTransactions((txs || []).map(t => ({ ...t, profiles: map.get(t.user_id) })));
    } catch (e: any) { setErr(e.message); }
    finally { setLoading(false); }
  };
  useEffect(() => { fetchData(); }, []);

  const filtered = transactions.filter(t => {
    const matchType = filter === 'all' || t.type === filter;
    const q = search.toLowerCase();
    const matchSearch = !q || (t.profiles?.email?.toLowerCase().includes(q))
      || (t.profiles?.full_name?.toLowerCase().includes(q)) || (t.description?.toLowerCase().includes(q));
    return matchType && matchSearch;
  });

  return (
    <div className="bg-app-card rounded-3xl p-6 shadow-card border border-app-border">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 mb-4">
        <h2 className="text-xl font-bold text-app-textMain">All Transactions ({filtered.length})</h2>
        <div className="flex gap-2 flex-wrap items-center">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 text-app-textMuted" size={14} />
            <input type="text" placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)}
              className="bg-app-bg border border-app-border rounded-lg pl-9 pr-3 py-1.5 text-xs w-40" />
          </div>
          {['all', 'deposit', 'withdrawal', 'referral', 'survey', 'joining_bonus', 'earning', 'adjustment'].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3 py-1 rounded-full text-xs font-bold ${
                filter === f ? 'bg-brand-dark text-white' : 'bg-app-bg text-app-textMuted'
              }`}>{f === 'all' ? 'All' : f.replace('_', ' ')}</button>
          ))}
        </div>
      </div>

      <ErrorBanner msg={err} />

      {loading ? <div className="flex justify-center py-8"><Loader2 className="animate-spin" size={24} /></div> : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead><tr className="border-b border-app-border text-app-textMuted">
              <th className="p-2">ID</th><th className="p-2">User</th><th className="p-2">Type</th>
              <th className="p-2">Amount</th><th className="p-2">Status</th><th className="p-2">Date</th>
            </tr></thead>
            <tbody>
              {filtered.map(tx => (
                <tr key={tx.id} className="border-b border-app-border/30 hover:bg-app-bg">
                  <td className="p-2 font-mono text-[10px]">{tx.id.slice(0, 8)}</td>
                  <td className="p-2">{tx.profiles?.email || 'N/A'}</td>
                  <td className="p-2 capitalize font-semibold">{tx.type.replace('_', ' ')}</td>
                  <td className="p-2 font-bold">{Number(tx.amount).toLocaleString()} RWF</td>
                  <td className="p-2">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      tx.status === 'completed' ? 'bg-green-100 text-green-700' :
                      tx.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
                    }`}>{tx.status}</span>
                  </td>
                  <td className="p-2 text-app-textMuted">{new Date(tx.created_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};