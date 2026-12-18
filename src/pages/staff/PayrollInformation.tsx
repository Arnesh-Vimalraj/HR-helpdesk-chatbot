import { useState } from 'react';
import { Link } from 'react-router-dom';
import StaffLayout from '../../components/StaffLayout';
import { useHrTopic } from '../../hooks/useHrTopic';

const PAYROLL_FAQS = [
  {
    q: 'When will my salary be credited?',
    a: 'Salaries are typically credited on the last working day of each month. If the last day falls on a weekend or bank holiday, disbursement occurs on the preceding business day.',
  },
  {
    q: 'How can I access my payslip?',
    a: 'Sign in to the secure Employee Self-Service (ESS) portal with your corporate SSO credentials and open Compensation > Payslips to view your monthly statements.',
  },
  {
    q: 'What is basic salary?',
    a: 'Basic salary is the core fixed component of your compensation before allowances and bonuses. Statutory contributions like Provident Fund are calculated as a percentage of Basic Salary.',
  },
  {
    q: 'What is gross salary?',
    a: 'Gross salary is the sum of your Basic Salary plus all monthly allowances (HRA, Conveyance, Special, and Other Allowances) prior to any tax or statutory deductions.',
  },
  {
    q: 'What is net salary?',
    a: 'Net salary (take-home pay) is the final amount credited to your bank account after subtracting Provident Fund, Professional Tax, TDS, and any other applicable deductions from Gross Salary.',
  },
  {
    q: 'What is Provident Fund?',
    a: 'Provident Fund (PF) is a statutory retirement savings scheme where both you and the company contribute a fixed percentage of your Basic Salary each month.',
  },
  {
    q: 'Why are deductions made from my salary?',
    a: 'Deductions cover mandatory government taxes (TDS, Professional Tax), retirement savings (PF), and any voluntary benefit elections or unpaid leave adjustments.',
  },
  {
    q: 'Who should I contact for payroll-related queries?',
    a: 'Reach out to the Payroll Support Desk at payroll-help@company.com or ask our AI Virtual Assistant for immediate policy guidance.',
  },
];

