import React, { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';

interface StaffLayoutProps {
  title?: string;
  activeNavPath?: string;
  headerLeft?: React.ReactNode;
  headerRight?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

const STAFF_NAV_ITEMS = [
  { to: '/', label: 'Home', icon: 'home', end: true },
  { to: '/ai-chatbot', label: 'AI Assistant', icon: 'smart_toy' },
  { to: '/hr-information', label: 'HR Information', icon: 'folder_shared' },
  { to: '/leave-policies', label: 'Leave Policies', icon: 'event_available' },
  { to: '/complaint-support', label: 'Complaint Support', icon: 'gavel' },
  {
    to: '/working-hours-holidays',
    label: 'Working Hours & Holidays',
    icon: 'calendar_month',
  },
  {
    to: '/employee-benefits',
    label: 'Employee Benefits',
    icon: 'health_and_safety',
  },
  { to: '/faqs', label: 'FAQs', icon: 'quiz' },
];

export default function StaffLayout({
  title,
  activeNavPath,
  headerLeft,
  headerRight,
  footer,
  children,
}: StaffLayoutProps) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const location = useLocation();

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Mobile Sidebar Backdrop */}
      <div
        id="mobile-backdrop"
        onClick={() => setMobileNavOpen(false)}
        className={`fixed inset-0 bg-primary/50 z-40 lg:hidden ${
          mobileNavOpen ? '' : 'hidden'
        }`}
      />

      {/* Staff Sidebar */}
      <aside
        id="staff-sidebar"
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-primary text-on-primary min-h-screen flex flex-col justify-between shrink-0 transform lg:translate-x-0 lg:static transition-transform duration-surface-enter ease-surface-enter ${
          mobileNavOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col gap-6 p-5">
          {/* Brand Logo */}
          <div className="flex items-center justify-between">
            <Link
              to="/"
              onClick={() => setMobileNavOpen(false)}
              className="flex items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
            >
              <div className="w-9 h-9 rounded bg-secondary flex items-center justify-center text-on-secondary shrink-0">
                <span className="material-symbols-outlined text-[20px]">
                  support_agent
                </span>
              </div>
              <div>
                <span className="font-title text-title-md text-on-primary block">
                  HR Help Desk
                </span>
                <span className="font-label text-label-md text-accent block">
                  Employee Portal
                </span>
              </div>
            </Link>
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              aria-label="Close navigation"
              className="lg:hidden p-1.5 rounded text-on-primary hover:bg-secondary/30"
            >
              <span className="material-symbols-outlined text-[20px]">
                close
              </span>
            </button>
          </div>

          {/* Navigation Links */}
          <nav aria-label="Staff Navigation" className="flex flex-col gap-1">
            {STAFF_NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileNavOpen(false)}
                className={({ isActive }) => {
                  const active = activeNavPath
                    ? activeNavPath === item.to
                    : isActive ||
                      (location.pathname === '/payroll' &&
                        item.to === '/hr-information');
                  return `flex items-center gap-3 px-3.5 py-2.5 rounded font-label text-label-lg transition-colors duration-state-change ${
                    active
                      ? 'bg-secondary text-on-secondary'
                      : 'text-on-primary/85 hover:bg-secondary/25 hover:text-on-primary'
                  }`;
                }}
              >
                <span className="material-symbols-outlined text-[20px]">
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="p-5 border-t border-on-primary/15 flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center font-label text-label-md shrink-0">
              AR
            </div>
            <div className="min-w-0">
              <p className="font-label text-label-lg text-on-primary truncate">
                Alex Rivera
              </p>
              <p className="font-label text-label-md text-on-primary/70 truncate">
                Product Engineering
              </p>
            </div>
          </div>
          <Link
            to="/admin/login"
            onClick={() => setMobileNavOpen(false)}
            className="flex items-center justify-between px-3 py-2 rounded bg-on-primary/10 hover:bg-on-primary/20 text-on-primary font-label text-label-md transition-colors duration-state-change"
          >
            <span>Switch to Admin Portal</span>
            <span className="material-symbols-outlined text-[16px]">
              admin_panel_settings
            </span>
          </Link>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="bg-surface border-b border-outline-subtle px-6 py-4 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden p-2 rounded border border-outline-subtle text-on-surface hover:bg-surface-subtle"
            >
              <span className="material-symbols-outlined text-[20px]">
                menu
              </span>
            </button>
            {headerLeft ? (
              headerLeft
            ) : (
              <h1 className="font-title text-title-lg text-on-surface">
                {title}
              </h1>
            )}
          </div>
          {headerRight && (
            <div className="flex items-center gap-3">{headerRight}</div>
          )}
        </header>

        {children}

        {footer}
      </div>
    </div>
  );
}
