import type {
  AlumniChatMessage,
  AlumniPost,
  AlumniProfile,
  CalendarReminder,
  ForecastRow,
  GroupSession,
  Mentor,
  NewsItem,
  PendingItem,
  ResourceItem,
  RewardAction,
  StudentNeed,
  StudentNotification,
  SubjectReadiness,
  UserProfile,
  WeeklyBar,
  WikiPost,
} from '../types/campus';

/**
 * PHASE 1 SINGLE SOURCE OF TRUTH
 * All sample data lives in this file so Phase 2 can cleanly swap these
 * exports with real backend API calls without rewriting UI components.
 * Nothing entered by the user is persisted permanently yet.
 */

export const INITIAL_USER_PROFILE: UserProfile = {
  name: 'Sachi Shetty',
  usn: '1TD25CS253',
  branchLabel: 'CSE · 3rd Sem',
  branch: 'CSE',
  email: '1td25cs253@bmsit.in',
  initials: 'SS',
  aictePointsEarned: 35,
  sessionsAttended: 7,
  wikiContributions: 11,
  wikiGuidesCreated: 2,
};

export const INITIAL_MENTOR_POINTS = 85;
export const INITIAL_MENTOR_SESSIONS = 24;
export const INITIAL_MENTOR_RATING = 4.8;

export const BRANCH_OPTIONS = [
  { value: 'ALL', label: 'All branches (CSE, ISE, AIML, ECE)' },
  { value: 'CSE', label: 'Computer Science (CSE)' },
  { value: 'ISE', label: 'Information Science (ISE)' },
  { value: 'AIML', label: 'AI & Machine Learning (AIML)' },
  { value: 'ECE', label: 'Electronics & Comm. (ECE)' },
] as const;

export const SIGNUP_BRANCH_LABELS = [
  'CSE · 3rd Sem',
  'ISE · 5th Sem',
  'AIML · 3rd Sem',
  'ECE · 5th Sem',
  'CSE · 7th Sem (Senior)',
] as const;

export const INITIAL_MENTORS: Mentor[] = [
  {
    id: 1,
    name: 'Rohan Kulkarni',
    year: '4th Year (7th Sem)',
    branch: 'CSE',
    recommended: true,
    subjects: ['Data Structures (BCS304)', 'Operating Systems', 'DBMS'],
    skills: ['Placement Prep', 'System Design', 'C++ / Java'],
    timings: 'Mon–Fri · 5:30 PM – 7:00 PM',
    intro:
      'Placed at a product MNC; helping 3rd & 5th sem students master DSA and VTU lab internals.',
    rating: 4.9,
    sessions: 32,
  },
  {
    id: 2,
    name: 'Ananya Deshmukh',
    year: '3rd Year (5th Sem)',
    branch: 'AIML',
    recommended: true,
    subjects: ['Machine Learning', 'Python Programming', 'Computer Organization'],
    skills: ['PyTorch', 'Hackathon Pitching', 'Research Papers'],
    timings: 'Tue, Thu · 6:00 PM – 8:00 PM',
    intro:
      'SIH Finalist guiding juniors on mini-projects, Python workflows, and COA concepts.',
    rating: 4.8,
    sessions: 24,
  },
  {
    id: 3,
    name: 'Karthik Nair',
    year: '4th Year (7th Sem)',
    branch: 'ECE',
    recommended: false,
    subjects: ['Digital Electronics', 'Microcontrollers', 'VLSI Basics'],
    skills: ['Embedded C', 'Arduino / ESP32', 'Lab Viva Prep'],
    timings: 'Wed, Sat · 4:30 PM – 6:30 PM',
    intro:
      'Helping 1st & 2nd year students debug hardware circuits and prepare for lab practicals.',
    rating: 4.7,
    sessions: 19,
  },
  {
    id: 4,
    name: 'Meghana Rao',
    year: '3rd Year (5th Sem)',
    branch: 'ISE',
    recommended: false,
    subjects: ['Design & Analysis of Algorithms', 'Computer Networks', 'Web Tech'],
    skills: ['Full-Stack React', 'Git & Open Source', 'Resume Review'],
    timings: 'Mon, Wed · 7:00 PM – 8:30 PM',
    intro:
      'Mentoring sophomores on building deployable full-stack projects and summer internships.',
    rating: 4.9,
    sessions: 28,
  },
];

