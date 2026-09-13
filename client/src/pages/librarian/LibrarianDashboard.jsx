import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import apiClient from '../../api/apiClient';
import StatCard from '../../components/common/StatCard';
import Loader from '../../components/common/Loader';
import {
  BookOpen,
  Library,
  Clock,
  AlertTriangle,
  IndianRupee,
  Plus,
  Repeat,
  ArrowRight
} from 'lucide-react';

export default function LibrarianDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        setLoading(true);
        const res = await apiClient.get('/library/stats');
        if (res.data.success) {
          setStats(res.data.stats);
        }
      } catch (err) {
        console.error('[Librarian Stats Error]', err);
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, []);

  if (loading) {
    return <Loader message="Fetching library inventory metrics..." />;
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-semibold border border-amber-200 mb-2">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Library Administration Portal</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Library Operations & Inventory Dashboard
          </h1>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            Manage book stocks, issue/return circulation desk, and overdue student fines.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/librarian/books"
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-sm transition flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Manage Catalog</span>
          </Link>
          <Link
            to="/librarian/operations"
            className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-semibold shadow-sm transition flex items-center gap-1.5"
          >
            <Repeat className="w-3.5 h-3.5" />
            <span>Issue / Return Desk</span>
          </Link>
        </div>
      </div>

      {/* Primary Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="Total Book Titles"
          value={stats?.totalTitles || 0}
          subtitle={`${stats?.totalCopies || 0} total physical copies`}
          icon={Library}
          color="indigo"
        />
        <StatCard
          title="Active Book Loans"
          value={stats?.activeIssues || 0}
          subtitle="Currently checked out by students"
          icon={BookOpen}
          color="sky"
        />
        <StatCard
          title="Overdue Returns"
          value={stats?.overdueIssues || 0}
          subtitle="Past student return due date"
          icon={AlertTriangle}
          color={stats?.overdueIssues > 0 ? 'rose' : 'emerald'}
        />
        <StatCard
          title="Fines Collected"
          value={`₹${(stats?.totalFinesCollected || 0).toFixed(2)}`}
          subtitle="Total historical overdue fees"
          icon={IndianRupee}
          color="amber"
        />
      </div>

      {/* Quick Action Operations Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between">
          <div className="space-y-2">
            <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Plus className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Add New Book to Inventory</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Register new textbooks, assign ISBN, shelf location (e.g. CS-A-12), and total copy count into the college database.
            </p>
          </div>
          <Link
            to="/librarian/books"
            className="mt-5 inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-700"
          >
            Open Book Catalog Management <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between">
          <div className="space-y-2">
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Repeat className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Circulation Desk (Issue / Return)</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Check out books to students by student ID / email, process return transactions, and automatically compute ₹10/day overdue fines.
            </p>
          </div>
          <Link
            to="/librarian/operations"
            className="mt-5 inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-700"
          >
            Launch Issue & Return Desk <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
