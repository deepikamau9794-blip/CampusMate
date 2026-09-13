import React from 'react';

export default function StatusBadge({ status, type = 'status' }) {
  let badgeStyles = 'bg-slate-100 text-slate-700 border-slate-200';

  if (type === 'priority') {
    switch (status?.toUpperCase()) {
      case 'HIGH':
        badgeStyles = 'bg-rose-50 text-rose-700 border-rose-200';
        break;
      case 'MEDIUM':
        badgeStyles = 'bg-amber-50 text-amber-700 border-amber-200';
        break;
      case 'LOW':
        badgeStyles = 'bg-slate-100 text-slate-700 border-slate-200';
        break;
      default:
        break;
    }
  } else if (type === 'difficulty') {
    switch (status?.toLowerCase()) {
      case 'easy':
        badgeStyles = 'bg-emerald-50 text-emerald-700 border-emerald-200';
        break;
      case 'medium':
        badgeStyles = 'bg-amber-50 text-amber-700 border-amber-200';
        break;
      case 'hard':
        badgeStyles = 'bg-rose-50 text-rose-700 border-rose-200';
        break;
      default:
        break;
    }
  } else {
    // General / Complaint / Book status
    switch (status?.toUpperCase()) {
      case 'SUBMITTED':
        badgeStyles = 'bg-blue-50 text-blue-700 border-blue-200';
        break;
      case 'ASSIGNED':
        badgeStyles = 'bg-indigo-50 text-indigo-700 border-indigo-200';
        break;
      case 'IN_PROGRESS':
        badgeStyles = 'bg-amber-50 text-amber-700 border-amber-200 animate-pulse';
        break;
      case 'RESOLVED':
        badgeStyles = 'bg-emerald-50 text-emerald-700 border-emerald-200';
        break;
      case 'REJECTED':
        badgeStyles = 'bg-rose-50 text-rose-700 border-rose-200';
        break;
      case 'ISSUED':
        badgeStyles = 'bg-indigo-50 text-indigo-700 border-indigo-200';
        break;
      case 'RETURNED':
        badgeStyles = 'bg-emerald-50 text-emerald-700 border-emerald-200';
        break;
      case 'OVERDUE':
        badgeStyles = 'bg-rose-50 text-rose-700 border-rose-200 animate-pulse';
        break;
      default:
        break;
    }
  }

  const formatText = (text) => {
    if (!text) return '';
    return text.replace(/_/g, ' ');
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border tracking-wide uppercase ${badgeStyles}`}
    >
      <span className="w-1.5 h-1.5 rounded-full mr-1.5 bg-current opacity-70"></span>
      {formatText(status)}
    </span>
  );
}