export const INITIAL_GROUP_SESSIONS: GroupSession[] = [
  {
    id: 101,
    title: 'Placement Prep & DSA Workshop for 3rd/5th Sem',
    mentor: 'Rohan Kulkarni (CSE · 7th Sem)',
    branch: 'CSE',
    date: 'Thu, 27 Nov · 6:00 PM',
    seatsFilled: 8,
    seatsTotal: 10,
    joined: false,
  },
  {
    id: 102,
    title: 'VTU BCS304 Lab Viva & Study Group Session',
    mentor: 'Meghana Rao (ISE · 5th Sem)',
    branch: 'ISE',
    date: 'Sat, 29 Nov · 11:00 AM',
    seatsFilled: 11,
    seatsTotal: 15,
    joined: false,
  },
];

export const INITIAL_RESOURCES: ResourceItem[] = [
  {
    id: 201,
    title: 'Casio fx-991EX ClassWiz Calculator',
    category: 'Calculator',
    mode: 'Borrow',
    owner: 'Adithya S (CSE)',
    branch: 'CSE',
    status: 'Available',
    deposit: 'Free · Return after exam',
  },
  {
    id: 204,
    title: 'Engineering Drawing Mini-Drafter & Sheet Holder',
    category: 'Lab Equipment',
    mode: 'Borrow',
    owner: 'Pranav K (AIML)',
    branch: 'AIML',
    status: 'Available',
    deposit: 'Free · 7-day loan',
  },
  {
    id: 203,
    title: 'Arduino Uno + Breadboard + Sensor Lab Kit',
    category: 'Lab Equipment',
    mode: 'Rent',
    owner: 'Karthik N (ECE)',
    branch: 'ECE',
    status: 'Available',
    deposit: '₹50 / week',
  },
  {
    id: 206,
    title: 'ESP32 Wi-Fi Dev Board + OLED Display Kit',
    category: 'Lab Equipment',
    mode: 'Rent',
    owner: 'Rohan K (CSE)',
    branch: 'CSE',
    status: 'Available',
    deposit: '₹40 / week',
  },
  {
    id: 207,
    title: 'Casio fx-991CW Scientific Calculator (Like New)',
    category: 'Calculator',
    mode: 'Sell',
    owner: 'Varun G (CSE · 7th Sem)',
    branch: 'CSE',
    status: 'Available',
    deposit: '₹650 (MRP ₹1,395) · Direct campus handover',
  },
  {
    id: 208,
    title: 'CLRS Introduction to Algorithms (3rd Ed. Hardcover)',
    category: 'Textbooks',
    mode: 'Sell',
    owner: 'Meghana R (ISE)',
    branch: 'ISE',
    status: 'Available',
    deposit: '₹450 · Gently used · No online payment',
  },
  {
    id: 202,
    title: 'VTU 3rd Sem DSA & OS Printed Notes + Lab Record',
    category: 'Books & Notes',
    mode: 'Donate',
    owner: 'Sneha M (CSE)',
    branch: 'CSE',
    status: 'Available',
    deposit: 'Free Donation',
  },
  {
    id: 209,
    title: '1st Year Chemistry & Physics Cycle Lab Manuals',
    category: 'Lab Manuals',
    mode: 'Donate',
    owner: 'Divya P (AIML)',
    branch: 'AIML',
    status: 'Available',
    deposit: 'Free Donation',
  },
];

