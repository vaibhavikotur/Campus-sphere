import { useEffect, useState, type FormEvent } from 'react';
import {
  HandHelping,
  MessageSquarePlus,
  Newspaper,
  PackagePlus,
} from 'lucide-react';
import type {
  ConcreteBranch,
  Mentor,
  NewsCategory,
  ResourceMode,
  WikiLocation,
  WikiPost,
} from '../types/campus';
import { ModalShell } from './ModalShell';

export type ActiveModal =
  | { type: 'none' }
  | { type: 'quickAction' }
  | { type: 'booking'; mentor: Mentor }
  | { type: 'rating'; mentor: Mentor }
  | { type: 'createGroup' }
  | { type: 'addResource'; defaultMode: ResourceMode }
  | { type: 'requestNeed' }
  | { type: 'askQuestion' }
  | { type: 'replyWiki'; post: WikiPost }
  | { type: 'addNews'; defaultCategory: NewsCategory };

interface ActionModalsProps {
  modal: ActiveModal;
  onClose: () => void;
  onOpenModal: (next: ActiveModal) => void;
  onSubmitBooking: (mentor: Mentor, topic: string, date: string, time: string) => void;
  onSubmitRating: (mentor: Mentor) => void;
  onSubmitGroup: (title: string, date: string) => void;
  onSubmitResource: (payload: {
    title: string;
    mode: ResourceMode;
    branch: ConcreteBranch;
    terms: string;
  }) => void;
  onSubmitNeed: (item: string, neededBy: string) => void;
  onSubmitWikiQuestion: (question: string, location: WikiLocation, answer: string) => void;
  onSubmitWikiReply: (postId: number, replyText: string) => void;
  onSubmitNews: (payload: {
    title: string;
    category: NewsCategory;
    badge: string;
    date: string;
    venue: string;
    description: string;
  }) => void;
}

const inputCls =
  'w-full rounded-xl border border-peach-border bg-cream-pure px-3.5 py-2.5 text-xs text-ink placeholder:text-ink-subtle focus:border-ink focus:outline-none';
const labelCls = 'mb-1 block text-xs font-semibold text-ink-soft';
const submitBtnCls =
  'mt-2 w-full rounded-xl bg-ink py-2.5 text-xs font-semibold text-cream transition hover:bg-ink-hover';

