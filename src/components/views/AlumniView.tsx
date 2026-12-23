import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  Briefcase,
  Building2,
  Calendar,
  ExternalLink,
  MapPin,
  MessageCircle,
  Plus,
  Search,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import type {
  AlumniChatMessage,
  AlumniPost,
  AlumniPostType,
  AlumniProfile,
  UserProfile,
} from '../../types/campus';
import { ModalShell } from '../ModalShell';
import { PageHeroBanner } from '../PageHeroBanner';

interface AlumniViewProps {
  alumni: AlumniProfile[];
  alumniChats: Record<string, AlumniChatMessage[]>;
  alumniPosts: AlumniPost[];
  globalSearch: string;
  user: UserProfile;
  isVerified: boolean;
  onOpenAlumniAuth: (reason?: string) => void;
  onSendMessage: (alumniId: number, text: string) => void;
  onCreatePost: (payload: {
    type: AlumniPostType;
    title: string;
    company: string;
    dateOrDeadline: string;
    description: string;
    link?: string;
  }) => void;
}

export function AlumniView({
  alumni,
  alumniChats,
  alumniPosts,
  globalSearch,
  user,
  isVerified,
  onOpenAlumniAuth,
  onSendMessage,
  onCreatePost,
}: AlumniViewProps) {
  const [search, setSearch] = useState('');
  const [selectedAlumniId, setSelectedAlumniId] = useState<number>(
    alumni[0]?.id ?? 0
  );
  const [chatDraft, setChatDraft] = useState('');
  const [postFilter, setPostFilter] = useState<'ALL' | AlumniPostType>('ALL');
  const [postModalOpen, setPostModalOpen] = useState(false);

  // Post form state
  const [postType, setPostType] = useState<AlumniPostType>('Job / Referral');
  const [postTitle, setPostTitle] = useState('');
  const [postCompany, setPostCompany] = useState(user.company || '');
  const [postDate, setPostDate] = useState('');
  const [postDesc, setPostDesc] = useState('');
  const [postLink, setPostLink] = useState('');

  const chatScrollRef = useRef<HTMLDivElement>(null);
  const didMountChatRef = useRef(false);

  const isAlumniUser = isVerified && user.role === 'alumni';

  // Ensure a valid alumnus stays selected
  useEffect(() => {
    if (alumni.length > 0 && !alumni.some((a) => a.id === selectedAlumniId)) {
      setSelectedAlumniId(alumni[0].id);
    }
  }, [alumni, selectedAlumniId]);

  const normGlobal = globalSearch.toLowerCase().trim();
  const normLocal = search.toLowerCase().trim();

  const filteredAlumni = alumni.filter((a) => {
    const haystack = `${a.name} ${a.company} ${a.jobTitle} ${a.branch} ${a.graduationYear} ${a.workLocation} ${a.skills.join(' ')}`.toLowerCase();
    return (
      (!normGlobal || haystack.includes(normGlobal)) &&
      (!normLocal || haystack.includes(normLocal))
    );
  });

  const selectedAlumni =
    alumni.find((a) => a.id === selectedAlumniId) ?? filteredAlumni[0] ?? null;

  const activeMessages = selectedAlumni
    ? alumniChats[String(selectedAlumni.id)] ?? []
    : [];

  // Scroll ONLY inside the chat container when new messages are sent (never jump the page on mount!)
  useEffect(() => {
    if (!didMountChatRef.current) {
      didMountChatRef.current = true;
      return;
    }
    const box = chatScrollRef.current;
    if (box) {
      box.scrollTo({ top: box.scrollHeight, behavior: 'smooth' });
    }
  }, [activeMessages.length]);

  const filteredPosts = alumniPosts.filter((p) => {
    const matchType = postFilter === 'ALL' || p.type === postFilter;
    const text = `${p.title} ${p.company} ${p.description} ${p.authorName}`.toLowerCase();
    return matchType && (!normGlobal || text.includes(normGlobal));
  });

  const handleChatSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!selectedAlumni || !chatDraft.trim()) return;
    onSendMessage(selectedAlumni.id, chatDraft.trim());
    setChatDraft('');
  };

  const handleOpenPostModal = () => {
    if (!isAlumniUser) {
      onOpenAlumniAuth('Post a Job Referral or Upcoming Tech Event');
      return;
    }
    setPostCompany(user.company || '');
    setPostTitle('');
    setPostDate('');
    setPostDesc('');
    setPostLink('');
    setPostModalOpen(true);
  };

  const handleSubmitPost = (event: FormEvent) => {
    event.preventDefault();
    if (!postTitle.trim() || !postCompany.trim() || !postDesc.trim()) return;
    onCreatePost({
      type: postType,
      title: postTitle.trim(),
      company: postCompany.trim(),
      dateOrDeadline: postDate.trim() || 'Open now',
      description: postDesc.trim(),
      link: postLink.trim() || undefined,
    });
    setPostModalOpen(false);
  };

  return (
    <section className="space-y-6">
      {/* Seamless Blended 3D Alumni Banner */}
      <PageHeroBanner
        imageSrc="/banner-alumni.jpg"
        imageAlt="BMSIT&M alumni and students collaborating around a laptop"
        badge="BMSIT&M Graduate Network"
        badgeIcon={<Briefcase className="h-3 w-3" />}
        imagePositionClass="object-[80%_center]"
        title={
          isAlumniUser
            ? `Welcome, ${user.name} · ${user.jobTitle || 'Alumni'} @ ${user.company || 'BMSIT Alumni'}`
            : 'Career chats, referrals & tech events directly from alumni'
        }
        description={
          isAlumniUser
            ? 'Your profile is live in the directory. Reply to student chats and share referrals or upcoming tech events.'
            : 'Graduates sign in with the same @bmsit.in OTP verification to add their workplace, chat 1-on-1 with students, and post job openings.'
        }
        actions={
          <>
            <button
              type="button"
              onClick={() => onOpenAlumniAuth()}
              className="rounded-full bg-cream px-4 py-2 text-xs font-bold text-ink shadow transition hover:bg-peach"
            >
              {isAlumniUser ? 'Update Alumni Details' : 'Alumni Login / Register'}
            </button>
            <button
              type="button"
              onClick={handleOpenPostModal}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
            >
              <Plus className="h-3.5 w-3.5" />
              Share Job / Event
            </button>
          </>
        }
        stats={[
          { value: alumni.length, label: 'Alumni' },
          { value: new Set(alumni.map((a) => a.company)).size, label: 'Companies' },
          { value: alumniPosts.length, label: 'Open Posts' },
        ]}
      />

      {/* Main Layout: Directory + Dedicated Alumni Chat | Tech Events & Job Info */}
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          {/* Searchable Alumni Directory */}
          <div className="rounded-3xl border border-peach-border bg-cream p-5 shadow-card">
            <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h3 className="font-display text-base font-bold text-ink">
                  Verified Alumni Directory ({filteredAlumni.length})
                </h3>
                <p className="text-xs text-ink-muted">
                  Select an alumnus below to open a separate chat conversation
                </p>
              </div>
              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-subtle" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search company, role, batch..."
                  className="w-full rounded-xl border border-peach-border bg-cream-pure py-2 pl-9 pr-8 text-xs text-ink placeholder:text-ink-subtle focus:border-ink focus:outline-none"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    aria-label="Clear alumni search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-ink-subtle hover:bg-peach-soft hover:text-ink"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            </div>

            {filteredAlumni.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-peach-border bg-peach-soft/50 p-6 text-center text-xs text-ink-muted">
                No alumni match that search yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
                {filteredAlumni.map((alum) => {
                  const isSelected = selectedAlumni?.id === alum.id;
                  const msgCount = (alumniChats[String(alum.id)] ?? []).length;
                  return (
                    <div
                      key={alum.id}
                      className={`flex flex-col justify-between rounded-2xl border p-4 transition ${
                        isSelected
                          ? 'border-ink bg-peach-soft/75 shadow-sm'
                          : 'border-peach-border bg-cream-pure hover:border-ink/30'
                      }`}
                    >
                      <div>
                        <div className="mb-2.5 flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ink font-display text-xs font-bold text-cream">
                              {alum.initials}
                            </div>
                            <div className="min-w-0">
                              <h4 className="truncate font-display text-sm font-bold text-ink">
                                {alum.name}
                              </h4>
                              <p className="text-[11px] font-medium text-ink-muted">
                                {alum.branch} · {alum.graduationYear} Batch
                              </p>
                            </div>
                          </div>
                          <span className="shrink-0 rounded-full bg-pastel-mintBg px-2 py-0.5 text-[10px] font-bold text-pastel-mint">
                            ✓ Alumni
                          </span>
                        </div>

                        <div className="mb-2 space-y-1 text-xs">
                          <div className="flex items-center gap-1.5 font-semibold text-ink">
                            <Building2 className="h-3.5 w-3.5 shrink-0 text-pastel-lavender" />
                            <span className="truncate">
                              {alum.jobTitle} @ {alum.company}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 text-[11px] text-ink-muted">
                            <MapPin className="h-3 w-3 shrink-0" />
                            <span>{alum.workLocation}</span>
                          </div>
                        </div>

                        <p className="line-clamp-2 text-[11.5px] leading-relaxed text-ink-soft">
                          {alum.bio}
                        </p>

                        {alum.skills.length > 0 && (
                          <div className="mt-2.5 flex flex-wrap gap-1.5">
                            {alum.skills.slice(0, 3).map((skill) => (
                              <span
                                key={skill}
                                className="rounded-full bg-peach-soft px-2 py-0.5 text-[10px] font-medium text-ink-soft"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedAlumniId(alum.id)}
                        className={`mt-3.5 inline-flex w-full items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition ${
                          isSelected
                            ? 'bg-ink text-cream'
                            : 'border border-ink/20 bg-cream text-ink hover:bg-ink hover:text-cream'
                        }`}
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        <span>
                          {isSelected ? 'Chat Open' : 'Open Chat'} ({msgCount})
                        </span>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Dedicated Separate Alumni Chat Panel */}
          <div className="rounded-3xl border border-peach-border bg-cream p-5 shadow-card">
            {selectedAlumni ? (
              <>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-peach-border pb-3.5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-ink font-display text-xs font-bold text-cream">
                      {selectedAlumni.initials}
                    </div>
                    <div>
                      <h3 className="font-display text-sm font-bold text-ink">
                        Alumni Chat · {selectedAlumni.name}
                      </h3>
                      <p className="text-[11px] text-ink-muted">
                        {selectedAlumni.jobTitle} @ {selectedAlumni.company} · Separate
                        from Campus Wiki Q&amp;A
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full bg-pastel-mintBg px-2.5 py-0.5 text-[10px] font-bold text-pastel-mint">
                    {activeMessages.length} message(s)
                  </span>
                </div>

                <div
                  ref={chatScrollRef}
                  className="mb-4 max-h-72 space-y-2.5 overflow-y-auto rounded-2xl border border-peach-border bg-cream-sidebar p-4"
                >
                  {activeMessages.length === 0 ? (
                    <p className="py-6 text-center text-xs text-ink-muted">
                      No messages yet. Start a conversation with {selectedAlumni.name}!
                    </p>
                  ) : (
                    activeMessages.map((msg) => {
                      const isOwn = isVerified && msg.senderEmail === user.email;
                      return (
                        <div
                          key={msg.id}
                          className={`flex flex-col ${isOwn ? 'items-end' : 'items-start'}`}
                        >
                          <div className="mb-0.5 flex items-center gap-1.5 px-1 text-[10px] text-ink-muted">
                            <span className="font-semibold text-ink-soft">
                              {msg.senderName}
                            </span>
                            <span
                              className={`rounded-full px-1.5 py-[1px] text-[9px] font-bold ${
                                msg.senderRole === 'alumni'
                                  ? 'bg-pastel-lavenderBg text-pastel-lavender'
                                  : 'bg-peach-soft text-ink-muted'
                              }`}
                            >
                              {msg.senderRole}
                            </span>
                            <span>{msg.createdAt}</span>
                          </div>
                          <div
                            className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                              isOwn
                                ? 'rounded-tr-sm bg-ink text-cream'
                                : 'rounded-tl-sm border border-peach-border bg-cream text-ink'
                            }`}
                          >
                            {msg.text}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                <form onSubmit={handleChatSubmit} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={chatDraft}
                    onChange={(e) => setChatDraft(e.target.value)}
                    placeholder={`Message ${selectedAlumni.name} about jobs, referrals, or advice...`}
                    className="flex-1 rounded-xl border border-peach-border bg-cream-pure px-3.5 py-2.5 text-xs text-ink placeholder:text-ink-subtle focus:border-ink focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={!chatDraft.trim()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-ink px-4 py-2.5 text-xs font-semibold text-cream transition hover:bg-ink-hover disabled:opacity-50"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>Send</span>
                  </button>
                </form>
              </>
            ) : (
              <div className="py-8 text-center text-xs text-ink-muted">
                Select an alumnus from the directory to start chatting.
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Tech Events & Job Info Space */}
        <aside className="space-y-4 rounded-3xl border border-peach-border bg-cream p-5 shadow-card">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-pastel-lavender">
                <Sparkles className="h-3 w-3" />
                Alumni Updates Space
              </div>
              <h3 className="mt-0.5 font-display text-base font-bold text-ink">
                Tech Events &amp; Job Info
              </h3>
              <p className="text-[11px] text-ink-muted">
                Referrals, internships &amp; tech meetups shared by graduates
              </p>
            </div>
            <button
              type="button"
              onClick={handleOpenPostModal}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-ink text-cream transition hover:bg-ink-hover"
              title="Share job or tech event"
              aria-label="Share job or tech event"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(['ALL', 'Job / Referral', 'Tech Event'] as const).map((filter) => {
              const active = postFilter === filter;
              return (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setPostFilter(filter)}
                  className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                    active
                      ? 'bg-ink text-cream'
                      : 'bg-peach-soft text-ink-soft hover:text-ink'
                  }`}
                >
                  {filter === 'ALL' ? 'All' : filter}
                </button>
              );
            })}
          </div>

          <div className="space-y-3">
            {filteredPosts.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-peach-border bg-peach-soft/50 p-5 text-center text-xs text-ink-muted">
                No updates in this category yet.
              </div>
            ) : (
              filteredPosts.map((post) => (
                <article
                  key={post.id}
                  className="rounded-2xl border border-peach-border bg-cream-sidebar p-4"
                >
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        post.type === 'Job / Referral'
                          ? 'bg-pastel-mintBg text-pastel-mint'
                          : 'bg-pastel-lavenderBg text-pastel-lavender'
                      }`}
                    >
                      {post.type}
                    </span>
                    <span className="text-[10px] text-ink-muted">{post.createdAt}</span>
                  </div>

                  <h4 className="font-display text-sm font-bold leading-snug text-ink">
                    {post.title}
                  </h4>

                  <div className="mt-1.5 space-y-0.5 text-[11px] text-ink-muted">
                    <div className="flex items-center gap-1 font-medium text-ink-soft">
                      <Building2 className="h-3 w-3" />
                      {post.company}
                    </div>
                    <div className="flex items-center gap-1 text-pastel-amber">
                      <Calendar className="h-3 w-3" />
                      {post.dateOrDeadline}
                    </div>
                  </div>

                  <p className="mt-2 text-xs leading-relaxed text-ink-soft">
                    {post.description}
                  </p>

                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-peach-border pt-2.5 text-[10.5px]">
                    <span className="truncate text-ink-muted">
                      Posted by <strong className="text-ink">{post.authorName}</strong> ·{' '}
                      {post.authorCompany}
                    </span>
                    {post.link && (
                      <a
                        href={post.link}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex shrink-0 items-center gap-1 font-semibold text-pastel-lavender hover:underline"
                      >
                        Link
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </article>
              ))
            )}
          </div>
        </aside>
      </div>

      {/* Share Job / Tech Event Modal (Alumni only) */}
      <ModalShell
        isOpen={postModalOpen}
        onClose={() => setPostModalOpen(false)}
        title="Share Tech Event or Job Update"
        subtitle="Visible to all BMSIT&M students in the Alumni Network space"
      >
        <form onSubmit={handleSubmitPost} className="space-y-3 text-xs">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="alumPostType" className="mb-1 block font-semibold text-ink-soft">
                Update Type
              </label>
              <select
                id="alumPostType"
                value={postType}
                onChange={(e) => setPostType(e.target.value as AlumniPostType)}
                className="w-full rounded-xl border border-peach-border bg-cream-pure px-3.5 py-2.5 text-xs text-ink focus:border-ink focus:outline-none"
              >
                <option value="Job / Referral">Job / Referral</option>
                <option value="Tech Event">Tech Event</option>
              </select>
            </div>
            <div>
              <label htmlFor="alumPostCompany" className="mb-1 block font-semibold text-ink-soft">
                Company / Organizer
              </label>
              <input
                id="alumPostCompany"
                required
                value={postCompany}
                onChange={(e) => setPostCompany(e.target.value)}
                placeholder="e.g., Microsoft · Bengaluru"
                className="w-full rounded-xl border border-peach-border bg-cream-pure px-3.5 py-2.5 text-xs text-ink focus:border-ink focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="alumPostTitle" className="mb-1 block font-semibold text-ink-soft">
              Title
            </label>
            <input
              id="alumPostTitle"
              required
              value={postTitle}
              onChange={(e) => setPostTitle(e.target.value)}
              placeholder="e.g., SDE Intern 2027 Opening / Cloud Meetup"
              className="w-full rounded-xl border border-peach-border bg-cream-pure px-3.5 py-2.5 text-xs text-ink focus:border-ink focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="alumPostDate" className="mb-1 block font-semibold text-ink-soft">
                Date / Deadline
              </label>
              <input
                id="alumPostDate"
                value={postDate}
                onChange={(e) => setPostDate(e.target.value)}
                placeholder="e.g., Apply by 20 Jan 2027"
                className="w-full rounded-xl border border-peach-border bg-cream-pure px-3.5 py-2.5 text-xs text-ink focus:border-ink focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="alumPostLink" className="mb-1 block font-semibold text-ink-soft">
                Optional Link (Careers / RSVP)
              </label>
              <input
                id="alumPostLink"
                type="url"
                value={postLink}
                onChange={(e) => setPostLink(e.target.value)}
                placeholder="https://..."
                className="w-full rounded-xl border border-peach-border bg-cream-pure px-3.5 py-2.5 text-xs text-ink focus:border-ink focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="alumPostDesc" className="mb-1 block font-semibold text-ink-soft">
              Details &amp; Eligibility
            </label>
            <textarea
              id="alumPostDesc"
              rows={3}
              required
              value={postDesc}
              onChange={(e) => setPostDesc(e.target.value)}
              placeholder="Share role requirements, referral instructions, or event agenda..."
              className="w-full rounded-xl border border-peach-border bg-cream-pure px-3.5 py-2.5 text-xs text-ink focus:border-ink focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-ink py-2.5 text-xs font-semibold text-cream transition hover:bg-ink-hover"
          >
            Publish to Alumni Updates Space
          </button>
        </form>
      </ModalShell>
    </section>
  );
}