export const INITIAL_STUDENT_NEEDS: StudentNeed[] = [
  {
    id: 501,
    item: 'Casio fx-991CW / 991EX Scientific Calculator',
    requester: 'Harshitha V · 1TD25CS118',
    neededBy: 'Needed for IA-2 (28 Nov)',
    fulfilled: false,
  },
  {
    id: 502,
    item: '3rd Sem Operating Systems Reference Textbook',
    requester: 'Nikhil R · 1TD25CS194',
    neededBy: 'Looking to Borrow or Buy',
    fulfilled: false,
  },
];

export const INITIAL_WIKI_POSTS: WikiPost[] = [
  {
    id: 301,
    isGuide: true,
    branch: 'CSE',
    location: 'Lab Block',
    question: 'How to prepare for VTU BCS304 (Data Structures) Lab & Viva in 5 days?',
    answer:
      'Focus on Singly/Doubly Linked Lists, Circular Queue, BST traversals, and Graph BFS/DFS in Lab Block 2. Memorize time complexities and dry-run pointer swaps on paper.',
    author: 'Rohan Kulkarni · Verified Senior',
    likes: 68,
    liked: false,
    createdAt: '2026-11-18',
  },
  {
    id: 302,
    isGuide: true,
    branch: 'ALL',
    location: 'Library',
    question: 'Where to borrow scientific calculators & previous-year VTU question banks?',
    answer:
      "Check the Central Library reference counter before 10 AM or use CampuSphere's Borrow section 3 days prior to internal assessments.",
    author: 'CampuSphere Admin · Campus Guide',
    likes: 84,
    liked: false,
    createdAt: '2026-10-12',
  },
  {
    id: 303,
    isGuide: false,
    branch: 'AIML',
    location: 'Main Block',
    question: 'Best tech stack for 3rd-sem Societal Project submission?',
    answer:
      'React + TypeScript + Tailwind with a REST backend gives clean USN verification, structured data models, and fast deployment.',
    author: 'Ananya Deshmukh · AIML',
    likes: 41,
    liked: false,
    createdAt: '2026-11-24',
  },
];

export const INITIAL_CAMPUS_NEWS: NewsItem[] = [
  {
    id: 801,
    category: 'AICTE Points',
    branch: 'ALL',
    title: 'Rural Digital Literacy & School Outreach Drive',
    description:
      'Teach basic computer & internet safety skills at Yelahanka government schools over two Saturdays.',
    date: 'Sat, 29 Nov · 8:30 AM',
    venue: 'Assemble at Main Gate',
    badge: '+20 AICTE Pts',
    organizer: 'BMSIT&M NSS Unit',
  },
  {
    id: 802,
    category: 'AICTE Points',
    branch: 'CSE',
    title: 'Zero-Waste Campus & Surplus Food Audit Volunteer Program',
    description:
      'Coordinate canteen surplus tracking and sustainability awareness across hostel & academic blocks.',
    date: 'Wed, 03 Dec · 2:00 PM',
    venue: 'BSN Block Seminar Hall',
    badge: '+15 AICTE Pts',
    organizer: 'Eco & Sustainability Cell',
  },
  {
    id: 803,
    category: 'Main College Events',
    branch: 'ALL',
    title: 'Kalarava 2026 — Annual Inter-Collegiate Cultural Fest',
    description:
      '3 days of battle of bands, fashion walk, theatre, coding sprints, and fine arts. Event coordinators also earn AICTE activity credits.',
    date: 'Dec 11 – 13, 2026',
    venue: 'Open Air Amphitheatre',
    badge: 'Flagship Fest · +15 Pts',
    organizer: 'BMSIT&M Cultural Committee',
  },
  {
    id: 804,
    category: 'Main College Events',
    branch: 'ALL',
    title: 'VTU Odd Semester IA-2 & Lab Internal Schedule Released',
    description:
      'All 3rd, 5th, and 7th sem students must verify hall tickets and lab batch timings on the VTU SEEL portal.',
    date: 'Starts Mon, 01 Dec',
    venue: 'All Academic Blocks',
    badge: 'Official Circular',
    organizer: 'Dean Academics · BMSIT&M',
  },
  {
    id: 805,
    category: 'Club Events',
    branch: 'CSE',
    title: 'OS Code Club — Open-Source Git & Linux InstallFest',
    description:
      'Hands-on session on contributing to open-source repositories, Docker basics, and winter hackathon team formation.',
    date: 'Fri, 28 Nov · 4:15 PM',
    venue: 'CSE Lab Block · Lab 3',
    badge: 'Free Entry + Swag',
    organizer: 'OS Code Club BMSIT',
  },
  {
    id: 806,
    category: 'Club Events',
    branch: 'ECE',
    title: 'IEEE Student Branch — Edge AI & Embedded Robotics Workshop',
    description:
      'Build real-time object detection on ESP32-CAM modules with live hardware kits provided by the club.',
    date: 'Tue, 02 Dec · 3:30 PM',
    venue: 'ECE Innovation Lab',
    badge: '+10 AICTE Pts',
    organizer: 'IEEE BMSIT&M',
  },
];

