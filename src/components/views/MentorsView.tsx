import { useState } from 'react';
import { GraduationCap, Search, Users, X } from 'lucide-react';
import type { GroupSession, Mentor } from '../../types/campus';
import { PageHeroBanner } from '../PageHeroBanner';

interface MentorsViewProps {
  mentors: Mentor[];
  groupSessions: GroupSession[];
  globalSearch: string;
  userBranchLabel: string;
  onRequestSession: (mentor: Mentor) => void;
  onRateSession: (mentor: Mentor) => void;
  onOpenCreateGroup: () => void;
  onJoinGroup: (groupId: number) => void;
}

export function MentorsView({
  mentors,
  groupSessions,
  globalSearch,
  userBranchLabel,
  onRequestSession,
  onRateSession,
  onOpenCreateGroup,
  onJoinGroup,
}: MentorsViewProps) {
  const [subjectQuery, setSubjectQuery] = useState('');
  const [mentorQuery, setMentorQuery] = useState('');

  const normGlobal = globalSearch.toLowerCase().trim();
  const normSubj = subjectQuery.toLowerCase().trim();
  const normName = mentorQuery.toLowerCase().trim();

  const filteredMentors = mentors.filter((m) => {
    const subjectsAndSkills = `${m.subjects.join(' ')} ${m.skills.join(' ')}`.toLowerCase();
    const matchesGlobal =
      !normGlobal ||
      m.name.toLowerCase().includes(normGlobal) ||
      subjectsAndSkills.includes(normGlobal);
    const matchesSubject = !normSubj || subjectsAndSkills.includes(normSubj);
    const matchesName =
      !normName ||
      m.name.toLowerCase().includes(normName) ||
      m.branch.toLowerCase().includes(normName);
    return matchesGlobal && matchesSubject && matchesName;
  });

  const recommendedMentors = filteredMentors.filter((m) => m.recommended);

  const renderMentorCard = (mentor: Mentor, isRecommended = false) => (
    <div
      key={`${isRecommended ? 'rec' : 'all'}-${mentor.id}`}
      className={`flex flex-col justify-between rounded-3xl border bg-cream p-5 shadow-card ${
        isRecommended ? 'border-ink/40' : 'border-peach-border'
      }`}
    >
      <div>
        <div className="mb-3 flex items-start justify-between gap-2">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-display text-base font-bold text-ink">
                {mentor.name}
              </h3>
              <span className="rounded-full bg-pastel-mintBg px-2.5 py-0.5 text-[10px] font-bold text-pastel-mint">
                ✓ Verified
              </span>
            </div>
            <p className="mt-0.5 text-xs text-ink-muted">
              {mentor.branch} · {mentor.year}
            </p>
          </div>
          <div className="shrink-0 text-right">
            <div className="text-sm font-bold text-pastel-amber">
              ★ {mentor.rating.toFixed(1)}
            </div>
            <div className="text-[10px] font-medium text-ink-muted">
              {mentor.sessions} sessions
            </div>
          </div>
        </div>

        <p className="mb-3 text-xs leading-relaxed text-ink-soft">
          {mentor.intro}
        </p>

        <div className="space-y-1.5 text-xs">
          <div>
            <span className="font-semibold text-ink-muted">Subjects: </span>
            <span className="text-ink">{mentor.subjects.join(', ')}</span>
          </div>
          <div>
            <span className="font-semibold text-ink-muted">Skills: </span>
            <span className="text-ink-soft">{mentor.skills.join(' · ')}</span>
          </div>
          <div>
            <span className="font-semibold text-ink-muted">Timings: </span>
            <span className="font-semibold text-peach-deep">{mentor.timings}</span>
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-peach-border pt-3">
        <button
          type="button"
          onClick={() => onRequestSession(mentor)}
          className="rounded-xl bg-ink py-2 text-xs font-semibold text-cream transition hover:bg-ink-hover"
        >
          Request Session
        </button>
        <button
          type="button"
          onClick={() => onRateSession(mentor)}
          className="rounded-xl border border-ink/30 bg-peach-soft py-2 text-xs font-semibold text-ink transition hover:bg-peach-muted"
        >
          Rate Session
        </button>
      </div>
    </div>
  );

  return (
    <section className="space-y-6">
      {/* Seamless Blended 3D Mentorship Banner */}
      <PageHeroBanner
        imageSrc="/banner-mentors.jpg"
        imageAlt="Senior mentor guiding a junior student over a laptop"
        badge="Verified Senior Mentors"
        badgeIcon={<Users className="h-3 w-3" />}
        title="1-on-1 guidance for VTU labs, DSA & placements"
        description="Get matched with verified seniors who already aced your semester — or host a peer study group to earn recognition points."
        actions={
          <button
            type="button"
            onClick={onOpenCreateGroup}
            className="rounded-full bg-cream px-4 py-2 text-xs font-bold text-ink shadow transition hover:bg-peach"
          >
            + Host Study Group / Workshop
          </button>
        }
        stats={[
          { value: mentors.length, label: 'Mentors' },
          { value: groupSessions.length, label: 'Workshops' },
        ]}
      />

      {/* Search Bar */}
      <div className="grid grid-cols-1 gap-3 rounded-3xl border border-peach-border bg-cream p-4 shadow-card sm:grid-cols-2">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
          <input
            type="text"
            value={subjectQuery}
            onChange={(e) => setSubjectQuery(e.target.value)}
            placeholder="Search subject (e.g., DSA, OS, Python, VLSI)..."
            className="w-full rounded-xl border border-peach-border bg-cream-pure py-2.5 pl-10 pr-9 text-xs text-ink placeholder:text-ink-subtle focus:border-ink focus:outline-none"
          />
          {subjectQuery && (
            <button
              type="button"
              onClick={() => setSubjectQuery('')}
              aria-label="Clear subject search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-ink-subtle hover:bg-peach-soft hover:text-ink"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        <div className="relative">
          <GraduationCap className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
          <input
            type="text"
            value={mentorQuery}
            onChange={(e) => setMentorQuery(e.target.value)}
            placeholder="Search mentor by name or branch..."
            className="w-full rounded-xl border border-peach-border bg-cream-pure py-2.5 pl-10 pr-9 text-xs text-ink placeholder:text-ink-subtle focus:border-ink focus:outline-none"
          />
          {mentorQuery && (
            <button
              type="button"
              onClick={() => setMentorQuery('')}
              aria-label="Clear mentor search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-ink-subtle hover:bg-peach-soft hover:text-ink"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Recommended Mentors */}
      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-ink" />
            <h2 className="font-display text-base font-bold text-ink">
              Recommended Mentors (Matched to {userBranchLabel})
            </h2>
          </div>
          <span className="text-[11px] font-medium text-ink-muted">
            Highest rated in your subjects
          </span>
        </div>
        {recommendedMentors.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-peach-border bg-cream p-5 text-center text-xs text-ink-muted">
            No recommended mentors match your current filter.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {recommendedMentors.map((mentor) => renderMentorCard(mentor, true))}
          </div>
        )}
      </div>

      {/* Active Workshops & Study Group Sessions */}
      <div className="rounded-3xl border border-peach-border bg-cream p-5 shadow-card sm:p-6">
        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <span className="rounded-full bg-peach-soft px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-peach-deep">
              Live Cohorts
            </span>
            <h2 className="mt-2 font-display text-lg font-bold text-ink">
              Active Workshops & Study Group Sessions
            </h2>
            <p className="text-xs text-ink-muted">
              Join a senior-led group workshop or peer study group session.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenCreateGroup}
            className="shrink-0 rounded-full bg-ink px-4 py-2.5 text-xs font-semibold text-cream transition hover:bg-ink-hover"
          >
            + Host Study Group / Workshop
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {groupSessions.map((group) => (
            <div
              key={group.id}
              className="flex flex-col justify-between rounded-2xl border border-peach-border bg-peach-soft/65 p-4"
            >
              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2 text-[11px] text-ink-muted">
                  <span>{group.date}</span>
                  <span className="font-bold text-peach-deep">
                    {group.seatsFilled}/{group.seatsTotal} Juniors Joined
                  </span>
                </div>
                <h4 className="font-display text-sm font-bold text-ink">
                  {group.title}
                </h4>
                <p className="mt-1 text-xs text-ink-soft">Host: {group.mentor}</p>
              </div>
              <button
                type="button"
                onClick={() => onJoinGroup(group.id)}
                disabled={group.joined}
                className={`mt-4 w-full rounded-xl py-2 text-xs font-semibold transition ${
                  group.joined
                    ? 'cursor-default bg-pastel-mintBg text-pastel-mint'
                    : 'bg-ink text-cream hover:bg-ink-hover'
                }`}
              >
                {group.joined
                  ? '✓ Joined Workshop / Study Group'
                  : 'Join Study Group / Workshop'}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* All Verified Senior Mentors */}
      <div>
        <h2 className="mb-3 font-display text-base font-bold text-ink">
          All Verified Senior Mentors ({filteredMentors.length})
        </h2>
        {filteredMentors.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-peach-border bg-cream p-6 text-center text-xs text-ink-muted">
            No mentors found. Try clearing your search terms or changing the branch filter.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredMentors.map((mentor) => renderMentorCard(mentor, false))}
          </div>
        )}
      </div>
    </section>
  );
}
