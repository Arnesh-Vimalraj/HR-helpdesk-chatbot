export interface HrDocument {
  id: string;
  title: string;
  fileName: string;
  category: string;
  description: string;
  uploadDate: string;
  status: 'Published' | 'In Review';
  fileSize: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: string;
  filterKey: 'leave' | 'hours' | 'benefits' | 'onboarding' | 'complaint' | 'holidays';
  createdDate: string;
  popular?: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  html?: string;
  timestamp: string;
  source?: string;
  sourceRoute?: string;
  feedback?: 'helpful' | 'not-helpful' | null;
}

export interface ChatThread {
  id: string;
  title: string;
  subtitle: string;
  timeLabel: string;
  messages: ChatMessage[];
}

export const INITIAL_DOCUMENTS: HrDocument[] = [
  {
    id: 'doc-1',
    title: 'Employee Leave Policy 2026',
    fileName: 'Employee_Leave_Policy_2026.pdf',
    category: 'Leave Policies',
    description:
      'Covers annual, casual, sick, and parental leave entitlements, eligibility, and approval timelines for FY 2026.',
    uploadDate: 'Dec 10, 2026',
    status: 'Published',
    fileSize: '1.4 MB',
  },
  {
    id: 'doc-2',
    title: 'Corporate Holiday Calendar 2026',
    fileName: 'Corporate_Holiday_Calendar_2026.pdf',
    category: 'Holidays',
    description:
      'Official 2026–2027 public holidays, early closure dates, and floating holiday guidelines.',
    uploadDate: 'Dec 05, 2026',
    status: 'Published',
    fileSize: '860 KB',
  },
  {
    id: 'doc-3',
    title: 'Hybrid Work Guidelines 2027',
    fileName: 'Hybrid_Work_Guidelines_2027.docx',
    category: 'Working Hours',
    description:
      'Standard office hours, core collaboration timings, break schedules, and hybrid work logging expectations.',
    uploadDate: 'Dec 01, 2026',
    status: 'In Review',
    fileSize: '1.1 MB',
  },
  {
    id: 'doc-4',
    title: 'Employee Benefits Handbook 2026',
    fileName: 'Employee_Benefits_Handbook_2026.pdf',
    category: 'Employee Benefits',
    description:
      'Group health insurance coverage, allowances, annual training stipends, and welfare programs.',
    uploadDate: 'Nov 18, 2026',
    status: 'Published',
    fileSize: '2.2 MB',
  },
];

export const INITIAL_FAQS: FaqItem[] = [
  {
    id: 'faq-1',
    question: 'How many annual leave days do employees receive?',
    answer:
      'Full-time employees receive 20 days of Annual Leave per year, accrued monthly, plus 12 Casual Leave days and 10 Sick Leave days.',
    category: 'Leave Policies',
    filterKey: 'leave',
    createdDate: 'Dec 08, 2026',
    popular: true,
  },
  {
    id: 'faq-2',
    question: 'What are the core collaboration hours for hybrid teams?',
    answer:
      'Core collaboration hours are 10:00 AM to 4:00 PM Monday through Friday, during which all team members should be reachable for meetings.',
    category: 'Working Hours',
    filterKey: 'hours',
    createdDate: 'Dec 03, 2026',
  },
  {
    id: 'faq-3',
    question: 'How do I claim my annual $1,200 learning & training stipend?',
    answer:
      'Get manager approval for the course or certification, then upload the invoice in the Benefits Portal before the 25th of the month.',
    category: 'Employee Benefits',
    filterKey: 'benefits',
    createdDate: 'Nov 24, 2026',
  },
  {
    id: 'faq-4',
    question: 'Where do new hires pick up their office ID badge and laptop?',
    answer:
      'Visit Building A Reception at 9:00 AM on your first day for badge issuance, followed by IT onboarding in Suite 210.',
    category: 'Joining Procedures',
    filterKey: 'onboarding',
    createdDate: 'Nov 15, 2026',
  },
];

export const SAMPLE_ANSWERS: Record<
  string,
  { text: string; source: string; sourceRoute: string }
> = {
  'What are the office working hours?': {
    text: 'Standard office hours are Monday to Friday, 9:00 AM – 6:00 PM with a 1-hour lunch break (1:00 PM – 2:00 PM). Core collaboration hours are 10:00 AM – 4:00 PM.',
    source: 'Working_Hours_and_Attendance_2026.pdf · Sec 2.1',
    sourceRoute: '/working-hours-holidays',
  },
  'What is the leave policy?': {
    text: 'Employees receive 20 Annual Leave days, 12 Casual Leave days, and 10 Sick Leave days per year, plus 16 weeks of Maternity Leave and 4 weeks of Paternity Leave.',
    source: 'Employee_Leave_Policy_2026.pdf · Sec 1.4',
    sourceRoute: '/leave-policies',
  },
  'What are the company holidays?': {
    text: 'Upcoming company holidays include Christmas Day (Dec 25, 2026) and New Year’s Day (Jan 1, 2027). Employees also receive 2 floating holidays per year.',
    source: 'Corporate_Holiday_Calendar_2026.pdf',
    sourceRoute: '/working-hours-holidays#holidays',
  },
  'What are the employee benefits?': {
    text: 'Benefits include comprehensive group medical & dental insurance, a $1,200 annual learning & development stipend, commuter allowance, and wellness reimbursement.',
    source: 'Employee_Benefits_Handbook_2026.pdf · Sec 4',
    sourceRoute: '/employee-benefits',
  },
  'How can I raise a complaint?': {
    text: 'You can report workplace concerns confidentially through your HR Business Partner, the Ethics Hotline (+1 555-234-8999), or by emailing hr-grievance@company.com.',
    source: 'Workplace_Grievance_Policy.pdf · Sec 3',
    sourceRoute: '/complaint-support',
  },
};

export const INITIAL_THREAD: ChatThread = {
  id: 'active',
  title: 'Leave Policy & Carry Forward',
  subtitle: 'Annual leave accrual & sick leave rules',
  timeLabel: '10:24 AM',
  messages: [
    {
      id: 'm-1',
      sender: 'ai',
      text: "Hello! I'm your HR Virtual Assistant. Ask me anything about company policies, leave, holidays, benefits or workplace guidelines.",
      timestamp: '10:22 AM',
    },
    {
      id: 'm-2',
      sender: 'user',
      text: 'What is the leave policy for annual and casual leave?',
      timestamp: '10:23 AM',
    },
    {
      id: 'm-3',
      sender: 'ai',
      text: 'Full-time employees receive 20 days of Annual Leave (accrued monthly, up to 5 days carry-forward) and 12 days of Casual Leave per calendar year. Sick leave provides 10 paid days annually with medical documentation required after 3 consecutive days.',
      html: 'Full-time employees receive <strong>20 days of Annual Leave</strong> (accrued monthly, up to 5 days carry-forward) and <strong>12 days of Casual Leave</strong> per calendar year. Sick leave provides 10 paid days annually with medical documentation required after 3 consecutive days.',
      timestamp: '10:23 AM',
      source: 'Employee_Leave_Policy_2026.pdf · Sec 3.2',
      sourceRoute: '/leave-policies',
      feedback: null,
    },
  ],
};
