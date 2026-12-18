import React, { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAppState } from '../context/AppContext';

interface AdminLayoutProps {
  title?: string;
  headerLeft?: React.ReactNode;
  headerRight?: React.ReactNode;
  children: React.ReactNode;
}

const ADMIN_NAV_ITEMS = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: 'dashboard' },
  { to: '/admin/documents', label: 'Documents', icon: 'description' },
  { to: '/admin/faqs', label: 'FAQ Management', icon: 'quiz' },
  { to: '/admin/analytics', label: 'Chatbot Analytics', icon: 'analytics' },
  { to: '/admin/settings', label: 'Settings', icon: 'settings' },
];

export default function AdminLayout({
  title,
  headerLeft,
  headerRight,
  children,
}: AdminLayoutProps) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const { adminProfile, adminLogout } = useAppState();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    setMobileNavOpen(false);
    await adminLogout();
    navigate('/admin/login');
  };

  const initials = adminProfile.name
    .split(' ')
    .filter(Boolean)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      <div
        id="mobile-backdrop"
        onClick={() => setMobileNavOpen(false)}
        className={`fixed inset-0 bg-primary/50 z-40 lg:hidden ${
          mobileNavOpen ? '' : 'hidden'
        }`}
      />

      {/* Admin Sidebar */}
      <aside
        id="admin-sidebar"
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-primary text-on-primary min-h-screen flex flex-col justify-between shrink-0 transform lg:translate-x-0 lg:static transition-transform duration-surface-enter ease-surface-enter ${
          mobileNavOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col gap-6 p-5">
          <div className="flex items-center justify-between">
            <Link
              to="/admin/dashboard"
              onClick={() => setMobileNavOpen(false)}
              className="flex items-center gap-3"
            >
              <div className="w-9 h-9 rounded bg-secondary flex items-center justify-center text-on-secondary shrink-0">
                <span className="material-symbols-outlined text-[20px]">
                  admin_panel_settings
                </span>
              </div>
              <div>
                <span className="font-title text-title-md text-on-primary block">
                  HR Help Desk
                </span>
                <span className="font-label text-label-md text-accent block">
                  Admin Console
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

          <nav aria-label="Admin Navigation" className="flex flex-col gap-1">
            {ADMIN_NAV_ITEMS.map((item) => {
              const isSectionActive =
                location.pathname === item.to ||
                location.pathname.startsWith(item.to + '/');

              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileNavOpen(false)}
                  className={() =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded font-label text-label-lg transition-colors ${
                      isSectionActive
                        ? 'bg-secondary text-on-secondary'
                        : 'text-on-primary/85 hover:bg-secondary/25 hover:text-on-primary'
                    }`
                  }
                >
                  <span className="material-symbols-outlined text-[20px]">
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </NavLink>
              );
            })}

            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-3 px-3.5 py-2.5 rounded text-on-primary/85 hover:bg-error/30 hover:text-on-primary font-label text-label-lg transition-colors text-left"
            >
              <span className="material-symbols-outlined text-[20px]">
                logout
              </span>
              <span>Logout</span>
            </button>
          </nav>
        </div>

        <div className="p-5 border-t border-on-primary/15 flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center font-label text-label-md shrink-0">
              {initials || 'SJ'}
            </div>
            <div className="min-w-0">
              <p className="font-label text-label-lg text-on-primary truncate">
                {adminProfile.name}
              </p>
              <p className="font-label text-label-md text-on-primary/70 truncate">
                {adminProfile.role}
              </p>
            </div>
          </div>
          <Link
            to="/"
            onClick={() => setMobileNavOpen(false)}
            className="flex items-center justify-between px-3 py-2 rounded bg-on-primary/10 hover:bg-on-primary/20 text-on-primary font-label text-label-md transition-colors"
          >
            <span>Switch to Staff View</span>
            <span className="material-symbols-outlined text-[16px]">
              open_in_new
            </span>
          </Link>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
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
      </div>
    </div>
  );
}
