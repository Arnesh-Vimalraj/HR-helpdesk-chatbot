import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import StaffLayout from '../../components/StaffLayout';
import { api } from '../../services/api';

const CATEGORIES = [
  {
    key: 'company information',
    title: 'Company Information',
    desc: 'Mission, leadership directory, office locations, and organizational structure.',
    cta: 'View overview →',
    to: '/',
    icon: 'apartment',
    iconClass: 'bg-primary-container text-on-primary-container',
  },
  {
    key: 'working hours',
    title: 'Working Hours',
    desc: 'Office timings, weekly workdays, break schedules, and shift rotations.',
    cta: 'View hours →',
    to: '/working-hours-holidays',
    icon: 'schedule',
    iconClass: 'bg-secondary-container text-on-secondary-container',
  },
  {
    key: 'leave policies',
    title: 'Leave Policies',
    desc: 'Casual, sick, annual, and maternity/paternity leave entitlements.',
    cta: 'View leave policies →',
    to: '/leave-policies',
    icon: 'event_available',
    iconClass: 'bg-primary-container text-on-primary-container',
  },
  {
    key: 'holidays',
    title: 'Holidays',
    desc: 'Official 2026 holiday calendar, upcoming closures, and floating days.',
    cta: 'View holidays →',
    to: '/working-hours-holidays#holidays',
    icon: 'celebration',
    iconClass: 'bg-accent-container text-on-accent-container',
  },
  {
    key: 'employee benefits',
    title: 'Employee Benefits',
    desc: 'Health insurance, allowances, training stipends, and welfare programs.',
    cta: 'View benefits →',
    to: '/employee-benefits',
    icon: 'health_and_safety',
    iconClass: 'bg-success-container text-on-success-container',
  },
  {
    key: 'attendance guidelines',
    title: 'Attendance Guidelines',
    desc: 'Check-in expectations, remote work logging, and late arrival notices.',
    cta: 'View guidelines →',
    to: '/working-hours-holidays',
    icon: 'how_to_reg',
    iconClass: 'bg-secondary-container text-on-secondary-container',
  },
  {
    key: 'dress code',
    title: 'Dress Code',
    desc: 'Smart-casual office attire, client meeting standards, and safety wear.',
    cta: 'Ask AI about dress code →',
    to: '/ai-chatbot',
    prompt: 'What is the office dress code policy?',
    icon: 'checkroom',
    iconClass: 'bg-primary-container text-on-primary-container',
  },
  {
    key: 'joining procedures',
    title: 'Joining Procedures',
    desc: 'Onboarding checklist, ID badge issuance, IT setup, and orientation.',
    cta: 'View onboarding FAQs →',
    to: '/faqs',
    icon: 'badge',
    iconClass: 'bg-accent-container text-on-accent-container',
  },
  {
    key: 'resignation procedures',
    title: 'Resignation Procedures',
    desc: 'Notice period requirements, asset handover, exit interviews, and final pay.',
    cta: 'View separation guide →',
    to: '/faqs',
    icon: 'exit_to_app',
    iconClass: 'bg-surface-subtle text-on-surface-subtle',
  },
  {
    key: 'complaint procedures',
    title: 'Complaint Procedures',
    desc: 'Confidential reporting channels, escalation timeline, and HR contacts.',
    cta: 'View grievance support →',
    to: '/complaint-support',
    icon: 'gavel',
    iconClass: 'bg-warning-container text-on-warning-container',
  },
  {
    key: 'payroll information',
    title: 'Payroll Information',
    desc: 'Salary structure breakdown, monthly payment schedule, payslips, and tax deductions.',
    cta: 'View payroll info →',
    to: '/payroll',
    icon: 'payments',
    iconClass: 'bg-success-container text-on-success-container',
  },
];

export default function HrInformationCenter() {
  const [query, setQuery] = useState('');
  const [publishedDocCount, setPublishedDocCount] = useState<number | null>(
    null
  );

  useEffect(() => {
    let active = true;
    api
      .getHrInformation()
      .then((res) => {
        if (active) setPublishedDocCount(res.published_documents.length);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  const normalized = query.trim().toLowerCase();

  const filtered = CATEGORIES.filter(
    (c) =>
      c.key.includes(normalized) ||
      c.title.toLowerCase().includes(normalized) ||
      c.desc.toLowerCase().includes(normalized)
  );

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
    <StaffLayout title="HR Information Center" headerRight={headerRight}>
      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-8 flex flex-col gap-8">
        {/* Header & Search Bar */}
        <section className="bg-surface border border-outline-subtle rounded-md p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex flex-col gap-1.5">
            <h2 className="font-headline text-headline-lg text-on-surface">
              HR Information Center
            </h2>
            <p className="font-body text-body-md text-text-secondary">
              Browse all official company policy categories and employee
              guidelines
              {publishedDocCount !== null
                ? ` (${publishedDocCount} uploaded policy documents indexed).`
                : '.'}
            </p>
          </div>
          <div className="w-full md:w-80 relative flex items-center">
            <span
              aria-hidden="true"
              className="absolute left-3 text-text-secondary pointer-events-none flex items-center"
            >
              <span className="material-symbols-outlined text-[20px]">
                search
              </span>
            </span>
            <input
              id="category-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search HR categories..."
              className="w-full rounded border border-outline bg-background pl-10 pr-3.5 py-2.5 text-body-md text-on-surface placeholder:text-text-secondary focus:border-secondary focus:outline-none focus:ring-2 focus:ring-accent"
            />
          </div>
        </section>

        {/* 10 Category Cards Grid */}
        {filtered.length > 0 ? (
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
            {filtered.map((cat) => (
              <Link
                key={cat.key}
                to={cat.to}
                state={cat.prompt ? { prompt: cat.prompt } : undefined}
                className="category-card bg-surface border border-outline-subtle rounded-md p-6 shadow-sm hover:border-secondary hover:shadow-md transition-all flex flex-col justify-between gap-4 h-full group"
              >
                <div className="flex flex-col gap-3">
                  <div
                    className={`w-10 h-10 rounded flex items-center justify-center ${cat.iconClass}`}
                  >
                    <span className="material-symbols-outlined text-[20px]">
                      {cat.icon}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-title text-title-md text-on-surface group-hover:text-secondary">
                      {cat.title}
                    </h3>
                    <p className="font-body text-body-md text-text-secondary mt-1">
                      {cat.desc}
                    </p>
                  </div>
                </div>
                <span className="font-label text-label-md text-secondary">
                  {cat.cta}
                </span>
              </Link>
            ))}
          </section>
        ) : (
          <div className="bg-surface border border-outline-subtle rounded-md p-10 text-center">
            <p className="font-title text-title-md text-on-surface">
              No matching HR categories found
            </p>
            <p className="font-body text-body-md text-text-secondary mt-1">
              Try another keyword or ask the AI Assistant directly.
            </p>
          </div>
        )}
      </main>
    </StaffLayout>
  );
}
