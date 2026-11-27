import React, { useState, useEffect } from 'react';
import apiClient from '../../api/apiClient';
import { useToast } from '../../context/ToastContext';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import StatusBadge from '../../components/common/StatusBadge';
import {
  BrainCircuit,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Sparkles,
  ArrowRight,
  TrendingUp,
  Award,
  Loader2,
  RotateCcw
} from 'lucide-react';

export default function PracticeMode() {
  const [subject, setSubject] = useState('DBMS');
  const [difficulty, setDifficulty] = useState('All');
  const [questions, setQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState('');
  const [evaluating, setEvaluating] = useState(false);
  const [lastResult, setLastResult] = useState(null);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [stats, setStats] = useState(null);
  const { success, error } = useToast();

  const subjects = ['DBMS', 'Operating Systems', 'Data Structures', 'Computer Networks', 'C/C++', 'Python'];
  const difficulties = ['All', 'Easy', 'Medium', 'Hard'];

  useEffect(() => {
    fetchQuestions();
    fetchStats();
  }, [subject, difficulty]);

  const fetchQuestions = async () => {
    try {
      setLoadingQuestions(true);
      setLastResult(null);
      setSelectedAnswer('');
      setCurrentIdx(0);

      const params = {};
      if (subject !== 'All') params.subject = subject;
      if (difficulty !== 'All') params.difficulty = difficulty;

      const res = await apiClient.get('/practice/questions', { params });
      if (res.data?.success) {
        setQuestions(Array.isArray(res.data.data) ? res.data.data : []);
      }
    } catch (err) {
      console.error('[Fetch Practice Questions Error]', err);
    } finally {
      setLoadingQuestions(false);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await apiClient.get('/practice/stats');
      if (res.data?.success && res.data.stats) {
        setStats(res.data.stats);
      }
    } catch (_) {}
  };

  const currentQ = Array.isArray(questions) ? questions[currentIdx] : undefined;

  const handleSubmitAnswer = async () => {
    if (!selectedAnswer.trim() || !currentQ) return;

    setEvaluating(true);
    try {
      const res = await apiClient.post('/practice/submit', {
        questionId: currentQ.id,
        studentAnswer: selectedAnswer.trim()
      });

      if (res.data.success) {
        setLastResult(res.data.data);
        fetchStats();
      }
    } catch (err) {
      error(err.response?.data?.message || 'Failed to submit answer.');
    } finally {
      setEvaluating(false);
    }
  };

  const handleNext = () => {
    setLastResult(null);
    setSelectedAnswer('');
    if (currentIdx < questions.length - 1) {
      setCurrentIdx(currentIdx + 1);
    } else {
      fetchQuestions(); // cycle new random batch
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <BrainCircuit className="w-7 h-7 text-indigo-600" />
            AI Engineering Practice Mode
          </h1>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            Test conceptual readiness with interactive engineering MCQs and technical prompts graded by AI.
          </p>
        </div>

        {/* Real Stats Pill */}
        {stats && (
          <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-2xl border border-slate-200/80 shadow-2xs self-start sm:self-auto text-xs">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Attempted</span>
              <strong className="text-slate-800">{stats.attempted}</strong>
            </div>
            <div className="h-6 w-px bg-slate-200" />
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Accuracy</span>
              <strong className="text-indigo-600 font-extrabold">{stats.accuracy}%</strong>
            </div>
          </div>
        )}
      </div>

      {/* Selectors Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-wrap items-center gap-4">
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
            Subject
          </label>
          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="px-3.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {subjects.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
            Difficulty
          </label>
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className="px-3.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {difficulties.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>

        <button
          onClick={fetchQuestions}
          className="self-end ml-auto px-3.5 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 transition flex items-center gap-1.5"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Shuffle Questions</span>
        </button>
      </div>

      {/* Question Runner Card */}
      {loadingQuestions ? (
        <Loader message="Loading engineering practice questions..." />
      ) : !currentQ ? (
        <EmptyState
          title="No questions available"
          description="Try changing the subject or difficulty filter."
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
          {/* Question Header */}
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold font-mono text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-lg">
                Question {currentIdx + 1} of {questions.length}
              </span>
              <span className="text-xs font-semibold text-slate-500">{currentQ.subject} • {currentQ.topic}</span>
            </div>
            <StatusBadge status={currentQ.difficulty} type="difficulty" />
          </div>

          {/* Question Prompt */}
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
              {currentQ.question_text}
            </h3>
            <span className="text-[10px] uppercase font-bold text-slate-400 block mt-1">
              Type: {currentQ.question_type}
            </span>
          </div>

          {/* Options or Answer Input */}
          <div className="space-y-3">
            {currentQ.options && currentQ.options.length > 0 ? (
              /* MCQ Options */
              <div className="grid grid-cols-1 gap-2.5">
                {currentQ.options.map((opt, i) => (
                  <label
                    key={i}
                    className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition ${
                      selectedAnswer === opt
                        ? 'border-indigo-600 bg-indigo-50/50 text-indigo-950 font-semibold'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-700 font-medium'
                    }`}
                  >
                    <input
                      type="radio"
                      name="mcq"
                      value={opt}
                      checked={selectedAnswer === opt}
                      onChange={() => setSelectedAnswer(opt)}
                      disabled={!!lastResult}
                      className="mt-0.5 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="text-xs leading-relaxed">{opt}</span>
                  </label>
                ))}
              </div>
            ) : (
              /* Free Text Answer Input */
              <textarea
                rows={4}
                value={selectedAnswer}
                onChange={(e) => setSelectedAnswer(e.target.value)}
                disabled={!!lastResult}
                placeholder="Type your explanation, formula, or code answer here..."
                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
              />
            )}
          </div>

          {/* Evaluation Result Display */}
          {lastResult && (
            <div
              className={`p-5 rounded-2xl border space-y-3 animate-in fade-in duration-200 ${
                lastResult.is_correct
                  ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                  : 'bg-rose-50/70 border-rose-200 text-rose-950'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {lastResult.is_correct ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  ) : (
                    <XCircle className="w-5 h-5 text-rose-600" />
                  )}
                  <span className="font-extrabold text-sm">
                    {lastResult.is_correct ? 'Correct! Well done.' : 'Incorrect.'}
                  </span>
                </div>
                <span className="text-xs font-extrabold px-2 py-0.5 rounded bg-white/80 border">
                  Score: {lastResult.score}/10
                </span>
              </div>

              <p className="text-xs leading-relaxed">
                <strong>Feedback:</strong> {lastResult.feedback}
              </p>

              {lastResult.correctAnswer && !lastResult.is_correct && (
                <div className="p-3 bg-white/80 rounded-xl border border-rose-100 text-xs text-slate-800">
                  <strong className="block text-slate-500 text-[10px] uppercase font-bold">Standard Reference Answer</strong>
                  {lastResult.correctAnswer}
                </div>
              )}

              {lastResult.improvement_tip && (
                <p className="text-xs text-indigo-900 bg-white/80 p-3 rounded-xl border border-indigo-100">
                  💡 <strong>Improvement Tip:</strong> {lastResult.improvement_tip}
                </p>
              )}
            </div>
          )}

          {/* Action Footer */}
          <div className="pt-2 flex items-center justify-between border-t border-slate-100">
            <span className="text-xs text-slate-400">
              Submit to record in your academic history
            </span>

            {!lastResult ? (
              <button
                type="button"
                onClick={handleSubmitAnswer}
                disabled={evaluating || !selectedAnswer.trim()}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-sm transition flex items-center gap-1.5 disabled:opacity-50"
              >
                {evaluating ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" /> AI Evaluating...
                  </>
                ) : (
                  <>
                    <span>Submit Answer</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleNext}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-sm transition flex items-center gap-1.5"
              >
                <span>{currentIdx < questions.length - 1 ? 'Next Question' : 'Practice More'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Recent Practice History Table */}
      {stats?.recentAttempts && stats.recentAttempts.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
          <h3 className="text-sm font-bold text-slate-900 mb-4">
            Recent Practice Attempts
          </h3>
          <div className="divide-y divide-slate-100 text-xs">
            {stats.recentAttempts.map((att) => (
              <div key={att.id} className="py-3 flex items-start justify-between gap-4">
                <div className="space-y-1 flex-1">
                  <span className="font-bold text-slate-800">{att.subject} • {att.topic}</span>
                  <p className="text-slate-500 line-clamp-1">{att.question_text}</p>
                </div>
                <div className="text-right shrink-0">
                  <span
                    className={`font-extrabold px-2 py-0.5 rounded text-[11px] ${
                      att.is_correct ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    {att.is_correct ? 'Passed' : 'Failed'} ({att.score}/10)
                  </span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">
                    {new Date(att.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
