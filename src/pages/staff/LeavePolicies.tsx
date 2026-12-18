import { Link } from 'react-router-dom';
import StaffLayout from '../../components/StaffLayout';
import { useHrTopic } from '../../hooks/useHrTopic';

export default function LeavePolicies() {
  const topic = useHrTopic('leave-policies');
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
    <StaffLayout title="Leave Policies" headerRight={headerRight}>
      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-8 flex flex-col gap-8">
        {/* Overview Banner */}
        <section className="bg-surface border border-outline-subtle rounded-md p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-col gap-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-accent-container text-on-accent-container w-fit">
              <span className="font-label text-label-md">
                Sample Company Policy Information · FY 2026
              </span>
            </div>
            <h2 className="font-headline text-headline-lg text-on-surface">
              Leave Policies
            </h2>
            <p className="font-body text-body-md text-text-secondary">
              {topic?.summary ||
                'Overview of paid time off entitlements, eligibility rules, and approval workflows for full-time and probationary staff.'}
            </p>
            {topic && topic.documents.length > 0 && (
              <p className="font-label text-label-md text-secondary">
                Indexed policy documents:{' '}
                {topic.documents.map((d) => d.filename).join(', ')}
              </p>
            )}
          </div>
          <Link
            to="/ai-chatbot"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-secondary text-on-secondary font-label text-label-lg hover:bg-primary transition-colors shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]">
              smart_toy
            </span>
            <span>Ask AI Assistant</span>
          </Link>
        </section>

        {/* 4 Leave Type Cards */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          <article className="bg-surface border border-outline-subtle rounded-md p-6 shadow-sm flex flex-col gap-3 h-full">
            <header className="flex items-center justify-between gap-3">
              <div>
                <h3 className="font-title text-title-lg text-on-surface">
                  Casual Leave
                </h3>
                <p className="font-label text-label-lg text-secondary tabular-nums">
                  12 Days / Calendar Year
                </p>
              </div>
              <div className="w-10 h-10 rounded bg-primary-container text-on-primary-container flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]">
                  weekend
                </span>
              </div>
            </header>
            <p className="font-body text-body-md text-text-secondary">
              Designed for short personal errands, family commitments, or urgent
              non-medical time off. Up to 3 consecutive days may be taken at
              once with 24-hour manager notice.
            </p>
          </article>

          <article className="bg-surface border border-outline-subtle rounded-md p-6 shadow-sm flex flex-col gap-3 h-full">
            <header className="flex items-center justify-between gap-3">
              <div>
                <h3 className="font-title text-title-lg text-on-surface">
                  Sick Leave
                </h3>
                <p className="font-label text-label-lg text-secondary tabular-nums">
                  10 Days / Calendar Year
                </p>
              </div>
              <div className="w-10 h-10 rounded bg-error-container text-on-error-container flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]">
                  medical_services
                </span>
              </div>
            </header>
            <p className="font-body text-body-md text-text-secondary">
              Paid recovery time for illness or medical appointments. Notify
              your manager before 9:30 AM. A medical certificate is required for
              absences exceeding 3 consecutive workdays.
            </p>
          </article>

          <article className="bg-surface border border-outline-subtle rounded-md p-6 shadow-sm flex flex-col gap-3 h-full">
            <header className="flex items-center justify-between gap-3">
              <div>
                <h3 className="font-title text-title-lg text-on-surface">
                  Annual Leave
                </h3>
                <p className="font-label text-label-lg text-secondary tabular-nums">
                  20 Days / Calendar Year
                </p>
              </div>
              <div className="w-10 h-10 rounded bg-success-container text-on-success-container flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]">
                  flight_takeoff
                </span>
              </div>
            </header>
            <p className="font-body text-body-md text-text-secondary">
              Accrued monthly (1.67 days/month) for vacations and extended rest.
              Up to 5 unused days carry forward into Q1 of the following year.
            </p>
          </article>

          <article className="bg-surface border border-outline-subtle rounded-md p-6 shadow-sm flex flex-col gap-3 h-full">
            <header className="flex items-center justify-between gap-3">
              <div>
                <h3 className="font-title text-title-lg text-on-surface">
                  Maternity &amp; Paternity Leave
                </h3>
                <p className="font-label text-label-lg text-secondary tabular-nums">
                  16 Weeks / 4 Weeks Paid
                </p>
              </div>
              <div className="w-10 h-10 rounded bg-accent-container text-on-accent-container flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]">
                  family_restroom
                </span>
              </div>
            </header>
            <p className="font-body text-body-md text-text-secondary">
              Primary caregivers receive 16 weeks of 100% paid maternity or
              adoption leave. Secondary caregivers receive 4 weeks of paid
              paternity leave within 6 months of birth.
            </p>
          </article>
        </section>

        {/* Eligibility & Application Procedure */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-surface border border-outline-subtle rounded-md p-6 shadow-sm flex flex-col gap-4">
            <h3 className="font-title text-title-lg text-on-surface">
              Eligibility Information
            </h3>
            <ul className="flex flex-col gap-3 text-body-md text-text-secondary">
              <li className="flex items-start gap-2.5">
                <span className="material-symbols-outlined text-[18px] text-success mt-0.5">
                  check_circle
                </span>
                <span>
                  Full-time employees are eligible for Annual, Sick, and Casual
                  leave from their joining date (pro-rated in Year 1).
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="material-symbols-outlined text-[18px] text-success mt-0.5">
                  check_circle
                </span>
                <span>
                  Probationary staff (first 90 days) may use accrued Sick Leave
                  and up to 2 Casual Leave days.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="material-symbols-outlined text-[18px] text-success mt-0.5">
                  check_circle
                </span>
                <span>
                  Parental leave applies after 6 months of continuous full-time
                  service.
                </span>
              </li>
            </ul>
          </div>

          <div className="bg-surface border border-outline-subtle rounded-md p-6 shadow-sm flex flex-col gap-4">
            <h3 className="font-title text-title-lg text-on-surface">
              Application Procedure
            </h3>
            <ol className="flex flex-col gap-3 text-body-md text-text-secondary">
              <li className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-primary-container text-on-primary-container font-label text-label-md flex items-center justify-center shrink-0">
                  1
                </span>
                <span>
                  Check your remaining leave balance in the Employee Portal
                  before scheduling.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-primary-container text-on-primary-container font-label text-label-md flex items-center justify-center shrink-0">
                  2
                </span>
                <span>
                  Submit the leave request at least 48 hours prior for Annual
                  Leave (or 14 days for trips &gt; 5 days).
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-primary-container text-on-primary-container font-label text-label-md flex items-center justify-center shrink-0">
                  3
                </span>
                <span>
                  Once your reporting manager approves, the days are
                  automatically synced to team calendars.
                </span>
              </li>
            </ol>
          </div>
        </section>

        {/* Leave FAQs */}
        <section className="flex flex-col gap-4">
          <h3 className="font-headline text-headline-md text-on-surface">
            Leave Policy FAQs
          </h3>
          <div className="flex flex-col gap-3">
            <details className="group bg-surface border border-outline-subtle rounded-md shadow-sm">
              <summary className="flex items-center justify-between gap-4 px-5 py-4 cursor-pointer list-none">
                <span className="font-title text-title-md text-on-surface">
                  Can I encash unused Annual Leave at year-end?
                </span>
                <span className="material-symbols-outlined text-[20px] text-text-secondary group-open:rotate-180 transition-transform">
                  expand_more
                </span>
              </summary>
              <div className="px-5 pb-4 pt-2 border-t border-outline-subtle">
                <p className="font-body text-body-md text-text-secondary">
                  Unused Annual Leave is not encashed during active employment;
                  up to 5 days carry forward to the next year.
                </p>
              </div>
            </details>
            <details className="group bg-surface border border-outline-subtle rounded-md shadow-sm">
              <summary className="flex items-center justify-between gap-4 px-5 py-4 cursor-pointer list-none">
                <span className="font-title text-title-md text-on-surface">
                  Do public holidays count against my Annual Leave?
                </span>
                <span className="material-symbols-outlined text-[20px] text-text-secondary group-open:rotate-180 transition-transform">
                  expand_more
                </span>
              </summary>
              <div className="px-5 pb-4 pt-2 border-t border-outline-subtle">
                <p className="font-body text-body-md text-text-secondary">
                  No. Official company holidays falling within your approved
                  vacation are excluded from your leave deduction.
                </p>
              </div>
            </details>
          </div>
        </section>
      </main>
    </StaffLayout>
  );
}
