import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout';
import { useAppState } from '../../context/AppContext';

export default function AdminSettings() {
  const {
    adminProfile,
    adminLogout,
    refreshAdminSettings,
    updateAdminProfile,
    changeAdminPassword,
  } = useAppState();
  const navigate = useNavigate();

  const [name, setName] = useState(adminProfile.name);
  const [email, setEmail] = useState(adminProfile.email);
  const [unansweredAlerts, setUnansweredAlerts] = useState(
    adminProfile.unansweredAlerts
  );
  const [docIndexingAlerts, setDocIndexingAlerts] = useState(
    adminProfile.docIndexingAlerts
  );

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    refreshAdminSettings();
  }, [refreshAdminSettings]);

  useEffect(() => {
    setName(adminProfile.name);
    setEmail(adminProfile.email);
    setUnansweredAlerts(adminProfile.unansweredAlerts);
    setDocIndexingAlerts(adminProfile.docIndexingAlerts);
  }, [adminProfile]);

  const initials = name
    .split(' ')
    .filter(Boolean)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const showSuccess = (msg: string) => {
    setErrorMsg(null);
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2500);
  };

  const handleSaveProfile = async (
    nextAlerts?: Partial<{ unanswered: boolean; indexing: boolean }>
  ) => {
    setSaving(true);
    setErrorMsg(null);
    try {
      await updateAdminProfile({
        name: name.trim(),
        email: email.trim(),
        unansweredAlerts:
          nextAlerts?.unanswered !== undefined
            ? nextAlerts.unanswered
            : unansweredAlerts,
        docIndexingAlerts:
          nextAlerts?.indexing !== undefined
            ? nextAlerts.indexing
            : docIndexingAlerts,
      });
      showSuccess('Settings updated successfully.');
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Failed to update settings.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordUpdate = async () => {
    setErrorMsg(null);
    if (!currentPassword || !newPassword) {
      setErrorMsg('Please enter your current and new password.');
      return;
    }
    if (newPassword.length < 8) {
      setErrorMsg('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg('New password and confirmation do not match.');
      return;
    }

    setSaving(true);
    try {
      const msg = await changeAdminPassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      showSuccess(msg);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Failed to update password.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await adminLogout();
    navigate('/admin/login');
  };

  const headerRight = (
    <button
      type="button"
      onClick={handleLogout}
      className="inline-flex items-center gap-2 px-4 py-2 rounded bg-error text-on-error font-label text-label-lg hover:opacity-90 transition-opacity"
    >
      <span className="material-symbols-outlined text-[18px]">logout</span>
      <span>Logout</span>
    </button>
  );

  return (
    <AdminLayout title="Admin Settings" headerRight={headerRight}>
      <main className="flex-1 max-w-4xl w-full mx-auto px-6 py-8 flex flex-col gap-6">
        {/* Admin Profile & Account Information */}
        <section className="bg-surface border border-outline-subtle rounded-md p-6 shadow-sm flex flex-col gap-5">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-primary text-on-primary flex items-center justify-center font-headline text-headline-md shrink-0">
                {initials || 'SJ'}
              </div>
              <div>
                <h2 className="font-title text-title-lg text-on-surface">
                  {name || adminProfile.name}
                </h2>
                <p className="font-body text-body-md text-text-secondary">
                  {adminProfile.role} · Administrator Role
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSaveProfile()}
              className="px-4 py-2 rounded bg-secondary text-on-secondary font-label text-label-lg hover:bg-primary transition-colors disabled:opacity-60"
            >
              Save Profile
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">
                Full Name
              </span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="rounded border border-outline bg-surface px-3.5 py-2.5 text-body-md text-on-surface focus:border-secondary focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">
                Corporate Email
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="rounded border border-outline bg-surface px-3.5 py-2.5 text-body-md text-on-surface focus:border-secondary focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              />
            </label>
          </div>
        </section>

        {/* Change Password */}
        <section className="bg-surface border border-outline-subtle rounded-md p-6 shadow-sm flex flex-col gap-4">
          <h2 className="font-title text-title-lg text-on-surface">
            Change Password
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">
                Current Password
              </span>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
                className="rounded border border-outline bg-surface px-3.5 py-2 text-body-md text-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">
                New Password
              </span>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min 8 characters"
                className="rounded border border-outline bg-surface px-3.5 py-2 text-body-md text-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">
                Confirm Password
              </span>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                className="rounded border border-outline bg-surface px-3.5 py-2 text-body-md text-on-surface"
              />
            </label>
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              disabled={saving}
              onClick={handlePasswordUpdate}
              className="px-4 py-2 rounded bg-secondary text-on-secondary font-label text-label-lg hover:bg-primary transition-colors disabled:opacity-60"
            >
              Update Password
            </button>
          </div>
        </section>

        {/* Notification Preferences */}
        <section className="bg-surface border border-outline-subtle rounded-md p-6 shadow-sm flex flex-col gap-4">
          <h2 className="font-title text-title-lg text-on-surface">
            Notification Preferences
          </h2>
          <div className="flex flex-col divide-y divide-outline-subtle">
            <label className="py-3 flex items-center justify-between gap-4 cursor-pointer">
              <div>
                <p className="font-body text-body-md text-on-surface font-medium">
                  Unanswered Question Alerts
                </p>
                <p className="font-body text-body-sm text-text-secondary">
                  Receive daily digest when employees ask questions without a
                  matched policy.
                </p>
              </div>
              <input
                type="checkbox"
                checked={unansweredAlerts}
                onChange={(e) => {
                  const val = e.target.checked;
                  setUnansweredAlerts(val);
                  handleSaveProfile({ unanswered: val });
                }}
                className="rounded border-outline text-secondary focus:ring-accent h-5 w-5"
              />
            </label>
            <label className="py-3 flex items-center justify-between gap-4 cursor-pointer">
              <div>
                <p className="font-body text-body-md text-on-surface font-medium">
                  Document Indexing Status
                </p>
                <p className="font-body text-body-sm text-text-secondary">
                  Notify when newly uploaded PDF or DOCX files are indexed by
                  the chatbot.
                </p>
              </div>
              <input
                type="checkbox"
                checked={docIndexingAlerts}
                onChange={(e) => {
                  const val = e.target.checked;
                  setDocIndexingAlerts(val);
                  handleSaveProfile({ indexing: val });
                }}
                className="rounded border-outline text-secondary focus:ring-accent h-5 w-5"
              />
            </label>
          </div>
        </section>

        {/* System Information */}
        <section className="bg-surface border border-outline-subtle rounded-md p-6 shadow-sm flex flex-col gap-3">
          <h2 className="font-title text-title-lg text-on-surface">
            System Information
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-body-sm">
            <div className="p-3.5 rounded bg-background border border-outline-subtle">
              <span className="text-text-secondary block">
                Application Version
              </span>
              <span className="text-on-surface font-semibold tabular-nums">
                {adminProfile.version}
              </span>
            </div>
            <div className="p-3.5 rounded bg-background border border-outline-subtle">
              <span className="text-text-secondary block">
                Knowledge Base Index
              </span>
              <span className="text-on-surface font-semibold tabular-nums">
                {adminProfile.totalDocuments} Docs · {adminProfile.totalFaqs} FAQs
              </span>
            </div>
            <div className="p-3.5 rounded bg-background border border-outline-subtle">
              <span className="text-text-secondary block">Environment</span>
              <span className="text-on-surface font-semibold">
                FastAPI + Ollama + ChromaDB
              </span>
            </div>
          </div>
        </section>

        {errorMsg && (
          <div
            role="alert"
            className="p-3.5 rounded bg-error-container text-on-error-container font-body text-body-sm"
          >
            {errorMsg}
          </div>
        )}

        {toastMsg && (
          <div className="p-3.5 rounded bg-success-container text-on-success-container font-body text-body-sm">
            {toastMsg}
          </div>
        )}
      </main>
    </AdminLayout>
  );
}
