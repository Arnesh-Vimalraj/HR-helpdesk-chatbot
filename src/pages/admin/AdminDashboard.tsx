import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout';
import { useAppState } from '../../context/AppContext';
import { api, type DashboardData } from '../../services/api';

const BAR_COLORS = [
  'bg-secondary',
  'bg-secondary',
  'bg-secondary',
  'bg-primary',
  'bg-secondary',
  'bg-accent',
  'bg-accent',
];

export default function AdminDashboard() {
  const { adminProfile } = useAppState();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const firstName = adminProfile.name.split(' ')[0] || 'Sarah';

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .getDashboard()
      .then((res) => {
        if (active) {
          setData(res);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Failed to load dashboard data.'
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const headerRight = (
    <Link
      to="/admin/documents/new"
      className="inline-flex items-center gap-2 px-4 py-2 rounded bg-secondary text-on-secondary font-label text-label-lg hover:bg-primary transition-colors shadow-sm"
    >
      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
        upload_file
      </span>
      <span>Upload Document</span>
    </Link>
  );

  const bars = data?.daily_activity || [];
  const maxBar = Math.max(...bars.map((b) => b.count), 1);

  return (
    <AdminLayout title="Admin Dashboard" headerRight={headerRight}>
      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-8 flex flex-col gap-8">
        {/* Welcome & Quick Actions */}
        <section className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="font-headline text-headline-lg text-on-surface">
              Welcome back, {firstName}
            </h2>
            <p className="font-body text-body-md text-text-secondary">
              Here is an overview of your HR knowledge base and AI chatbot
              performance.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/admin/faqs/new"
              className="inline-flex items-center gap-2 px-4 py-2 rounded bg-surface border border-outline text-on-surface font-label text-label-lg hover:bg-surface-subtle transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">
                add_circle
              </span>
              <span>Add New FAQ</span>
            </Link>
            <Link
              to="/admin/analytics"
              className="inline-flex items-center gap-2 px-4 py-2 rounded bg-surface border border-outline text-on-surface font-label text-label-lg hover:bg-surface-subtle transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">
                bar_chart
              </span>
              <span>View Analytics</span>
            </Link>
          </div>
        </section>

        {error && (
          <div
            role="alert"
            className="p-4 rounded bg-error-container text-on-error-container font-body text-body-sm"
          >
            {error}
          </div>
        )}

        {/* 4 KPI Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
          <article className="bg-surface border border-outline-subtle rounded-md p-5 shadow-sm flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-text-secondary">
                Total Uploaded Documents
              </span>
              <div className="w-9 h-9 rounded bg-primary-container text-on-primary-container flex items-center justify-center">
                <span className="material-symbols-outlined text-[18px]">
                  description
                </span>
              </div>
            </div>
            <p className="font-display text-headline-lg text-on-surface tabular-nums">
              {loading ? '—' : data?.total_documents ?? 0}
            </p>
            <span className="font-label text-label-md text-success">
              Indexed in ChromaDB
            </span>
          </article>

          <article className="bg-surface border border-outline-subtle rounded-md p-5 shadow-sm flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-text-secondary">
                Total FAQs
              </span>
              <div className="w-9 h-9 rounded bg-secondary-container text-on-secondary-container flex items-center justify-center">
                <span className="material-symbols-outlined text-[18px]">
                  quiz
                </span>
              </div>
            </div>
            <p className="font-display text-headline-lg text-on-surface tabular-nums">
              {loading ? '—' : data?.total_faqs ?? 0}
            </p>
            <span className="font-label text-label-md text-text-secondary">
              Verified HR entries
            </span>
          </article>

          <article className="bg-surface border border-outline-subtle rounded-md p-5 shadow-sm flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-text-secondary">
                Total Chatbot Questions
              </span>
              <div className="w-9 h-9 rounded bg-accent-container text-on-accent-container flex items-center justify-center">
                <span className="material-symbols-outlined text-[18px]">
                  forum
                </span>
              </div>
            </div>
            <p className="font-display text-headline-lg text-on-surface tabular-nums">
              {loading ? '—' : data?.total_questions ?? 0}
            </p>
            <span className="font-label text-label-md text-success">
              Processed via RAG + Gemini
            </span>
          </article>

          <article className="bg-surface border border-outline-subtle rounded-md p-5 shadow-sm flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-text-secondary">
                Answer Feedback Overview
              </span>
              <div className="w-9 h-9 rounded bg-success-container text-on-success-container flex items-center justify-center">
                <span className="material-symbols-outlined text-[18px]">
                  thumb_up
                </span>
              </div>
            </div>
            <p className="font-display text-headline-lg text-on-surface tabular-nums">
              {loading ? '—' : `${data?.helpful_percentage ?? 100}%`}
            </p>
            <span className="font-label text-label-md text-text-secondary">
              Helpful rating ({data?.helpful_count ?? 0} helpful)
            </span>
          </article>
        </section>

        {/* Chatbot Activity Chart & Most Frequently Asked Questions */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 bg-surface border border-outline-subtle rounded-md p-6 shadow-sm flex flex-col justify-between gap-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-title text-title-lg text-on-surface">
                  Chatbot Activity (Last 7 Days)
                </h3>
                <p className="font-body text-body-sm text-text-secondary">
                  Daily employee questions answered
                </p>
              </div>
              <span className="font-label text-label-md px-2.5 py-1 rounded-full bg-primary-container text-on-primary-container tabular-nums">
                Avg {data?.avg_per_day ?? 0} / day
              </span>
            </div>

            {/* Clean CSS Bar Chart */}
            <div className="grid grid-cols-7 gap-3 items-end h-48 pt-4 border-b border-outline-subtle pb-2">
              {bars.map((bar, idx) => {
                const heightPct =
                  bar.count > 0 ? Math.max(12, Math.round((bar.count / maxBar) * 100)) : 6;
                return (
                  <div
                    key={bar.label + idx}
                    className="flex flex-col items-center gap-2 h-full justify-end"
                  >
                    <span className="font-label text-label-md text-text-secondary tabular-nums">
                      {bar.count}
                    </span>
                    <div
                      className={`w-full max-w-[36px] ${
                        BAR_COLORS[idx % BAR_COLORS.length]
                      } rounded-t`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                );
              })}
            </div>
            <div className="grid grid-cols-7 gap-3 text-center font-label text-label-md text-text-secondary">
              {bars.map((bar, idx) => (
                <span key={bar.label + idx}>{bar.label}</span>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 bg-surface border border-outline-subtle rounded-md p-6 shadow-sm flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="font-title text-title-lg text-on-surface">
                Top Employee Questions
              </h3>
              <Link
                to="/admin/faqs"
                className="font-label text-label-md text-secondary hover:underline"
              >
                Manage
              </Link>
            </div>
            {data && data.top_questions.length > 0 ? (
              <div className="flex flex-col divide-y divide-outline-subtle">
                {data.top_questions.map((item) => (
                  <div
                    key={item.question}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <span className="font-body text-body-md text-on-surface truncate">
                      {item.question}
                    </span>
                    <span className="font-label text-label-md px-2.5 py-0.5 rounded-full bg-surface-subtle text-on-surface-subtle tabular-nums shrink-0">
                      {item.hits} hits
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="font-body text-body-sm text-text-secondary py-4">
                No chatbot questions recorded yet. Ask a question in the Staff AI
                Assistant to see trends here.
              </p>
            )}
          </div>
        </section>

        {/* Recent Uploaded Documents */}
        <section className="bg-surface border border-outline-subtle rounded-md shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-outline-subtle flex items-center justify-between">
            <h3 className="font-title text-title-lg text-on-surface">
              Recent Uploaded Documents
            </h3>
            <Link
              to="/admin/documents"
              className="font-label text-label-lg text-secondary hover:underline"
            >
              View all documents
            </Link>
          </div>
          {data && data.recent_documents.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-surface-subtle border-b border-outline-subtle">
                  <tr>
                    <th className="px-6 py-3 font-label text-label-md text-on-surface-subtle">
                      Document Title
                    </th>
                    <th className="px-6 py-3 font-label text-label-md text-on-surface-subtle">
                      Category
                    </th>
                    <th className="px-6 py-3 font-label text-label-md text-on-surface-subtle">
                      Upload Date
                    </th>
                    <th className="px-6 py-3 font-label text-label-md text-on-surface-subtle">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-subtle">
                  {data.recent_documents.map((doc) => (
                    <tr
                      key={doc.id}
                      className="hover:bg-background transition-colors"
                    >
                      <td className="px-6 py-4 font-body text-body-md text-on-surface font-medium">
                        {doc.filename}
                      </td>
                      <td className="px-6 py-4 font-body text-body-md text-text-secondary">
                        {doc.category}
                      </td>
                      <td className="px-6 py-4 font-body text-body-md text-text-secondary tabular-nums">
                        {doc.upload_date}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full font-label text-label-md ${
                            doc.status === 'Published'
                              ? 'bg-success-container text-on-success-container'
                              : 'bg-warning-container text-on-warning-container'
                          }`}
                        >
                          {doc.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-6 text-center font-body text-body-sm text-text-secondary">
              {loading
                ? 'Loading recent documents...'
                : 'No HR documents uploaded yet. Upload a PDF or DOCX to get started.'}
            </div>
          )}
        </section>
      </main>
    </AdminLayout>
  );
}