export const INITIAL_PENDING_ITEMS: PendingItem[] = [
  {
    id: 401,
    kind: 'Session',
    title: '1:1 DSA Mock Session',
    sub: 'With Rohan Kulkarni · 5:30 PM',
    status: 'Pending',
  },
  {
    id: 402,
    kind: 'Return Item',
    title: 'Return Casio fx-991EX Calc',
    sub: 'Borrowed from Adithya S · Due Today',
    status: 'To Return',
  },
  {
    id: 403,
    kind: 'Receive Item',
    title: 'Receive Arduino Sensor Kit',
    sub: 'Rented from Karthik N · Lab Block',
    status: 'To Receive',
  },
];

export const INITIAL_NOTIFICATIONS: StudentNotification[] = [
  {
    id: 601,
    text: 'Kalarava 2026 volunteer registrations are open (+15 AICTE Pts)',
    time: '5m ago',
  },
  {
    id: 602,
    text: "Ananya Deshmukh answered your question on '3rd-sem Societal Project stack'",
    time: '18m ago',
  },
];

export const INITIAL_REMINDERS: CalendarReminder[] = [
  {
    id: 701,
    title: '1:1 DSA Mock Session',
    date: '5:30 PM · Rohan K. (CSE)',
    isoDate: '2026-12-23',
    dotColor: 'coral',
  },
  {
    id: 702,
    title: 'IoT Lab 4 Study Group',
    date: '3:00 PM · Lab Block 302',
    isoDate: '2026-12-23',
    dotColor: 'mint',
  },
  {
    id: 703,
    title: 'Return Drafter Kit',
    date: '11:00 AM · Main Block',
    isoDate: '2026-12-03',
    dotColor: 'coral',
  },
  {
    id: 704,
    title: 'OS Notes Submission',
    date: '2:00 PM · Library Counter',
    isoDate: '2026-12-04',
    dotColor: 'amber',
  },
  {
    id: 705,
    title: 'DBMS Revision Circle',
    date: '4:00 PM · CSE Seminar Hall',
    isoDate: '2026-12-07',
    dotColor: 'coral',
  },
  {
    id: 706,
    title: 'Kalarava 2026 Kickoff',
    date: '10:00 AM · Amphitheatre',
    isoDate: '2026-12-10',
    dotColor: 'mint',
  },
  {
    id: 707,
    title: 'AICTE Eco Audit Briefing',
    date: '3:30 PM · BSN Block',
    isoDate: '2026-12-10',
    dotColor: 'amber',
  },
  {
    id: 708,
    title: 'COA Mentor Check-in',
    date: '5:00 PM · Ananya D. (AIML)',
    isoDate: '2026-12-18',
    dotColor: 'amber',
  },
  {
    id: 709,
    title: 'IA-2 Hall Ticket Check',
    date: '9:00 AM · VTU Portal',
    isoDate: '2026-12-21',
    dotColor: 'amber',
  },
  {
    id: 710,
    title: 'Placement Prep DSA Workshop',
    date: '6:00 PM · Rohan K. (CSE)',
    isoDate: '2026-12-24',
    dotColor: 'coral',
  },
  {
    id: 711,
    title: 'Rural Digital Literacy Drive',
    date: '8:30 AM · Main Gate',
    isoDate: '2026-12-24',
    dotColor: 'mint',
  },
  {
    id: 712,
    title: 'OS Code Club InstallFest',
    date: '4:15 PM · CSE Lab 3',
    isoDate: '2026-12-25',
    dotColor: 'mint',
  },
  {
    id: 713,
    title: 'Zero-Waste Food Audit',
    date: '2:00 PM · BSN Hall',
    isoDate: '2026-12-28',
    dotColor: 'coral',
  },
  {
    id: 714,
    title: 'IEEE Edge AI Workshop',
    date: '3:30 PM · ECE Innovation Lab',
    isoDate: '2026-12-30',
    dotColor: 'mint',
  },
];

