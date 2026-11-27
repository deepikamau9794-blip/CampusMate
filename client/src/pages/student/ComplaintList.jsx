import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import apiClient from '../../api/apiClient';
import StatusBadge from '../../components/common/StatusBadge';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import { AlertOctagon, Plus, Search, Filter, ChevronRight, Calendar, MapPin } from 'lucide-react';

export default function ComplaintList() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const categories = [
    'All',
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

  const statuses = ['All', 'SUBMITTED', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'REJECTED'];

  useEffect(() => {
    async function fetchComplaints() {
      try {
        setLoading(true);
        const params = {};
        if (statusFilter !== 'All') params.status = statusFilter;
        if (categoryFilter !== 'All') params.category = categoryFilter;
        if (search) params.search = search;

        const res = await apiClient.get('/complaints', { params });
        if (res.data?.success) {
          setComplaints(Array.isArray(res.data.data) ? res.data.data : []);
        }
      } catch (err) {
        console.error('[Complaint List Error]', err);
      } finally {
        setLoading(false);
      }
    }

    const timer = setTimeout(() => {
      fetchComplaints();
    }, 200);

    return () => clearTimeout(timer);
  }, [statusFilter, categoryFilter, search]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <AlertOctagon className="w-6 h-6 text-indigo-600" />
            My Campus Complaints
          </h1>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            Review status updates and resolution timelines for reported campus issues.
          </p>
        </div>

        <Link
          to="/complaints/new"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl shadow-sm transition self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Report New Problem
        </Link>
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, location..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition"
          />
        </div>

        {/* Category & Status Filter */}
        <div className="flex items-center gap-2.5 w-full md:w-auto">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <Filter className="w-3.5 h-3.5" />
            <span className="font-semibold hidden sm:inline">Filter:</span>
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
          >
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
          >
            {statuses.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Complaints List */}
      {loading ? (
        <Loader message="Fetching complaints from PostgreSQL..." />
      ) : complaints.length === 0 ? (
        <EmptyState
          title="No complaints found"
          description="You have not submitted any complaints matching the current filters."
          actionLabel="Report a Campus Problem"
          onAction={() => (window.location.href = '/complaints/new')}
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="divide-y divide-slate-100">
            {complaints.map((c) => (
              <Link
                key={c.id}
                to={`/complaints/${c.id}`}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/80 transition group"
              >
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-mono font-bold text-slate-400">#{c.id}</span>
                    <h3 className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition truncate">
                      {c.title}
                    </h3>
                    <StatusBadge status={c.status} />
                    <StatusBadge status={c.priority} type="priority" />
                  </div>
                  <p className="text-xs text-slate-500 line-clamp-1">{c.description}</p>
                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400 font-medium pt-1">
                    <span className="text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md font-semibold">{c.category}</span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> {c.location}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> {new Date(c.created_at).toLocaleDateString()}
                    </span>
                    {c.department_name && (
                      <span className="text-slate-600 font-semibold">
                        Assigned: {c.department_name}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  <span className="text-xs font-semibold text-slate-400 group-hover:text-indigo-600 transition">View Details</span>
                  <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-600 group-hover:translate-x-1 transition" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
