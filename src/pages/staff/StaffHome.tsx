import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import StaffLayout from '../../components/StaffLayout';
import { useHrTopic } from '../../hooks/useHrTopic';
import { api } from '../../services/api';

export default function StaffHome() {
  const generalInfo = useHrTopic('general-policies');
  const [popularFaqs, setPopularFaqs] = useState<
    { question: string; answer: string }[]
  >([]);

  useEffect(() => {
    let active = true;
    api
      .getFaqs()
      .then((res) => {
        if (active && res.faqs.length > 0) {
          setPopularFaqs(
            res.faqs.slice(0, 3).map((f) => ({
              question: f.question,
              answer: f.answer,
            }))
          );
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const contactDetails = (generalInfo?.details || {}) as {
    hr_email?: string;
    hr_phone?: string;
    hr_office?: string;
    hr_hours?: string;
  };

  const faqItems =
    popularFaqs.length > 0
      ? popularFaqs
      : [
          {
            question: 'What are the standard office working hours?',
            answer:
              'Standard office hours are Monday through Friday, 9:00 AM to 6:00 PM, including a 1-hour lunch break. Core collaboration hours are 10:00 AM to 4:00 PM.',
          },
          {
            question: 'How do I apply for annual or sick leave?',
            answer:
              'Submit leave requests in the Employee Portal at least 48 hours ahead for planned annual leave, or notify your manager by 9:30 AM for unplanned sick leave.',
          },
          {
            question: 'When am I eligible for health insurance coverage?',
            answer:
              'Full-time employees and their eligible dependents are covered starting from their first day of employment under the corporate group medical plan.',
          },
        ];

  const headerRight = (
    <Link
      to="/ai-chatbot"
      className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-secondary text-on-secondary font-label text-label-lg hover:bg-primary transition-colors duration-state-change shadow-sm"
    >
      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
        smart_toy
      </span>
      <span>Start Chatting</span>
    </Link>
  );

  const footer = (
    <footer className="bg-surface border-t border-outline-subtle px-6 py-5 mt-auto">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-text-secondary">
        <p className="font-body text-body-sm">
          © 2026 HR Help Desk · Enterprise Employee Portal (Sample Policy Prototype)
        </p>
        <div className="flex items-center gap-5">
          <Link
            to="/hr-information"
            className="font-label text-label-md hover:text-secondary"
          >
            Policy Directory
          </Link>
          <Link
            to="/complaint-support"
            className="font-label text-label-md hover:text-secondary"
          >
            Grievance Support
          </Link>
          <Link
            to="/faqs"
            className="font-label text-label-md hover:text-secondary"
          >
            FAQs
          </Link>
        </div>
      </div>
    </footer>
  );

  return (
    <StaffLayout
      title="Employee Welcome"
      headerRight={headerRight}
      footer={footer}
    >
      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-8 flex flex-col gap-10">
        {/* Hero Banner */}
        <section className="bg-surface border border-outline-subtle rounded-lg p-8 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 flex flex-col gap-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent-container text-on-accent-container w-fit">
              <span className="material-symbols-outlined text-[16px]">
                verified
              </span>
              <span className="font-label text-label-md">
                24/7 Employee Self-Service
              </span>
            </div>
            <h2 className="font-display text-display-lg-mobile lg:text-display-lg text-on-surface text-balance">
              Your HR Assistant, Always Here to Help
            </h2>
            <p className="font-body text-body-lg text-text-secondary max-w-prose text-pretty">
              Get instant, reliable answers on company policies, leave balances,
              public holidays, employee benefits, and workplace
              guidelines—powered by our AI-assisted HR knowledge base.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/ai-chatbot"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-secondary text-on-secondary font-label text-label-lg hover:bg-primary transition-colors duration-state-change shadow-sm"
              >
                <span
                  className="material-symbols-outlined text-[20px]"
                  aria-hidden="true"
                >
                  chat
                </span>
                <span>Start Chatting</span>
              </Link>
              <Link
                to="/hr-information"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-surface text-on-surface border border-outline font-label text-label-lg hover:bg-surface-subtle transition-colors duration-state-change"
              >
                <span>Browse HR Policies</span>
              </Link>
            </div>
          </div>
          <div className="lg:col-span-5">
            <img
              src="/images/staff-home-hero.png"
              alt="HR Virtual Assistant helping an employee with policy documents"
              className="w-full h-64 object-cover rounded-md border border-outline-subtle"
            />
          </div>
        </section>

        {/* Quick Access Cards */}
        <section className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-headline text-headline-md text-on-surface">
                Quick Access
              </h2>
              <p className="font-body text-body-md text-text-secondary">
                Jump directly to the most frequently visited HR policies and
                schedules.
              </p>
            </div>
            <Link
              to="/hr-information"
              className="font-label text-label-lg text-secondary hover:underline inline-flex items-center gap-1"
            >
              <span>View all categories</span>
              <span className="material-symbols-outlined text-[18px]">
                arrow_forward
              </span>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
            <Link
              to="/leave-policies"
              className="bg-surface border border-outline-subtle rounded-md p-6 shadow-sm hover:border-secondary hover:shadow-md transition-all duration-state-change flex flex-col justify-between gap-4 group h-full"
            >
              <div className="flex flex-col gap-3">
                <div className="w-10 h-10 rounded bg-primary-container text-on-primary-container flex items-center justify-center">
                  <span className="material-symbols-outlined text-[20px]">
                    event_available
                  </span>
                </div>
                <div>
                  <h3 className="font-title text-title-md text-on-surface group-hover:text-secondary transition-colors">
                    Leave Policy
                  </h3>
                  <p className="font-body text-body-md text-text-secondary mt-1">
                    Annual, casual, sick, and parental leave entitlements and
                    approval steps.
                  </p>
                </div>
              </div>
              <span className="font-label text-label-md text-secondary inline-flex items-center gap-1">
                Explore leave rules{' '}
                <span className="material-symbols-outlined text-[16px]">
                  arrow_forward
                </span>
              </span>
            </Link>

            <Link
              to="/working-hours-holidays"
              className="bg-surface border border-outline-subtle rounded-md p-6 shadow-sm hover:border-secondary hover:shadow-md transition-all duration-state-change flex flex-col justify-between gap-4 group h-full"
            >
              <div className="flex flex-col gap-3">
                <div className="w-10 h-10 rounded bg-secondary-container text-on-secondary-container flex items-center justify-center">
                  <span className="material-symbols-outlined text-[20px]">
                    schedule
                  </span>
                </div>
                <div>
                  <h3 className="font-title text-title-md text-on-surface group-hover:text-secondary transition-colors">
                    Working Hours
                  </h3>
                  <p className="font-body text-body-md text-text-secondary mt-1">
                    Standard office hours, hybrid core timings, break schedules,
                    and shifts.
                  </p>
                </div>
              </div>
              <span className="font-label text-label-md text-secondary inline-flex items-center gap-1">
                View schedule{' '}
                <span className="material-symbols-outlined text-[16px]">
                  arrow_forward
                </span>
              </span>
            </Link>

            <Link
              to="/working-hours-holidays#holidays"
              className="bg-surface border border-outline-subtle rounded-md p-6 shadow-sm hover:border-secondary hover:shadow-md transition-all duration-state-change flex flex-col justify-between gap-4 group h-full"
            >
              <div className="flex flex-col gap-3">
                <div className="w-10 h-10 rounded bg-accent-container text-on-accent-container flex items-center justify-center">
                  <span className="material-symbols-outlined text-[20px]">
                    celebration
                  </span>
                </div>
                <div>
                  <h3 className="font-title text-title-md text-on-surface group-hover:text-secondary transition-colors">
                    Holidays
                  </h3>
                  <p className="font-body text-body-md text-text-secondary mt-1">
                    2026 corporate holiday calendar, regional observances, and
                    floating holidays.
                  </p>
                </div>
              </div>
              <span className="font-label text-label-md text-secondary inline-flex items-center gap-1">
                See holiday calendar{' '}
                <span className="material-symbols-outlined text-[16px]">
                  arrow_forward
                </span>
              </span>
            </Link>

            <Link
              to="/employee-benefits"
              className="bg-surface border border-outline-subtle rounded-md p-6 shadow-sm hover:border-secondary hover:shadow-md transition-all duration-state-change flex flex-col justify-between gap-4 group h-full"
            >
              <div className="flex flex-col gap-3">
                <div className="w-10 h-10 rounded bg-success-container text-on-success-container flex items-center justify-center">
                  <span className="material-symbols-outlined text-[20px]">
                    health_and_safety
                  </span>
                </div>
                <div>
                  <h3 className="font-title text-title-md text-on-surface group-hover:text-secondary transition-colors">
                    Employee Benefits
                  </h3>
                  <p className="font-body text-body-md text-text-secondary mt-1">
                    Medical insurance, learning stipends, wellness allowances,
                    and retirement plans.
                  </p>
                </div>
              </div>
              <span className="font-label text-label-md text-secondary inline-flex items-center gap-1">
                Review benefits{' '}
                <span className="material-symbols-outlined text-[16px]">
                  arrow_forward
                </span>
              </span>
            </Link>

            <Link
              to="/complaint-support"
              className="bg-surface border border-outline-subtle rounded-md p-6 shadow-sm hover:border-secondary hover:shadow-md transition-all duration-state-change flex flex-col justify-between gap-4 group h-full"
            >
              <div className="flex flex-col gap-3">
                <div className="w-10 h-10 rounded bg-warning-container text-on-warning-container flex items-center justify-center">
                  <span className="material-symbols-outlined text-[20px]">
                    gavel
                  </span>
                </div>
                <div>
                  <h3 className="font-title text-title-md text-on-surface group-hover:text-secondary transition-colors">
                    Complaints &amp; Support
                  </h3>
                  <p className="font-body text-body-md text-text-secondary mt-1">
                    Confidential grievance reporting steps, escalation paths,
                    and HR contacts.
                  </p>
                </div>
              </div>
              <span className="font-label text-label-md text-secondary inline-flex items-center gap-1">
                View support guide{' '}
                <span className="material-symbols-outlined text-[16px]">
                  arrow_forward
                </span>
              </span>
            </Link>

            <Link
              to="/faqs"
              className="bg-surface border border-outline-subtle rounded-md p-6 shadow-sm hover:border-secondary hover:shadow-md transition-all duration-state-change flex flex-col justify-between gap-4 group h-full"
            >
              <div className="flex flex-col gap-3">
                <div className="w-10 h-10 rounded bg-primary-container text-on-primary-container flex items-center justify-center">
                  <span className="material-symbols-outlined text-[20px]">
                    quiz
                  </span>
                </div>
                <div>
                  <h3 className="font-title text-title-md text-on-surface group-hover:text-secondary transition-colors">
                    Frequently Asked Questions
                  </h3>
                  <p className="font-body text-body-md text-text-secondary mt-1">
                    Searchable answers to common onboarding, payroll, and
                    workplace questions.
                  </p>
                </div>
              </div>
              <span className="font-label text-label-md text-secondary inline-flex items-center gap-1">
                Browse FAQs{' '}
                <span className="material-symbols-outlined text-[16px]">
                  arrow_forward
                </span>
              </span>
            </Link>
          </div>
        </section>

        {/* Frequently Asked Questions & HR Contact Split */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 flex flex-col gap-4">
            <h2 className="font-headline text-headline-md text-on-surface">
              Popular HR Questions
            </h2>
            <div className="flex flex-col gap-3">
              {faqItems.map((item, idx) => (
                <details
                  key={item.question}
                  className="group bg-surface border border-outline-subtle rounded-md shadow-sm"
                  open={idx === 0}
                >
                  <summary className="flex items-center justify-between gap-4 px-5 py-4 cursor-pointer list-none select-none rounded-md">
                    <span className="font-title text-title-md text-on-surface">
                      {item.question}
                    </span>
                    <span
                      className="material-symbols-outlined text-[20px] text-text-secondary group-open:rotate-180 transition-transform duration-state-change"
                      aria-hidden="true"
                    >
                      expand_more
                    </span>
                  </summary>
                  <div className="px-5 pb-4 pt-2 border-t border-outline-subtle">
                    <p className="font-body text-body-md text-text-secondary">
                      {item.answer}
                    </p>
                  </div>
                </details>
              ))}
            </div>
          </div>

          {/* HR Contact Information */}
          <div className="lg:col-span-5">
            <article className="bg-surface border border-outline-subtle rounded-md p-6 shadow-sm flex flex-col justify-between gap-5">
              <div className="flex flex-col gap-4">
                <header className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded bg-primary text-on-primary flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[20px]">
                      contact_support
                    </span>
                  </div>
                  <div>
                    <h3 className="font-title text-title-lg text-on-surface">
                      HR Contact Information
                    </h3>
                    <p className="font-body text-body-sm text-text-secondary">
                      Direct support from People Operations
                    </p>
                  </div>
                </header>
                <div className="flex flex-col gap-3 pt-1">
                  <div className="flex items-center gap-3 text-body-md text-on-surface">
                    <span className="material-symbols-outlined text-[18px] text-secondary">
                      mail
                    </span>
                    <span>
                      {contactDetails.hr_email || 'hr-support@company.com'}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-body-md text-on-surface">
                    <span className="material-symbols-outlined text-[18px] text-secondary">
                      call
                    </span>
                    <span className="tabular-nums">
                      {contactDetails.hr_phone || '+1 (555) 234-8910 · Ext. 400'}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-body-md text-on-surface">
                    <span className="material-symbols-outlined text-[18px] text-secondary">
                      location_on
                    </span>
                    <span>
                      {contactDetails.hr_office ||
                        'Building A, Floor 4 · Suite 402'}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-body-md text-text-secondary">
                    <span className="material-symbols-outlined text-[18px] text-secondary">
                      schedule
                    </span>
                    <span>
                      {contactDetails.hr_hours || 'Mon–Fri, 9:00 AM – 5:30 PM'}
                    </span>
                  </div>
                </div>
              </div>
              <footer className="pt-4 border-t border-outline-subtle flex items-center justify-between gap-3">
                <Link
                  to="/ai-chatbot"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-secondary text-on-secondary font-label text-label-lg hover:bg-primary transition-colors duration-state-change"
                >
                  <span
                    className="material-symbols-outlined text-[18px]"
                    aria-hidden="true"
                  >
                    smart_toy
                  </span>
                  <span>Ask AI Assistant Instead</span>
                </Link>
              </footer>
            </article>
          </div>
        </section>
      </main>
    </StaffLayout>
  );
}
