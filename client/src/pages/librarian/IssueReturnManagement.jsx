import React, { useState, useEffect } from 'react';
import apiClient from '../../api/apiClient';
import { useToast } from '../../context/ToastContext';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import StatusBadge from '../../components/common/StatusBadge';
import {
  Repeat,
  BookOpen,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ArrowRight,
  User,
  Search
} from 'lucide-react';

export default function IssueReturnManagement() {
  const [tab, setTab] = useState('issue'); // 'issue' | 'return'
  const [books, setBooks] = useState([]);
  const [activeLoans, setActiveLoans] = useState([]);
  const [loading, setLoading] = useState(true);

  // Issue Form
  const [issueForm, setIssueForm] = useState({
    bookId: '',
    studentEmail: 'deepika@campusmate.edu',
    dueDays: 14,
    remarks: ''
  });
  const [issuing, setIssuing] = useState(false);

  // Return Processing
  const [returningId, setReturningId] = useState(null);
  const { success, error } = useToast();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [booksRes, loansRes] = await Promise.all([
        apiClient.get('/library/books?availableOnly=true'),
        apiClient.get('/library/my-books') // Or admin/all loans endpoint if available
      ]);

      if (booksRes.data.success) {
        setBooks(booksRes.data.data);
        if (booksRes.data.data.length > 0) {
          setIssueForm((prev) => ({ ...prev, bookId: booksRes.data.data[0].id }));
        }
      }

      // We can also query all active issues from backend
      const allLoansRes = await apiClient.get('/library/my-books'); // fallback to student/active issues
      if (allLoansRes.data.success) {
        setActiveLoans(allLoansRes.data.data.filter((l) => l.status === 'ISSUED'));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleIssueBook = async (e) => {
    e.preventDefault();
    if (!issueForm.bookId || !issueForm.studentEmail) {
      error('Please select a book and specify student email.');
      return;
    }

    setIssuing(true);
    try {
      const res = await apiClient.post('/library/issue', {
        bookId: parseInt(issueForm.bookId, 10),
        studentEmail: issueForm.studentEmail.trim(),
        dueDays: parseInt(issueForm.dueDays, 10),
        remarks: issueForm.remarks
      });

      if (res.data.success) {
        success(res.data.message);
        loadData();
      }
    } catch (err) {
      error(err.response?.data?.message || 'Failed to issue book.');
    } finally {
      setIssuing(false);
    }
  };

  const handleReturnBook = async (issueId) => {
    setReturningId(issueId);
    try {
      const res = await apiClient.post('/library/return', {
        issueId,
        remarks: 'Returned in good condition at circulation desk.'
      });

      if (res.data.success) {
        success(res.data.message);
        loadData();
      }
    } catch (err) {
      error(err.response?.data?.message || 'Failed to process book return.');
    } finally {
      setReturningId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
          <Repeat className="w-6 h-6 text-amber-600" />
          Circulation Desk (Issue & Return)
        </h1>
        <p className="text-xs text-slate-500 mt-1 font-medium">
          Check out textbooks to students with automated due dates and calculate overdue fines on return.
        </p>
      </div>

      {/* Mode Tabs */}
      <div className="flex border-b border-slate-200 gap-6 text-xs font-bold">
        <button
          onClick={() => setTab('issue')}
          className={`pb-3 border-b-2 transition flex items-center gap-2 ${
            tab === 'issue'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <BookOpen className="w-4 h-4" /> Issue Book to Student
        </button>
        <button
          onClick={() => setTab('return')}
          className={`pb-3 border-b-2 transition flex items-center gap-2 ${
            tab === 'return'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Repeat className="w-4 h-4" /> Process Book Return ({activeLoans.length})
        </button>
      </div>

      {loading ? (
        <Loader message="Loading circulation records..." />
      ) : tab === 'issue' ? (
        /* Issue Book Form */
        <div className="max-w-2xl bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-sm">
          <form onSubmit={handleIssueBook} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold uppercase tracking-wider text-slate-700 text-[10px] mb-1">
                Select Book to Issue *
              </label>
              <select
                value={issueForm.bookId}
                onChange={(e) => setIssueForm({ ...issueForm, bookId: e.target.value })}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-indigo-500"
              >
                {books.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.title} ({b.available_copies} copies available • Shelf: {b.shelf_location})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold uppercase tracking-wider text-slate-700 text-[10px] mb-1">
                Student College Email *
              </label>
              <input
                type="email"
                required
                value={issueForm.studentEmail}
                onChange={(e) => setIssueForm({ ...issueForm, studentEmail: e.target.value })}
                placeholder="e.g. deepika@campusmate.edu"
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block font-bold uppercase tracking-wider text-slate-700 text-[10px] mb-1">
                Loan Period (Days)
              </label>
              <select
                value={issueForm.dueDays}
                onChange={(e) => setIssueForm({ ...issueForm, dueDays: e.target.value })}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-indigo-500"
              >
                <option value={7}>7 Days (1 Week)</option>
                <option value={14}>14 Days (Standard 2 Weeks)</option>
                <option value={21}>21 Days (3 Weeks)</option>
                <option value={30}>30 Days (1 Month)</option>
              </select>
            </div>

            <div>
              <label className="block font-bold uppercase tracking-wider text-slate-700 text-[10px] mb-1">
                Circulation Remarks (Optional)
              </label>
              <input
                type="text"
                value={issueForm.remarks}
                onChange={(e) => setIssueForm({ ...issueForm, remarks: e.target.value })}
                placeholder="e.g. Clean copy, checked bar code."
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={issuing || books.length === 0}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold shadow-sm transition disabled:opacity-50"
              >
                {issuing ? 'Recording Book Issue in Database...' : 'Confirm Book Issue'}
              </button>
            </div>
          </form>
        </div>
      ) : (
        /* Return Desk Table */
        activeLoans.length === 0 ? (
          <EmptyState
            title="No active loans found"
            description="All issued books have been returned."
          />
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
            <div className="divide-y divide-slate-100">
              {activeLoans.map((loan) => (
                <div
                  key={loan.id}
                  className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50 transition text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-sm">{loan.title}</span>
                      <StatusBadge status={loan.status} />
                      {loan.isOverdue && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-700">
                          Overdue Fine: ₹{loan.liveFine}
                        </span>
                      )}
                    </div>
                    <p className="text-slate-500">ISBN: {loan.isbn} • Shelf: {loan.shelf_location}</p>
                    <p className="text-slate-400 text-[11px]">
                      Issued on {new Date(loan.issue_date).toLocaleDateString()} • Due on{' '}
                      <strong className="text-slate-700">{new Date(loan.due_date).toLocaleDateString()}</strong>
                    </p>
                  </div>

                  <button
                    onClick={() => handleReturnBook(loan.id)}
                    disabled={returningId === loan.id}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold shadow-sm transition self-end sm:self-auto disabled:opacity-50"
                  >
                    {returningId === loan.id ? 'Processing Return...' : 'Mark as Returned'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )
      )}
    </div>
  );
}
