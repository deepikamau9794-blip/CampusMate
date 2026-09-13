import React, { useState, useEffect } from 'react';
import apiClient from '../../api/apiClient';
import Loader from '../../components/common/Loader';
import { Building2, Mail, FileText, CheckCircle2 } from 'lucide-react';

export default function DepartmentManagement() {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchDepts() {
      try {
        setLoading(true);
        const res = await apiClient.get('/departments');
        if (res.data.success) {
          setDepartments(res.data.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchDepts();
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
          <Building2 className="w-6 h-6 text-indigo-600" />
          Campus Departments & Facilities
        </h1>
        <p className="text-xs text-slate-500 mt-1 font-medium">
          Official college engineering divisions handling facility infrastructure and grievance resolutions.
        </p>
      </div>

      {loading ? (
        <Loader message="Loading department records..." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {departments.map((d) => (
            <div
              key={d.id}
              className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-3"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{d.name}</h3>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-600 inline-block mt-1">
                    Code: {d.code}
                  </span>
                </div>
                <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <Building2 className="w-5 h-5" />
                </div>
              </div>

              <p className="text-xs text-slate-500 leading-relaxed">
                {d.description || 'Core campus maintenance and operations department.'}
              </p>

              <div className="pt-2 border-t border-slate-100 flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                <span>{d.contact_email}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
