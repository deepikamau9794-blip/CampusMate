import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import apiClient from '../../api/apiClient';
import StatusBadge from '../../components/common/StatusBadge';
import Loader from '../../components/common/Loader';
import {
  AlertOctagon,
  ArrowLeft,
  MapPin,
  Calendar,
  Building2,
  Sparkles,
  CheckCircle2,
  Clock,
  FileImage,
  ShieldCheck,
  User
} from 'lucide-react';

export default function ComplaintDetail() {
  const { id } = useParams();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchDetails() {
      try {
        setLoading(true);
        const res = await apiClient.get(`/complaints/${id}`);
        if (res.data.success) {
          setComplaint(res.data.data);
        }
      } catch (err) {
        console.error('[Complaint Detail Error]', err);
      } finally {
        setLoading(false);
      }
    }
    fetchDetails();
  }, [id]);

  if (loading) {
    return <Loader message="Retrieving complaint details and timeline..." />;
  }

  if (!complaint) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-500 text-sm">Complaint not found or you do not have permission to view it.</p>
        <Link to="/complaints" className="mt-4 inline-block text-xs font-semibold text-indigo-600 hover:underline">
          ← Back to Complaints
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Back button */}
      <div>
        <Link
          to="/complaints"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to My Complaints
        </Link>
      </div>

      {/* Main Details Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-slate-100">
          <div className="space-y-1.5 flex-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-slate-400">Complaint #{complaint.id}</span>
              <StatusBadge status={complaint.status} />
              <StatusBadge status={complaint.priority} type="priority" />
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              {complaint.title}
            </h1>
          </div>
        </div>

        {/* Key Metadata Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
            <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Category & Location</span>
            <p className="font-semibold text-slate-800">{complaint.category}</p>
            <p className="text-slate-500 mt-0.5 flex items-center gap-1">
              <MapPin className="w-3 h-3 text-slate-400" /> {complaint.location}
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
            <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Assigned Department</span>
            <p className="font-semibold text-slate-800 flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-indigo-600" />
              {complaint.department_name || 'Pending assignment'}
            </p>
            {complaint.department_email && (
              <p className="text-slate-500 mt-0.5">{complaint.department_email}</p>
            )}
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
            <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Submitted By</span>
            <p className="font-semibold text-slate-800 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-slate-500" />
              {complaint.student_name}
            </p>
            <p className="text-slate-500 mt-0.5">
              {new Date(complaint.created_at).toLocaleString()}
            </p>
          </div>
        </div>

        {/* Detailed Description */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
            Detailed Issue Description
          </h3>
          <div className="p-4 rounded-xl bg-slate-50/70 border border-slate-100 text-sm text-slate-800 leading-relaxed whitespace-pre-wrap">
            {complaint.description}
          </div>
        </div>

        {/* Attached image if any */}
        {complaint.image_url && (
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1">
              <FileImage className="w-3.5 h-3.5" /> Attached Evidence
            </h3>
            <div className="max-w-md rounded-xl overflow-hidden border border-slate-200">
              <img
                src={complaint.image_url}
                alt="Complaint evidence"
                className="w-full h-auto object-cover"
              />
            </div>
          </div>
        )}

        {/* AI Triage Card */}
        {complaint.ai_summary && (
          <div className="p-4 rounded-xl bg-indigo-50/70 border border-indigo-200">
            <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-800 uppercase tracking-wide mb-1">
              <Sparkles className="w-4 h-4 text-indigo-600" /> AI Administrative Summary
            </div>
            <p className="text-xs text-indigo-950 font-medium leading-relaxed">
              {complaint.ai_summary}
            </p>
          </div>
        )}

        {/* Resolution Timeline */}
        <div className="pt-4 border-t border-slate-100">
          <h3 className="text-sm font-bold text-slate-900 tracking-tight mb-4 flex items-center gap-2">
            <Clock className="w-4 h-4 text-indigo-600" />
            Resolution Timeline & Progress History
          </h3>

          <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
            {complaint.timeline && complaint.timeline.map((update, idx) => (
              <div key={update.id || idx} className="relative group">
                <div className="absolute -left-6 top-1 w-4 h-4 rounded-full bg-white border-2 border-indigo-600 flex items-center justify-center">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-600" />
                </div>
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-800">
                      Status updated to <StatusBadge status={update.status_to} />
                    </span>
                    <span className="text-[11px] text-slate-400 font-medium">
                      {new Date(update.created_at).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1">{update.remarks}</p>
                  {update.updater_name && (
                    <p className="text-[10px] text-slate-400 font-medium">
                      Updated by: {update.updater_name} ({update.updater_role})
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