export const FORECAST_MONTHS: ReadonlyArray<{
  label: string;
  sub: string;
  highlight?: boolean;
}> = [
  { label: 'Nov', sub: 'Now', highlight: true },
  { label: 'Dec', sub: 'Exams' },
  { label: 'Jan', sub: 'Sem Start' },
  { label: 'Feb', sub: 'Labs' },
  { label: 'Mar', sub: 'Projects' },
  { label: 'Apr', sub: 'Placements' },
];

export const FORECAST_ROWS: ForecastRow[] = [
  {
    id: 'resources',
    sector: 'Resource Hub',
    subtitle: 'Books & Kits',
    tab: 'resources',
    colorClass: 'bg-ink text-cream',
    bubbles: [
      { month: 'Nov', value: 14 },
      { month: 'Dec', value: 42, sublabel: 'Calcs' },
      { month: 'Jan', value: 128, sublabel: 'Peak', emphasis: 'peak' },
      { month: 'Feb', value: 28, sublabel: 'Drafters' },
      { month: 'Mar', value: 52, sublabel: 'IoT Kits' },
      { month: 'Apr', value: 22 },
    ],
  },
  {
    id: 'mentors',
    sector: 'Mentorship',
    subtitle: '1:1 & Groups',
    tab: 'mentors',
    colorClass: 'bg-[#3730A3] text-white',
    bubbles: [
      { month: 'Nov', value: 12 },
      { month: 'Dec', value: 26, sublabel: 'Viva' },
      { month: 'Jan', value: 19 },
      { month: 'Feb', value: 54, sublabel: 'DSA' },
      { month: 'Mar', value: 68, sublabel: 'High', emphasis: 'high' },
      { month: 'Apr', value: 49, sublabel: 'Mocks' },
    ],
  },
  {
    id: 'wiki',
    sector: 'Campus Wiki',
    subtitle: 'Guides & Q&A',
    tab: 'wiki',
    colorClass: 'bg-[#065F46] text-white',
    bubbles: [
      { month: 'Nov', value: 14 },
      { month: 'Dec', value: 45, sublabel: 'PYQs', emphasis: 'ring' },
      { month: 'Jan', value: 35 },
      { month: 'Feb', value: 21 },
      { month: 'Mar', value: 31 },
      { month: 'Apr', value: 27 },
    ],
  },
];

export const WEEKLY_ACTIVITY_BARS: WeeklyBar[] = [
  { day: '13', month: 'Oct', heightPct: 26, accent: 'solid' },
  { day: '20', month: 'Oct', heightPct: 12, accent: 'muted' },
  { day: '27', month: 'Oct', heightPct: 16, accent: 'muted' },
  { day: '03', month: 'Nov', heightPct: 14, accent: 'muted' },
  { day: '10', month: 'Nov', heightPct: 54, accent: 'muted' },
  { day: '17', month: 'Nov', heightPct: 92, accent: 'partial' },
  { day: '24', month: 'Nov', heightPct: 78, accent: 'muted', active: true },
];

