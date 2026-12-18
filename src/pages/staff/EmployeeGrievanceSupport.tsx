import { Link } from 'react-router-dom';
import StaffLayout from '../../components/StaffLayout';
import { useHrTopic } from '../../hooks/useHrTopic';

export default function EmployeeGrievanceSupport() {
  const topic = useHrTopic('complaint-support');
  const details = (topic?.details || {}) as {
    grievance_email?: string;
    hotline?: string;
    office?: string;
  };
  const headerRight = (
    <a
      href="mailto:hr-grievance@company.com"
      className="inline-flex items-center gap-2 px-4 py-2 rounded bg-secondary text-on-secondary font-label text-label-lg hover:bg-primary transition-colors shadow-sm"
    >
      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
        mail
      </span>
      <span>Contact HR</span>
    </a>
  );

  return (
    <StaffLayout title="Employee Grievance Support" headerRight={headerRight}>
      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-8 flex flex-col gap-8">
        {/* Procedure Explanation & Confidentiality Banner */}
        <section className="bg-surface border border-outline-subtle rounded-md p-6 shadow-sm flex flex-col gap-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-col gap-1.5 max-w-2xl">
              <h2 className="font-headline text-headline-lg text-on-surface">
                Employee Grievance Support
              </h2>
              <p className="font-body text-body-md text-text-secondary">
                Every employee has the right to a safe, respectful, and fair
                workplace. Follow the official reporting guidelines below to
                raise a concern or request confidential HR mediation.
              </p>
            </div>
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded bg-primary-container text-on-primary-container shrink-0">
              <span className="material-symbols-outlined text-[18px]">lock</span>
              <span className="font-label text-label-md">
                Strictly Confidential Process
              </span>
            </div>
          </div>
          <div className="p-4 rounded bg-surface-subtle border border-outline-subtle flex items-start gap-3">
            <span className="material-symbols-outlined text-[20px] text-secondary mt-0.5">
              shield
            </span>
            <p className="font-body text-body-sm text-on-surface-subtle">
              <strong>Confidentiality &amp; Privacy Notice:</strong> To protect
              your privacy, sensitive complaint details are never collected
              through public web forms. Please contact an HR Business Partner
              directly via encrypted email or the confidential hotline below.
            </p>
          </div>
        </section>

        {/* Complaint Categories */}
        <section className="flex flex-col gap-4">
          <h3 className="font-headline text-headline-md text-on-surface">
            Complaint Categories
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
            <article className="bg-surface border border-outline-subtle rounded-md p-5 shadow-sm flex flex-col gap-2">
              <span className="material-symbols-outlined text-[22px] text-secondary">
                diversity_3
              </span>
              <h4 className="font-title text-title-md text-on-surface">
                Workplace Conduct
              </h4>
              <p className="font-body text-body-sm text-text-secondary">
                Harassment, discrimination, bullying, or code of conduct
                violations.
              </p>
            </article>
            <article className="bg-surface border border-outline-subtle rounded-md p-5 shadow-sm flex flex-col gap-2">
              <span className="material-symbols-outlined text-[22px] text-secondary">
                payments
              </span>
              <h4 className="font-title text-title-md text-on-surface">
                Payroll &amp; Benefits
              </h4>
              <p className="font-body text-body-sm text-text-secondary">
                Salary discrepancies, overtime disputes, or benefit claim
                rejections.
              </p>
            </article>
            <article className="bg-surface border border-outline-subtle rounded-md p-5 shadow-sm flex flex-col gap-2">
              <span className="material-symbols-outlined text-[22px] text-secondary">
                health_and_safety
              </span>
              <h4 className="font-title text-title-md text-on-surface">
                Health &amp; Safety
              </h4>
              <p className="font-body text-body-sm text-text-secondary">
                Unsafe office conditions, ergonomics, or facility security
                concerns.
              </p>
            </article>
            <article className="bg-surface border border-outline-subtle rounded-md p-5 shadow-sm flex flex-col gap-2">
              <span className="material-symbols-outlined text-[22px] text-secondary">
                balance
              </span>
              <h4 className="font-title text-title-md text-on-surface">
                Managerial Fairness
              </h4>
              <p className="font-body text-body-sm text-text-secondary">
                Performance review appeals, role clarity, or unfair task
                allocation.
              </p>
            </article>
          </div>
        </section>

        {/* Reporting Steps & Escalation Process */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-surface border border-outline-subtle rounded-md p-6 shadow-sm flex flex-col gap-4">
            <h3 className="font-title text-title-lg text-on-surface">
              Reporting Steps
            </h3>
            <ol className="flex flex-col gap-4">
              <li className="flex items-start gap-3">
                <span className="w-7 h-7 rounded-full bg-secondary text-on-secondary font-label text-label-md flex items-center justify-center shrink-0">
                  1
                </span>
                <div>
                  <p className="font-title text-title-md text-on-surface">
                    Document the Incident
                  </p>
                  <p className="font-body text-body-sm text-text-secondary">
                    Note dates, times, individuals involved, and any supporting
                    messages.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-7 h-7 rounded-full bg-secondary text-on-secondary font-label text-label-md flex items-center justify-center shrink-0">
                  2
                </span>
                <div>
                  <p className="font-title text-title-md text-on-surface">
                    Reach Out to HR
                  </p>
                  <p className="font-body text-body-sm text-text-secondary">
                    Email{' '}
                    <span className="text-secondary">
                      hr-grievance@company.com
                    </span>{' '}
                    or call the Ethics Hotline to schedule a private intake.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-7 h-7 rounded-full bg-secondary text-on-secondary font-label text-label-md flex items-center justify-center shrink-0">
                  3
                </span>
                <div>
                  <p className="font-title text-title-md text-on-surface">
                    Investigation &amp; Resolution
                  </p>
                  <p className="font-body text-body-sm text-text-secondary">
                    HR acknowledges receipt within 24 hours and concludes reviews
                    within 10 business days.
                  </p>
                </div>
              </li>
            </ol>
          </div>

          <div className="bg-surface border border-outline-subtle rounded-md p-6 shadow-sm flex flex-col justify-between gap-5">
            <div className="flex flex-col gap-4">
              <h3 className="font-title text-title-lg text-on-surface">
                Escalation Process &amp; HR Contacts
              </h3>
              <p className="font-body text-body-md text-text-secondary">
                If a concern involves your immediate supervisor or remains
                unresolved after 10 business days, escalate directly to the
                Chief People Officer or Ethics Committee.
              </p>
              <div className="flex flex-col gap-2.5 p-4 rounded bg-background border border-outline-subtle">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md text-text-secondary">
                    Dedicated Grievance Email
                  </span>
                  <span className="font-label text-label-lg text-on-surface">
                    {details.grievance_email || 'hr-grievance@company.com'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md text-text-secondary">
                    24/7 Confidential Hotline
                  </span>
                  <span className="font-label text-label-lg text-on-surface tabular-nums">
                    {details.hotline || '+1 (555) 234-8999'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md text-text-secondary">
                    HR Ombudsperson Office
                  </span>
                  <span className="font-label text-label-lg text-on-surface">
                    {details.office || 'Building A, Suite 405'}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href="mailto:hr-grievance@company.com"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-secondary text-on-secondary font-label text-label-lg hover:bg-primary transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]">
                  mail
                </span>
                <span>Contact HR</span>
              </a>
              <Link
                to="/ai-chatbot"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-surface border border-outline text-on-surface font-label text-label-lg hover:bg-surface-subtle transition-colors"
              >
                <span>Ask AI About Policy</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Grievance FAQs */}
        <section className="flex flex-col gap-4">
          <h3 className="font-headline text-headline-md text-on-surface">
            Grievance &amp; Confidentiality FAQs
          </h3>
          <div className="flex flex-col gap-3">
            <details className="group bg-surface border border-outline-subtle rounded-md shadow-sm">
              <summary className="flex items-center justify-between gap-4 px-5 py-4 cursor-pointer list-none">
                <span className="font-title text-title-md text-on-surface">
                  Is my identity protected when I raise a complaint?
                </span>
                <span className="material-symbols-outlined text-[20px] text-text-secondary group-open:rotate-180 transition-transform">
                  expand_more
                </span>
              </summary>
              <div className="px-5 pb-4 pt-2 border-t border-outline-subtle">
                <p className="font-body text-body-md text-text-secondary">
                  Yes. All reports are handled on a strict need-to-know basis,
                  and our zero-retaliation policy protects employees who raise
                  concerns in good faith.
                </p>
              </div>
            </details>
            <details className="group bg-surface border border-outline-subtle rounded-md shadow-sm">
              <summary className="flex items-center justify-between gap-4 px-5 py-4 cursor-pointer list-none">
                <span className="font-title text-title-md text-on-surface">
                  How long does an HR investigation typically take?
                </span>
                <span className="material-symbols-outlined text-[20px] text-text-secondary group-open:rotate-180 transition-transform">
                  expand_more
                </span>
              </summary>
              <div className="px-5 pb-4 pt-2 border-t border-outline-subtle">
                <p className="font-body text-body-md text-text-secondary">
                  Initial acknowledgment is sent within 24 hours, and formal
                  reviews are typically completed within 7 to 10 business days.
                </p>
              </div>
            </details>
          </div>
        </section>
      </main>
    </StaffLayout>
  );
}
