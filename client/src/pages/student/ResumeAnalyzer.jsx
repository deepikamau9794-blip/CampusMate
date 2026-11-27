import React, { useState, useEffect } from 'react';
import apiClient from '../../api/apiClient';
import { useToast } from '../../context/ToastContext';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import {
  FileCheck,
  Upload,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Clock,
  ArrowRight,
  TrendingUp,
  Award,
  ChevronRight,
  BookOpen,
  Info,
  Loader2
} from 'lucide-react';

export default function ResumeAnalyzer() {
  const [targetRole, setTargetRole] = useState('Software Engineer Intern');
  const [customRole, setCustomRole] = useState('');
  const [file, setFile] = useState(null);
  const [rawText, setRawText] = useState('');
  const [inputMode, setInputMode] = useState('file'); // 'file' | 'text'
  const [analyzing, setAnalyzing] = useState(false);
  const [currentAnalysis, setCurrentAnalysis] = useState(null);
  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const { success, error, info } = useToast();

  const predefinedRoles = [
    'Software Engineer Intern',
    'Frontend Developer Intern',
    'Backend Engineer Intern',
    'Full Stack Developer',
    'Data Analyst Intern',
    'DevOps / Cloud Engineer',
    'Machine Learning Engineer'
  ];

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      setLoadingHistory(true);
      const res = await apiClient.get('/resumes/history');
      if (res.data?.success) {
        setHistory(Array.isArray(res.data.data) ? res.data.data : []);
      }
    } catch (err) {
      console.error('[Fetch Resume History Error]', err);
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleAnalyze = async (e) => {
    e.preventDefault();

    if (inputMode === 'file' && !file) {
      error('Please select a resume file (PDF or TXT) to upload.');
      return;
    }
    if (inputMode === 'text' && (!rawText || rawText.length < 50)) {
      error('Please paste your resume text (at least 50 characters).');
      return;
    }

    setAnalyzing(true);
    try {
      const activeRole = targetRole === 'Other' ? customRole : targetRole;
      const formData = new FormData();
      formData.append('targetRole', activeRole);

      if (inputMode === 'file' && file) {
        formData.append('resume', file);
      } else {
        formData.append('rawText', rawText);
      }

      const res = await apiClient.post('/resumes/analyze', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.data.success) {
        setCurrentAnalysis(res.data.data);
        success('Resume analyzed successfully!');
        fetchHistory();
      }
    } catch (err) {
      error(err.response?.data?.message || err.message || 'Analysis failed. Please try again.');
    } finally {
      setAnalyzing(false);
    }
  };

  const loadPastAnalysis = async (id) => {
    try {
      const res = await apiClient.get(`/resumes/${id}`);
      if (res.data.success) {
        setCurrentAnalysis(res.data.data);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch (err) {
      error('Failed to load past analysis.');
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
          <FileCheck className="w-6 h-6 text-indigo-600" />
          AI Resume ATS Analyzer
        </h1>
        <p className="text-xs text-slate-500 mt-1 font-medium">
          Upload your engineering resume to receive an AI ATS score, detected technical skills, missing role competencies, and targeted bullet improvements.
        </p>
      </div>

      {/* Upload & Configuration Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-8">
        <form onSubmit={handleAnalyze} className="space-y-6">
          {/* Target Role Selector */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Target Job Role
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition font-medium"
              >
                {predefinedRoles.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
                <option value="Other">Custom Role...</option>
              </select>

              {targetRole === 'Other' && (
                <input
                  type="text"
                  required
                  value={customRole}
                  onChange={(e) => setCustomRole(e.target.value)}
                  placeholder="Enter target role (e.g., Embedded Systems Engineer)"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition"
                />
              )}
            </div>
          </div>

          {/* Input Method Toggle */}
          <div>
            <div className="flex items-center gap-4 mb-2 text-xs font-bold">
              <button
                type="button"
                onClick={() => setInputMode('file')}
                className={`pb-1 border-b-2 transition ${
                  inputMode === 'file' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-400'
                }`}
              >
                Upload Document (PDF / TXT)
              </button>
              <button
                type="button"
                onClick={() => setInputMode('text')}
                className={`pb-1 border-b-2 transition ${
                  inputMode === 'text' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-400'
                }`}
              >
                Paste Resume Text
              </button>
            </div>

            {inputMode === 'file' ? (
              <div className="border-2 border-dashed border-slate-300 rounded-2xl p-8 text-center hover:border-indigo-400 transition bg-slate-50/50">
                <input
                  type="file"
                  id="resume-file"
                  accept=".pdf,.txt"
                  onChange={(e) => setFile(e.target.files[0])}
                  className="hidden"
                />
                <label htmlFor="resume-file" className="cursor-pointer flex flex-col items-center">
                  <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-3">
                    <Upload className="w-6 h-6" />
                  </div>
                  <span className="text-sm font-bold text-slate-800">
                    {file ? file.name : 'Click to select or drag and drop your resume'}
                  </span>
                  <span className="text-xs text-slate-400 mt-1">
                    Supports PDF or Plain Text (.txt) up to 10MB
                  </span>
                </label>
              </div>
            ) : (
              <textarea
                rows={6}
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                placeholder="Paste the raw text of your resume here (Education, Skills, Projects, Experience)..."
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition"
              />
            )}
          </div>

          <button
            type="submit"
            disabled={analyzing}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold shadow-sm transition flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {analyzing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Running AI ATS Evaluation Engine...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Analyze Resume with AI</span>
              </>
            )}
          </button>
        </form>
      </div>

      {/* Analysis Results Display */}
      {currentAnalysis && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-8 animate-in fade-in duration-300">
          {/* Header & Score Gauge */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-slate-100">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                Evaluation Target Role
              </span>
              <h2 className="text-xl font-extrabold text-slate-900 tracking-tight mt-0.5">
                {currentAnalysis.targetRole}
              </h2>
              <p className="text-xs text-slate-500 mt-1 flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                Analyzed on {new Date(currentAnalysis.createdAt).toLocaleString()}
              </p>
            </div>

            {/* ATS Score Dial */}
            <div className="flex items-center gap-4 bg-slate-50 px-6 py-4 rounded-2xl border border-slate-200/80 self-start sm:self-auto">
              <div className="text-center">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  ATS Match Score
                </span>
                <div className="flex items-baseline justify-center gap-1 mt-0.5">
                  <span
                    className={`text-3xl font-extrabold ${
                      currentAnalysis.atsScore >= 75
                        ? 'text-emerald-600'
                        : currentAnalysis.atsScore >= 55
                        ? 'text-amber-600'
                        : 'text-rose-600'
                    }`}
                  >
                    {currentAnalysis.atsScore}
                  </span>
                  <span className="text-xs text-slate-400 font-bold">/100</span>
                </div>
              </div>

              <div className="h-10 w-px bg-slate-200" />

              <div className="text-xs text-slate-500 max-w-[140px] leading-tight">
                {currentAnalysis.atsScore >= 75
                  ? 'Strong alignment for role!'
                  : currentAnalysis.atsScore >= 55
                  ? 'Moderate match. Review missing skills.'
                  : 'Needs structural keywords.'}
              </div>
            </div>
          </div>

          {/* Legal / AI Disclaimer Banner */}
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/60 flex items-start gap-2.5 text-xs text-slate-500">
            <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
            <p>
              <strong>Academic Assessment Notice:</strong> This score represents an AI-generated heuristic evaluation based on technical keywords and structure. It is designed for interview preparation and does not represent an official proprietary enterprise ATS decision.
            </p>
          </div>

          {/* Skills Grid: Detected vs Missing */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Detected Skills */}
            <div className="bg-emerald-50/50 p-5 rounded-2xl border border-emerald-100">
              <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-1.5 mb-3">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Detected Technical Skills ({currentAnalysis.detectedSkills?.length || 0})
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {currentAnalysis.detectedSkills?.map((s, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-white text-emerald-800 border border-emerald-200 shadow-2xs"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>

            {/* Missing / Recommended Skills */}
            <div className="bg-amber-50/50 p-5 rounded-2xl border border-amber-100">
              <h3 className="text-xs font-bold uppercase tracking-wider text-amber-800 flex items-center gap-1.5 mb-3">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                Missing / Recommended Skills ({currentAnalysis.missingSkills?.length || 0})
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {currentAnalysis.missingSkills?.map((s, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-white text-amber-900 border border-amber-200 shadow-2xs"
                  >
                    + {s}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Strengths & Weaknesses */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-3 flex items-center gap-1.5">
                <Award className="w-4 h-4 text-indigo-600" /> Resume Strengths
              </h3>
              <ul className="space-y-2 text-xs text-slate-600">
                {currentAnalysis.strengths?.map((str, i) => (
                  <li key={i} className="flex items-start gap-2 p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{str}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-3 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-500" /> Areas for Improvement
              </h3>
              <ul className="space-y-2 text-xs text-slate-600">
                {currentAnalysis.weaknesses?.map((w, i) => (
                  <li key={i} className="flex items-start gap-2 p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0 mt-1.5" />
                    <span>{w}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Actionable Advice & Bullet Point Rewrites */}
          <div className="p-5 rounded-2xl bg-indigo-50/50 border border-indigo-100 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-900 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-indigo-600" /> Formatting & Content Recommendations
            </h3>
            <ul className="space-y-1.5 text-xs text-slate-700">
              {currentAnalysis.formattingSuggestions?.map((f, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-indigo-600 font-bold">•</span>
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Section Specific Feedback */}
          {currentAnalysis.sectionFeedback && (
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Section-by-Section Feedback
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="font-bold text-slate-800 block mb-1">Education</span>
                  <p className="text-slate-600">{currentAnalysis.sectionFeedback.education}</p>
                </div>
                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="font-bold text-slate-800 block mb-1">Experience / Internships</span>
                  <p className="text-slate-600">{currentAnalysis.sectionFeedback.experience}</p>
                </div>
                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 sm:col-span-2">
                  <span className="font-bold text-slate-800 block mb-1">Technical Projects</span>
                  <p className="text-slate-600">{currentAnalysis.sectionFeedback.projects}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Past Analyses History */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
        <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
          <Clock className="w-4 h-4 text-slate-400" /> Past Resume Analyses ({history.length})
        </h3>

        {loadingHistory ? (
          <Loader size="small" message="Loading history..." />
        ) : history.length === 0 ? (
          <p className="text-xs text-slate-500 py-4 text-center">No past resume analyses recorded.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {history.map((item) => (
              <div
                key={item.id}
                onClick={() => loadPastAnalysis(item.id)}
                className="py-3 flex items-center justify-between hover:bg-slate-50/80 px-2 rounded-xl cursor-pointer transition"
              >
                <div>
                  <h4 className="text-xs font-bold text-slate-800">{item.target_role}</h4>
                  <p className="text-[11px] text-slate-400">
                    {item.file_name} • {new Date(item.created_at).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full ${
                      item.ats_score >= 75
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}
                  >
                    {item.ats_score}/100
                  </span>
                  <ChevronRight className="w-4 h-4 text-slate-300" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
