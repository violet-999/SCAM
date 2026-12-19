import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { ArrowLeft, ArrowRight, Loader2, CheckCircle2, X, AlertCircle, HelpCircle, Clock } from 'lucide-react';

interface Question {
  id: string;
  question_number: number;
  question_text: string;
  question_type: 'single' | 'multiple' | 'text' | 'textarea';
  options: string[] | null;
  category: string;
  is_required: boolean;
}

export const Survey: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, refreshProfile } = useAuth();

  const [survey, setSurvey] = useState<any>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [currentPage, setCurrentPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pageError, setPageError] = useState<string | null>(null);
  const [blocked, setBlocked] = useState<'already-today' | 'already-this' | null>(null);
  const [completed, setCompleted] = useState(false);
  const [reward, setReward] = useState<number>(500);

  const QUESTIONS_PER_PAGE = 5;

  // Rwanda local date as YYYY-MM-DD
  const getKigaliDate = (): string => {
    return new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Kigali' });
  };

  const getWeekInMonth = (): number => {
    const day = new Date().getDate();
    return Math.min(Math.ceil(day / 7), 4);
  };

  useEffect(() => {
    loadSurvey();
  }, [id]);

  const loadSurvey = async () => {
    if (!id || !user) return;
    setLoading(true);

    // 1. STRICT one-per-day check using Rwanda local date
    const localDate = getKigaliDate();
    const { data: todayResponse } = await supabase
      .from('survey_responses')
      .select('id')
      .eq('user_id', user.id)
      .eq('submitted_local_date', localDate)
      .limit(1);

    if (todayResponse && todayResponse.length > 0) {
      setBlocked('already-today');
      setLoading(false);
      return;
    }

    // 2. Same survey never twice
    const { data: existing } = await supabase
      .from('survey_responses')
      .select('id')
      .eq('survey_id', id)
      .eq('user_id', user.id)
      .maybeSingle();

    if (existing) {
      setBlocked('already-this');
      setLoading(false);
      return;
    }

    // 3. Load survey
    const { data: s } = await supabase.from('surveys').select('*').eq('id', id).single();
    if (s) {
      setSurvey(s);
      setReward(s.reward_amount || 500);
    }

    // 4. Load this week's question set
    const weekNumber = getWeekInMonth();
    const { data: q } = await supabase
      .from('survey_questions')
      .select('*')
      .eq('survey_id', id)
      .eq('week_number', weekNumber)
      .order('question_number');

    if (q && q.length > 0) {
      setQuestions(q as Question[]);
    } else {
      const { data: q1 } = await supabase
        .from('survey_questions')
        .select('*')
        .eq('survey_id', id)
        .eq('week_number', 1)
        .order('question_number');
      if (q1) setQuestions(q1 as Question[]);
    }

    setLoading(false);
  };

  const totalPages = Math.ceil(questions.length / QUESTIONS_PER_PAGE);
  const currentQuestions = questions.slice(
    currentPage * QUESTIONS_PER_PAGE,
    (currentPage + 1) * QUESTIONS_PER_PAGE
  );

  const answeredCount = Object.keys(answers).filter(k => {
    const v = answers[k];
    if (Array.isArray(v)) return v.length > 0;
    return v !== undefined && v !== null && v !== '';
  }).length;

  const progressPercent = questions.length > 0
    ? Math.round((answeredCount / questions.length) * 100)
    : 0;

  const handleAnswer = (questionId: string, value: any) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
    setPageError(null);
  };

  const handleMultiple = (questionId: string, option: string) => {
    const current: string[] = answers[questionId] || [];
    const updated = current.includes(option)
      ? current.filter(o => o !== option)
      : [...current, option];
    handleAnswer(questionId, updated);
  };

  const validatePage = (): string[] => {
    const missing: string[] = [];
    currentQuestions.forEach(q => {
      if (q.is_required) {
        const ans = answers[q.id];
        const empty = !ans || (Array.isArray(ans) && ans.length === 0) || ans === '';
        if (empty) missing.push(`Question ${q.question_number}`);
      }
    });
    return missing;
  };

  const handleNext = () => {
    const missing = validatePage();
    if (missing.length > 0) {
      setPageError(`Please answer the required questions: ${missing.join(', ')}`);
      return;
    }
    setPageError(null);
    if (currentPage < totalPages - 1) {
      setCurrentPage(currentPage + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handlePrev = () => {
    setPageError(null);
    if (currentPage > 0) {
      setCurrentPage(currentPage - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSubmit = async () => {
    const allMissing: string[] = [];
    questions.forEach(q => {
      if (q.is_required) {
        const ans = answers[q.id];
        const empty = !ans || (Array.isArray(ans) && ans.length === 0) || ans === '';
        if (empty) allMissing.push(`Question ${q.question_number}`);
      }
    });

    if (allMissing.length > 0) {
      setPageError(`Please complete all required questions: ${allMissing.join(', ')}`);
      const firstMissingNum = parseInt(allMissing[0].split(' ')[1]);
      const questionIdx = questions.findIndex(q => q.question_number === firstMissingNum);
      if (questionIdx !== -1) {
        setCurrentPage(Math.floor(questionIdx / QUESTIONS_PER_PAGE));
      }
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const { data, error } = await supabase.rpc('submit_survey', {
        survey_id_param: id,
        answers_param: answers
      });

      if (error) throw error;

      if (data?.success) {
        setCompleted(true);
        await refreshProfile();
      } else {
        throw new Error('Submission failed');
      }

    } catch (err: any) {
      const msg = err.message || '';
      if (msg.includes('one survey per day') || msg.includes('already completed today')) {
        setBlocked('already-today');
      } else if (msg.includes('already submitted this survey')) {
        setBlocked('already-this');
      } else {
        setError(msg || 'Failed to submit survey. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDismiss = async () => {
    if (!id) return;
    await supabase.rpc('dismiss_survey', { survey_id_param: id });
    navigate('/earn');
  };

  const handleClose = () => navigate('/earn');

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-app-bg">
        <Loader2 className="animate-spin text-brand-dark" size={40} />
      </div>
    );
  }

  if (blocked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-app-bg p-4">
        <div className="max-w-md w-full bg-app-card p-8 rounded-3xl shadow-card border border-app-border text-center">
          <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Clock size={32} className="text-yellow-600" />
          </div>
          <h2 className="text-2xl font-bold text-app-textMain mb-2">
            {blocked === 'already-today' ? 'Come Back Tomorrow' : 'Already Submitted'}
          </h2>
          <p className="text-app-textMuted text-sm mb-6">
            {blocked === 'already-today'
              ? 'You have already completed today\'s survey. Only one survey is allowed per day. A new survey will appear tomorrow.'
              : 'You have already completed this survey. You cannot submit it again.'}
          </p>
          <button onClick={handleClose} className="w-full bg-brand-dark text-white py-3 rounded-xl font-bold">
            Back to Earn
          </button>
        </div>
      </div>
    );
  }

  if (completed) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-app-bg p-4">
        <div className="max-w-md w-full bg-app-card p-8 rounded-3xl shadow-card border border-app-border text-center">
          <div className="w-16 h-16 bg-brand-lime rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 size={32} className="text-brand-dark" />
          </div>
          <h2 className="text-2xl font-bold text-app-textMain mb-2">Survey Complete! 🎉</h2>
          <p className="text-app-textMuted text-sm mb-4">
            Thank you for participating in today's survey.
          </p>
          <div className="bg-brand-lime/20 border border-brand-lime p-4 rounded-xl mb-4">
            <p className="text-xs text-brand-dark font-bold uppercase mb-1">Reward Credited</p>
            <p className="text-3xl font-bold text-brand-dark">+{reward.toLocaleString()} RWF</p>
          </div>
          <p className="text-xs text-app-textMuted mb-6 flex items-center justify-center gap-1">
            <Clock size={12} /> Come back tomorrow for a brand new survey
          </p>
          <button onClick={handleClose} className="w-full bg-brand-dark text-white py-3 rounded-xl font-bold">
            Back to Earn
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-app-bg py-6 px-4">
      <div className="max-w-3xl mx-auto">

        <div className="bg-app-card rounded-3xl p-5 shadow-card border border-app-border mb-4">
          <div className="flex justify-between items-start mb-3">
            <div className="flex-1">
              <h1 className="text-xl sm:text-2xl font-bold text-app-textMain">
                {survey?.title || 'Survey'}
              </h1>
              <p className="text-xs sm:text-sm text-app-textMuted mt-1">
                {survey?.description}
              </p>
              <p className="text-[10px] text-app-textMuted mt-2 font-semibold">
                Week {getWeekInMonth()} of this month
              </p>
            </div>
            <button
              onClick={handleDismiss}
              title="Dismiss survey"
              className="text-app-textMuted hover:text-red-500 transition-colors p-2"
            >
              <X size={20} />
            </button>
          </div>

          <div className="mt-4">
            <div className="flex justify-between items-center mb-2 text-xs font-semibold">
              <span className="text-app-textMuted">
                Question {Math.min((currentPage + 1) * QUESTIONS_PER_PAGE, questions.length)} of {questions.length}
              </span>
              <span className="text-brand-dark">{progressPercent}% complete</span>
            </div>
            <div className="w-full bg-app-bg rounded-full h-2 overflow-hidden">
              <div
                className="bg-brand-lime h-2 rounded-full transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              ></div>
            </div>
          </div>

          <div className="mt-4 bg-brand-lime/20 border border-brand-lime p-3 rounded-xl flex items-center gap-3">
            <HelpCircle size={20} className="text-brand-dark flex-shrink-0" />
            <p className="text-xs sm:text-sm text-brand-dark font-medium">
              Complete today's survey to earn <strong>{reward.toLocaleString()} RWF</strong>
            </p>
          </div>
        </div>

        {pageError && (
          <div className="bg-red-50 border border-red-200 text-red-600 p-3 rounded-xl mb-4 text-sm flex items-start gap-2">
            <AlertCircle size={18} className="flex-shrink-0 mt-0.5" />
            <span>{pageError}</span>
          </div>
        )}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 p-3 rounded-xl mb-4 text-sm flex items-start gap-2">
            <AlertCircle size={18} className="flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div className="space-y-4 mb-6">
          {currentQuestions.map((q) => (
            <div key={q.id} className="bg-app-card rounded-2xl p-5 shadow-card border border-app-border">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-start gap-2 flex-1">
                  <span className="bg-brand-dark text-white text-xs font-bold w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0">
                    {q.question_number}
                  </span>
                  <div>
                    <p className="text-sm sm:text-base font-semibold text-app-textMain leading-snug">
                      {q.question_text}
                    </p>
                    {q.category && (
                      <p className="text-[10px] text-app-textMuted mt-1 uppercase tracking-wide">
                        {q.category}
                      </p>
                    )}
                  </div>
                </div>
                {q.is_required && (
                  <span className="text-[10px] bg-red-100 text-red-600 px-2 py-1 rounded font-bold flex-shrink-0">
                    Required
                  </span>
                )}
              </div>

              {q.question_type === 'single' && q.options && (
                <div className="space-y-2 mt-3">
                  {q.options.map((opt) => (
                    <label
                      key={opt}
                      className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                        answers[q.id] === opt
                          ? 'bg-brand-lime/20 border-brand-lime'
                          : 'bg-app-bg border-app-border hover:border-brand-lime/50'
                      }`}
                    >
                      <input
                        type="radio"
                        name={q.id}
                        value={opt}
                        checked={answers[q.id] === opt}
                        onChange={() => handleAnswer(q.id, opt)}
                        className="w-4 h-4 accent-brand-dark"
                      />
                      <span className="text-sm text-app-textMain">{opt}</span>
                    </label>
                  ))}
                </div>
              )}

              {q.question_type === 'multiple' && q.options && (
                <div className="space-y-2 mt-3">
                  {q.options.map((opt) => {
                    const selected = (answers[q.id] || []).includes(opt);
                    return (
                      <label
                        key={opt}
                        className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                          selected
                            ? 'bg-brand-lime/20 border-brand-lime'
                            : 'bg-app-bg border-app-border hover:border-brand-lime/50'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={selected}
                          onChange={() => handleMultiple(q.id, opt)}
                          className="w-4 h-4 accent-brand-dark rounded"
                        />
                        <span className="text-sm text-app-textMain">{opt}</span>
                      </label>
                    );
                  })}
                </div>
              )}

              {q.question_type === 'text' && (
                <input
                  type="text"
                  value={answers[q.id] || ''}
                  onChange={(e) => handleAnswer(q.id, e.target.value)}
                  placeholder="Your answer..."
                  className="w-full bg-app-bg border border-app-border rounded-xl px-4 py-3 text-sm text-app-textMain focus:outline-none focus:ring-2 focus:ring-brand-lime mt-3"
                />
              )}

              {q.question_type === 'textarea' && (
                <textarea
                  value={answers[q.id] || ''}
                  onChange={(e) => handleAnswer(q.id, e.target.value)}
                  placeholder="Share your thoughts..."
                  rows={4}
                  className="w-full bg-app-bg border border-app-border rounded-xl px-4 py-3 text-sm text-app-textMain focus:outline-none focus:ring-2 focus:ring-brand-lime mt-3 resize-none"
                />
              )}
            </div>
          ))}
        </div>

        <div className="flex justify-between items-center gap-3 pb-8">
          <button
            onClick={handlePrev}
            disabled={currentPage === 0}
            className="flex items-center gap-2 bg-app-card border border-app-border text-app-textMain px-6 py-3 rounded-xl font-semibold text-sm hover:bg-app-bg transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ArrowLeft size={18} /> Previous
          </button>

          {currentPage < totalPages - 1 ? (
            <button
              onClick={handleNext}
              className="flex items-center gap-2 bg-brand-dark text-white px-6 py-3 rounded-xl font-bold text-sm hover:bg-opacity-90 transition-all"
            >
              Next <ArrowRight size={18} />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="flex items-center gap-2 bg-brand-dark text-white px-6 py-3 rounded-xl font-bold text-sm hover:bg-opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <><Loader2 className="animate-spin" size={18} /> Submitting...</>
              ) : (
                <>Submit Survey <CheckCircle2 size={18} /></>
              )}
            </button>
          )}
        </div>

      </div>
    </div>
  );
};