export default function PayrollInformation() {
  const topic = useHrTopic('payroll');
  const [searchQuery, setSearchQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showPayslipModal, setShowPayslipModal] = useState(false);
  const [taxModal, setTaxModal] = useState<{
    title: string;
    body: string;
  } | null>(null);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const headerLeft = (
    <nav
      aria-label="Breadcrumb"
      className="flex items-center gap-2 text-text-secondary truncate"
    >
      <Link to="/" className="font-label text-label-md hover:text-secondary">
        Home
      </Link>
      <span aria-hidden="true" className="font-label text-label-md">
        /
      </span>
      <Link
        to="/hr-information"
        className="font-label text-label-md hover:text-secondary"
      >
        HR Information
      </Link>
      <span aria-hidden="true" className="font-label text-label-md">
        /
      </span>
      <span className="font-label text-label-md text-on-surface font-semibold">
        Payroll
      </span>
    </nav>
  );

  const headerRight = (
    <>
      <div className="hidden md:flex relative items-center w-64">
        <span
          aria-hidden="true"
          className="absolute left-3 text-text-secondary pointer-events-none flex items-center"
        >
          <span className="material-symbols-outlined text-[18px]">search</span>
        </span>
        <input
          id="payroll-search"
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search payroll information..."
          className="w-full rounded border border-outline bg-background pl-9 pr-3 py-1.5 text-body-sm text-on-surface placeholder:text-text-secondary focus:border-secondary focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        />
      </div>

      <button
        type="button"
        onClick={() => setShowNotifications((prev) => !prev)}
        aria-label="Notifications"
        className="relative p-2 rounded border border-outline-subtle text-text-secondary hover:text-on-surface hover:bg-surface-subtle transition-colors"
      >
        <span className="material-symbols-outlined text-[20px]">
          notifications
        </span>
        <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-secondary" />
      </button>

      <div
        className="w-9 h-9 rounded-full bg-primary text-on-primary flex items-center justify-center font-label text-label-md shrink-0"
        title="Alex Rivera"
      >
        AR
      </div>
    </>
  );

  return (
    <StaffLayout
      activeNavPath="/hr-information"
      headerLeft={headerLeft}
      headerRight={headerRight}
    >
      {/* Notification Popover */}
      {showNotifications && (
        <div
          id="notif-banner"
          className="bg-accent-container text-on-accent-container border-b border-outline-subtle px-6 py-2.5"
        >
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
            <p className="font-body text-body-sm">
              <strong>Payroll Reminder:</strong> Illustrative payslips for the
              current cycle are published on the 1st of the following month.
            </p>
            <button
              type="button"
              onClick={() => setShowNotifications(false)}
              aria-label="Dismiss notification"
              className="text-on-accent-container hover:opacity-75"
            >
              <span className="material-symbols-outlined text-[18px]">
                close
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-8 flex flex-col gap-8">
        {/* 2. Page Header Card */}
        <section className="bg-surface border border-outline-subtle rounded-md p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex flex-col gap-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container w-fit">
              <span className="material-symbols-outlined text-[15px]">info</span>
              <span className="font-label text-label-md">
                HR Policy Portal · Illustrative Sample Information
              </span>
            </div>
            <h1 className="font-headline text-headline-lg text-on-surface">
              Payroll Information
            </h1>
            <p className="font-body text-body-md text-text-secondary">
              {topic?.summary ||
                'Understand your salary, payslips, payment schedule, and payroll policies.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/ai-chatbot"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-secondary text-on-secondary font-label text-label-lg hover:bg-primary transition-colors shadow-sm"
            >
              <span
                className="material-symbols-outlined text-[18px]"
                aria-hidden="true"
              >
                smart_toy
              </span>
              <span>Ask AI Assistant</span>
            </Link>
          </div>
        </section>

        {/* Mobile Search Input */}
        <div className="md:hidden relative flex items-center">
          <span
            aria-hidden="true"
            className="absolute left-3 text-text-secondary pointer-events-none flex items-center"
          >
            <span className="material-symbols-outlined text-[18px]">
              search
            </span>
          </span>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search payroll information..."
            className="w-full rounded border border-outline bg-surface pl-9 pr-3 py-2.5 text-body-md text-on-surface placeholder:text-text-secondary focus:border-secondary focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          />
        </div>

        {/* 3. Salary Overview Section (4 Summary Cards) */}
        <section
          aria-label="Salary Overview"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch"
        >
          <a
            href="#salary-structure"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('salary-structure');
            }}
            className="payroll-searchable bg-surface border border-outline-subtle rounded-md p-5 shadow-sm hover:border-secondary hover:shadow-md transition-all flex flex-col gap-3 h-full group"
          >
            <div className="w-10 h-10 rounded bg-primary-container text-on-primary-container flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]">
                account_balance_wallet
              </span>
            </div>
            <div>
              <h2 className="font-title text-title-md text-on-surface group-hover:text-secondary transition-colors">
                Salary Structure
              </h2>
              <p className="font-body text-body-sm text-text-secondary mt-1">
                Breakdown of basic pay, allowances, gross earnings, and net pay.
              </p>
            </div>
          </a>

          <a
            href="#payroll-schedule"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('payroll-schedule');
            }}
            className="payroll-searchable bg-surface border border-outline-subtle rounded-md p-5 shadow-sm hover:border-secondary hover:shadow-md transition-all flex flex-col gap-3 h-full group"
          >
            <div className="w-10 h-10 rounded bg-secondary-container text-on-secondary-container flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]">
                event
              </span>
            </div>
            <div>
              <h2 className="font-title text-title-md text-on-surface group-hover:text-secondary transition-colors">
                Salary Payment Date
              </h2>
              <p className="font-body text-body-sm text-text-secondary mt-1">
                Monthly processing cycle, approval cutoff, and credit schedule.
              </p>
            </div>
          </a>

          <a
            href="#payslip-info"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('payslip-info');
            }}
            className="payroll-searchable bg-surface border border-outline-subtle rounded-md p-5 shadow-sm hover:border-secondary hover:shadow-md transition-all flex flex-col gap-3 h-full group"
          >
            <div className="w-10 h-10 rounded bg-accent-container text-on-accent-container flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]">
                receipt_long
              </span>
            </div>
            <div>
              <h2 className="font-title text-title-md text-on-surface group-hover:text-secondary transition-colors">
                Payslip Information
              </h2>
              <p className="font-body text-body-sm text-text-secondary mt-1">
                How to read, access, and request support for monthly payslips.
              </p>
            </div>
          </a>

          <a
            href="#tax-deductions"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('tax-deductions');
            }}
            className="payroll-searchable bg-surface border border-outline-subtle rounded-md p-5 shadow-sm hover:border-secondary hover:shadow-md transition-all flex flex-col gap-3 h-full group"
          >
            <div className="w-10 h-10 rounded bg-success-container text-on-success-container flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]">
                percent
              </span>
            </div>
            <div>
              <h2 className="font-title text-title-md text-on-surface group-hover:text-secondary transition-colors">
                Tax &amp; Deductions
              </h2>
              <p className="font-body text-body-sm text-text-secondary mt-1">
                Overview of Provident Fund, Professional Tax, and TDS rules.
              </p>
            </div>
          </a>
        </section>

        {/* 4. Salary Structure Section (Breakdown Card + Donut Chart) */}
        <section
          id="salary-structure"
          className="payroll-searchable bg-surface border border-outline-subtle rounded-md p-6 shadow-sm flex flex-col gap-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-outline-subtle pb-4">
            <div>
              <h2 className="font-headline text-headline-md text-on-surface">
                Sample Salary Structure Breakdown
              </h2>
              <p className="font-body text-body-sm text-text-secondary mt-0.5">
                Illustrative monthly compensation structure for policy
                explanation purposes only (not actual employee salary data).
              </p>
            </div>
            <span className="font-label text-label-md px-3 py-1 rounded-full bg-warning-container text-on-warning-container shrink-0 w-fit">
              Sample Data · Illustrative
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Breakdown Table */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Earnings Column */}
              <div className="bg-background border border-outline-subtle rounded-md p-5 flex flex-col justify-between gap-4">
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <span className="font-title text-title-md text-on-surface">
                      Earnings
                    </span>
                    <span className="px-2 py-0.5 rounded bg-success-container text-on-success-container font-label text-label-md">
                      Sample
                    </span>
                  </div>
                  <div className="flex flex-col divide-y divide-outline-subtle text-body-sm">
                    <div className="py-2 flex justify-between gap-2">
                      <span className="text-text-secondary">Basic Salary</span>
                      <span className="font-medium text-on-surface tabular-nums">
                        $3,000
                      </span>
                    </div>
                    <div className="py-2 flex justify-between gap-2">
                      <span className="text-text-secondary">
                        House Rent Allowance (HRA)
                      </span>
                      <span className="font-medium text-on-surface tabular-nums">
                        $1,200
                      </span>
                    </div>
                    <div className="py-2 flex justify-between gap-2">
                      <span className="text-text-secondary">
                        Conveyance Allowance
                      </span>
                      <span className="font-medium text-on-surface tabular-nums">
                        $200
                      </span>
                    </div>
                    <div className="py-2 flex justify-between gap-2">
                      <span className="text-text-secondary">
                        Special Allowance
                      </span>
                      <span className="font-medium text-on-surface tabular-nums">
                        $450
                      </span>
                    </div>
                    <div className="py-2 flex justify-between gap-2">
                      <span className="text-text-secondary">
                        Other Allowances
                      </span>
                      <span className="font-medium text-on-surface tabular-nums">
                        $150
                      </span>
                    </div>
                  </div>
                </div>
                <div className="pt-3 border-t border-outline flex items-center justify-between">
                  <span className="font-label text-label-lg text-on-surface">
                    Gross Salary
                  </span>
                  <span className="font-title text-title-md text-secondary tabular-nums">
                    $5,000
                  </span>
                </div>
              </div>

              {/* Deductions & Net Salary Column */}
              <div className="bg-background border border-outline-subtle rounded-md p-5 flex flex-col justify-between gap-4">
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <span className="font-title text-title-md text-on-surface">
                      Deductions
                    </span>
                    <span className="px-2 py-0.5 rounded bg-warning-container text-on-warning-container font-label text-label-md">
                      Sample
                    </span>
                  </div>
                  <div className="flex flex-col divide-y divide-outline-subtle text-body-sm">
                    <div className="py-2 flex justify-between gap-2">
                      <span className="text-text-secondary">
                        Provident Fund (PF)
                      </span>
                      <span className="font-medium text-on-surface tabular-nums">
                        $360
                      </span>
                    </div>
                    <div className="py-2 flex justify-between gap-2">
                      <span className="text-text-secondary">
                        Professional Tax
                      </span>
                      <span className="font-medium text-on-surface tabular-nums">
                        $25
                      </span>
                    </div>
                    <div className="py-2 flex justify-between gap-2">
                      <span className="text-text-secondary">
                        Other Deductions (TDS/Ins.)
                      </span>
                      <span className="font-medium text-on-surface tabular-nums">
                        $345
                      </span>
                    </div>
                    <div className="py-2 flex justify-between gap-2">
                      <span className="text-text-secondary">
                        Total Deductions
                      </span>
                      <span className="font-medium text-error tabular-nums">
                        $730
                      </span>
                    </div>
                  </div>
                </div>
                <div className="p-3.5 rounded bg-primary text-on-primary flex items-center justify-between">
                  <span className="font-label text-label-lg">
                    Net Salary (Sample)
                  </span>
                  <span className="font-title text-title-lg tabular-nums">
                    $4,270
                  </span>
                </div>
              </div>
            </div>

            {/* Donut Chart: Earnings vs Deductions */}
            <div className="lg:col-span-5 flex flex-col items-center justify-center gap-5 p-6 bg-background border border-outline-subtle rounded-md">
              <div className="text-center">
                <h3 className="font-title text-title-md text-on-surface">
                  Earnings vs. Deductions
                </h3>
                <p className="font-body text-body-sm text-text-secondary">
                  Illustrative monthly distribution
                </p>
              </div>

              {/* SVG Donut Chart (85.4% Net Earnings, 14.6% Deductions) */}
              <div className="relative w-44 h-44 flex items-center justify-center">
                <svg
                  viewBox="0 0 120 120"
                  className="w-44 h-44 -rotate-90"
                  role="img"
                  aria-label="Donut chart showing 85.4% net earnings and 14.6% deductions"
                >
                  <circle
                    cx="60"
                    cy="60"
                    r="46"
                    fill="none"
                    stroke="#E2E8F0"
                    strokeWidth="16"
                  />
                  <circle
                    cx="60"
                    cy="60"
                    r="46"
                    fill="none"
                    stroke="#2563EB"
                    strokeWidth="16"
                    strokeDasharray="246.83 289.03"
                    strokeLinecap="butt"
                  />
                  <circle
                    cx="60"
                    cy="60"
                    r="46"
                    fill="none"
                    stroke="#38BDF8"
                    strokeWidth="16"
                    strokeDasharray="42.20 289.03"
                    strokeDashoffset="-246.83"
                    strokeLinecap="butt"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="font-headline text-headline-md text-on-surface tabular-nums">
                    85.4%
                  </span>
                  <span className="font-label text-label-md text-text-secondary">
                    Net Pay
                  </span>
                </div>
              </div>

              <div className="w-full flex flex-col gap-2 pt-2 border-t border-outline-subtle text-body-sm">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-on-surface">
                    <span className="w-3 h-3 rounded-full bg-secondary inline-block" />{' '}
                    Net Take-Home (Sample)
                  </span>
                  <span className="font-semibold text-on-surface tabular-nums">
                    $4,270 (85.4%)
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-on-surface">
                    <span className="w-3 h-3 rounded-full bg-accent inline-block" />{' '}
                    Statutory &amp; Tax Deductions
                  </span>
                  <span className="font-semibold text-on-surface tabular-nums">
                    $730 (14.6%)
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Payroll Schedule Section (Monthly Payment Timeline) */}
        <section
          id="payroll-schedule"
          className="payroll-searchable bg-surface border border-outline-subtle rounded-md p-6 shadow-sm flex flex-col gap-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-headline text-headline-md text-on-surface">
                Monthly Payroll Schedule
              </h2>
              <p className="font-body text-body-sm text-text-secondary">
                Standard monthly payroll milestones (all dates shown are
                illustrative examples).
              </p>
            </div>
            <span className="font-label text-label-md px-3 py-1 rounded-full bg-accent-container text-on-accent-container w-fit">
              Illustrative Cycle
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="bg-background border border-outline-subtle rounded-md p-5 flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="w-7 h-7 rounded-full bg-primary text-on-primary font-label text-label-md flex items-center justify-center">
                  1
                </span>
                <span className="font-label text-label-md text-secondary tabular-nums">
                  20th – 24th
                </span>
              </div>
              <h3 className="font-title text-title-md text-on-surface">
                Payroll Processing
              </h3>
              <p className="font-body text-body-sm text-text-secondary">
                Attendance, approved leaves, and reimbursements are compiled by
                HR Operations.
              </p>
            </div>

            <div className="bg-background border border-outline-subtle rounded-md p-5 flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="w-7 h-7 rounded-full bg-primary text-on-primary font-label text-label-md flex items-center justify-center">
                  2
                </span>
                <span className="font-label text-label-md text-secondary tabular-nums">
                  25th – 26th
                </span>
              </div>
              <h3 className="font-title text-title-md text-on-surface">
                Salary Approval
              </h3>
              <p className="font-body text-body-sm text-text-secondary">
                Finance and Payroll leads audit and finalize monthly
                disbursement registers.
              </p>
            </div>

            <div className="bg-background border border-outline-subtle rounded-md p-5 flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="w-7 h-7 rounded-full bg-secondary text-on-secondary font-label text-label-md flex items-center justify-center">
                  3
                </span>
                <span className="font-label text-label-md text-secondary tabular-nums">
                  Last Working Day
                </span>
              </div>
              <h3 className="font-title text-title-md text-on-surface">
                Salary Credit Date
              </h3>
              <p className="font-body text-body-sm text-text-secondary">
                Salaries are credited to registered bank accounts (or the prior
                Friday if on a weekend).
              </p>
            </div>

            <div className="bg-background border border-outline-subtle rounded-md p-5 flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="w-7 h-7 rounded-full bg-success text-on-primary font-label text-label-md flex items-center justify-center">
                  4
                </span>
                <span className="font-label text-label-md text-secondary tabular-nums">
                  1st of Next Month
                </span>
              </div>
              <h3 className="font-title text-title-md text-on-surface">
                Payslip Availability
              </h3>
              <p className="font-body text-body-sm text-text-secondary">
                Digital payslips become available in the secure Employee
                Self-Service portal.
              </p>
            </div>
          </div>
        </section>

        {/* 6. Payslip Information Section */}
        <section
          id="payslip-info"
          className="payroll-searchable bg-surface border border-outline-subtle rounded-md p-6 shadow-sm flex flex-col gap-6"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-outline-subtle pb-4">
            <div>
              <h2 className="font-headline text-headline-md text-on-surface">
                Payslip Information
              </h2>
              <p className="font-body text-body-sm text-text-secondary">
                Everything you need to know about accessing and understanding
                your monthly payslip.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowPayslipModal(true)}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-secondary text-on-secondary font-label text-label-lg hover:bg-primary transition-colors shadow-sm shrink-0"
            >
              <span className="material-symbols-outlined text-[18px]">
                menu_book
              </span>
              <span>View Payslip Guidelines</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-2">
              <h3 className="font-title text-title-md text-on-surface">
                What is a payslip?
              </h3>
              <p className="font-body text-body-md text-text-secondary">
                A payslip is an official monthly statement issued by Payroll
                detailing your gross earnings, statutory deductions, taxes
                withheld, and net take-home pay for a given pay period.
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <h3 className="font-title text-title-md text-on-surface">
                What details does it contain?
              </h3>
              <p className="font-body text-body-md text-text-secondary">
                Employee ID, department, pay period, paid days vs. leave without
                pay, itemized earnings (Basic, HRA, allowances), itemized
                deductions (PF, Professional Tax, TDS), and net pay.
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <h3 className="font-title text-title-md text-on-surface">
                How can employees obtain their payslip?
              </h3>
              <p className="font-body text-body-md text-text-secondary">
                Log into the internal Employee Self-Service (ESS) portal using
                SSO, navigate to <strong>Compensation &gt; Payslips</strong>,
                and select the desired month.
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <h3 className="font-title text-title-md text-on-surface">
                Who should employees contact if a payslip is missing?
              </h3>
              <p className="font-body text-body-md text-text-secondary">
                If a payslip is unavailable after the 2nd of the month, email{' '}
                <span className="text-secondary font-medium">
                  payroll-help@company.com
                </span>{' '}
                with your Employee ID and pay period.
              </p>
            </div>
          </div>
        </section>

        {/* 7. Tax & Deductions Section (4 Information Cards) */}
        <section id="tax-deductions" className="flex flex-col gap-4">
          <div>
            <h2 className="font-headline text-headline-md text-on-surface">
              Tax &amp; Statutory Deductions
            </h2>
            <p className="font-body text-body-md text-text-secondary">
              Understand mandatory and optional payroll deductions applied to
              monthly earnings.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
            <article className="payroll-searchable bg-surface border border-outline-subtle rounded-md p-5 shadow-sm flex flex-col justify-between gap-4 h-full">
              <div className="flex flex-col gap-2">
                <div className="w-9 h-9 rounded bg-primary-container text-on-primary-container flex items-center justify-center">
                  <span className="material-symbols-outlined text-[18px]">
                    savings
                  </span>
                </div>
                <h3 className="font-title text-title-md text-on-surface">
                  Provident Fund (PF)
                </h3>
                <p className="font-body text-body-sm text-text-secondary">
                  Long-term retirement savings with equal monthly contributions
                  from employee and employer.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setTaxModal({
                    title: 'Provident Fund (PF)',
                    body: 'Employees contribute 12% of Basic Salary toward Provident Fund, matched by an equal employer contribution. Balances accrue statutory interest and support retirement or approved withdrawals.',
                  })
                }
                className="text-left font-label text-label-md text-secondary hover:underline inline-flex items-center gap-1"
              >
                <span>Learn More</span>
                <span className="material-symbols-outlined text-[15px]">
                  arrow_forward
                </span>
              </button>
            </article>

            <article className="payroll-searchable bg-surface border border-outline-subtle rounded-md p-5 shadow-sm flex flex-col justify-between gap-4 h-full">
              <div className="flex flex-col gap-2">
                <div className="w-9 h-9 rounded bg-secondary-container text-on-secondary-container flex items-center justify-center">
                  <span className="material-symbols-outlined text-[18px]">
                    account_balance
                  </span>
                </div>
                <h3 className="font-title text-title-md text-on-surface">
                  Professional Tax
                </h3>
                <p className="font-body text-body-sm text-text-secondary">
                  State-level statutory tax deducted monthly according to
                  applicable regional salary slabs.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setTaxModal({
                    title: 'Professional Tax',
                    body: 'Professional Tax is a modest monthly statutory levy collected by state governments on salaried professionals. The exact amount depends on your work location and gross monthly slab.',
                  })
                }
                className="text-left font-label text-label-md text-secondary hover:underline inline-flex items-center gap-1"
              >
                <span>Learn More</span>
                <span className="material-symbols-outlined text-[15px]">
                  arrow_forward
                </span>
              </button>
            </article>

            <article className="payroll-searchable bg-surface border border-outline-subtle rounded-md p-5 shadow-sm flex flex-col justify-between gap-4 h-full">
              <div className="flex flex-col gap-2">
                <div className="w-9 h-9 rounded bg-accent-container text-on-accent-container flex items-center justify-center">
                  <span className="material-symbols-outlined text-[18px]">
                    receipt
                  </span>
                </div>
                <h3 className="font-title text-title-md text-on-surface">
                  Income Tax / TDS
                </h3>
                <p className="font-body text-body-sm text-text-secondary">
                  Tax Deducted at Source based on projected annual income and
                  your declared tax regime.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setTaxModal({
                    title: 'Income Tax / TDS',
                    body: 'Payroll estimates your annual taxable income and deducts TDS evenly across 12 months. Submit investment proofs in January to optimize final-quarter tax withholding.',
                  })
                }
                className="text-left font-label text-label-md text-secondary hover:underline inline-flex items-center gap-1"
              >
                <span>Learn More</span>
                <span className="material-symbols-outlined text-[15px]">
                  arrow_forward
                </span>
              </button>
            </article>

            <article className="payroll-searchable bg-surface border border-outline-subtle rounded-md p-5 shadow-sm flex flex-col justify-between gap-4 h-full">
              <div className="flex flex-col gap-2">
                <div className="w-9 h-9 rounded bg-surface-subtle text-on-surface-subtle flex items-center justify-center">
                  <span className="material-symbols-outlined text-[18px]">
                    fact_check
                  </span>
                </div>
                <h3 className="font-title text-title-md text-on-surface">
                  Other Deductions
                </h3>
                <p className="font-body text-body-sm text-text-secondary">
                  Voluntary health top-ups, meal card contributions, or unpaid
                  leave adjustments.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setTaxModal({
                    title: 'Other Applicable Deductions',
                    body: 'Includes optional dependent insurance top-ups, salary advance repayments, or pro-rated deductions for Leave Without Pay (LWP) approved in the attendance cycle.',
                  })
                }
                className="text-left font-label text-label-md text-secondary hover:underline inline-flex items-center gap-1"
              >
                <span>Learn More</span>
                <span className="material-symbols-outlined text-[15px]">
                  arrow_forward
                </span>
              </button>
            </article>
          </div>
        </section>

        {/* 8. Payroll FAQ Section (8 Expandable Accordion Questions) */}
        <section id="payroll-faqs" className="flex flex-col gap-4">
          <div>
            <h2 className="font-headline text-headline-md text-on-surface">
              Payroll Frequently Asked Questions
            </h2>
            <p className="font-body text-body-md text-text-secondary">
              Expand any question below for clear policy answers.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            {PAYROLL_FAQS.filter(
              (item) =>
                !normalizedQuery ||
                item.q.toLowerCase().includes(normalizedQuery) ||
                item.a.toLowerCase().includes(normalizedQuery)
            ).map((item, index) => (
              <details
                key={item.q}
                className="payroll-searchable group bg-surface border border-outline-subtle rounded-md shadow-sm"
                open={index === 0 && !normalizedQuery}
              >
                <summary className="flex items-center justify-between gap-4 px-5 py-4 cursor-pointer list-none">
                  <span className="font-title text-title-md text-on-surface">
                    {item.q}
                  </span>
                  <span className="material-symbols-outlined text-[20px] text-text-secondary group-open:rotate-180 transition-transform">
                    expand_more
                  </span>
                </summary>
                <div className="px-5 pb-4 pt-2 border-t border-outline-subtle">
                  <p className="font-body text-body-md text-text-secondary">
                    {item.a}
                  </p>
                </div>
              </details>
            ))}
          </div>
        </section>

        {/* 9. HR Support Section */}
        <section className="bg-primary text-on-primary rounded-md p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex flex-col gap-1.5">
            <h2 className="font-title text-title-lg">Need help with payroll?</h2>
            <p className="font-body text-body-md text-on-primary/85">
              Contact the HR or payroll department for assistance with
              salary-related questions.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href="mailto:payroll-help@company.com"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-secondary text-on-secondary font-label text-label-lg hover:bg-accent hover:text-on-accent transition-colors shadow-sm"
            >
              <span className="material-symbols-outlined text-[18px]">mail</span>
              <span>Contact HR</span>
            </a>
            <Link
              to="/hr-information"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-on-primary/15 text-on-primary hover:bg-on-primary/25 font-label text-label-lg transition-colors"
            >
              <span>View Payroll Policies</span>
            </Link>
          </div>
        </section>
      </main>

      {/* Payslip Guidelines Modal */}
      {showPayslipModal && (
        <div
          id="payslip-modal"
          className="fixed inset-0 z-50 bg-primary/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="payslip-modal-title"
          onClick={() => setShowPayslipModal(false)}
        >
          <div
            className="bg-surface border border-outline-subtle rounded-md max-w-lg w-full p-6 shadow-md flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3
                id="payslip-modal-title"
                className="font-title text-title-lg text-on-surface"
              >
                Payslip Access Guidelines
              </h3>
              <button
                type="button"
                onClick={() => setShowPayslipModal(false)}
                aria-label="Close modal"
                className="p-1.5 rounded text-text-secondary hover:bg-surface-subtle"
              >
                <span className="material-symbols-outlined text-[20px]">
                  close
                </span>
              </button>
            </div>
            <div className="flex flex-col gap-3 text-body-md text-text-secondary">
              <p>
                1. Payslips are published on the{' '}
                <strong>1st business day</strong> of each month in the Employee
                Self-Service portal.
              </p>
              <p>
                2. PDF statements are password-protected using your Employee ID
                and date of birth format (DDMMYYYY).
              </p>
              <p>
                3. For missing payslips or bank account updates, contact{' '}
                <strong>payroll-help@company.com</strong> before the 20th of the
                month.
              </p>
            </div>
            <div className="pt-3 border-t border-outline-subtle flex justify-end">
              <button
                type="button"
                onClick={() => setShowPayslipModal(false)}
                className="px-4 py-2 rounded bg-secondary text-on-secondary font-label text-label-lg hover:bg-primary"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tax Detail Modal */}
      {taxModal && (
        <div
          id="tax-modal"
          className="fixed inset-0 z-50 bg-primary/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="tax-modal-title"
          onClick={() => setTaxModal(null)}
        >
          <div
            className="bg-surface border border-outline-subtle rounded-md max-w-md w-full p-6 shadow-md flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3
                id="tax-modal-title"
                className="font-title text-title-lg text-on-surface"
              >
                {taxModal.title}
              </h3>
              <button
                type="button"
                onClick={() => setTaxModal(null)}
                aria-label="Close modal"
                className="p-1.5 rounded text-text-secondary hover:bg-surface-subtle"
              >
                <span className="material-symbols-outlined text-[20px]">
                  close
                </span>
              </button>
            </div>
            <p className="font-body text-body-md text-text-secondary">
              {taxModal.body}
            </p>
            <div className="pt-3 border-t border-outline-subtle flex justify-end gap-2">
              <Link
                to="/ai-chatbot"
                className="px-4 py-2 rounded border border-outline text-on-surface font-label text-label-lg hover:bg-surface-subtle"
              >
                Ask AI Assistant
              </Link>
              <button
                type="button"
                onClick={() => setTaxModal(null)}
                className="px-4 py-2 rounded bg-secondary text-on-secondary font-label text-label-lg hover:bg-primary"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </StaffLayout>
  );
}
