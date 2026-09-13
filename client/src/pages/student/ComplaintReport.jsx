import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../../api/apiClient';
import { useToast } from '../../context/ToastContext';
import {
  AlertOctagon,
  Sparkles,
  CheckCircle2,
  Upload,
  ArrowRight,
  Loader2,
  Info,
  MapPin
} from 'lucide-react';

export default function ComplaintReport() {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Internet/Wi-Fi',
    location: '',
    priority: 'MEDIUM'
  });
  const [imageFile, setImageFile] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const { success, error, info } = useToast();
  const navigate = useNavigate();

  const categories = [
    'Classroom',
    'Laboratory',
    'Hostel',
    'Library',
    'Internet/Wi-Fi',
    'Electricity',
    'Water',
    'Sanitation',
    'Transport',
    'Security',
    'Other'
  ];

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAiAssist = async () => {
    if (!formData.title || !formData.description) {
      error('Please enter a title and description before requesting AI triage analysis.');
      return;
    }

    setAnalyzing(true);
    try {
      const res = await apiClient.post('/complaints/ai-assist', {
        title: formData.title,
        description: formData.description
      });

      if (res.data.success) {
        setAiSuggestions(res.data.data);
        info('AI analysis ready. Review the suggestions below.');
      }
    } catch (err) {
      error('Could not get AI suggestions: ' + (err.response?.data?.message || err.message));
    } finally {
      setAnalyzing(false);
    }
  };

  const applyAiSuggestions = () => {
    if (!aiSuggestions) return;
    setFormData((prev) => ({
      ...prev,
      category: aiSuggestions.category || prev.category,
      priority: aiSuggestions.priority || prev.priority
    }));
    success('AI suggested category and priority applied to your form!');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.description || !formData.location) {
      error('Please fill in Title, Description, and Location.');
      return;
    }

    setSubmitting(true);
    try {
      const data = new FormData();
      data.append('title', formData.title);
      data.append('description', formData.description);
      data.append('category', formData.category);
      data.append('location', formData.location);
      data.append('priority', formData.priority);

      if (aiSuggestions) {
        data.append('aiCategory', aiSuggestions.category || '');
        data.append('aiPriority', aiSuggestions.priority || '');
        data.append('aiDepartment', aiSuggestions.department || '');
        data.append('aiSummary', aiSuggestions.summary || '');
      }

      if (imageFile) {
        data.append('image', imageFile);
      }

      const res = await apiClient.post('/complaints', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.data.success) {
        success('Complaint submitted successfully and logged for admin review!');
        navigate(`/complaints/${res.data.data.id}`);
      }
    } catch (err) {
      error(err.response?.data?.message || err.message || 'Failed to submit complaint.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
          <AlertOctagon className="w-7 h-7 text-amber-500" />
          Report Campus Problem
        </h1>
        <p className="text-xs text-slate-500 mt-1 font-medium">
          Log an issue regarding campus infrastructure, hostel, Wi-Fi, labs, or sanitation. AI assists in automated priority routing.
        </p>
      </div>

      {/* Main Form */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Problem Title */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Problem Title *
            </label>
            <input
              type="text"
              name="title"
              required
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g. Wi-Fi router not working in CSE Lab 302"
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition"
            />
          </div>

          {/* Detailed Description */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                Detailed Description *
              </label>
              <button
                type="button"
                onClick={handleAiAssist}
                disabled={analyzing || !formData.title || !formData.description}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-700 disabled:opacity-50 transition"
              >
                {analyzing ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Analyzing with AI...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                    <span>AI Analyze & Auto-Suggest</span>
                  </>
                )}
              </button>
            </div>
            <textarea
              name="description"
              required
              rows={4}
              value={formData.description}
              onChange={handleChange}
              placeholder="Explain what happened, how many students are affected, when the problem started..."
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition"
            />
          </div>

          {/* AI Suggestion Box */}
          {aiSuggestions && (
            <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200 space-y-2.5 animate-in fade-in duration-200">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-800 uppercase tracking-wide">
                  <Sparkles className="w-4 h-4 text-indigo-600" />
                  AI Triage Recommendations
                </span>
                <button
                  type="button"
                  onClick={applyAiSuggestions}
                  className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-sm transition"
                >
                  Apply Suggestions
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                <div className="bg-white/80 p-2.5 rounded-xl border border-indigo-100">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Suggested Category</span>
                  <span className="font-semibold text-slate-800">{aiSuggestions.category}</span>
                </div>
                <div className="bg-white/80 p-2.5 rounded-xl border border-indigo-100">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Priority</span>
                  <span className={`font-bold ${aiSuggestions.priority === 'HIGH' ? 'text-rose-600' : 'text-amber-600'}`}>
                    {aiSuggestions.priority}
                  </span>
                </div>
                <div className="bg-white/80 p-2.5 rounded-xl border border-indigo-100">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Concerned Dept</span>
                  <span className="font-semibold text-slate-800 truncate block">{aiSuggestions.department}</span>
                </div>
              </div>

              {aiSuggestions.summary && (
                <p className="text-xs text-indigo-950 font-medium pt-1">
                  <span className="font-bold">AI Summary:</span> {aiSuggestions.summary}
                </p>
              )}
            </div>
          )}

          {/* Category & Priority Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Category *
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Priority Level *
              </label>
              <select
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition"
              >
                <option value="LOW">LOW (Minor inconvenience)</option>
                <option value="MEDIUM">MEDIUM (Standard maintenance)</option>
                <option value="HIGH">HIGH (Urgent outage or safety risk)</option>
              </select>
            </div>
          </div>

          {/* Location */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Exact Location *
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                name="location"
                required
                value={formData.location}
                onChange={handleChange}
                placeholder="e.g. Block C, 3rd Floor, CSE Lab 302, Row 4"
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition"
              />
            </div>
          </div>

          {/* Image Upload (Optional) */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Attach Photo / Evidence (Optional)
            </label>
            <div className="flex items-center gap-3">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setImageFile(e.target.files[0])}
                className="block w-full text-xs text-slate-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200 cursor-pointer"
              />
              {imageFile && (
                <span className="text-xs text-emerald-600 font-medium flex items-center gap-1 shrink-0">
                  <CheckCircle2 className="w-4 h-4" /> Ready
                </span>
              )}
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-3">
            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 py-3 px-6 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold shadow-sm transition disabled:opacity-60"
            >
              {submitting ? 'Registering Complaint in Database...' : 'Submit Complaint'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
