export type NavTab =
  | 'overview'
  | 'mentors'
  | 'alumni'
  | 'resources'
  | 'wiki'
  | 'news'
  | 'rewards'
  | 'personal';

export type BranchCode = 'ALL' | 'CSE' | 'ISE' | 'AIML' | 'ECE';
export type ConcreteBranch = Exclude<BranchCode, 'ALL'>;

export type ResourceMode = 'Borrow' | 'Rent' | 'Sell' | 'Donate';
export type NewsCategory = 'AICTE Points' | 'Main College Events' | 'Club Events';
export type WikiLocation = 'Main Block' | 'Lab Block' | 'Library' | 'Hostel';
export type WikiSortMode = 'likes' | 'relevance' | 'guides';

export interface UserProfile {
  name: string;
  usn: string;
  branchLabel: string;
  branch: ConcreteBranch;
  email: string;
  initials: string;
  role?: 'student' | 'alumni';
  company?: string;
  jobTitle?: string;
  graduationYear?: string;
  workLocation?: string;
  aictePointsEarned: number;
  sessionsAttended: number;
  wikiContributions: number;
  wikiGuidesCreated: number;
}

export interface AlumniProfile {
  id: number;
  name: string;
  email: string;
  initials: string;
  branch: ConcreteBranch;
  graduationYear: string;
  company: string;
  jobTitle: string;
  workLocation: string;
  bio: string;
  skills: string[];
  verified: boolean;
}

export interface AlumniChatMessage {
  id: number;
  senderName: string;
  senderRole: 'student' | 'alumni';
  senderEmail: string;
  text: string;
  createdAt: string;
}

export type AlumniPostType = 'Job / Referral' | 'Tech Event';

export interface AlumniPost {
  id: number;
  type: AlumniPostType;
  title: string;
  company: string;
  dateOrDeadline: string;
  description: string;
  link?: string;
  authorName: string;
  authorCompany: string;
  authorEmail: string;
  createdAt: string;
}

export interface Mentor {
  id: number;
  name: string;
  year: string;
  branch: ConcreteBranch;
  recommended: boolean;
  subjects: string[];
  skills: string[];
  timings: string;
  intro: string;
  rating: number;
  sessions: number;
}

export interface GroupSession {
  id: number;
  title: string;
  mentor: string;
  branch: ConcreteBranch;
  date: string;
  isoDate?: string;
  seatsFilled: number;
  seatsTotal: number;
  joined: boolean;
}

export interface ResourceItem {
  id: number;
  title: string;
  category: string;
  mode: ResourceMode;
  owner: string;
  branch: ConcreteBranch;
  status: 'Available' | 'Requested';
  deposit: string;
}

export interface StudentNeed {
  id: number;
  item: string;
  requester: string;
  neededBy: string;
  fulfilled: boolean;
}

export interface WikiPost {
  id: number;
  isGuide: boolean;
  branch: BranchCode;
  location: WikiLocation;
  question: string;
  answer: string;
  author: string;
  likes: number;
  liked: boolean;
  createdAt: string;
  replies?: Array<{
    id: number;
    author: string;
    text: string;
    createdAt: string;
  }>;
}

export interface NewsItem {
  id: number;
  category: NewsCategory;
  branch: BranchCode;
  title: string;
  description: string;
  date: string;
  isoDate?: string;
  venue: string;
  badge: string;
  organizer: string;
}

export interface PendingItem {
  id: number;
  kind: string;
  title: string;
  sub: string;
  status: string;
}

export interface StudentNotification {
  id: number;
  text: string;
  time: string;
}

export interface CalendarReminder {
  id: number;
  title: string;
  date: string;
  isoDate?: string;
  dotColor?: 'coral' | 'mint' | 'amber';
}

export interface RewardAction {
  id: string;
  label: string;
  points: number;
  toastLabel: string;
  /** True only for actual 1:1 or group mentorship sessions */
  countsAsSession: boolean;
}

export interface ForecastBubble {
  month: string;
  value: number;
  sublabel?: string;
  emphasis?: 'peak' | 'high' | 'ring';
}

export interface ForecastRow {
  id: string;
  sector: string;
  subtitle: string;
  tab: NavTab;
  colorClass: string;
  bubbles: ForecastBubble[];
}

export interface WeeklyBar {
  day: string;
  month: string;
  heightPct: number;
  accent?: 'solid' | 'partial' | 'muted';
  active?: boolean;
}

export interface SubjectReadiness {
  code: string;
  name: string;
  percent: number;
  note?: string;
  barClass: string;
  textClass: string;
}

export interface ToastState {
  message: string;
  isWarning: boolean;
}
