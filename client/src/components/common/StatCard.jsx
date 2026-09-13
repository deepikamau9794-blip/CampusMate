import React from 'react';

export default function StatCard({ title, value, subtitle, icon: Icon, color = 'indigo', trend, onClick }) {
  const colorMap = {
    indigo: {
      bg: 'bg-indigo-50 text-indigo-600 border-indigo-100',
      iconBg: 'bg-indigo-600 text-white'
    },
    emerald: {
      bg: 'bg-emerald-50 text-emerald-600 border-emerald-100',
      iconBg: 'bg-emerald-600 text-white'
    },
    amber: {
      bg: 'bg-amber-50 text-amber-600 border-amber-100',
      iconBg: 'bg-amber-600 text-white'
    },
    rose: {
      bg: 'bg-rose-50 text-rose-600 border-rose-100',
      iconBg: 'bg-rose-600 text-white'
    },
    sky: {
      bg: 'bg-sky-50 text-sky-600 border-sky-100',
      iconBg: 'bg-sky-600 text-white'
    },
    violet: {
      bg: 'bg-violet-50 text-violet-600 border-violet-100',
      iconBg: 'bg-violet-600 text-white'
    }
  };

  const selected = colorMap[color] || colorMap.indigo;

  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm hover:shadow-md transition-all duration-200 ${
        onClick ? 'cursor-pointer hover:border-indigo-300' : ''
      }`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{title}</p>
          <p className="text-3xl font-bold text-slate-900 mt-2 tracking-tight">{value}</p>
          {subtitle && (
            <p className="text-xs text-slate-500 mt-1 flex items-center gap-1 font-medium">
              {subtitle}
            </p>
          )}
        </div>
        {Icon && (
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-sm ${selected.iconBg}`}>
            <Icon className="w-6 h-6" />
          </div>
        )}
      </div>
      {trend && (
        <div className="mt-4 pt-3 border-t border-slate-100 text-xs font-medium text-slate-500 flex items-center justify-between">
          <span>{trend.label}</span>
          <span className={trend.isPositive ? 'text-emerald-600 font-semibold' : 'text-slate-600 font-semibold'}>
            {trend.value}
          </span>
        </div>
      )}
    </div>
  );
}
