import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActionModals, type ActiveModal } from './components/ActionModals';
import { AuthModal } from './components/AuthModal';
import { LandingPage } from './components/LandingPage';
import { LeftSidebar } from './components/LeftSidebar';
import { Toast } from './components/Toast';
import { TopBar } from './components/TopBar';
import { AlumniView } from './components/views/AlumniView';
import { MentorsView } from './components/views/MentorsView';
import { NewsView } from './components/views/NewsView';
import { OverviewView } from './components/views/OverviewView';
import { PersonalView } from './components/views/PersonalView';
import { ResourcesView } from './components/views/ResourcesView';
import { RewardsView } from './components/views/RewardsView';
import { WikiView } from './components/views/WikiView';
import { appConfig } from './config/appConfig';
import {
  BRANCH_OPTIONS,
  INITIAL_ALUMNI,
  INITIAL_ALUMNI_CHATS,
  INITIAL_ALUMNI_POSTS,
  INITIAL_CAMPUS_NEWS,
  INITIAL_GROUP_SESSIONS,
  INITIAL_MENTORS,
  INITIAL_MENTOR_POINTS,
  INITIAL_MENTOR_RATING,
  INITIAL_MENTOR_SESSIONS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PENDING_ITEMS,
  INITIAL_REMINDERS,
  INITIAL_RESOURCES,
  INITIAL_STUDENT_NEEDS,
  INITIAL_USER_PROFILE,
  INITIAL_WIKI_POSTS,
} from './data/sampleData';
import {
  campusApi,
  getStoredSessionToken,
  setStoredSessionToken,
} from './services/api';
import type {
  AlumniChatMessage,
  AlumniPost,
  AlumniPostType,
  AlumniProfile,
  BranchCode,
  CalendarReminder,
  ConcreteBranch,
  GroupSession,
  Mentor,
  NavTab,
  NewsCategory,
  NewsItem,
  PendingItem,
  ResourceItem,
  ResourceMode,
  RewardAction,
  StudentNeed,
  StudentNotification,
  ToastState,
  UserProfile,
  WikiLocation,
  WikiPost,
} from './types/campus';
import { sanitizeAndModerateText } from './utils/campusHelpers';

const PAGE_HEADERS: Record<Exclude<NavTab, 'overview'>, [string, string]> = {
  resources: [
    'Resource Hub',
    'Borrow, rent, sell (campus handover only), or donate items with peers.',
  ],
  mentors: [
    'Peer Mentorship & Workshops',
    'Connect with verified seniors for 1-on-1 guidance and group study sessions.',
  ],
  alumni: [
    'Alumni Network',
    'Connect with BMSIT&M graduates for separate 1-on-1 chat, tech events, and job referrals.',
  ],
  wiki: [
    'Campus Wiki & Q&A',
    'Search lab guides, course answers, and campus tips ranked by likes or relevance.',
  ],
  news: [
    'Campus News & Announcements',
    'Stay updated on Kalarava 2026, AICTE activity drives, and club events.',
  ],
  rewards: [
    'Mentor Rewards & Assessment',
    'Mentor sessions are counted separately from contribution points.',
  ],
  personal: [
    'Personal Assessment',
    'Your VTU semester readiness, AICTE progress, and community standing.',
  ],
};

