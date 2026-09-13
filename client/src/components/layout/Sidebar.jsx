import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  AlertOctagon,
  FileText,
  BookOpen,
  Library,
  FileCheck,
  Bot,
  BrainCircuit,
  User,
  ShieldCheck,
  Users,
  Building2,
  BookPlus,
  Repeat,
  Sparkles
} from 'lucide-react';

export default function Sidebar({ isOpen, onClose }) {
  const { isStudent, isAdmin, isLibrarian } = useAuth();

  const studentLinks = [
    { label: 'Overview', to: '/', icon: LayoutDashboard, end: true },
    { label: 'Report Problem', to: '/complaints/new', icon: AlertOctagon, highlight: true },
    { label: 'My Complaints', to: '/complaints', icon: FileText },
    { label: 'Smart Library', to: '/library', icon: Library },
    { label: 'My Books & Fines', to: '/library/my-books', icon: BookOpen },
    { label: 'AI Resume Analyzer', to: '/resume', icon: FileCheck, badge: 'AI' },
    { label: 'AI Study Assistant', to: '/study', icon: Bot, badge: 'AI' },
    { label: 'Study Practice Mode', to: '/practice', icon: BrainCircuit, badge: 'AI' },
    { label: 'My Profile', to: '/profile', icon: User }
  ];

  const adminLinks = [
    { label: 'Admin Dashboard', to: '/admin', icon: LayoutDashboard, end: true },
    { label: 'Complaint Triage', to: '/admin/complaints', icon: AlertOctagon },
    { label: 'Student Directory', to: '/admin/students', icon: Users },
    { label: 'Campus Departments', to: '/admin/departments', icon: Building2 }
  ];

  const librarianLinks = [
    { label: 'Library Dashboard', to: '/librarian', icon: LayoutDashboard, end: true },
    { label: 'Book Inventory & Catalog', to: '/librarian/books', icon: Library },
    { label: 'Issue & Return Desk', to: '/librarian/operations', icon: Repeat }
  ];

  let links = studentLinks;
  if (isAdmin) links = adminLinks;
  if (isLibrarian) links = librarianLinks;

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm z-40 lg:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 left-0 z-40 h-full w-64 bg-white border-r border-slate-200/80 pt-16 pb-6 px-3 flex flex-col justify-between transition-transform duration-300 lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="space-y-1">
          <div className="px-3 py-2 mb-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              {isAdmin ? 'Administration Portal' : isLibrarian ? 'Library Portal' : 'Student Workspace'}
            </p>
          </div>

          <nav className="space-y-1">
            {links.map((link) => {
              const Icon = link.icon;
              return (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  onClick={() => {
                    if (window.innerWidth < 1024) onClose();
                  }}
                  className={({ isActive }) =>
                    `group flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                      isActive
                        ? 'bg-indigo-50 text-indigo-700 shadow-sm'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    } ${link.highlight && !isActive ? 'text-indigo-600 bg-indigo-50/40' : ''}`
                  }
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <Icon className="w-4 h-4 shrink-0 transition-transform group-hover:scale-110" />
                    <span className="truncate">{link.label}</span>
                  </div>
                  {link.badge && (
                    <span className="text-[10px] uppercase font-extrabold px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-700">
                      {link.badge}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Bottom Card / Help note */}
        <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200/60 mt-4">
          <div className="flex items-center gap-2 text-indigo-600 mb-1">
            <Sparkles className="w-4 h-4" />
            <span className="text-xs font-bold">CampusMate AI</span>
          </div>
          <p className="text-[11px] text-slate-500 leading-relaxed font-normal">
            College Student Assistant combining automated complaint triage, library records, and engineering tutoring.
          </p>
        </div>
      </aside>
    </>
  );
}
