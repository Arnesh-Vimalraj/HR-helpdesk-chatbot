import { Link } from 'react-router-dom';
import StaffLayout from '../../components/StaffLayout';
import { useHrTopic } from '../../hooks/useHrTopic';

export default function EmployeeBenefits() {
  const topic = useHrTopic('employee-benefits');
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
    <StaffLayout title="Employee Benefits" headerRight={headerRight}>
      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-8 flex flex-col gap-8">
        <section className="bg-surface border border-outline-subtle rounded-md p-6 shadow-sm flex flex-col gap-1.5">
          <h2 className="font-headline text-headline-lg text-on-surface">
            Employee Benefits &amp; Welfare
          </h2>
          <p className="font-body text-body-md text-text-secondary max-w-2xl">
            {topic?.summary ||
              'Comprehensive health coverage, financial allowances, learning stipends, and wellness programs supporting your career and wellbeing.'}
          </p>
        </section>

        {/* 6 Benefit Cards */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          <article className="bg-surface border border-outline-subtle rounded-md p-6 shadow-sm flex flex-col gap-3 h-full">
            <div className="w-10 h-10 rounded bg-success-container text-on-success-container flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]">
                medical_information
              </span>
            </div>
            <h3 className="font-title text-title-md text-on-surface">
              Health Insurance
            </h3>
            <p className="font-body text-body-md text-text-secondary">
              Comprehensive medical, dental, and vision coverage for you and up
              to 3 dependents with cashless hospitalization.
            </p>
          </article>

          <article className="bg-surface border border-outline-subtle rounded-md p-6 shadow-sm flex flex-col gap-3 h-full">
            <div className="w-10 h-10 rounded bg-primary-container text-on-primary-container flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]">
                account_balance_wallet
              </span>
            </div>
            <h3 className="font-title text-title-md text-on-surface">
              Allowances
            </h3>
            <p className="font-body text-body-md text-text-secondary">
              Monthly commuter transit stipend ($150/mo), home-office internet
              reimbursement ($60/mo), and meal vouchers.
            </p>
          </article>

          <article className="bg-surface border border-outline-subtle rounded-md p-6 shadow-sm flex flex-col gap-3 h-full">
            <div className="w-10 h-10 rounded bg-secondary-container text-on-secondary-container flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]">
                school
              </span>
            </div>
            <h3 className="font-title text-title-md text-on-surface">
              Training Opportunities
            </h3>
            <p className="font-body text-body-md text-text-secondary">
              Up to $1,200 annual learning &amp; development budget for
              certifications, conferences, and online courses.
            </p>
          </article>

          <article className="bg-surface border border-outline-subtle rounded-md p-6 shadow-sm flex flex-col gap-3 h-full">
            <div className="w-10 h-10 rounded bg-accent-container text-on-accent-container flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]">
                trending_up
              </span>
            </div>
            <h3 className="font-title text-title-md text-on-surface">
              Career Development
            </h3>
            <p className="font-body text-body-md text-text-secondary">
              Bi-annual growth check-ins, internal mobility priority, and
              structured mentorship pairing across departments.
            </p>
          </article>

          <article className="bg-surface border border-outline-subtle rounded-md p-6 shadow-sm flex flex-col gap-3 h-full">
            <div className="w-10 h-10 rounded bg-warning-container text-on-warning-container flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]">spa</span>
            </div>
            <h3 className="font-title text-title-md text-on-surface">
              Employee Welfare
            </h3>
            <p className="font-body text-body-md text-text-secondary">
              Free 24/7 Employee Assistance Program (EAP) counseling, gym
              membership subsidy, and ergonomic desk support.
            </p>
          </article>

          <article className="bg-surface border border-outline-subtle rounded-md p-6 shadow-sm flex flex-col gap-3 h-full">
            <div className="w-10 h-10 rounded bg-primary-container text-on-primary-container flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]">
                savings
              </span>
            </div>
            <h3 className="font-title text-title-md text-on-surface">
              Organizational Benefits
            </h3>
            <p className="font-body text-body-md text-text-secondary">
              4% employer retirement match, referral bonuses, and annual
              company-wide recognition awards.
            </p>
          </article>
        </section>

        {/* Eligibility & Policy Information */}
        <section className="bg-surface border border-outline-subtle rounded-md p-6 shadow-sm flex flex-col gap-4">
          <h3 className="font-title text-title-lg text-on-surface">
            Eligibility &amp; Policy Information
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-body-md text-text-secondary">
            <div className="flex flex-col gap-2">
              <p className="font-title text-title-md text-on-surface">
                Coverage Start Date
              </p>
              <p>
                Health insurance and commuter allowances activate on your first
                day of full-time employment. Learning stipends unlock after
                completing the 90-day onboarding period.
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <p className="font-title text-title-md text-on-surface">
                Reimbursement Claims
              </p>
              <p>
                Submit receipts by the 25th of each month via the Benefits
                Portal. Approved claims are reimbursed in the following payroll
                cycle.
              </p>
            </div>
          </div>
        </section>
      </main>
    </StaffLayout>
  );
}