export const WEEKLY_ACTIVITY_TOTALS = {
  dateRange: '07 Oct – 24 Nov · Sample Q&A & Sessions',
  questions: 30,
  wikiGuides: 14,
};

export const OVERVIEW_SUMMARY_STATS = {
  seniorsOnline: 26,
  openSlots: 10,
  estimatedSavingsInr: '₹4,850',
  aicteEventsCount: 6,
  aictePotentialPts: 45,
  wikiResolutionPct: 92,
  wikiTotalQAs: 272,
};

export const REWARD_ACTIONS: RewardAction[] = [
  {
    id: 'session',
    label: 'Complete a mentorship session',
    points: 10,
    toastLabel: 'Mentorship session',
    countsAsSession: true,
  },
  {
    id: 'group',
    label: 'Conduct a group session',
    points: 15,
    toastLabel: 'Group workshop',
    countsAsSession: true,
  },
  {
    id: 'guide',
    label: 'Publish a useful guide',
    points: 10,
    toastLabel: 'Campus Wiki guide',
    countsAsSession: false,
  },
  {
    id: 'answer',
    label: 'Answer a student question',
    points: 3,
    toastLabel: 'Student Q&A answer',
    countsAsSession: false,
  },
  {
    id: 'training',
    label: 'Complete mentor training',
    points: 5,
    toastLabel: 'Mentor onboarding',
    countsAsSession: false,
  },
];

export const SUBJECT_READINESS: SubjectReadiness[] = [
  {
    code: 'BCS304',
    name: 'Data Structures & Applications (BCS304)',
    percent: 82,
    barClass: 'bg-[#065F46]',
    textClass: 'text-[#065F46]',
  },
  {
    code: 'BCS303',
    name: 'Operating Systems (BCS303)',
    percent: 68,
    barClass: 'bg-[#3730A3]',
    textClass: 'text-[#3730A3]',
  },
  {
    code: 'BCS302',
    name: 'Computer Organization & Architecture (BCS302)',
    percent: 55,
    note: 'Mentor Recommended',
    barClass: 'bg-[#B45309]',
    textClass: 'text-[#92400E]',
  },
];

export const CALENDAR_WEEK_DAYS = [
  { day: 'Mo', date: '23', active: false },
  { day: 'Tu', date: '24', active: false },
  { day: 'We', date: '25', active: true },
  { day: 'Th', date: '26', active: false },
  { day: 'Fr', date: '27', active: false },
  { day: 'Sa', date: '28', active: false },
  { day: 'Su', date: '29', active: false },
] as const;

export const BANNED_WORDS = [
  'idiot',
  'stupid',
  'dumb',
  'trash',
  'shut up',
  'crap',
  'sucks',
  'fool',
  'loser',
  'hate',
];

