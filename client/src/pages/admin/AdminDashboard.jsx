import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import apiClient from '../../api/apiClient';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import Loader from '../../components/common/Loader';
import {
  ShieldCheck,
  AlertOctagon,
  Users,
  BookOpen,
  Building2,
  Clock,
  CheckCircle2,
  ArrowRight,
  TrendingUp,
  ChevronRight
} from 'lucide-react';

export default function AdminDashboard() {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchMetrics() {
      try {
        setLoading(true);
        const res = await apiClient.get('/admin/metrics');
        if (res.data.success) {
          setMetrics(res.data.metrics);
        }
      } catch (err) {
        console.error('[Admin Metrics Error]', err);
      } finally {
        setLoading(false);
      }
    }
    fetchMetrics();
  }, []);

  if (loading) {
    return <Loader message="Fetching college administrative metrics from PostgreSQL..." />;
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-50 text-rose-700 text-xs font-semibold border border-rose-200 mb-2">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Campus Administrator Control Center</span>
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          College Operations & Triage Overview
        </h1>
        <p className="text-xs text-slate-500 mt-1 font-medium">
          Real-time facility grievance routing, department SLA metrics, and campus resource statistics.
        </p>
      </div>

      {/* Primary Metrics Grid (Direct PostgreSQL queries) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="Total Complaints Logged"
          value={metrics?.totalComplaints || 0}
          subtitle="All-time campus reports"
          icon={AlertOctagon}
          color="indigo"
        />
        <StatCard
          title="Pending Review"
          value={metrics?.pendingComplaints || 0}
          subtitle="Awaiting triage or assignment"
          icon={Clock}
          color="amber"
        />
        <StatCard
          title="High Priority Escalations"
          value={metrics?.highPriorityComplaints || 0}
          subtitle="Urgent safety or utility issues"
          icon={AlertOctagon}
          color="rose"
        />
        <StatCard
          title="Resolved Cases"
          value={metrics?.resolvedComplaints || 0}
          subtitle="Maintenance successfully closed"
          icon={CheckCircle2}
          color="emerald"
        />
      </div>

      {/* Secondary Row: Students & Library Health */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Enrolled Students</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">{metrics?.totalStudents || 0}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Library Book Titles</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">{metrics?.totalBooks || 0}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <BookOpen className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Active Book Loans</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">{metrics?.activeLoans || 0}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Two Column Grid: Department Breakdown & Recent Triage */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Department Breakdown */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-indigo-600" /> Complaints by Department
            </h3>
            <Link to="/admin/departments" className="text-xs font-semibold text-indigo-600 hover:underline">
              View Departments
            </Link>
          </div>

          <div className="space-y-3">
            {metrics?.departmentBreakdown?.map((d, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                <span className="font-semibold text-slate-800">{d.name}</span>
                <span className="font-bold px-2 py-0.5 rounded-md bg-white border text-slate-700">
                  {d.complaint_count} ticket{d.complaint_count === 1 ? '' : 's'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Complaints Stream */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <AlertOctagon className="w-4 h-4 text-rose-600" /> Recent Campus Submissions
            </h3>
            <Link to="/admin/complaints" className="text-xs font-semibold text-indigo-600 hover:underline">
              Manage All Tickets
            </Link>
          </div>

          <div className="space-y-2.5">
            {metrics?.recentComplaints?.map((c) => (
              <Link
                key={c.id}
                to={`/complaints/${c.id}`}
                className="block p-3 rounded-xl border border-slate-100 hover:bg-slate-50/80 transition"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-800 line-clamp-1">{c.title}</span>
                  <StatusBadge status={c.status} />
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-400 mt-1">
                  <span>From: {c.student_name}</span>
                  <span>{new Date(c.created_at).toLocaleDateString()}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