export function App() {
  const [currentTab, setCurrentTab] = useState<NavTab>('overview');
  const [branchFilter, setBranchFilter] = useState<BranchCode>('ALL');
  const [globalSearch, setGlobalSearch] = useState('');
  const [selectedDate, setSelectedDate] = useState('2026-12-23');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Show full-screen BMSIT&M campus landing page first before login/dashboard
  const [showLanding, setShowLanding] = useState(
    () => !getStoredSessionToken()
  );

  // Guest-first browsing: interactive actions trigger Institutional Verification.
  const [isVerified, setIsVerified] = useState(false);

  // Backend connection & SMTP status (falls back cleanly to sampleData.ts when offline)
  const [backendOnline, setBackendOnline] = useState(false);
  const [smtpEnabled, setSmtpEnabled] = useState(false);

  // Application state
  const [user, setUser] = useState<UserProfile>(INITIAL_USER_PROFILE);
  const [mentors, setMentors] = useState<Mentor[]>(INITIAL_MENTORS);
  const [groupSessions, setGroupSessions] =
    useState<GroupSession[]>(INITIAL_GROUP_SESSIONS);
  const [resources, setResources] = useState<ResourceItem[]>(INITIAL_RESOURCES);
  const [studentNeeds, setStudentNeeds] =
    useState<StudentNeed[]>(INITIAL_STUDENT_NEEDS);
  const [wikiPosts, setWikiPosts] = useState<WikiPost[]>(INITIAL_WIKI_POSTS);
  const [newsItems, setNewsItems] = useState<NewsItem[]>(INITIAL_CAMPUS_NEWS);
  const [pendingItems, setPendingItems] =
    useState<PendingItem[]>(INITIAL_PENDING_ITEMS);
  const [notifications, setNotifications] =
    useState<StudentNotification[]>(INITIAL_NOTIFICATIONS);
  const [reminders, setReminders] =
    useState<CalendarReminder[]>(INITIAL_REMINDERS);
  const [alumni, setAlumni] = useState<AlumniProfile[]>(INITIAL_ALUMNI);
  const [alumniChats, setAlumniChats] =
    useState<Record<string, AlumniChatMessage[]>>(INITIAL_ALUMNI_CHATS);
  const [alumniPosts, setAlumniPosts] =
    useState<AlumniPost[]>(INITIAL_ALUMNI_POSTS);

  const [mentorPoints, setMentorPoints] = useState(INITIAL_MENTOR_POINTS);
  const [mentorSessionsCount, setMentorSessionsCount] = useState(
    INITIAL_MENTOR_SESSIONS
  );
  const [mentorRating, setMentorRating] = useState(INITIAL_MENTOR_RATING);

  // Modals, deferred guest action & toast
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authInitialRole, setAuthInitialRole] = useState<
    'student' | 'alumni' | undefined
  >(undefined);
  const [authReason, setAuthReason] = useState<string | undefined>(undefined);
  const pendingAuthActionRef = useRef<(() => void) | null>(null);

  const [activeModal, setActiveModal] = useState<ActiveModal>({ type: 'none' });
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string, isWarning = false) => {
    setToast({ message, isWarning });
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3400);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Always scroll cleanly to top when switching pages
  const handleSelectTab = useCallback((tab: NavTab) => {
    setCurrentTab(tab);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  // Load initial data from the Express backend API (graceful fallback to sampleData.ts)
  useEffect(() => {
    let active = true;
    campusApi
      .bootstrap()
      .then((data) => {
        if (!active) return;
        setUser(data.user);
        setMentors(data.mentors);
        setGroupSessions(data.groupSessions);
        setResources(data.resources);
        setStudentNeeds(data.studentNeeds);
        setWikiPosts(data.wikiPosts);
        setNewsItems(data.newsItems);
        setPendingItems(data.pendingItems);
        setNotifications(data.notifications);
        setReminders(data.reminders);
        setMentorPoints(data.mentorPoints);
        setMentorSessionsCount(data.mentorSessionsCount);
        setMentorRating(data.mentorRating);
        if (data.alumni) setAlumni(data.alumni);
        if (data.alumniChats) setAlumniChats(data.alumniChats);
        if (data.alumniPosts) setAlumniPosts(data.alumniPosts);
        if (data.authenticated) {
          setIsVerified(true);
          setShowLanding(false);
        } else if (getStoredSessionToken()) {
          // Stored token was invalid/revoked
          setStoredSessionToken(null);
          setIsVerified(false);
          setShowLanding(true);
        }
        setBackendOnline(true);
        setSmtpEnabled(Boolean(data.smtpEnabled));
      })
      .catch(() => {
        if (!active) return;
        setBackendOnline(false);
        setSmtpEnabled(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const requireAuth = useCallback(
    (reason: string, action: () => void) => {
      if (isVerified) {
        action();
        return;
      }
      pendingAuthActionRef.current = action;
      setAuthReason(reason);
      setAuthModalOpen(true);
    },
    [isVerified]
  );

  const openAuthManually = useCallback((role?: 'student' | 'alumni', reason?: string) => {
    pendingAuthActionRef.current = null;
    setAuthInitialRole(role);
    setAuthReason(reason);
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
    setAuthReason(undefined);
    setAuthInitialRole(undefined);
    pendingAuthActionRef.current = null;
  }, []);

  const awardLocalPoints = useCallback(
    (points: number, label: string, countsAsSession = false) => {
      setMentorPoints((prev) => prev + points);
      if (countsAsSession) {
        setMentorSessionsCount((prev) => prev + 1);
      }
      showToast(
        countsAsSession
          ? `+${points} pts & +1 session logged (${label})`
          : `+${points} pts earned (${label} · points only)`
      );
    },
    [showToast]
  );

  const deductLocalPenalty = useCallback(
    (points: number, reason: string) => {
      setMentorPoints((prev) => Math.max(0, prev - points));
      showToast(
        `Inappropriate language censored! -${points} pts (${reason})`,
        true
      );
    },
    [showToast]
  );

  // Branch-filtered collections
  const branchFilteredMentors = useMemo(
    () =>
      mentors.filter((m) => branchFilter === 'ALL' || m.branch === branchFilter),
    [mentors, branchFilter]
  );

  const overviewMentorsPreview = useMemo(() => {
    const q = globalSearch.toLowerCase().trim();
    return branchFilteredMentors
      .filter(
        (m) =>
          !q ||
          m.name.toLowerCase().includes(q) ||
          m.subjects.join(' ').toLowerCase().includes(q) ||
          m.skills.join(' ').toLowerCase().includes(q)
      )
      .slice(0, 3);
  }, [branchFilteredMentors, globalSearch]);

  const branchFilteredResources = useMemo(
    () =>
      resources.filter(
        (r) => branchFilter === 'ALL' || r.branch === branchFilter
      ),
    [resources, branchFilter]
  );

  const branchFilteredWiki = useMemo(
    () =>
      wikiPosts.filter(
        (w) =>
          branchFilter === 'ALL' ||
          w.branch === 'ALL' ||
          w.branch === branchFilter
      ),
    [wikiPosts, branchFilter]
  );

  const branchFilteredNews = useMemo(
    () =>
      newsItems.filter(
        (n) =>
          branchFilter === 'ALL' ||
          n.branch === 'ALL' ||
          n.branch === branchFilter
      ),
    [newsItems, branchFilter]
  );

  // Unified auth completion handler (Student & Alumni + persistent session token)
  const handleAuthenticated = (
    nextUser: UserProfile,
    token?: string,
    alumniProfile?: AlumniProfile
  ) => {
    if (token) setStoredSessionToken(token);
    setUser(nextUser);
    setIsVerified(true);
    setShowLanding(false);
    setAuthModalOpen(false);
    setAuthInitialRole(undefined);
    if (alumniProfile) {
      setAlumni((prev) => {
        const exists = prev.some((a) => a.email === alumniProfile.email);
        return exists
          ? prev.map((a) => (a.email === alumniProfile.email ? alumniProfile : a))
          : [alumniProfile, ...prev];
      });
      setAlumniChats((prev) => {
        const key = String(alumniProfile.id);
        if (prev[key]) return prev;
        return {
          ...prev,
          [key]: [
            {
              id: Date.now(),
              senderName: alumniProfile.name,
              senderRole: 'alumni',
              senderEmail: alumniProfile.email,
              text: `Hi BMSIT&M! I'm working as ${alumniProfile.jobTitle} at ${alumniProfile.company}. Feel free to message me here!`,
              createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
            },
          ],
        };
      });
      setCurrentTab('alumni');
      showToast(
        `Alumni verified: ${nextUser.name} @ ${nextUser.company || 'BMSIT'} (Next time use Sign In!)`
      );
    } else {
      showToast(
        backendOnline
          ? `Signed in: ${nextUser.name} (${nextUser.usn})`
          : `Demo verified: ${nextUser.name} (${nextUser.usn})`
      );
    }
    const nextAction = pendingAuthActionRef.current;
    pendingAuthActionRef.current = null;
    setAuthReason(undefined);
    if (nextAction) window.setTimeout(nextAction, 0);
  };

  const handleSignOut = () => {
    if (backendOnline && getStoredSessionToken()) {
      void campusApi.logout().catch(() => {
        // ignore network errors on logout
      });
    }
    setStoredSessionToken(null);
    setIsVerified(false);
    setShowLanding(true);
    pendingAuthActionRef.current = null;
    setAuthReason(undefined);
    showToast('Signed out — back on CampuSphere home');
  };

  const handleSendAlumniMessage = (alumniId: number, text: string) => {
    requireAuth('Send a message in Alumni Chat', () => {
      if (backendOnline) {
        campusApi
          .sendAlumniMessage(alumniId, text)
          .then((res) => {
            setAlumniChats((prev) => ({
              ...prev,
              [String(alumniId)]: res.messages,
            }));
            if (res.flagged) {
              showToast('Inappropriate language was censored.', true);
            }
          })
          .catch((err: Error) => showToast(err.message, true));
      } else {
        const mod = sanitizeAndModerateText(text);
        const msg: AlumniChatMessage = {
          id: Date.now(),
          senderName: user.name,
          senderRole: user.role === 'alumni' ? 'alumni' : 'student',
          senderEmail: user.email,
          text: mod.cleanText,
          createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
        };
        setAlumniChats((prev) => ({
          ...prev,
          [String(alumniId)]: [...(prev[String(alumniId)] ?? []), msg],
        }));
        if (mod.flagged) showToast('Inappropriate language was censored.', true);
      }
    });
  };

  const handleCreateAlumniPost = (payload: {
    type: AlumniPostType;
    title: string;
    company: string;
    dateOrDeadline: string;
    description: string;
    link?: string;
  }) => {
    if (backendOnline) {
      campusApi
        .createAlumniPost(payload)
        .then((res) => {
          setAlumniPosts((prev) => [res.post, ...prev]);
          setNotifications((prev) => [res.notification, ...prev]);
          showToast(`Published ${payload.type} to Alumni Updates Space!`);
        })
        .catch((err: Error) => showToast(err.message, true));
    } else {
      const post: AlumniPost = {
        id: Date.now(),
        type: payload.type,
        title: payload.title,
        company: payload.company,
        dateOrDeadline: payload.dateOrDeadline,
        description: payload.description,
        link: payload.link,
        authorName: user.name,
        authorCompany: user.company || payload.company,
        authorEmail: user.email,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setAlumniPosts((prev) => [post, ...prev]);
      setNotifications((prev) => [
        {
          id: Date.now() + 1,
          text: `Alumni ${post.type}: "${post.title}" (${post.company})`,
          time: 'Just now',
        },
        ...prev,
      ]);
      showToast(`Published ${payload.type} to Alumni Updates Space!`);
    }
  };

  // Interactive mutation handlers (synced with backend when connected)
  const handleSubmitBooking = (
    mentor: Mentor,
    topic: string,
    date: string,
    time: string
  ) => {
    const apply = (pendingItem: PendingItem, reminder: CalendarReminder) => {
      setPendingItems((prev) => [pendingItem, ...prev]);
      setReminders((prev) => [reminder, ...prev]);
      if (reminder.isoDate) setSelectedDate(reminder.isoDate);
      showToast(`Session requested with ${mentor.name}!`);
    };

    if (backendOnline) {
      campusApi
        .createBooking({ mentorId: mentor.id, topic, date, time })
        .then((res) => apply(res.pendingItem, res.reminder))
        .catch((err: Error) => showToast(err.message, true));
    } else {
      const id = Date.now();
      apply(
        {
          id,
          kind: 'Session',
          title: topic,
          sub: `Mentor: ${mentor.name} · ${date} ${time}`,
          status: 'Pending',
        },
        {
          id: id + 1,
          title: `1:1 Session: ${topic}`,
          date: `${time} · ${mentor.name} (${mentor.branch})`,
          isoDate: date || selectedDate,
          dotColor: 'mint',
        }
      );
    }
  };

  const handleSubmitRating = (mentor: Mentor) => {
    const apply = () => {
      setMentors((prev) =>
        prev.map((m) =>
          m.id === mentor.id ? { ...m, sessions: m.sessions + 1 } : m
        )
      );
      showToast(`Rating submitted for ${mentor.name}!`);
    };
    if (backendOnline) {
      campusApi
        .rateMentor(mentor.id)
        .then((res) => {
          setMentors((prev) =>
            prev.map((m) => (m.id === mentor.id ? res.mentor : m))
          );
          showToast(`Rating submitted for ${mentor.name}!`);
        })
        .catch((err: Error) => showToast(err.message, true));
    } else {
      apply();
    }
  };

  const handleSubmitGroup = (title: string, date: string) => {
    if (backendOnline) {
      campusApi
        .createGroup({ title, date })
        .then((res) => {
          setGroupSessions((prev) => [res.group, ...prev]);
          setReminders((prev) => [res.reminder, ...prev]);
          setMentorPoints(res.mentorPoints);
          setMentorSessionsCount(res.mentorSessionsCount);
          setCurrentTab('mentors');
          showToast('+15 pts & +1 session logged (Study Group Created)');
        })
        .catch((err: Error) => showToast(err.message, true));
    } else {
      setGroupSessions((prev) => [
        {
          id: Date.now(),
          title,
          mentor: `${user.name} (${user.branch})`,
          branch: user.branch,
          date,
          isoDate: selectedDate,
          seatsFilled: 1,
          seatsTotal: 10,
          joined: true,
        },
        ...prev,
      ]);
      setReminders((prev) => [
        {
          id: Date.now() + 1,
          title,
          date,
          isoDate: selectedDate,
          dotColor: 'mint',
        },
        ...prev,
      ]);
      setCurrentTab('mentors');
      awardLocalPoints(15, 'Study Group Created', true);
    }
  };

  const handleJoinGroup = (groupId: number) => {
    const target = groupSessions.find((g) => g.id === groupId);
    if (!target || target.joined) return;

    requireAuth(`Join "${target.title}"`, () => {
      if (backendOnline) {
        campusApi
          .joinGroup(groupId)
          .then((res) => {
            setGroupSessions((prev) =>
              prev.map((g) => (g.id === groupId ? res.group : g))
            );
            if (res.reminder) {
              setReminders((prev) => [res.reminder!, ...prev]);
            }
            showToast(`Joined "${target.title}"!`);
          })
          .catch((err: Error) => showToast(err.message, true));
      } else {
        setGroupSessions((prev) =>
          prev.map((g) =>
            g.id === groupId
              ? {
                  ...g,
                  joined: true,
                  seatsFilled: Math.min(g.seatsTotal, g.seatsFilled + 1),
                }
              : g
          )
        );
        setReminders((prev) => [
          {
            id: Date.now(),
            title: target.title,
            date: target.date,
            isoDate: target.isoDate ?? selectedDate,
            dotColor: 'mint',
          },
          ...prev,
        ]);
        showToast(`Joined "${target.title}"!`);
      }
    });
  };

  const handleSubmitResource = (payload: {
    title: string;
    mode: ResourceMode;
    branch: ConcreteBranch;
    terms: string;
  }) => {
    if (backendOnline) {
      campusApi
        .createResource(payload)
        .then((res) => {
          setResources((prev) => [res.resource, ...prev]);
          setCurrentTab('resources');
          showToast(`Listed in ${payload.mode} section!`);
        })
        .catch((err: Error) => showToast(err.message, true));
    } else {
      setResources((prev) => [
        {
          id: Date.now(),
          title: payload.title,
          category: 'Student Listed',
          mode: payload.mode,
          owner: `${user.name} (${user.usn})`,
          branch: payload.branch,
          status: 'Available',
          deposit: payload.terms,
        },
        ...prev,
      ]);
      setCurrentTab('resources');
      showToast(`Listed in ${payload.mode} section!`);
    }
  };

  const handleClaimResource = (resourceId: number) => {
    const target = resources.find((r) => r.id === resourceId);
    if (!target || target.status !== 'Available') return;

    requireAuth(`Request "${target.title}" (${target.mode})`, () => {
      if (backendOnline) {
        campusApi
          .claimResource(resourceId)
          .then((res) => {
            setResources((prev) =>
              prev.map((r) => (r.id === resourceId ? res.resource : r))
            );
            if (res.pendingItem) {
              setPendingItems((prev) => [res.pendingItem!, ...prev]);
            }
            showToast(
              target.mode === 'Sell'
                ? `Added "${target.title}" to Pending (coordinate payment on campus)`
                : `Added "${target.title}" (${target.mode}) to Pending queue!`
            );
          })
          .catch((err: Error) => showToast(err.message, true));
      } else {
        setResources((prev) =>
          prev.map((r) =>
            r.id === resourceId ? { ...r, status: 'Requested' } : r
          )
        );
        setPendingItems((prev) => [
          {
            id: Date.now(),
            kind: `${target.mode} Item`,
            title: target.title,
            sub: `From ${target.owner} (${target.deposit})`,
            status: 'To Receive',
          },
          ...prev,
        ]);
        showToast(
          target.mode === 'Sell'
            ? `Added "${target.title}" to Pending (coordinate payment on campus)`
            : `Added "${target.title}" (${target.mode}) to Pending queue!`
        );
      }
    });
  };

  const handleSubmitNeed = (item: string, neededBy: string) => {
    if (backendOnline) {
      campusApi
        .createNeed({ item, neededBy })
        .then((res) => {
          setStudentNeeds((prev) => [res.need, ...prev]);
          setCurrentTab('resources');
          showToast('Resource need posted!');
        })
        .catch((err: Error) => showToast(err.message, true));
    } else {
      setStudentNeeds((prev) => [
        {
          id: Date.now(),
          item,
          requester: `${user.name} · ${user.usn}`,
          neededBy,
          fulfilled: false,
        },
        ...prev,
      ]);
      setCurrentTab('resources');
      showToast('Resource need posted!');
    }
  };

  const handleFulfillNeed = (needId: number) => {
    const target = studentNeeds.find((n) => n.id === needId);
    if (!target || target.fulfilled) return;

    requireAuth(`Offer help for "${target.item}"`, () => {
      if (backendOnline) {
        campusApi
          .fulfillNeed(needId)
          .then((res) => {
            setStudentNeeds((prev) =>
              prev.map((n) => (n.id === needId ? res.need : n))
            );
            setMentorPoints(res.mentorPoints);
            showToast('+8 pts earned (Fulfilled Student Need · points only)');
          })
          .catch((err: Error) => showToast(err.message, true));
      } else {
        setStudentNeeds((prev) =>
          prev.map((n) => (n.id === needId ? { ...n, fulfilled: true } : n))
        );
        awardLocalPoints(8, 'Fulfilled Student Need', false);
      }
    });
  };

  const handleToggleWikiLike = (postId: number) => {
    requireAuth('Like a Campus Wiki entry', () => {
      if (backendOnline) {
        campusApi
          .toggleWikiLike(postId)
          .then((res) => {
            setWikiPosts((prev) =>
              prev.map((p) => (p.id === postId ? res.post : p))
            );
          })
          .catch((err: Error) => showToast(err.message, true));
      } else {
        setWikiPosts((prev) =>
          prev.map((post) => {
            if (post.id !== postId) return post;
            const liked = !post.liked;
            return {
              ...post,
              liked,
              likes: post.likes + (liked ? 1 : -1),
            };
          })
        );
      }
    });
  };

  const handleSubmitWikiQuestion = (
    question: string,
    location: WikiLocation,
    answer: string
  ) => {
    if (backendOnline) {
      campusApi
        .createWikiPost({ question, location, answer })
        .then((res) => {
          setWikiPosts((prev) => [res.post, ...prev]);
          setMentorPoints(res.mentorPoints);
          setUser(res.user);
          setCurrentTab('wiki');
          if (res.flagged) {
            showToast(
              `Inappropriate language censored! -${appConfig.moderationPenaltyPoints} pts`,
              true
            );
          } else {
            showToast('Question posted to Campus Wiki!');
          }
        })
        .catch((err: Error) => showToast(err.message, true));
    } else {
      const qMod = sanitizeAndModerateText(question);
      const aMod = sanitizeAndModerateText(answer);
      const today = new Date().toISOString().slice(0, 10);

      setWikiPosts((prev) => [
        {
          id: Date.now(),
          isGuide: false,
          branch: user.branch,
          location,
          question: qMod.cleanText,
          answer: aMod.cleanText,
          author: `${user.name} · ${user.usn}`,
          likes: 1,
          liked: true,
          createdAt: today,
        },
        ...prev,
      ]);
      setUser((prev) => ({
        ...prev,
        wikiContributions: prev.wikiContributions + 1,
      }));
      setCurrentTab('wiki');

      if (qMod.flagged || aMod.flagged) {
        deductLocalPenalty(
          appConfig.moderationPenaltyPoints,
          'Profanity in Wiki post'
        );
      } else {
        showToast('Question posted to Campus Wiki!');
      }
    }
  };

  const handleSubmitWikiReply = (postId: number, replyText: string) => {
    const target = wikiPosts.find((w) => w.id === postId);
    if (!target) return;

    if (backendOnline) {
      campusApi
        .replyWiki(postId, replyText)
        .then((res) => {
          setWikiPosts((prev) =>
            prev.map((w) => (w.id === postId ? res.post : w))
          );
          setNotifications((prev) => [res.notification, ...prev]);
          setMentorPoints(res.mentorPoints);
          setUser(res.user);
          if (res.flagged) {
            showToast(
              `Inappropriate language censored! -${appConfig.moderationPenaltyPoints} pts`,
              true
            );
          } else {
            showToast('+3 pts earned (Answered student question · points only)');
          }
        })
        .catch((err: Error) => showToast(err.message, true));
    } else {
      const mod = sanitizeAndModerateText(replyText);
      const firstName = user.name.split(' ')[0] || 'Student';
      const replyEntry = {
        id: Date.now(),
        author: `${firstName} (${user.usn})`,
        text: mod.cleanText,
        createdAt: new Date().toISOString().slice(0, 10),
      };

      setWikiPosts((prev) =>
        prev.map((w) =>
          w.id === postId
            ? { ...w, replies: [...(w.replies ?? []), replyEntry] }
            : w
        )
      );
      setNotifications((prev) => [
        {
          id: Date.now() + 1,
          text: `New answer posted on "${target.question.slice(0, 42)}..."`,
          time: 'Just now',
        },
        ...prev,
      ]);
      setUser((prev) => ({
        ...prev,
        wikiContributions: prev.wikiContributions + 1,
      }));

      if (mod.flagged) {
        deductLocalPenalty(
          appConfig.moderationPenaltyPoints,
          'Inappropriate comment'
        );
      } else {
        awardLocalPoints(3, 'Answered student question', false);
      }
    }
  };

  const handlePromoteToGuide = (postId: number) => {
    const target = wikiPosts.find((w) => w.id === postId);
    if (!target || target.isGuide) return;

    requireAuth('Convert post to a Permanent Wiki Guide', () => {
      if (backendOnline) {
        campusApi
          .promoteWiki(postId)
          .then((res) => {
            setWikiPosts((prev) =>
              prev.map((w) => (w.id === postId ? res.post : w))
            );
            setMentorPoints(res.mentorPoints);
            setUser(res.user);
            showToast('+10 pts earned (Wiki Guide Conversion · points only)');
          })
          .catch((err: Error) => showToast(err.message, true));
      } else {
        setWikiPosts((prev) =>
          prev.map((w) => (w.id === postId ? { ...w, isGuide: true } : w))
        );
        setUser((prev) => ({
          ...prev,
          wikiGuidesCreated: prev.wikiGuidesCreated + 1,
        }));
        awardLocalPoints(10, 'Wiki Guide Conversion', false);
      }
    });
  };

  const handleSaveReminder = (title: string, date: string) => {
    requireAuth(`Save reminder "${title}"`, () => {
      if (backendOnline) {
        campusApi
          .createReminder({
            title,
            date,
            isoDate: selectedDate,
            dotColor: 'amber',
          })
          .then((res) => {
            setReminders((prev) => [res.reminder, ...prev]);
            showToast(`Saved "${title}" to Calendar!`);
          })
          .catch((err: Error) => showToast(err.message, true));
      } else {
        setReminders((prev) => [
          {
            id: Date.now(),
            title,
            date,
            isoDate: selectedDate,
            dotColor: 'amber',
          },
          ...prev,
        ]);
        showToast(`Saved "${title}" to Calendar!`);
      }
    });
  };

  const handleSubmitNews = (payload: {
    title: string;
    category: NewsCategory;
    badge: string;
    date: string;
    venue: string;
    description: string;
  }) => {
    if (backendOnline) {
      campusApi
        .createNews(payload)
        .then((res) => {
          setNewsItems((prev) => [res.item, ...prev]);
          setNotifications((prev) => [res.notification, ...prev]);
          setCurrentTab('news');
          showToast(`Posted under ${payload.category}!`);
        })
        .catch((err: Error) => showToast(err.message, true));
    } else {
      setNewsItems((prev) => [
        {
          id: Date.now(),
          category: payload.category,
          branch: 'ALL',
          title: payload.title,
          description: payload.description,
          date: payload.date,
          isoDate: selectedDate,
          venue: payload.venue,
          badge: payload.badge,
          organizer: `${user.name} · Student Coordinator`,
        },
        ...prev,
      ]);
      setNotifications((prev) => [
        {
          id: Date.now() + 1,
          text: `New ${payload.category} notice: "${payload.title}"`,
          time: 'Just now',
        },
        ...prev,
      ]);
      setCurrentTab('news');
      showToast(`Posted under ${payload.category}!`);
    }
  };

  const handleCompletePending = (id: number) => {
    requireAuth('Mark a pending task as completed', () => {
      if (backendOnline) {
        campusApi
          .completePending(id)
          .then((res) => {
            setPendingItems(res.pendingItems);
            showToast('Marked as completed!');
          })
          .catch((err: Error) => showToast(err.message, true));
      } else {
        setPendingItems((prev) => prev.filter((item) => item.id !== id));
        showToast('Marked as completed!');
      }
    });
  };

  const handleLogRewardAction = (action: RewardAction) => {
    requireAuth(`Log "${action.label}"`, () => {
      if (backendOnline) {
        campusApi
          .logReward({
            points: action.points,
            countsAsSession: action.countsAsSession,
          })
          .then((res) => {
            setMentorPoints(res.mentorPoints);
            setMentorSessionsCount(res.mentorSessionsCount);
            showToast(
              action.countsAsSession
                ? `+${action.points} pts & +1 session logged (${action.toastLabel})`
                : `+${action.points} pts earned (${action.toastLabel} · points only)`
            );
          })
          .catch((err: Error) => showToast(err.message, true));
      } else {
        awardLocalPoints(action.points, action.toastLabel, action.countsAsSession);
      }
    });
  };

  if (showLanding) {
    return (
      <>
        <LandingPage
          resourceCount={resources.length}
          mentorCount={mentors.length}
          alumniCount={alumni.length}
          wikiCount={wikiPosts.length}
          onOpenStudentLogin={() => openAuthManually('student')}
          onOpenAlumniLogin={() => openAuthManually('alumni')}
          onExploreGuest={() => setShowLanding(false)}
          modalOpen={authModalOpen}
        />

        <AuthModal
          isOpen={authModalOpen}
          onClose={closeAuthModal}
          user={user}
          isVerified={isVerified}
          backendOnline={backendOnline}
          smtpEnabled={smtpEnabled}
          initialRole={authInitialRole}
          reason={authReason}
          onAuthenticated={handleAuthenticated}
          onSignOut={handleSignOut}
        />

        <Toast toast={toast} />
      </>
    );
  }

  return (
    <div
      className="flex min-h-screen text-ink"
      style={{
        backgroundColor: '#DDE8F5',
        backgroundImage:
          'radial-gradient(circle at 12% 10%, #F2F7FD 0%, rgba(242,247,253,0) 42%), radial-gradient(circle at 88% 82%, #C9DAEE 0%, rgba(201,218,238,0) 46%), radial-gradient(rgba(22, 35, 59, 0.06) 1px, transparent 1px)',
        backgroundSize: '100% 100%, 100% 100%, 24px 24px',
      }}
    >
      {/* Left Navigation Sidebar */}
      <LeftSidebar
        currentTab={currentTab}
        onSelectTab={handleSelectTab}
        onOpenAuth={openAuthManually}
        onSignOut={handleSignOut}
        isVerified={isVerified}
        userName={user.name}
        userRole={user.role}
        userInitials={user.initials}
        resourceCount={resources.length}
        mentorCount={mentors.length + groupSessions.length}
        alumniCount={alumni.length}
        wikiCount={wikiPosts.length}
        newsCount={newsItems.length}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
        backendOnline={backendOnline}
      />

      {/* Right Main Area: TopBar + Peach Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          globalSearch={globalSearch}
          onSearchChange={setGlobalSearch}
          isVerified={isVerified}
          userUsn={user.usn}
          onOpenAuth={openAuthManually}
          onOpenNew={() =>
            requireAuth('Create a new listing, question, or event', () =>
              setActiveModal({ type: 'quickAction' })
            )
          }
          onOpenMobileNav={() => setMobileNavOpen(true)}
          notifications={notifications}
          pendingItems={pendingItems}
          onCompletePending={handleCompletePending}
          onSelectTab={handleSelectTab}
        />

        <main className="mx-auto w-full max-w-[1220px] flex-1 px-4 py-6 sm:px-8 sm:py-8">
          {/* Inner Page Header + Branch Filter */}
          {currentTab !== 'overview' && (
            <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <h1 className="font-display text-2xl font-extrabold tracking-tight text-ink sm:text-[28px]">
                  {PAGE_HEADERS[currentTab][0]}
                </h1>
                <p className="mt-1 text-sm text-ink-soft">
                  {PAGE_HEADERS[currentTab][1]}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {globalSearch && (
                  <span className="rounded-full bg-ink px-3 py-1 text-[11px] font-semibold text-cream">
                    Search: &ldquo;{globalSearch}&rdquo;
                  </span>
                )}
                <select
                  aria-label="Filter by branch"
                  value={branchFilter}
                  onChange={(e) => setBranchFilter(e.target.value as BranchCode)}
                  className="cursor-pointer rounded-xl border border-peach-border bg-cream px-3.5 py-2 text-xs font-semibold text-ink shadow-card focus:border-ink/40 focus:outline-none"
                >
                  {BRANCH_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* Active View */}
          {currentTab === 'overview' && (
            <OverviewView
              isVerified={isVerified}
              userName={user.name}
              resourceCount={resources.length}
              mentorCount={mentors.length}
              alumniCount={alumni.length}
              wikiCount={wikiPosts.length}
              newsCount={newsItems.length}
              mentorsPreview={overviewMentorsPreview}
              alumniPosts={alumniPosts}
              newsItems={newsItems}
              reminders={reminders}
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
              onSelectTab={handleSelectTab}
              onRequestSession={(mentor) =>
                requireAuth(`Request 1-on-1 Session with ${mentor.name}`, () =>
                  setActiveModal({ type: 'booking', mentor })
                )
              }
            />
          )}

          {currentTab === 'resources' && (
            <ResourcesView
              resources={branchFilteredResources}
              studentNeeds={studentNeeds}
              globalSearch={globalSearch}
              onClaimResource={handleClaimResource}
              onFulfillNeed={handleFulfillNeed}
              onOpenAddResource={(defaultMode) =>
                requireAuth(`List Item under ${defaultMode}`, () =>
                  setActiveModal({ type: 'addResource', defaultMode })
                )
              }
              onOpenRequestNeed={() =>
                requireAuth('Request a Resource Need', () =>
                  setActiveModal({ type: 'requestNeed' })
                )
              }
            />
          )}

          {currentTab === 'mentors' && (
            <MentorsView
              mentors={branchFilteredMentors}
              groupSessions={groupSessions}
              globalSearch={globalSearch}
              userBranchLabel={user.branchLabel}
              onRequestSession={(mentor) =>
                requireAuth(`Request 1-on-1 Session with ${mentor.name}`, () =>
                  setActiveModal({ type: 'booking', mentor })
                )
              }
              onRateSession={(mentor) =>
                requireAuth(`Rate Session with ${mentor.name}`, () =>
                  setActiveModal({ type: 'rating', mentor })
                )
              }
              onOpenCreateGroup={() =>
                requireAuth('Host Study Group / Workshop', () =>
                  setActiveModal({ type: 'createGroup' })
                )
              }
              onJoinGroup={handleJoinGroup}
            />
          )}

          {currentTab === 'alumni' && (
            <AlumniView
              alumni={alumni}
              alumniChats={alumniChats}
              alumniPosts={alumniPosts}
              globalSearch={globalSearch}
              user={user}
              isVerified={isVerified}
              onOpenAlumniAuth={(reason) => openAuthManually('alumni', reason)}
              onSendMessage={handleSendAlumniMessage}
              onCreatePost={handleCreateAlumniPost}
            />
          )}

          {currentTab === 'wiki' && (
            <WikiView
              posts={branchFilteredWiki}
              globalSearch={globalSearch}
              branchFilter={branchFilter}
              userBranch={user.branch}
              onToggleLike={handleToggleWikiLike}
              onOpenAskQuestion={() =>
                requireAuth('Ask a Question on Campus Wiki', () =>
                  setActiveModal({ type: 'askQuestion' })
                )
              }
              onOpenReply={(post) =>
                requireAuth('Add Answer / Comment on Campus Wiki', () =>
                  setActiveModal({ type: 'replyWiki', post })
                )
              }
              onPromoteToGuide={handlePromoteToGuide}
            />
          )}

          {currentTab === 'news' && (
            <NewsView
              newsItems={branchFilteredNews}
              globalSearch={globalSearch}
              onSaveReminder={handleSaveReminder}
              onOpenAddNews={(defaultCategory) =>
                requireAuth(`Post Announcement to ${defaultCategory}`, () =>
                  setActiveModal({ type: 'addNews', defaultCategory })
                )
              }
            />
          )}

          {currentTab === 'rewards' && (
            <RewardsView
              mentorPoints={mentorPoints}
              mentorSessionsCount={mentorSessionsCount}
              mentorRating={mentorRating}
              onLogRewardAction={handleLogRewardAction}
              onSelectTab={handleSelectTab}
            />
          )}

          {currentTab === 'personal' && (
            <PersonalView
              user={user}
              isVerified={isVerified}
              mentorPoints={mentorPoints}
              mentorSessionsCount={mentorSessionsCount}
              onSelectTab={handleSelectTab}
              onOpenAuth={openAuthManually}
            />
          )}
        </main>
      </div>

      {/* Modals */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={closeAuthModal}
        user={user}
        isVerified={isVerified}
        backendOnline={backendOnline}
        smtpEnabled={smtpEnabled}
        initialRole={authInitialRole}
        reason={authReason}
        onAuthenticated={handleAuthenticated}
        onSignOut={handleSignOut}
      />

      <ActionModals
        modal={activeModal}
        onClose={() => setActiveModal({ type: 'none' })}
        onOpenModal={setActiveModal}
        onSubmitBooking={handleSubmitBooking}
        onSubmitRating={handleSubmitRating}
        onSubmitGroup={handleSubmitGroup}
        onSubmitResource={handleSubmitResource}
        onSubmitNeed={handleSubmitNeed}
        onSubmitWikiQuestion={handleSubmitWikiQuestion}
        onSubmitWikiReply={handleSubmitWikiReply}
        onSubmitNews={handleSubmitNews}
      />

      <Toast toast={toast} />
    </div>
  );
}

export default App;