export function ActionModals({
  modal,
  onClose,
  onOpenModal,
  onSubmitBooking,
  onSubmitRating,
  onSubmitGroup,
  onSubmitResource,
  onSubmitNeed,
  onSubmitWikiQuestion,
  onSubmitWikiReply,
  onSubmitNews,
}: ActionModalsProps) {
  // Booking state
  const [bookTopic, setBookTopic] = useState('');
  const [bookDate, setBookDate] = useState('2026-11-26');
  const [bookTime, setBookTime] = useState('17:30');

  // Group state
  const [grpTitle, setGrpTitle] = useState('');
  const [grpDate, setGrpDate] = useState('Mon, 30 Nov · 5:30 PM (Lab Block 2)');

  // Resource state
  const [resTitle, setResTitle] = useState('');
  const [resMode, setResMode] = useState<ResourceMode>('Borrow');
  const [resBranch, setResBranch] = useState<ConcreteBranch>('CSE');
  const [resTerms, setResTerms] = useState('Free · USN Verified');

  // Need state
  const [needItem, setNeedItem] = useState('');
  const [needWhen, setNeedWhen] = useState('Needed by Tomorrow 9:00 AM (Borrow or Buy)');

  // Wiki question / reply state
  const [wikiQ, setWikiQ] = useState('');
  const [wikiLoc, setWikiLoc] = useState<WikiLocation>('Main Block');
  const [wikiA, setWikiA] = useState('');
  const [wikiReply, setWikiReply] = useState('');

  // News state
  const [newsTitle, setNewsTitle] = useState('');
  const [newsCat, setNewsCat] = useState<NewsCategory>('AICTE Points');
  const [newsBadge, setNewsBadge] = useState('+10 AICTE Pts');
  const [newsDate, setNewsDate] = useState('Fri, 05 Dec · 10:00 AM');
  const [newsVenue, setNewsVenue] = useState('BSN Auditorium');
  const [newsDesc, setNewsDesc] = useState('');

  // Sync defaults when opening specific modals
  useEffect(() => {
    if (modal.type === 'booking') {
      setBookTopic(modal.mentor.subjects[0] ?? '');
      setBookDate('2026-11-26');
      setBookTime('17:30');
    } else if (modal.type === 'createGroup') {
      setGrpTitle('');
      setGrpDate('Mon, 30 Nov · 5:30 PM (Lab Block 2)');
    } else if (modal.type === 'addResource') {
      setResTitle('');
      setResMode(modal.defaultMode);
      setResBranch('CSE');
      setResTerms(
        modal.defaultMode === 'Sell'
          ? '₹500 · Direct campus handover (no online payment)'
          : modal.defaultMode === 'Rent'
            ? '₹50 / week'
            : modal.defaultMode === 'Donate'
              ? 'Free Donation'
              : 'Free · USN Verified'
      );
    } else if (modal.type === 'requestNeed') {
      setNeedItem('');
      setNeedWhen('Needed by Tomorrow 9:00 AM (Borrow or Buy)');
    } else if (modal.type === 'askQuestion') {
      setWikiQ('');
      setWikiLoc('Main Block');
      setWikiA('');
    } else if (modal.type === 'replyWiki') {
      setWikiReply('');
    } else if (modal.type === 'addNews') {
      setNewsTitle('');
      setNewsCat(modal.defaultCategory);
      setNewsBadge(
        modal.defaultCategory === 'AICTE Points'
          ? '+10 AICTE Pts'
          : modal.defaultCategory === 'Main College Events'
            ? 'Official Circular'
            : 'Free Entry'
      );
      setNewsDate('Fri, 05 Dec · 10:00 AM');
      setNewsVenue('BSN Auditorium');
      setNewsDesc('');
    }
  }, [modal]);

  if (modal.type === 'none') return null;

  if (modal.type === 'quickAction') {
    const actions = [
      {
        title: 'List Resource Item',
        desc: 'Borrow, Rent, Sell (campus handover only), or Donate',
        icon: PackagePlus,
        accent: 'bg-peach-soft text-ink',
        next: { type: 'addResource', defaultMode: 'Borrow' } as ActiveModal,
      },
      {
        title: 'Post Campus News / AICTE Event',
        desc: 'Share fests, official circulars, or club workshops',
        icon: Newspaper,
        accent: 'bg-[#ECFDF5] text-[#065F46]',
        next: { type: 'addNews', defaultCategory: 'AICTE Points' } as ActiveModal,
      },
      {
        title: 'Request a Resource Need',
        desc: 'Ask peers if someone can lend, rent, or sell an item',
        icon: HandHelping,
        accent: 'bg-[#FEF3C7] text-[#92400E]',
        next: { type: 'requestNeed' } as ActiveModal,
      },
      {
        title: 'Ask Question on Campus Wiki',
        desc: 'Get peer answers tagged by campus block',
        icon: MessageSquarePlus,
        accent: 'bg-[#EEF2FF] text-[#3730A3]',
        next: { type: 'askQuestion' } as ActiveModal,
      },
    ];

    return (
      <ModalShell
        isOpen
        onClose={onClose}
        title="Quick Campus Action"
        subtitle="Everything runs on Phase 1 sample data (resets on refresh)"
      >
        <div className="grid grid-cols-1 gap-2.5">
          {actions.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.title}
                type="button"
                onClick={() => onOpenModal(action.next)}
                className="flex items-center gap-3.5 rounded-2xl border border-peach-border bg-cream-pure p-3.5 text-left transition hover:border-ink/40 hover:bg-peach-soft"
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${action.accent}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-display text-sm font-bold text-ink">
                    {action.title}
                  </div>
                  <div className="text-[11px] text-ink-muted">{action.desc}</div>
                </div>
              </button>
            );
          })}
        </div>
      </ModalShell>
    );
  }

  if (modal.type === 'booking') {
    const handleSubmit = (e: FormEvent) => {
      e.preventDefault();
      onSubmitBooking(modal.mentor, bookTopic.trim(), bookDate, bookTime);
      onClose();
    };
    return (
      <ModalShell
        isOpen
        onClose={onClose}
        title="Request 1-on-1 Session"
        subtitle={`${modal.mentor.name} (${modal.mentor.branch}) · ${modal.mentor.timings}`}
      >
        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div>
            <label htmlFor="bookTopic" className={labelCls}>
              Topic / Subject
            </label>
            <input
              id="bookTopic"
              required
              value={bookTopic}
              onChange={(e) => setBookTopic(e.target.value)}
              className={inputCls}
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="bookDate" className={labelCls}>
                Preferred Date
              </label>
              <input
                id="bookDate"
                type="date"
                required
                value={bookDate}
                onChange={(e) => setBookDate(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor="bookTime" className={labelCls}>
                Time Slot
              </label>
              <input
                id="bookTime"
                type="time"
                required
                value={bookTime}
                onChange={(e) => setBookTime(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>
          <button type="submit" className={submitBtnCls}>
            Confirm Request & Add Reminder
          </button>
        </form>
      </ModalShell>
    );
  }

  if (modal.type === 'rating') {
    const metrics = [
      'Clarity of explanation',
      'Knowledge of the topic',
      'Punctuality',
      'Helpfulness',
    ];
    const handleSubmit = (e: FormEvent) => {
      e.preventDefault();
      onSubmitRating(modal.mentor);
      onClose();
    };
    return (
      <ModalShell
        isOpen
        onClose={onClose}
        title="Rate Completed Session"
        subtitle={`Mentor: ${modal.mentor.name} (${modal.mentor.branch})`}
      >
        <form onSubmit={handleSubmit} className="space-y-2.5 text-xs">
          {metrics.map((metric) => (
            <div
              key={metric}
              className="flex items-center justify-between gap-3 rounded-xl border border-peach-border bg-cream-pure p-3"
            >
              <span className="font-medium text-ink">{metric}</span>
              <select
                defaultValue="4.8"
                className="rounded-lg border border-peach-border bg-peach-soft px-2.5 py-1 text-xs font-bold text-[#92400E] focus:border-ink focus:outline-none"
              >
                <option value="5.0">★★★★★ (5.0)</option>
                <option value="4.8">★★★★★ (4.8)</option>
                <option value="4.5">★★★★☆ (4.5)</option>
                <option value="4.0">★★★★☆ (4.0)</option>
              </select>
            </div>
          ))}
          <button type="submit" className={submitBtnCls}>
            Submit Feedback
          </button>
        </form>
      </ModalShell>
    );
  }

  if (modal.type === 'createGroup') {
    const handleSubmit = (e: FormEvent) => {
      e.preventDefault();
      onSubmitGroup(grpTitle.trim(), grpDate.trim());
      onClose();
    };
    return (
      <ModalShell
        isOpen
        onClose={onClose}
        title="Host Workshop / Study Group"
        subtitle="Earns +15 reward points and counts as 1 group session"
      >
        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div>
            <label htmlFor="grpTitle" className={labelCls}>
              Session Title
            </label>
            <input
              id="grpTitle"
              required
              value={grpTitle}
              onChange={(e) => setGrpTitle(e.target.value)}
              placeholder="e.g., 3rd Sem DSA & C++ Study Group"
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="grpDate" className={labelCls}>
              Date & Location
            </label>
            <input
              id="grpDate"
              required
              value={grpDate}
              onChange={(e) => setGrpDate(e.target.value)}
              className={inputCls}
            />
          </div>
          <button type="submit" className={submitBtnCls}>
            Publish Session (+15 pts)
          </button>
        </form>
      </ModalShell>
    );
  }

  if (modal.type === 'addResource') {
    const handleSubmit = (e: FormEvent) => {
      e.preventDefault();
      onSubmitResource({
        title: resTitle.trim(),
        mode: resMode,
        branch: resBranch,
        terms: resTerms.trim(),
      });
      onClose();
    };
    return (
      <ModalShell
        isOpen
        onClose={onClose}
        title="List Resource Item"
        subtitle="Borrow, Rent, Sell (no online payments), or Donate"
      >
        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div>
            <label htmlFor="resTitle" className={labelCls}>
              Item Name
            </label>
            <input
              id="resTitle"
              required
              value={resTitle}
              onChange={(e) => setResTitle(e.target.value)}
              placeholder="e.g., Scientific Calculator / Lab Manual / Arduino Kit"
              className={inputCls}
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="resMode" className={labelCls}>
                Section
              </label>
              <select
                id="resMode"
                value={resMode}
                onChange={(e) => setResMode(e.target.value as ResourceMode)}
                className={inputCls}
              >
                <option value="Borrow">Borrow (Free)</option>
                <option value="Rent">Rent (Weekly)</option>
                <option value="Sell">Sell (Direct Campus Sale)</option>
                <option value="Donate">Donate (Free Giveaway)</option>
              </select>
            </div>
            <div>
              <label htmlFor="resBranch" className={labelCls}>
                Branch
              </label>
              <select
                id="resBranch"
                value={resBranch}
                onChange={(e) => setResBranch(e.target.value as ConcreteBranch)}
                className={inputCls}
              >
                <option value="CSE">CSE</option>
                <option value="ISE">ISE</option>
                <option value="AIML">AIML</option>
                <option value="ECE">ECE</option>
              </select>
            </div>
          </div>
          {resMode === 'Sell' && (
            <div className="rounded-xl border border-[#9F1239]/25 bg-[#FFE4E6] px-3 py-2 text-[11px] font-medium text-[#9F1239]">
              No online payments supported. Buyers and sellers arrange cash/UPI handover directly on campus.
            </div>
          )}
          <div>
            <label htmlFor="resTerms" className={labelCls}>
              Price / Terms
            </label>
            <input
              id="resTerms"
              required
              value={resTerms}
              onChange={(e) => setResTerms(e.target.value)}
              placeholder="e.g., Free · 7 days OR ₹50/week OR ₹500"
              className={inputCls}
            />
          </div>
          <button type="submit" className={submitBtnCls}>
            Publish Item to {resMode}
          </button>
        </form>
      </ModalShell>
    );
  }

  if (modal.type === 'requestNeed') {
    const handleSubmit = (e: FormEvent) => {
      e.preventDefault();
      onSubmitNeed(needItem.trim(), needWhen.trim());
      onClose();
    };
    return (
      <ModalShell
        isOpen
        onClose={onClose}
        title="Request a Resource Need"
        subtitle="Peers who help earn +8 reward points (does not add a mentor session)"
      >
        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div>
            <label htmlFor="needItemInput" className={labelCls}>
              What item do you need?
            </label>
            <input
              id="needItemInput"
              required
              value={needItem}
              onChange={(e) => setNeedItem(e.target.value)}
              placeholder="e.g., Mini-Drafter for tomorrow's CAED lab"
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="needWhenInput" className={labelCls}>
              When & how (Borrow / Rent / Buy)?
            </label>
            <input
              id="needWhenInput"
              required
              value={needWhen}
              onChange={(e) => setNeedWhen(e.target.value)}
              className={inputCls}
            />
          </div>
          <button type="submit" className={submitBtnCls}>
            Post Need to Campus
          </button>
        </form>
      </ModalShell>
    );
  }

  if (modal.type === 'askQuestion') {
    const handleSubmit = (e: FormEvent) => {
      e.preventDefault();
      onSubmitWikiQuestion(wikiQ.trim(), wikiLoc, wikiA.trim());
      onClose();
    };
    return (
      <ModalShell
        isOpen
        onClose={onClose}
        title="Ask Campus Wiki Question"
        subtitle="Inappropriate language is auto-censored and deducts 5 points"
      >
        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div>
            <label htmlFor="wikiQ" className={labelCls}>
              Question
            </label>
            <input
              id="wikiQ"
              required
              value={wikiQ}
              onChange={(e) => setWikiQ(e.target.value)}
              placeholder="Ask your academic or campus question..."
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="wikiLoc" className={labelCls}>
              Campus Location
            </label>
            <select
              id="wikiLoc"
              value={wikiLoc}
              onChange={(e) => setWikiLoc(e.target.value as WikiLocation)}
              className={inputCls}
            >
              <option value="Main Block">Main Academic Block</option>
              <option value="Lab Block">CSE / Electronics Lab Block</option>
              <option value="Library">Central Library</option>
              <option value="Hostel">Yelahanka Hostel / PG</option>
            </select>
          </div>
          <div>
            <label htmlFor="wikiA" className={labelCls}>
              Details / Initial Answer
            </label>
            <textarea
              id="wikiA"
              rows={3}
              required
              value={wikiA}
              onChange={(e) => setWikiA(e.target.value)}
              placeholder="Write details..."
              className={inputCls}
            />
          </div>
          <button type="submit" className={submitBtnCls}>
            Post to Campus Wiki
          </button>
        </form>
      </ModalShell>
    );
  }

  if (modal.type === 'replyWiki') {
    const handleSubmit = (e: FormEvent) => {
      e.preventDefault();
      onSubmitWikiReply(modal.post.id, wikiReply.trim());
      onClose();
    };
    return (
      <ModalShell
        isOpen
        onClose={onClose}
        title="Reply to Campus Wiki"
        subtitle="Helpful answers earn +3 points (does not add a mentor session)"
      >
        <p className="mb-3 rounded-xl border border-peach-border bg-peach-soft p-3 text-xs font-medium text-ink">
          “{modal.post.question}”
        </p>
        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <textarea
            id="wikiReplyText"
            rows={3}
            required
            value={wikiReply}
            onChange={(e) => setWikiReply(e.target.value)}
            placeholder="Write a helpful answer (inappropriate words are censored with -5 pts penalty)..."
            className={inputCls}
          />
          <button type="submit" className={submitBtnCls}>
            Submit Reply
          </button>
        </form>
      </ModalShell>
    );
  }

  if (modal.type === 'addNews') {
    const handleSubmit = (e: FormEvent) => {
      e.preventDefault();
      onSubmitNews({
        title: newsTitle.trim(),
        category: newsCat,
        badge: newsBadge.trim(),
        date: newsDate.trim(),
        venue: newsVenue.trim(),
        description: newsDesc.trim(),
      });
      onClose();
    };
    return (
      <ModalShell
        isOpen
        onClose={onClose}
        title="Post Campus News / Announcement"
        subtitle="Visible in this session only (Phase 1 sample data)"
      >
        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div>
            <label htmlFor="newsTitleInput" className={labelCls}>
              Event / Announcement Title
            </label>
            <input
              id="newsTitleInput"
              required
              value={newsTitle}
              onChange={(e) => setNewsTitle(e.target.value)}
              placeholder="e.g., Kalarava UI/UX Hackathon / Blood Donation Camp"
              className={inputCls}
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="newsCatInput" className={labelCls}>
                Announcement Category
              </label>
              <select
                id="newsCatInput"
                value={newsCat}
                onChange={(e) => setNewsCat(e.target.value as NewsCategory)}
                className={inputCls}
              >
                <option value="AICTE Points">AICTE Points</option>
                <option value="Main College Events">Main College Events</option>
                <option value="Club Events">Club Events</option>
              </select>
            </div>
            <div>
              <label htmlFor="newsBadgeInput" className={labelCls}>
                Points / Tag Badge
              </label>
              <input
                id="newsBadgeInput"
                required
                value={newsBadge}
                onChange={(e) => setNewsBadge(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="newsDateInput" className={labelCls}>
                Date & Time
              </label>
              <input
                id="newsDateInput"
                required
                value={newsDate}
                onChange={(e) => setNewsDate(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor="newsVenueInput" className={labelCls}>
                Venue
              </label>
              <input
                id="newsVenueInput"
                required
                value={newsVenue}
                onChange={(e) => setNewsVenue(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>
          <div>
            <label htmlFor="newsDescInput" className={labelCls}>
              Details
            </label>
            <textarea
              id="newsDescInput"
              rows={2}
              required
              value={newsDesc}
              onChange={(e) => setNewsDesc(e.target.value)}
              placeholder="Describe eligibility, schedule, or AICTE points criteria..."
              className={inputCls}
            />
          </div>
          <button type="submit" className={submitBtnCls}>
            Publish Announcement
          </button>
        </form>
      </ModalShell>
    );
  }

  return null;
}
