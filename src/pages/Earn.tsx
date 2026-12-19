import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { SpinWheel } from '../components/dashboard/SpinWheel';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Loader2, FileText, ChevronRight, Gift, RotateCcw } from 'lucide-react';

export const Earn = () => {
  const { user } = useAuth();
  const [history, setHistory] = useState<any[]>([]);
  const [surveys, setSurveys] = useState<any[]>([]);
  const [dismissedSurveys, setDismissedSurveys] = useState<any[]>([]);
  const [completedSurveys, setCompletedSurveys] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingSurveys, setLoadingSurveys] = useState(true);
  const [debugError, setDebugError] = useState<string | null>(null);

  const fetchHistory = async () => {
    const { data } = await supabase
      .from('spin_games')
      .select('*')
      .eq('user_id', user?.id)
      .order('created_at', { ascending: false })
      .limit(5);
    if (data) setHistory(data);
    setLoading(false);
  };

  const fetchSurveys = async () => {
    if (!user) return;
    setLoadingSurveys(true);
    setDebugError(null);

    try {
      // 1. Get active surveys
      const { data: activeSurveys, error: sErr } = await supabase
        .from('surveys')
        .select('*')
        .eq('is_active', true);

      if (sErr) {
        console.error("Surveys query error:", sErr);
        setDebugError(`Surveys fetch failed: ${sErr.message}`);
        setLoadingSurveys(false);
        return;
      }

      console.log("Loaded active surveys:", activeSurveys);

      // 2. Get surveys this user already submitted
      const { data: responses } = await supabase
        .from('survey_responses')
        .select('survey_id')
        .eq('user_id', user.id);

      // 3. Get surveys this user dismissed
      const { data: dismissals } = await supabase
        .from('survey_dismissals')
        .select('survey_id')
        .eq('user_id', user.id);

      const completedIds = new Set((responses || []).map(r => r.survey_id));
      const dismissedIds = new Set((dismissals || []).map(d => d.survey_id));

      const available = (activeSurveys || []).filter(
        s => !completedIds.has(s.id) && !dismissedIds.has(s.id)
      );
      const dismissed = (activeSurveys || []).filter(s => dismissedIds.has(s.id));
      const completed = (activeSurveys || []).filter(s => completedIds.has(s.id));

      console.log("Available:", available.length, "Dismissed:", dismissed.length, "Completed:", completed.length);

      setSurveys(available);
      setDismissedSurveys(dismissed);
      setCompletedSurveys(completed);
      setLoadingSurveys(false);
    } catch (err: any) {
      console.error("Survey fetch error:", err);
      setDebugError(err.message);
      setLoadingSurveys(false);
    }
  };

  const handleRestore = async (surveyId: string) => {
    await supabase.from('survey_dismissals').delete().eq('survey_id', surveyId).eq('user_id', user?.id);
    fetchSurveys();
  };

  useEffect(() => {
    fetchHistory();
    fetchSurveys();
  }, [user]);

  return (
    <div className="max-w-4xl mx-auto space-y-6">

      {/* DEBUG ERROR */}
      {debugError && (
        <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-xl text-sm">
          <strong>Debug:</strong> {debugError}
        </div>
      )}

      {/* PAID SURVEYS SECTION */}
      {!loadingSurveys && (surveys.length > 0 || dismissedSurveys.length > 0) && (
        <div className="bg-app-card rounded-3xl p-5 sm:p-6 shadow-card border border-app-border">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
              <FileText size={20} className="text-purple-600" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-app-textMain">Paid Surveys</h3>
              <p className="text-xs text-app-textMuted">Earn up to 500 RWF per completed survey</p>
            </div>
          </div>

          {/* AVAILABLE SURVEYS */}
          {surveys.length > 0 && (
            <div className="space-y-3 mb-4">
              {surveys.map((survey) => (
                <Link
                  key={survey.id}
                  to={`/survey/${survey.id}`}
                  className="block bg-app-bg rounded-xl p-4 border border-app-border hover:border-brand-lime transition-all group"
                >
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex-1">
                      <h4 className="font-bold text-app-textMain text-sm sm:text-base">{survey.title}</h4>
                      <p className="text-xs text-app-textMuted mt-1 leading-relaxed">{survey.description}</p>
                    </div>
                    <ChevronRight size={20} className="text-app-textMuted group-hover:text-brand-dark flex-shrink-0 mt-1" />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 bg-brand-lime/30 text-brand-dark px-3 py-1 rounded-full text-xs font-bold">
                      <Gift size={14} /> Earn {Number(survey.reward_amount).toLocaleString()} RWF
                    </span>
                    <span className="text-xs font-semibold text-brand-dark">Start Survey →</span>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {/* DISMISSED SURVEYS — with Restore */}
          {dismissedSurveys.length > 0 && (
            <div className="border-t border-app-border pt-4 mt-4">
              <p className="text-xs text-app-textMuted font-semibold mb-3">Dismissed</p>
              <div className="space-y-2">
                {dismissedSurveys.map((survey) => (
                  <div key={survey.id} className="flex items-center justify-between bg-app-bg p-3 rounded-xl border border-app-border">
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-app-textMuted line-through">{survey.title}</p>
                    </div>
                    <button
                      onClick={() => handleRestore(survey.id)}
                      className="flex items-center gap-1 text-xs font-bold text-brand-dark hover:underline"
                    >
                      <RotateCcw size={14} /> Restore
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* NO SURVEYS MESSAGE */}
      {!loadingSurveys && surveys.length === 0 && dismissedSurveys.length === 0 && !debugError && (
        <div className="bg-app-card rounded-3xl p-5 shadow-card border border-app-border text-center">
          <p className="text-sm text-app-textMuted">
            No surveys available right now. Check back soon!
          </p>
        </div>
      )}

      {/* COMPLETED SURVEYS BADGE */}
      {completedSurveys.length > 0 && (
        <div className="bg-green-50 border border-green-200 p-4 rounded-2xl flex items-center gap-3">
          <Gift size={20} className="text-status-success" />
          <p className="text-sm text-status-success font-semibold">
            ✅ You've completed {completedSurveys.length} survey{completedSurveys.length > 1 ? 's' : ''} and earned {completedSurveys.length * 500} RWF.
          </p>
        </div>
      )}

      {/* SPIN & WIN */}
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold text-app-textMain">Spin & Win</h1>
        <p className="text-app-textMuted text-sm">Try your luck to win up to 2,000 RWF!</p>
      </div>

      <SpinWheel onSpinComplete={fetchHistory} />

      <div className="bg-app-card rounded-3xl p-6 shadow-card border border-app-border">
        <h3 className="font-bold text-lg text-app-textMain mb-4">Recent Spins</h3>
        {loading ? (
          <div className="flex justify-center"><Loader2 className="animate-spin text-brand-dark" /></div>
        ) : history.length === 0 ? (
          <p className="text-center text-app-textMuted text-sm py-4">No spins yet.</p>
        ) : (
          <div className="space-y-3">
            {history.map(spin => (
              <div key={spin.id} className="flex justify-between items-center p-3 bg-app-bg rounded-xl border border-app-border text-sm">
                <div>
                  <p className="font-semibold text-app-textMain capitalize">{spin.result_type.replace('_', ' ')}</p>
                  <p className="text-xs text-app-textMuted">{new Date(spin.created_at).toLocaleString()} ({spin.entry_type})</p>
                </div>
                <span className={`font-bold ${spin.prize_amount > 0 ? 'text-status-success' : 'text-app-textMuted'}`}>
                  {spin.prize_amount > 0 ? `+${spin.prize_amount} RWF` : spin.result_type === 'free_spin' ? 'Free Spin' : 'No Prize'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};