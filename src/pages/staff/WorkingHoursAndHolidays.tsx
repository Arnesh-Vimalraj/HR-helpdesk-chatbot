import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import StaffLayout from '../../components/StaffLayout';
import { useHrTopic } from '../../hooks/useHrTopic';

const HOLIDAYS = [
  {
    name: 'Christmas Day',
    date: 'Dec 25, 2026',
    type: 'public' as const,
    badge: 'Public Holiday',
    badgeClass: 'bg-success-container text-on-success-container',
  },
  {
    name: 'New Year’s Day',
    date: 'Jan 1, 2027',
    type: 'public' as const,
    badge: 'Public Holiday',
    badgeClass: 'bg-success-container text-on-success-container',
  },
  {
    name: 'Martin Luther King Jr. Day',
    date: 'Jan 18, 2027',
    type: 'floating' as const,
    badge: 'Floating',
    badgeClass: 'bg-accent-container text-on-accent-container',
  },
  {
    name: 'Memorial Day',
    date: 'May 31, 2027',
    type: 'public' as const,
    badge: 'Public Holiday',
    badgeClass: 'bg-success-container text-on-success-container',
  },
];

export default function WorkingHoursAndHolidays() {
  const topic = useHrTopic('working-hours-holidays');
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'public' | 'floating'>(
    'all'
  );
  const location = useLocation();

  useEffect(() => {
    if (location.hash === '#holidays') {
      document
        .getElementById('holidays')
        ?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [location.hash]);

  const q = search.trim().toLowerCase();
  const filteredHolidays = HOLIDAYS.filter((h) => {
    const matchesText =
      h.name.toLowerCase().includes(q) ||
      h.date.toLowerCase().includes(q) ||
      h.badge.toLowerCase().includes(q);
    const matchesType = typeFilter === 'all' || h.type === typeFilter;
    return matchesText && matchesType;
  });

  const headerRight = (
    <Link
      to="/ai-chatbot"
      className="inline-flex items-center gap-2 px-4 py-2 rounded bg-secondary text-on-secondary font-label text-label-lg hover:bg-primary transition-colors shadow-sm"
    >
      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
        smart_toy
      </span>
      <span>Ask AI Assistant</span>
    </Link>
  );

  return (
    <StaffLayout title="Working Hours & Holidays" headerRight={headerRight}>
      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-8 flex flex-col gap-8">
        {/* Schedule Summary Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
          <article className="bg-surface border border-outline-subtle rounded-md p-5 shadow-sm flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-text-secondary">
                Office Working Hours
              </span>
              <span className="material-symbols-outlined text-[20px] text-secondary">
                schedule
              </span>
            </div>
            <p className="font-title text-title-lg text-on-surface tabular-nums">
              9:00 AM – 6:00 PM
            </p>
            <p className="font-body text-body-sm text-text-secondary">
              Core hours: 10:00 AM – 4:00 PM
            </p>
          </article>

          <article className="bg-surface border border-outline-subtle rounded-md p-5 shadow-sm flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-text-secondary">
                Weekly Working Days
              </span>
              <span className="material-symbols-outlined text-[20px] text-secondary">
                date_range
              </span>
            </div>
            <p className="font-title text-title-lg text-on-surface">
              Monday – Friday
            </p>
            <p className="font-body text-body-sm text-text-secondary">
              40 hours / week · Hybrid eligible
            </p>
          </article>

          <article className="bg-surface border border-outline-subtle rounded-md p-5 shadow-sm flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-text-secondary">
                Break Timings
              </span>
              <span className="material-symbols-outlined text-[20px] text-secondary">
                restaurant
              </span>
            </div>
            <p className="font-title text-title-lg text-on-surface tabular-nums">
              1:00 PM – 2:00 PM
            </p>
            <p className="font-body text-body-sm text-text-secondary">
              Plus two 15-min wellness breaks
            </p>
          </article>

          <article className="bg-surface border border-outline-subtle rounded-md p-5 shadow-sm flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-text-secondary">
                Shift Information
              </span>
              <span className="material-symbols-outlined text-[20px] text-secondary">
                swap_horiz
              </span>
            </div>
            <p className="font-title text-title-lg text-on-surface">
              Day &amp; Support Shifts
            </p>
            <p className="font-body text-body-sm text-text-secondary">
              General (9–6) &amp; Global (12–9)
            </p>
          </article>
        </section>

        {/* Monthly Holiday Calendar & Upcoming Holidays */}
        <section
          id="holidays"
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
        >
          {/* December 2026 Calendar */}
          <div className="lg:col-span-5 bg-surface border border-outline-subtle rounded-md p-6 shadow-sm flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-lg text-on-surface">
                December 2026
              </h2>
              <span className="font-label text-label-md px-2.5 py-1 rounded-full bg-primary-container text-on-primary-container">
                Holiday Calendar
              </span>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center font-label text-label-md text-text-secondary py-2 border-b border-outline-subtle">
              <span>Su</span>
              <span>Mo</span>
              <span>Tu</span>
              <span>We</span>
              <span>Th</span>
              <span>Fr</span>
              <span>Sa</span>
            </div>
            <div className="grid grid-cols-7 gap-1.5 text-center font-body text-body-sm tabular-nums">
              <span className="py-2 text-text-secondary">29</span>
              <span className="py-2 text-text-secondary">30</span>
              <span className="py-2 rounded">1</span>
              <span className="py-2 rounded">2</span>
              <span className="py-2 rounded">3</span>
              <span className="py-2 rounded">4</span>
              <span className="py-2 rounded text-text-secondary">5</span>
              <span className="py-2 rounded text-text-secondary">6</span>
              <span className="py-2 rounded">7</span>
              <span className="py-2 rounded">8</span>
              <span className="py-2 rounded">9</span>
              <span className="py-2 rounded">10</span>
              <span className="py-2 rounded">11</span>
              <span className="py-2 rounded text-text-secondary">12</span>
              <span className="py-2 rounded text-text-secondary">13</span>
              <span className="py-2 rounded">14</span>
              <span className="py-2 rounded">15</span>
              <span className="py-2 rounded">16</span>
              <span className="py-2 rounded bg-secondary text-on-secondary font-semibold">
                17
              </span>
              <span className="py-2 rounded">18</span>
              <span className="py-2 rounded text-text-secondary">19</span>
              <span className="py-2 rounded text-text-secondary">20</span>
              <span className="py-2 rounded">21</span>
              <span className="py-2 rounded">22</span>
              <span className="py-2 rounded">23</span>
              <span
                className="py-2 rounded bg-accent-container text-on-accent-container font-semibold"
                title="Christmas Eve (Half Day)"
              >
                24
              </span>
              <span
                className="py-2 rounded bg-success-container text-on-success-container font-semibold"
                title="Christmas Day"
              >
                25
              </span>
              <span className="py-2 rounded text-text-secondary">26</span>
              <span className="py-2 rounded text-text-secondary">27</span>
              <span className="py-2 rounded">28</span>
              <span className="py-2 rounded">29</span>
              <span className="py-2 rounded">30</span>
              <span
                className="py-2 rounded bg-accent-container text-on-accent-container font-semibold"
                title="New Year's Eve"
              >
                31
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-outline-subtle text-label-md text-text-secondary">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-success-container inline-block" />{' '}
                Public Holiday
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-accent-container inline-block" />{' '}
                Early Closure
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-secondary inline-block" />{' '}
                Today
              </span>
            </div>
          </div>

          {/* Upcoming Holidays with Search & Filter */}
          <div className="lg:col-span-7 bg-surface border border-outline-subtle rounded-md p-6 shadow-sm flex flex-col gap-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-title text-title-lg text-on-surface">
                  Upcoming Company Holidays
                </h2>
                <p className="font-body text-body-sm text-text-secondary">
                  {topic?.summary
                    ? 'Sample 2026–2027 holiday schedule'
                    : 'Sample 2026–2027 holiday schedule'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <input
                  id="holiday-search"
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search holiday..."
                  className="w-44 rounded border border-outline bg-background px-3 py-1.5 text-body-sm text-on-surface focus:border-secondary focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                />
                <select
                  id="holiday-filter"
                  value={typeFilter}
                  onChange={(e) =>
                    setTypeFilter(
                      e.target.value as 'all' | 'public' | 'floating'
                    )
                  }
                  className="rounded border border-outline bg-background px-3 py-1.5 text-body-sm text-on-surface focus:border-secondary focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <option value="all">All Types</option>
                  <option value="public">Public Holiday</option>
                  <option value="floating">Floating / Optional</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-surface-subtle border-b border-outline-subtle">
                  <tr>
                    <th className="px-4 py-3 font-label text-label-md text-on-surface-subtle">
                      Holiday
                    </th>
                    <th className="px-4 py-3 font-label text-label-md text-on-surface-subtle">
                      Date
                    </th>
                    <th className="px-4 py-3 font-label text-label-md text-on-surface-subtle">
                      Type
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-subtle">
                  {filteredHolidays.map((h) => (
                    <tr key={h.name} className="holiday-row">
                      <td className="px-4 py-3.5 font-body text-body-md text-on-surface font-medium">
                        {h.name}
                      </td>
                      <td className="px-4 py-3.5 font-body text-body-md text-text-secondary tabular-nums">
                        {h.date}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`px-2.5 py-0.5 rounded-full font-label text-label-md ${h.badgeClass}`}
                        >
                          {h.badge}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </main>
    </StaffLayout>
  );
}
