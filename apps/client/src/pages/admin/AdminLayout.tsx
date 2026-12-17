// Module: Data & Analytics — analytics/data-dashboard
import { ArrowLeft, BarChart3, Mail, ShieldCheck } from 'lucide-react';
import React from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';

export const AdminLayout: React.FC = () => {
  return (
    <div className="min-h-screen bg-cream text-ink flex flex-col">
      <header className="bg-jade text-white border-b border-jade-dark">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <Link to="/en" className="inline-flex items-center gap-1.5 text-xs text-cream/80 hover:text-white">
              <ArrowLeft className="w-3.5 h-3.5" />
              Storefront
            </Link>
            <span className="font-display text-lg font-semibold">VietCraft Admin &amp; BI</span>
          </div>

          <nav className="flex items-center gap-4 text-xs font-medium">
            <NavLink
              to="/admin/analytics"
              className={({ isActive }) =>
                `inline-flex items-center gap-1.5 px-2.5 py-1 rounded ${
                  isActive ? 'bg-jade-dark text-white' : 'text-cream/80 hover:text-white'
                }`
              }
            >
              <BarChart3 className="w-3.5 h-3.5" />
              BI Analytics
            </NavLink>
            <span className="inline-flex items-center gap-1.5 text-cream/60">
              <Mail className="w-3.5 h-3.5" />
              TZ Email Queue
            </span>
            <span className="inline-flex items-center gap-1.5 text-cream/60">
              <ShieldCheck className="w-3.5 h-3.5" />
              Security Monitor
            </span>
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>
    </div>
  );
};
