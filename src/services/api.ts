import type {
  AlumniChatMessage,
  AlumniPost,
  AlumniPostType,
  AlumniProfile,
  CalendarReminder,
  ConcreteBranch,
  GroupSession,
  Mentor,
  NewsCategory,
  NewsItem,
  PendingItem,
  ResourceItem,
  ResourceMode,
  StudentNeed,
  StudentNotification,
  UserProfile,
  WikiLocation,
  WikiPost,
} from '../types/campus';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '');
const SESSION_TOKEN_KEY = 'campusphere_session_token';

export function getStoredSessionToken(): string {
  try {
    return window.localStorage.getItem(SESSION_TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredSessionToken(token: string | null): void {
  try {
    if (token) {
      window.localStorage.setItem(SESSION_TOKEN_KEY, token);
    } else {
      window.localStorage.removeItem(SESSION_TOKEN_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

export interface BootstrapPayload {
  authenticated?: boolean;
  smtpEnabled?: boolean;
  user: UserProfile;
  mentorPoints: number;
  mentorSessionsCount: number;
  mentorRating: number;
  mentors: Mentor[];
  groupSessions: GroupSession[];
  resources: ResourceItem[];
  studentNeeds: StudentNeed[];
  wikiPosts: WikiPost[];
  newsItems: NewsItem[];
  pendingItems: PendingItem[];
  notifications: StudentNotification[];
  reminders: CalendarReminder[];
  alumni?: AlumniProfile[];
  alumniChats?: Record<string, AlumniChatMessage[]>;
  alumniPosts?: AlumniPost[];
  allowedEmailDomains?: string[];
}

export interface RequestOtpResponse {
  ok: boolean;
  email: string;
  expiresInSeconds: number;
  deliveryMode: 'smtp' | 'dev-preview';
  devPreviewCode?: string;
}

const LAST_EMAIL_KEY = 'campusphere_last_email';
const LAST_ROLE_KEY = 'campusphere_last_role';

export function getLastAuthHint(): {
  email: string;
  role: 'student' | 'alumni';
} {
  try {
    const email = window.localStorage.getItem(LAST_EMAIL_KEY) || '';
    const role =
      window.localStorage.getItem(LAST_ROLE_KEY) === 'alumni'
        ? 'alumni'
        : 'student';
    return { email, role };
  } catch {
    return { email: '', role: 'student' };
  }
}

export function setLastAuthHint(email: string, role: 'student' | 'alumni'): void {
  try {
    window.localStorage.setItem(LAST_EMAIL_KEY, email.trim().toLowerCase());
    window.localStorage.setItem(LAST_ROLE_KEY, role);
  } catch {
    // ignore storage errors
  }
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const token = getStoredSessionToken();
  const authHeader: Record<string, string> = token
    ? { Authorization: `Bearer ${token}` }
    : {};

  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...authHeader,
      ...(options?.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    let code: string | undefined;
    try {
      const errBody = await response.json();
      if (errBody?.error) message = String(errBody.error);
      if (errBody?.code) code = String(errBody.code);
    } catch {
      // ignore non-JSON error bodies
    }
    const err = new Error(message) as Error & { status?: number; code?: string };
    err.status = response.status;
    err.code = code;
    throw err;
  }

  return response.json() as Promise<T>;
}

export const campusApi = {
  bootstrap: () => request<BootstrapPayload>('/bootstrap'),

  requestOtp: (payload: {
    mode: 'login' | 'signup';
    role?: 'student' | 'alumni';
    name?: string;
    usn?: string;
    branchLabel?: string;
    branch?: ConcreteBranch;
    email: string;
    company?: string;
    jobTitle?: string;
    graduationYear?: string;
    workLocation?: string;
    bio?: string;
    skills?: string;
  }) =>
    request<RequestOtpResponse>('/auth/request-otp', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  verifyOtp: (payload: { email: string; code: string }) =>
    request<{
      token: string;
      user: UserProfile;
      alumniProfile?: AlumniProfile;
    }>('/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getMe: () => request<{ user: UserProfile }>('/auth/me'),

  logout: () => request<{ ok: boolean }>('/auth/logout', { method: 'POST' }),

  verifyAuth: (payload: {
    name: string;
    usn: string;
    branchLabel: string;
    email: string;
  }) =>
    request<{ user: UserProfile }>('/auth/verify', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  createBooking: (payload: {
    mentorId: number;
    topic: string;
    date: string;
    time: string;
  }) =>
    request<{ pendingItem: PendingItem; reminder: CalendarReminder }>(
      '/bookings',
      { method: 'POST', body: JSON.stringify(payload) }
    ),

  rateMentor: (mentorId: number) =>
    request<{ mentor: Mentor }>(`/mentors/${mentorId}/rate`, {
      method: 'POST',
    }),

  createGroup: (payload: { title: string; date: string }) =>
    request<{
      group: GroupSession;
      reminder: CalendarReminder;
      mentorPoints: number;
      mentorSessionsCount: number;
    }>('/groups', { method: 'POST', body: JSON.stringify(payload) }),

  joinGroup: (groupId: number) =>
    request<{ group: GroupSession; reminder?: CalendarReminder }>(
      `/groups/${groupId}/join`,
      { method: 'POST' }
    ),

  createResource: (payload: {
    title: string;
    mode: ResourceMode;
    branch: ConcreteBranch;
    terms: string;
  }) =>
    request<{ resource: ResourceItem }>('/resources', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  claimResource: (resourceId: number) =>
    request<{ resource: ResourceItem; pendingItem?: PendingItem }>(
      `/resources/${resourceId}/claim`,
      { method: 'POST' }
    ),

  createNeed: (payload: { item: string; neededBy: string }) =>
    request<{ need: StudentNeed }>('/needs', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  fulfillNeed: (needId: number) =>
    request<{ need: StudentNeed; mentorPoints: number }>(
      `/needs/${needId}/fulfill`,
      { method: 'POST' }
    ),

  createWikiPost: (payload: {
    question: string;
    location: WikiLocation;
    answer: string;
  }) =>
    request<{
      post: WikiPost;
      flagged: boolean;
      mentorPoints: number;
      user: UserProfile;
    }>('/wiki', { method: 'POST', body: JSON.stringify(payload) }),

  toggleWikiLike: (postId: number) =>
    request<{ post: WikiPost }>(`/wiki/${postId}/like`, { method: 'POST' }),

  replyWiki: (postId: number, replyText: string) =>
    request<{
      post: WikiPost;
      notification: StudentNotification;
      flagged: boolean;
      mentorPoints: number;
      user: UserProfile;
    }>(`/wiki/${postId}/reply`, {
      method: 'POST',
      body: JSON.stringify({ replyText }),
    }),

  promoteWiki: (postId: number) =>
    request<{ post: WikiPost; mentorPoints: number; user: UserProfile }>(
      `/wiki/${postId}/promote`,
      { method: 'POST' }
    ),

  createNews: (payload: {
    title: string;
    category: NewsCategory;
    badge: string;
    date: string;
    venue: string;
    description: string;
  }) =>
    request<{ item: NewsItem; notification: StudentNotification }>('/news', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  logReward: (payload: { points: number; countsAsSession: boolean }) =>
    request<{ mentorPoints: number; mentorSessionsCount: number }>(
      '/rewards/log',
      { method: 'POST', body: JSON.stringify(payload) }
    ),

  completePending: (id: number) =>
    request<{ pendingItems: PendingItem[] }>(`/pending/${id}`, {
      method: 'DELETE',
    }),

  createReminder: (payload: {
    title: string;
    date: string;
    isoDate?: string;
    dotColor?: 'coral' | 'mint' | 'amber';
  }) =>
    request<{ reminder: CalendarReminder }>('/reminders', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  sendAlumniMessage: (alumniId: number, text: string) =>
    request<{
      message: AlumniChatMessage;
      messages: AlumniChatMessage[];
      flagged: boolean;
    }>(`/alumni/${alumniId}/messages`, {
      method: 'POST',
      body: JSON.stringify({ text }),
    }),

  createAlumniPost: (payload: {
    type: AlumniPostType;
    title: string;
    company: string;
    dateOrDeadline: string;
    description: string;
    link?: string;
  }) =>
    request<{ post: AlumniPost; notification: StudentNotification }>(
      '/alumni/posts',
      { method: 'POST', body: JSON.stringify(payload) }
    ),
};
