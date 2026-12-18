import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout';
import { api, type AnalyticsData } from '../../services/api';

const BAR_COLORS = [
  'bg-secondary',
  'bg-secondary',
  'bg-secondary',
  'bg-primary',
  'bg-secondary',
  'bg-accent',
  'bg-accent',
];

const TOPIC_CLASSES = [
  'bg-primary-container text-on-primary-container',
  'bg-secondary-container text-on-secondary-container',
  'bg-accent-container text-on-accent-container',
  'bg-success-container text-on-success-container',
];

export default function ChatbotAnalytics() {
  const [range, setRange] = useState<'daily' | 'weekly'>('daily');
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .getAnalytics()
      .then((res) => {
        if (active) {
          setData(res);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Failed to load chatbot analytics.'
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

  const bars =
    range === 'daily' ? data?.daily_usage || [] : data?.weekly_usage || [];
  const maxBar = Math.max(...bars.map((b) => b.count), 1);

  const notHelpfulPct = data
    ? Math.max(0, Number((100 - data.helpful_percentage).toFixed(1)))
    : 0;

  const headerRight = (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => setRange('daily')}
        className={`px-3.5 py-1.5 rounded font-label text-label-md ${
          range === 'daily'
            ? 'bg-secondary text-on-secondary'
            : 'bg-surface border border-outline-subtle text-on-surface'
        }`}
      >
        Daily
      </button>
      <button
        type="button"
        onClick={() => setRange('weekly')}
        className={`px-3.5 py-1.5 rounded font-label text-label-md ${
          range === 'weekly'
            ? 'bg-secondary text-on-secondary'
            : 'bg-surface border border-outline-subtle text-on-surface'
        }`}
      >
        Weekly
      </button>
    </div>
  );

  return (
    <AdminLayout title="Chatbot Analytics" headerRight={headerRight}>
      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-8 flex flex-col gap-8">
        {error && (
          <div
            role="alert"
            className="p-4 rounded bg-error-container text-on-error-container font-body text-body-sm"
          >
            {error}
          </div>
        )}

        {/* 4 Analytics KPI Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
          <article className="bg-surface border border-outline-subtle rounded-md p-5 shadow-sm flex flex-col gap-2">
            <span className="font-label text-label-md text-text-secondary">
              Total Questions Answered
            </span>
            <p className="font-headline text-headline-lg text-on-surface tabular-nums">
              {loading ? '—' : data?.total_questions ?? 0}
            </p>
            <span className="font-label text-label-md text-success">
              Live database metrics
            </span>
          </article>
          <article className="bg-surface border border-outline-subtle rounded-md p-5 shadow-sm flex flex-col gap-2">
            <span className="font-label text-label-md text-text-secondary">
              Helpful Answer Percentage
            </span>
            <p className="font-headline text-headline-lg text-on-surface tabular-nums">
              {loading ? '—' : `${data?.helpful_percentage ?? 100}%`}
            </p>
            <span className="font-label text-label-md text-text-secondary tabular-nums">
              {data?.helpful_count ?? 0} helpful votes
            </span>
          </article>
          <article className="bg-surface border border-outline-subtle rounded-md p-5 shadow-sm flex flex-col gap-2">
            <span className="font-label text-label-md text-text-secondary">
              Unanswered Questions
            </span>
            <p className="font-headline text-headline-lg text-on-surface tabular-nums">
              {loading ? '—' : data?.unanswered_count ?? 0}
            </p>
            <span className="font-label text-label-md text-on-warning-container">
              Needs FAQ coverage
            </span>
          </article>
          <article className="bg-surface border border-outline-subtle rounded-md p-5 shadow-sm flex flex-col gap-2">
            <span className="font-label text-label-md text-text-secondary">
              Avg. Response Time
            </span>
            <p className="font-headline text-headline-lg text-on-surface tabular-nums">
              {data?.avg_response_time ?? '1.2s'}
            </p>
            <span className="font-label text-label-md text-success">
              RAG + Ollama qwen3.5:4b
            </span>
          </article>
        </section>

        {/* Usage Chart + Feedback Statistics */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 bg-surface border border-outline-subtle rounded-md p-6 shadow-sm flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-title text-title-lg text-on-surface">
                  {range === 'weekly'
                    ? 'Weekly Chatbot Usage'
                    : 'Daily Chatbot Usage'}
                </h2>
                <p className="font-body text-body-sm text-text-secondary">
                  Questions processed per period
                </p>
              </div>
            </div>
            <div className="grid grid-cols-7 gap-3 items-end h-44 pt-4 border-b border-outline-subtle pb-2">
              {bars.map((b, idx) => {
                const heightPct =
                  b.count > 0 ? Math.max(12, Math.round((b.count / maxBar) * 100)) : 6;
                return (
                  <div
                    key={b.label + idx}
                    className="flex flex-col items-center gap-1 h-full justify-end"
                  >
                    <span className="text-label-md text-text-secondary tabular-nums">
                      {b.count}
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
              {bars.map((b, idx) => (
                <span key={b.label + idx}>{b.label}</span>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 bg-surface border border-outline-subtle rounded-md p-6 shadow-sm flex flex-col gap-5">
            <h2 className="font-title text-title-lg text-on-surface">
              Feedback Statistics
            </h2>
            <div className="flex flex-col gap-4">
              <div>
                <div className="flex justify-between text-label-md mb-1.5">
                  <span className="text-on-surface">Helpful Responses</span>
                  <span className="text-on-success-container font-semibold tabular-nums">
                    {data?.helpful_percentage ?? 100}% ({data?.helpful_count ?? 0})
                  </span>
                </div>
                <div className="w-full h-3 rounded-full bg-surface-subtle overflow-hidden">
                  <div
                    className="h-full bg-success rounded-full"
                    style={{ width: `${data?.helpful_percentage ?? 100}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-label-md mb-1.5">
                  <span className="text-on-surface">
                    Not Helpful / Escalated
                  </span>
                  <span className="text-on-error-container font-semibold tabular-nums">
                    {notHelpfulPct}% ({data?.not_helpful_count ?? 0})
                  </span>
                </div>
                <div className="w-full h-3 rounded-full bg-surface-subtle overflow-hidden">
                  <div
                    className="h-full bg-error rounded-full"
                    style={{ width: `${notHelpfulPct}%` }}
                  />
                </div>
              </div>
            </div>
            <div className="pt-3 border-t border-outline-subtle">
              <h3 className="font-label text-label-lg text-on-surface mb-2">
                Most Common Topics
              </h3>
              <div className="flex flex-wrap gap-2">
                {(data?.topics && data.topics.length > 0
                  ? data.topics
                  : [{ topic: 'No queries yet', percentage: 0 }]
                ).map((t, idx) => (
                  <span
                    key={t.topic}
                    className={`px-3 py-1 rounded-full font-label text-label-md ${
                      TOPIC_CLASSES[idx % TOPIC_CLASSES.length]
                    }`}
                  >
                    {t.topic} ({t.percentage}%)
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Recent Chatbot Activity & Unanswered Questions */}
        <section className="bg-surface border border-outline-subtle rounded-md shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-outline-subtle flex items-center justify-between">
            <h2 className="font-title text-title-lg text-on-surface">
              Recent Chatbot Activity
            </h2>
            <Link
              to="/admin/faqs/new"
              className="font-label text-label-lg text-secondary hover:underline"
            >
              Add FAQ for Unanswered
            </Link>
          </div>
          {data && data.recent_activity.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-surface-subtle border-b border-outline-subtle">
                  <tr>
                    <th className="px-6 py-3 font-label text-label-md text-on-surface-subtle">
                      Employee Query
                    </th>
                    <th className="px-6 py-3 font-label text-label-md text-on-surface-subtle">
                      Matched Policy
                    </th>
                    <th className="px-6 py-3 font-label text-label-md text-on-surface-subtle">
                      Timestamp
                    </th>
                    <th className="px-6 py-3 font-label text-label-md text-on-surface-subtle">
                      Feedback
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-subtle">
                  {data.recent_activity.map((item) => (
                    <tr key={item.id} className="hover:bg-background">
                      <td className="px-6 py-4 font-body text-body-md text-on-surface">
                        {item.question}
                      </td>
                      <td className="px-6 py-4 font-body text-body-sm text-text-secondary">
                        {item.matched_policy}
                      </td>
                      <td className="px-6 py-4 font-body text-body-sm text-text-secondary tabular-nums">
                        {item.timestamp}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full font-label text-label-md ${
                            item.status === 'Helpful'
                              ? 'bg-success-container text-on-success-container'
                              : item.status === 'Not Helpful'
                                ? 'bg-error-container text-on-error-container'
                                : 'bg-warning-container text-on-warning-container'
                          }`}
                        >
                          {item.status}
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
                ? 'Loading recent chatbot activity...'
                : 'No chatbot activity recorded yet.'}
            </div>
          )}
        </section>
      </main>
    </AdminLayout>
  );
}