export const INITIAL_ALUMNI: AlumniProfile[] = [
  {
    id: 901,
    name: 'Priya Menon',
    email: 'priya.menon@bmsit.in',
    initials: 'PM',
    branch: 'CSE',
    graduationYear: '2023',
    company: 'Microsoft',
    jobTitle: 'Software Engineer II',
    workLocation: 'Bengaluru',
    bio: 'Working on cloud backend services. Happy to review resumes, share referral tips, and talk distributed systems.',
    skills: ['Cloud', 'C# / Go', 'Interview Prep'],
    verified: true,
  },
  {
    id: 902,
    name: 'Siddharth Rao',
    email: 'siddharth.rao@bmsit.in',
    initials: 'SR',
    branch: 'ISE',
    graduationYear: '2022',
    company: 'Razorpay',
    jobTitle: 'Senior Backend Engineer',
    workLocation: 'Bengaluru',
    bio: 'Building payments infrastructure & developer APIs. Ping me for fintech internship advice or mock interviews.',
    skills: ['Node.js', 'PostgreSQL', 'System Design'],
    verified: true,
  },
  {
    id: 903,
    name: 'Kavya Hegde',
    email: 'kavya.hegde@bmsit.in',
    initials: 'KH',
    branch: 'ECE',
    graduationYear: '2024',
    company: 'Qualcomm',
    jobTitle: 'Embedded Systems Engineer',
    workLocation: 'Hyderabad',
    bio: 'Focused on firmware and edge AI hardware. Reach out for VLSI/embedded career paths and off-campus prep.',
    skills: ['Embedded C', 'RTOS', 'VLSI'],
    verified: true,
  },
];

export const INITIAL_ALUMNI_CHATS: Record<string, AlumniChatMessage[]> = {
  '901': [
    {
      id: 9101,
      senderName: 'Priya Menon',
      senderRole: 'alumni',
      senderEmail: 'priya.menon@bmsit.in',
      text: 'Hi everyone! Feel free to message here with questions about summer internships, DSA prep, or referrals at Microsoft.',
      createdAt: '2026-12-22 18:10',
    },
  ],
  '902': [
    {
      id: 9102,
      senderName: 'Siddharth Rao',
      senderRole: 'alumni',
      senderEmail: 'siddharth.rao@bmsit.in',
      text: 'Welcome! Happy to share backend roadmap tips and review GitHub projects before placement season.',
      createdAt: '2026-12-22 20:05',
    },
  ],
  '903': [
    {
      id: 9103,
      senderName: 'Kavya Hegde',
      senderRole: 'alumni',
      senderEmail: 'kavya.hegde@bmsit.in',
      text: 'Hey BMSIT juniors! Ask anything about core ECE placements, embedded firmware roles, or gate prep.',
      createdAt: '2026-12-23 09:15',
    },
  ],
};

export const INITIAL_ALUMNI_POSTS: AlumniPost[] = [
  {
    id: 9201,
    type: 'Job / Referral',
    title: 'Software Engineering Intern — Summer 2027 Cohort',
    company: 'Microsoft · Bengaluru',
    dateOrDeadline: 'Apply by 15 Jan 2027',
    description:
      'Open to 2027 & 2028 CS/ISE/AIML graduates. Strong DSA and project portfolio preferred. Message Priya in chat for resume review before applying.',
    link: 'https://careers.microsoft.com',
    authorName: 'Priya Menon',
    authorCompany: 'Microsoft',
    authorEmail: 'priya.menon@bmsit.in',
    createdAt: '2026-12-22',
  },
  {
    id: 9202,
    type: 'Tech Event',
    title: 'Bengaluru Backend & Distributed Systems Meetup',
    company: 'Hosted by Alumni @ Razorpay',
    dateOrDeadline: 'Sat, 09 Jan 2027 · 10:30 AM',
    description:
      'Free student passes available for BMSIT&M students. Talks on scaling APIs, database indexing, and live Q&A with engineering leads.',
    authorName: 'Siddharth Rao',
    authorCompany: 'Razorpay',
    authorEmail: 'siddharth.rao@bmsit.in',
    createdAt: '2026-12-21',
  },
  {
    id: 9203,
    type: 'Job / Referral',
    title: 'Embedded Firmware Engineer (New Grad 2026/27)',
    company: 'Qualcomm · Hyderabad',
    dateOrDeadline: 'Rolling Applications',
    description:
      'Looking for ECE/CSE students comfortable with C, microcontrollers, and Linux fundamentals.',
    authorName: 'Kavya Hegde',
    authorCompany: 'Qualcomm',
    authorEmail: 'kavya.hegde@bmsit.in',
    createdAt: '2026-12-20',
  },
];
