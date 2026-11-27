import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import apiClient from '../../api/apiClient';
import StatusBadge from '../../components/common/StatusBadge';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import { BookOpen, AlertTriangle, Calendar, Clock, MapPin, IndianRupee } from 'lucide-react';

export default function MyBooks() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('active'); // 'active' | 'history'
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchMyBooks() {
      try {
        setLoading(true);
        const res = await apiClient.get('/library/my-books');
        if (res.data?.success) {
          const list = Array.isArray(res.data.data) ? res.data.data : [];
          setIssues(list);
        }
      } catch (err) {
        console.error('[My Books Error]', err);
      } finally {
        setLoading(false);
      }
    }
    fetchMyBooks();
  }, []);

  const safeIssues = Array.isArray(issues) ? issues : [];
  const activeIssues = safeIssues.filter((i) => i.status === 'ISSUED');
  const pastIssues = safeIssues.filter((i) => i.status === 'RETURNED');

  const totalOutstandingFines = activeIssues.reduce((sum, item) => sum + (item.liveFine || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-indigo-600" />
            My Borrowed Books & Fines
          </h1>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            Monitor due dates, renewal timelines, and overdue fine calculations.
          </p>
        </div>

        {totalOutstandingFines > 0 && (
          <div className="px-4 py-2 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-2 text-xs font-bold text-rose-700">
            <AlertTriangle className="w-4 h-4 text-rose-600" />
            <span>Overdue Fines: ₹{totalOutstandingFines.toFixed(2)}</span>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-6 text-xs font-bold">
        <button
          onClick={() => setTab('active')}
          className={`pb-3 border-b-2 transition flex items-center gap-2 ${
            tab === 'active'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          Currently Issued ({activeIssues.length})
        </button>
        <button
          onClick={() => setTab('history')}
          className={`pb-3 border-b-2 transition flex items-center gap-2 ${
            tab === 'history'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          Borrowing History ({pastIssues.length})
        </button>
      </div>

      {loading ? (
        <Loader message="Fetching your library records..." />
      ) : tab === 'active' ? (
        activeIssues.length === 0 ? (
          <EmptyState
            title="No books currently issued"
            description="You have no active book loans from the college library."
            actionLabel="Browse Library Catalog"
            onAction={() => navigate('/library')}
          />
        ) : (
          <div className="space-y-4">
            {activeIssues.map((item) => {
              const due = new Date(item.due_date);
              const now = new Date();
              const diffDays = Math.ceil((due - now) / (1000 * 60 * 60 * 24));

              return (
                <div
                  key={item.id}
                  className={`p-5 rounded-2xl bg-white border shadow-sm transition flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    item.isOverdue ? 'border-rose-300 bg-rose-50/20' : 'border-slate-200/80'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                        {item.category}
                      </span>
                      {item.isOverdue ? (
                        <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700">
                          Overdue by {Math.abs(diffDays)} day(s)
                        </span>
                      ) : (
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                          {diffDays} days remaining
                        </span>
                      )}
                    </div>

                    <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
                    <p className="text-xs text-slate-500">by {item.author} • ISBN: {item.isbn}</p>

                    <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-400 font-medium pt-1">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-indigo-500" /> Shelf: {item.shelf_location}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" /> Issued: {new Date(item.issue_date).toLocaleDateString()}
                      </span>
                      <span className="flex items-center gap-1 text-indigo-600 font-semibold">
                        <Clock className="w-3 h-3" /> Due Date: {due.toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <div className="text-right shrink-0 border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100">
                    {item.isOverdue ? (
                      <div>
                        <span className="text-xs text-rose-600 font-bold block">
                          Current Overdue Fine:
                        </span>
                        <span className="text-xl font-extrabold text-rose-600">
                          ₹{item.liveFine.toFixed(2)}
                        </span>
                        <p className="text-[10px] text-slate-400">₹10/day overdue rate</p>
                      </div>
                    ) : (
                      <span className="text-xs text-emerald-600 font-bold">
                        No outstanding fine
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : (
        pastIssues.length === 0 ? (
          <EmptyState
            title="No past borrowing history"
            description="Returned book records will appear here once processed."
          />
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
            <div className="divide-y divide-slate-100">
              {pastIssues.map((item) => (
                <div key={item.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div>
                    <h4 className="font-bold text-slate-900">{item.title}</h4>
                    <p className="text-[11px] text-slate-500">{item.author} • Shelf: {item.shelf_location}</p>
                    <p className="text-[10px] text-slate-400 mt-1">
                      Issued: {new Date(item.issue_date).toLocaleDateString()} • Returned: {new Date(item.return_date).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <StatusBadge status="RETURNED" />
                    {parseFloat(item.fine_amount) > 0 && (
                      <span className="block text-[11px] font-bold text-slate-600 mt-1">
                        Fine Paid: ₹{parseFloat(item.fine_amount).toFixed(2)}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )
      )}
    </div>
  );
}
