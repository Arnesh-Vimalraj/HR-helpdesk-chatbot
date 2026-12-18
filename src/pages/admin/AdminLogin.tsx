import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppState } from '../../context/AppContext';

export default function AdminLogin() {
  const navigate = useNavigate();
  const { adminLogin, isAdminAuthenticated } = useAppState();
  const [email, setEmail] = useState('sarah.jenkins@company.com');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [showForgotNotice, setShowForgotNotice] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isAdminAuthenticated) {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [isAdminAuthenticated, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      await adminLogin(email, password);
      navigate('/admin/dashboard');
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to sign in. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between p-6">
      {/* Top Subtle Header */}
      <header className="max-w-6xl w-full mx-auto flex items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-text-secondary hover:text-secondary font-label text-label-lg transition-colors"
        >
          <span className="material-symbols-outlined text-[18px]">
            arrow_back
          </span>
          <span>Back to Employee Portal</span>
        </Link>
        <span className="font-label text-label-md text-text-secondary">
          Enterprise HR Console
        </span>
      </header>

      {/* Centered Login Card */}
      <main className="flex-1 flex items-center justify-center py-10">
        <section className="w-full max-w-md bg-surface border border-outline-subtle rounded-lg p-8 shadow-sm flex flex-col gap-6">
          {/* Brand Logo */}
          <div className="flex flex-col items-center text-center gap-3">
            <div className="w-12 h-12 rounded-md bg-primary text-on-primary flex items-center justify-center shadow-sm">
              <span className="material-symbols-outlined text-[26px]">
                admin_panel_settings
              </span>
            </div>
            <div>
              <h1 className="font-headline text-headline-md text-on-surface">
                HR Help Desk Admin
              </h1>
              <p className="font-body text-body-md text-text-secondary mt-1">
                Sign in to manage HR documents, FAQs, and chatbot analytics.
              </p>
            </div>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">
                Work Email
              </span>
              <div className="relative flex items-center">
                <span
                  aria-hidden="true"
                  className="absolute left-3 text-text-secondary pointer-events-none flex items-center"
                >
                  <span className="material-symbols-outlined text-[20px]">
                    mail
                  </span>
                </span>
                <input
                  id="admin-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="admin@company.com"
                  className="w-full rounded border border-outline bg-surface pl-10 pr-3.5 py-2.5 text-body-md text-on-surface placeholder:text-text-secondary focus:border-secondary focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </div>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">
                Password
              </span>
              <div className="relative flex items-center">
                <span
                  aria-hidden="true"
                  className="absolute left-3 text-text-secondary pointer-events-none flex items-center"
                >
                  <span className="material-symbols-outlined text-[20px]">
                    lock
                  </span>
                </span>
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="Enter your password"
                  className="w-full rounded border border-outline bg-surface pl-10 pr-10 py-2.5 text-body-md text-on-surface placeholder:text-text-secondary focus:border-secondary focus:outline-none focus:ring-2 focus:ring-accent"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  aria-label="Show or hide password"
                  className="absolute right-3 text-text-secondary hover:text-on-surface flex items-center"
                >
                  <span className="material-symbols-outlined text-[20px]">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </label>

            <div className="flex items-center justify-between gap-2 pt-1">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-outline text-secondary focus:ring-accent"
                />
                <span className="font-body text-body-sm text-on-surface">
                  Remember me
                </span>
              </label>
              <button
                type="button"
                onClick={() => setShowForgotNotice(true)}
                className="font-label text-label-md text-secondary hover:underline"
              >
                Forgot password?
              </button>
            </div>

            {showForgotNotice && (
              <div className="p-3 rounded bg-accent-container text-on-accent-container text-body-sm">
                Contact your system administrator or check your local backend{' '}
                <code>.env</code> configuration for initial admin credentials.
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="p-3 rounded bg-error-container text-on-error-container text-body-sm"
              >
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-2 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-secondary text-on-secondary font-label text-label-lg hover:bg-primary transition-colors shadow-sm disabled:opacity-60"
            >
              <span>
                {submitting ? 'Signing In...' : 'Sign In to Admin Console'}
              </span>
            </button>
          </form>
        </section>
      </main>

      <footer className="text-center text-text-secondary">
        <p className="font-body text-body-sm">
          © 2026 HR Help Desk · Secure Administrator Access
        </p>
      </footer>
    </div>
  );
}
