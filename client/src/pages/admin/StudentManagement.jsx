import React, { useState, useEffect } from 'react';
import apiClient from '../../api/apiClient';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import { Users, Search, Mail, Phone, Calendar, BookOpen, AlertOctagon } from 'lucide-react';

export default function StudentManagement() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    async function fetchStudents() {
      try {
        setLoading(true);
        const res = await apiClient.get('/admin/students', { params: { search } });
        if (res.data.success) {
          setStudents(res.data.data);
        }
      } catch (err) {
        console.error('[Fetch Students Error]', err);
      } finally {
        setLoading(false);
      }
    }

    const timer = setTimeout(() => {
      fetchStudents();
    }, 200);
    return () => clearTimeout(timer);
  }, [search]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
          <Users className="w-6 h-6 text-indigo-600" />
          Enrolled Student Directory
        </h1>
        <p className="text-xs text-slate-500 mt-1 font-medium">
          View registered students, academic departments, complaint records, and active library borrowings.
        </p>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm">
        <div className="relative w-full max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by student name, email, roll number, branch..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
          />
        </div>
      </div>

      {/* Students Table */}
      {loading ? (
        <Loader message="Fetching student database..." />
      ) : students.length === 0 ? (
        <EmptyState title="No students found" description="Try a different search keyword." />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">Roll Number</th>
                  <th className="py-3 px-4">Branch & Semester</th>
                  <th className="py-3 px-4">Contact</th>
                  <th className="py-3 px-4">Complaints Filed</th>
                  <th className="py-3 px-4">Active Book Loans</th>
                  <th className="py-3 px-4">Enrolled Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {students.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/60 transition">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs">
                          {s.full_name?.charAt(0)}
                        </div>
                        <div>
                          <span className="font-bold text-slate-900 block">{s.full_name}</span>
                          <span className="text-[10px] text-slate-400">{s.email}</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono font-semibold text-slate-600">
                      {s.roll_number || 'N/A'}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-semibold text-slate-800 block">{s.branch}</span>
                      <span className="text-[10px] text-slate-400">{s.year_semester}</span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-500">
                      {s.phone || '—'}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                        {s.total_complaints}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-bold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700">
                        {s.issued_books_count}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-400">
                      {new Date(s.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
