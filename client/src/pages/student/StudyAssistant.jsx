import React, { useState, useEffect, useRef } from 'react';
import apiClient from '../../api/apiClient';
import { useToast } from '../../context/ToastContext';
import Loader from '../../components/common/Loader';
import {
  Bot,
  Sparkles,
  Send,
  Plus,
  BookOpen,
  Code2,
  AlertTriangle,
  Lightbulb,
  CheckCircle2,
  Clock,
  HelpCircle,
  Loader2,
  MessageSquare,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

export default function StudyAssistant() {
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState('DBMS');
  const [sessions, setSessions] = useState([]);
  const [activeSession, setActiveSession] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputQuery, setInputQuery] = useState('');
  const [sending, setSending] = useState(false);
  const [loadingSessions, setLoadingSessions] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const messagesEndRef = useRef(null);
  const { error } = useToast();

  useEffect(() => {
    fetchSubjects();
    fetchSessions();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const fetchSubjects = async () => {
    try {
      const res = await apiClient.get('/study/subjects');
      if (res.data?.success) {
        setSubjects(Array.isArray(res.data.data) ? res.data.data : []);
      }
    } catch (_) {}
  };

  const fetchSessions = async (sub = selectedSubject) => {
    try {
      setLoadingSessions(true);
      const res = await apiClient.get(`/study/sessions?subject=${sub}`);
      if (res.data?.success) {
        const list = Array.isArray(res.data.data) ? res.data.data : [];
        setSessions(list);
        if (list.length > 0 && !activeSession) {
          selectSession(list[0]);
        }
      }
    } catch (err) {
      console.error('[Fetch Sessions Error]', err);
    } finally {
      setLoadingSessions(false);
    }
  };

  const selectSession = async (session) => {
    setActiveSession(session);
    try {
      setLoadingMessages(true);
      const res = await apiClient.get(`/study/sessions/${session.id}`);
      if (res.data?.success) {
        setMessages(Array.isArray(res.data.data) ? res.data.data : []);
      }
    } catch (err) {
      error('Failed to load session messages.');
    } finally {
      setLoadingMessages(false);
    }
  };

  const handleStartNewSession = async () => {
    try {
      const res = await apiClient.post('/study/sessions', {
        subject: selectedSubject,
        title: `${selectedSubject} Session - ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
      });
      if (res.data.success) {
        setSessions((prev) => [res.data.data, ...prev]);
        setActiveSession(res.data.data);
        setMessages([]);
      }
    } catch (err) {
      error('Failed to create new study session.');
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputQuery.trim() || sending) return;

    let currentSessionId = activeSession?.id;

    // If no active session, create one first
    if (!currentSessionId) {
      try {
        const createRes = await apiClient.post('/study/sessions', {
          subject: selectedSubject,
          title: inputQuery.slice(0, 40) + '...'
        });
        currentSessionId = createRes.data.data.id;
        setActiveSession(createRes.data.data);
        setSessions((prev) => [createRes.data.data, ...prev]);
      } catch (err) {
        error('Failed to initiate study session.');
        return;
      }
    }

    const userText = inputQuery.trim();
    setInputQuery('');

    // Optimistically add user message
    const tempUserMsg = {
      id: Date.now(),
      role: 'user',
      content: userText,
      created_at: new Date().toISOString()
    };
    setMessages((prev) => [...prev, tempUserMsg]);
    setSending(true);

    try {
      const res = await apiClient.post(`/study/sessions/${currentSessionId}/messages`, {
        message: userText
      });

      if (res.data.success) {
        setMessages((prev) => [...prev, res.data.data]);
      }
    } catch (err) {
      error(err.response?.data?.message || 'Error communicating with AI tutor.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <Bot className="w-7 h-7 text-indigo-600" />
            Engineering AI Study Assistant
          </h1>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            Subject-specific academic tutoring with structured 6-section breakdowns: concepts, code examples, pitfalls, and exam tips.
          </p>
        </div>

        {/* Subject Selector */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-500 hidden sm:inline">Subject:</span>
          <select
            value={selectedSubject}
            onChange={(e) => {
              const sub = e.target.value;
              setSelectedSubject(sub);
              setActiveSession(null);
              fetchSessions(sub);
            }}
            className="px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-indigo-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {subjects.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          <button
            onClick={handleStartNewSession}
            className="inline-flex items-center gap-1 px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-sm transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Chat</span>
          </button>
        </div>
      </div>

      {/* Main Workspace Layout (Sidebar + Chat) */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 min-h-[600px]">
        {/* Left: Previous Sessions */}
        <div className="lg:col-span-1 bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 flex flex-col justify-between">
          <div className="space-y-2">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2">
              {selectedSubject} Sessions
            </p>

            {loadingSessions ? (
              <Loader size="small" message="Loading..." />
            ) : sessions.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-6">No previous chats. Start a new session!</p>
            ) : (
              <div className="space-y-1 max-h-[480px] overflow-y-auto">
                {sessions.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => selectSession(s)}
                    className={`w-full text-left px-3 py-2.5 rounded-xl text-xs transition flex items-center gap-2 ${
                      activeSession?.id === s.id
                        ? 'bg-indigo-50 text-indigo-700 font-bold'
                        : 'text-slate-600 hover:bg-slate-50 font-medium'
                    }`}
                  >
                    <MessageSquare className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                    <span className="truncate">{s.title}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-400">
            Current Subject: <strong className="text-slate-700">{selectedSubject}</strong>
          </div>
        </div>

        {/* Right: Chat & Structured Explanation Canvas */}
        <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between min-h-[550px] overflow-hidden">
          {/* Chat Messages Stream */}
          <div className="flex-1 p-6 overflow-y-auto space-y-6 max-h-[550px]">
            {messages.length === 0 ? (
              <div className="py-16 text-center max-w-md mx-auto space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
                  <Bot className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-slate-900 text-sm">Ask your first question in {selectedSubject}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Try asking: "Explain normalization in DBMS", "Explain deadlock with a real-world example", or "Explain binary search step by step".
                </p>
              </div>
            ) : (
              messages.map((msg) => (
                <div key={msg.id} className="space-y-3">
                  {msg.role === 'user' ? (
                    /* User Bubble */
                    <div className="flex justify-end">
                      <div className="bg-indigo-600 text-white px-4 py-2.5 rounded-2xl rounded-tr-none text-xs font-medium max-w-xl shadow-sm">
                        {msg.content}
                      </div>
                    </div>
                  ) : (
                    /* Assistant 6-Part Structured Card */
                    <div className="flex gap-3 items-start max-w-3xl">
                      <div className="w-7 h-7 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0 mt-1">
                        <Sparkles className="w-4 h-4" />
                      </div>

                      <div className="flex-1 space-y-4">
                        {msg.structuredExplanation ? (
                          <div className="bg-slate-50/70 border border-slate-200/80 rounded-2xl p-5 space-y-4 text-xs">
                            {/* 1. Simple Explanation */}
                            <div>
                              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 block mb-1">
                                1. Simple Explanation
                              </span>
                              <p className="text-slate-800 font-medium leading-relaxed bg-white p-3 rounded-xl border border-slate-100">
                                {msg.structuredExplanation.simpleExplanation}
                              </p>
                            </div>

                            {/* 2. Detailed Explanation */}
                            <div>
                              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 block mb-1">
                                2. In-Depth Technical Breakdown
                              </span>
                              <div className="text-slate-700 leading-relaxed whitespace-pre-line bg-white p-3.5 rounded-xl border border-slate-100">
                                {msg.structuredExplanation.detailedExplanation}
                              </div>
                            </div>

                            {/* 3. Example */}
                            {msg.structuredExplanation.example && (
                              <div>
                                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 block mb-1 flex items-center gap-1">
                                  <Code2 className="w-3.5 h-3.5" /> 3. Practical Example / Code Walkthrough
                                </span>
                                <pre className="bg-slate-900 text-slate-100 p-4 rounded-xl text-[11px] font-mono overflow-x-auto">
                                  <code>{msg.structuredExplanation.example}</code>
                                </pre>
                              </div>
                            )}

                            {/* 4 & 5. Important Points & Common Mistakes */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              {/* Important Points */}
                              <div className="bg-white p-3.5 rounded-xl border border-slate-100">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 flex items-center gap-1 mb-2">
                                  <CheckCircle2 className="w-3 h-3" /> 4. Key Takeaways
                                </span>
                                <ul className="space-y-1.5 text-slate-600 text-[11px]">
                                  {msg.structuredExplanation.importantPoints?.map((pt, idx) => (
                                    <li key={idx} className="flex items-start gap-1.5">
                                      <span className="text-emerald-500 font-bold">•</span>
                                      <span>{pt}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>

                              {/* Common Mistakes */}
                              <div className="bg-white p-3.5 rounded-xl border border-slate-100">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 flex items-center gap-1 mb-2">
                                  <AlertTriangle className="w-3 h-3" /> 5. Common Exam Pitfalls
                                </span>
                                <ul className="space-y-1.5 text-slate-600 text-[11px]">
                                  {msg.structuredExplanation.commonMistakes?.map((mis, idx) => (
                                    <li key={idx} className="flex items-start gap-1.5">
                                      <span className="text-amber-500 font-bold">•</span>
                                      <span>{mis}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            </div>

                            {/* 6. Interview Tip */}
                            {msg.structuredExplanation.interviewTips && (
                              <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-xl text-amber-950 font-medium text-xs flex items-start gap-2">
                                <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                                <div>
                                  <strong className="block text-[11px] uppercase font-bold text-amber-800">
                                    6. Viva & Tech Interview Tip:
                                  </strong>
                                  {msg.structuredExplanation.interviewTips}
                                </div>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="bg-slate-50 p-4 rounded-2xl text-xs text-slate-700 leading-relaxed border border-slate-100">
                            {msg.content}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}

            {sending && (
              <div className="flex items-center gap-3 text-xs text-indigo-600 font-medium animate-pulse">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>AI Tutor is preparing your structured 6-section explanation...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Chat Input Bar */}
          <div className="p-4 border-t border-slate-100 bg-slate-50/50">
            <form onSubmit={handleSendMessage} className="flex items-center gap-2">
              <input
                type="text"
                value={inputQuery}
                onChange={(e) => setInputQuery(e.target.value)}
                placeholder={`Ask an academic question about ${selectedSubject}...`}
                disabled={sending}
                className="flex-1 px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-2xs"
              />
              <button
                type="submit"
                disabled={sending || !inputQuery.trim()}
                className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-sm transition flex items-center gap-1.5 disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Ask AI</span>
              </button>
            </form>
            <p className="text-[10px] text-slate-400 mt-2 text-center">
              CampusMate AI Tutor provides conceptual engineering explanations. Cross-verify university syllabus specific marks schemes.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
