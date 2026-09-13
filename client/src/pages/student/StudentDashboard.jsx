import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import apiClient from '../../api/apiClient';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import Loader from '../../components/common/Loader';
import {
  AlertOctagon,
  BookOpen,
  FileCheck,
  BrainCircuit,
  Bot,
  ArrowRight,
  Clock,
  Calendar,
  Sparkles,
  ChevronRight,
  TrendingUp,
  Award
} from 'lucide-react';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    activeComplaints: 0,
    resolvedComplaints: 0,
    issuedBooks: 0,
    nextDueDate: null,
    latestAtsScore: null,
    practiceAccuracy: 0,
    questionsAttempted: 0
  });
  const [recentComplaints, setRecentComplaints] = useState([]);
  const [issuedBooksList, setIssuedBooksList] = useState([]);

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        setLoading(true);
        // Parallel queries to PostgreSQL
        const [complaintsRes, booksRes, resumeRes, practiceRes] = await Promise.allSettled([
          apiClient.get('/complaints'),
          apiClient.get('/library/my-books'),
          apiClient.get('/resumes/history'),
          apiClient.get('/practice/stats')
        ]);

        let activeC = 0;
        let resolvedC = 0;
        let compList = [];

        if (complaintsRes.status === 'fulfilled' && complaintsRes.value.data.success) {
          const list = complaintsRes.value.data.data;
          compList = list.slice(0, 4);
          list.forEach(c => {
            if (c.status === 'RESOLVED') resolvedC++;
            else if (c.status !== 'REJECTED') activeC++;
          });
        }

        let issuedB = 0;
        let nextDue = null;
        let myBooks = [];

        if (booksRes.status === 'fulfilled' && booksRes.value.data.success) {
          const bList = booksRes.value.data.data;
          const activeIssues = bList.filter(b => b.status === 'ISSUED');
          issuedB = activeIssues.length;
          myBooks = activeIssues.slice(0, 3);

          if (activeIssues.length > 0) {
            // Find earliest due date
            const sortedDates = activeIssues
              .map(b => new Date(b.due_date))
              .sort((a, b) => a - b);
            nextDue = sortedDates[0].toLocaleDateString();
          }
        }

        let latestAts = null;
        if (resumeRes.status === 'fulfilled' && resumeRes.value.data.success) {
          const rList = resumeRes.value.data.data;
          if (rList.length > 0) {
            latestAts = rList[0].ats_score;
          }
        }

        let pAccuracy = 0;
        let pAttempted = 0;
        if (practiceRes.status === 'fulfilled' && practiceRes.value.data.success) {
          pAccuracy = practiceRes.value.data.stats.accuracy;
          pAttempted = practiceRes.value.data.stats.attempted;
        }

        setStats({
          activeComplaints: activeC,
          resolvedComplaints: resolvedC,
          issuedBooks: issuedB,
          nextDueDate: nextDue,
          latestAtsScore: latestAts,
          practiceAccuracy: pAccuracy,
          questionsAttempted: pAttempted
        });
        setRecentComplaints(compList);
        setIssuedBooksList(myBooks);
      } catch (err) {
        console.error('[Dashboard Error]', err);
      } finally {
        setLoading(false);
      }
    }

    fetchDashboardData();
  }, []);

  if (loading) {
    return <Loader message="Loading your student workspace..." />;
  }

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-indigo-200 text-xs font-semibold backdrop-blur-md mb-3">
            <Sparkles className="w-3.5 h-3.5 text-indigo-300" />
            <span>CampusMate 2026 Edition</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Hello, {user?.fullName?.split(' ')[0] || 'Student'}! 👋
          </h1>
          <p className="text-indigo-200 text-sm mt-2 leading-relaxed">
            Welcome to your unified college assistant. Track your campus concerns, borrow library books, analyze your technical resume, and prepare for exams with AI.
          </p>
          <div className="flex flex-wrap items-center gap-3 mt-5">
            <span className="text-xs bg-white/10 px-3 py-1.5 rounded-xl font-medium flex items-center gap-1">
              🏫 {user?.college || 'My College'}
            </span>
            <span className="text-xs bg-white/10 px-3 py-1.5 rounded-xl font-medium">
              🏛️ {user?.branch || 'Computer Science'}
            </span>
            <span className="text-xs bg-white/10 px-3 py-1.5 rounded-xl font-medium">
              📅 {user?.yearSemester || '6th Semester'}
            </span>
            <span className="text-xs bg-white/10 px-3 py-1.5 rounded-xl font-medium">
              🆔 {user?.rollNumber || 'CS2022-042'}
            </span>
          </div>
        </div>
      </div>

      {/* Real PostgreSQL Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="Active Complaints"
          value={stats.activeComplaints}
          subtitle={`${stats.resolvedComplaints} resolved historically`}
          icon={AlertOctagon}
          color={stats.activeComplaints > 0 ? 'amber' : 'emerald'}
        />
        <StatCard
          title="Books Currently Issued"
          value={stats.issuedBooks}
          subtitle={stats.nextDueDate ? `Due by ${stats.nextDueDate}` : 'No active due dates'}
          icon={BookOpen}
          color="indigo"
        />
        <StatCard
          title="Latest Resume Score"
          value={stats.latestAtsScore ? `${stats.latestAtsScore}/100` : 'Not tested'}
          subtitle={stats.latestAtsScore ? 'AI ATS assessment' : 'Upload resume to analyze'}
          icon={FileCheck}
          color={stats.latestAtsScore >= 70 ? 'emerald' : 'sky'}
        />
        <StatCard
          title="Practice Accuracy"
          value={`${stats.practiceAccuracy}%`}
          subtitle={`${stats.questionsAttempted} questions attempted`}
          icon={BrainCircuit}
          color="violet"
        />
      </div>

      {/* 4 Core Module Action Cards */}
      <div>
        <h2 className="text-base font-bold text-slate-900 tracking-tight mb-4">
          Core Campus Modules
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Card 1: Problem Reporting */}
          <Link
            to="/complaints/new"
            className="group bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md hover:border-indigo-400 transition flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                <AlertOctagon className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900 group-hover:text-indigo-600 transition">
                Report Campus Problem
              </h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Submit Wi-Fi, lab, hostel, or water issues. AI automatically triages priority & department.
              </p>
            </div>
            <div className="mt-5 flex items-center text-xs font-semibold text-indigo-600 group-hover:translate-x-1 transition-transform">
              <span>Submit Complaint</span>
              <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </div>
          </Link>

          {/* Card 2: Smart Library */}
          <Link
            to="/library"
            className="group bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md hover:border-indigo-400 transition flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                <BookOpen className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900 group-hover:text-indigo-600 transition">
                Smart Library
              </h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Search academic books, view real-time shelf copies, and get AI catalog recommendations.
              </p>
            </div>
            <div className="mt-5 flex items-center text-xs font-semibold text-indigo-600 group-hover:translate-x-1 transition-transform">
              <span>Search Catalog</span>
              <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </div>
          </Link>

          {/* Card 3: AI Resume Analyzer */}
          <Link
            to="/resume"
            className="group bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md hover:border-indigo-400 transition flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                <FileCheck className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900 group-hover:text-indigo-600 transition">
                AI Resume Analyzer
              </h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Upload resume for role-targeted ATS scoring, detected tech skills, and actionable bullet improvements.
              </p>
            </div>
            <div className="mt-5 flex items-center text-xs font-semibold text-indigo-600 group-hover:translate-x-1 transition-transform">
              <span>Analyze Resume</span>
              <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </div>
          </Link>

          {/* Card 4: AI Study Assistant */}
          <Link
            to="/study"
            className="group bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md hover:border-indigo-400 transition flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                <Bot className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900 group-hover:text-indigo-600 transition">
                AI Study Assistant
              </h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Engineering subject tutor providing structured explanations, examples, pitfalls & exam tips.
              </p>
            </div>
            <div className="mt-5 flex items-center text-xs font-semibold text-indigo-600 group-hover:translate-x-1 transition-transform">
              <span>Ask Questions</span>
              <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </div>
          </Link>
        </div>
      </div>

      {/* Two-Column Recent Activity Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Recent Complaints */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900">Your Recent Complaints</h3>
            <Link to="/complaints" className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1">
              View All <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentComplaints.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">No complaints filed yet. Campus facilities running smoothly!</p>
          ) : (
            <div className="space-y-3">
              {recentComplaints.map((c) => (
                <Link
                  key={c.id}
                  to={`/complaints/${c.id}`}
                  className="block p-3.5 rounded-xl border border-slate-100 hover:border-indigo-200 hover:bg-slate-50/70 transition"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-bold text-slate-800 line-clamp-1">{c.title}</p>
                    <StatusBadge status={c.status} />
                  </div>
                  <div className="flex items-center gap-3 text-[11px] text-slate-400 mt-2">
                    <span>{c.category}</span>
                    <span>•</span>
                    <span className="truncate">{c.location}</span>
                    <span>•</span>
                    <span>{new Date(c.created_at).toLocaleDateString()}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Right: Borrowed Books */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900">Currently Borrowed Books</h3>
            <Link to="/library/my-books" className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1">
              View All <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {issuedBooksList.length === 0 ? (
            <div className="py-6 text-center">
              <p className="text-xs text-slate-500">You do not have any books currently checked out.</p>
              <Link
                to="/library"
                className="inline-block mt-3 text-xs font-semibold text-indigo-600 hover:underline"
              >
                Browse Library Catalog →
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {issuedBooksList.map((b) => (
                <div
                  key={b.id}
                  className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/50 flex items-center justify-between"
                >
                  <div>
                    <p className="text-xs font-bold text-slate-800 line-clamp-1">{b.title}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">{b.author} • Shelf: {b.shelf_location}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-[11px] font-semibold text-indigo-600 block">
                      Due: {new Date(b.due_date).toLocaleDateString()}
                    </span>
                    {b.isOverdue && (
                      <span className="text-[10px] font-bold text-rose-600">
                        Overdue: Fine ₹{b.liveFine}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
