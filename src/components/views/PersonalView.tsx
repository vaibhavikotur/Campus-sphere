import {
  Award,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  ShieldAlert,
  ShieldCheck,
  User,
} from 'lucide-react';
import { appConfig } from '../../config/appConfig';
import { INITIAL_MENTOR_POINTS, SUBJECT_READINESS } from '../../data/sampleData';
import type { NavTab, UserProfile } from '../../types/campus';
import { PageHeroBanner } from '../PageHeroBanner';

interface PersonalViewProps {
  user: UserProfile;
  isVerified: boolean;
  mentorPoints: number;
  mentorSessionsCount: number;
  onSelectTab: (tab: NavTab) => void;
  onOpenAuth: () => void;
}

export function PersonalView({
  user,
  isVerified,
  mentorPoints,
  mentorSessionsCount,
  onSelectTab,
  onOpenAuth,
}: PersonalViewProps) {
  const hasPenalty = mentorPoints < INITIAL_MENTOR_POINTS;
  const aictePct = Math.min(
    100,
    Math.round((user.aictePointsEarned / appConfig.aicteTargetPoints) * 100)
  );
  const avgReadiness = Math.round(
    SUBJECT_READINESS.reduce((sum, s) => sum + s.percent, 0) /
      Math.max(1, SUBJECT_READINESS.length)
  );

  return (
    <section className="space-y-5">
      {/* Unified Rewards / Profile Switcher */}
      <div className="inline-flex rounded-full border border-white/80 bg-cream p-1 shadow-card">
        <button
          type="button"
          onClick={() => onSelectTab('rewards')}
          className="inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold text-ink-soft transition hover:text-ink"
        >
          <Award className="h-3.5 w-3.5" />
          Mentor Rewards
        </button>
        <button
          type="button"
          onClick={() => onSelectTab('personal')}
          className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-1.5 text-xs font-semibold text-cream shadow-sm"
        >
          <User className="h-3.5 w-3.5" />
          Personal Assessment
        </button>
      </div>

      {/* Seamless Deep-Navy Blended 3D Profile Banner */}
      <PageHeroBanner
        imageSrc="/banner-profile.jpg"
        imageAlt="Student reviewing academic progress on a laptop with floating progress bars"
        badge={
          !isVerified
            ? 'Sample Profile Preview'
            : user.role === 'alumni'
              ? 'Verified Alumni Profile'
              : 'Verified Student Profile'
        }
        badgeIcon={
          hasPenalty ? (
            <ShieldAlert className="h-3 w-3" />
          ) : (
            <ShieldCheck className="h-3 w-3" />
          )
        }
        title={user.name}
        description={
          user.role === 'alumni' && user.company
            ? `${user.jobTitle || 'Alumni'} @ ${user.company} · ${user.branchLabel} · ${
                hasPenalty ? 'Moderation Penalty Applied' : 'Clean Record'
              }`
            : `USN: ${user.usn} · ${user.branchLabel} · ${
                hasPenalty ? 'Moderation Penalty Applied' : 'Clean Standing'
              }`
        }
        imagePositionClass="object-[78%_center]"
        actions={
          <button
            type="button"
            onClick={onOpenAuth}
            className="rounded-full bg-cream px-4 py-2 text-xs font-bold text-ink shadow transition hover:bg-peach"
          >
            {isVerified ? 'Manage Account' : 'Sign In / Verify'}
          </button>
        }
        stats={[
          { value: mentorPoints, label: 'Points' },
          { value: `${user.aictePointsEarned}/100`, label: 'AICTE' },
          { value: `${avgReadiness}%`, label: 'Readiness' },
        ]}
      />

      {/* 3 Elevated Floating Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-3xl border border-white/80 bg-cream p-5 shadow-card transition duration-200 hover:-translate-y-1 hover:shadow-cardHover">
          <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-pastel-mintBg text-pastel-mint">
            <GraduationCap className="h-4 w-4" />
          </div>
          <div className="text-xs font-semibold text-ink-muted">
            Mentorship Sessions Attended
          </div>
          <div className="mt-1 font-display text-2xl font-extrabold text-ink">
            {user.sessionsAttended} Sessions
          </div>
          <div className="mt-1 text-[11px] font-semibold text-pastel-mint">
            {user.sessionsAttended > 0
              ? `Active learner · ${mentorSessionsCount} hosted total`
              : `Book your first session · ${mentorSessionsCount} hosted total`}
          </div>
        </div>

        <div className="rounded-3xl border border-white/80 bg-cream p-5 shadow-card transition duration-200 hover:-translate-y-1 hover:shadow-cardHover">
          <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-pastel-coralBg text-pastel-coral">
            <CheckCircle2 className="h-4 w-4" />
          </div>
          <div className="text-xs font-semibold text-ink-muted">
            AICTE Activity Points Earned
          </div>
          <div className="mt-1 font-display text-2xl font-extrabold text-ink">
            {user.aictePointsEarned} / {appConfig.aicteTargetPoints} Pts
          </div>
          <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-peach-soft">
            <div
              className="h-full rounded-full bg-ink transition-all duration-500"
              style={{ width: `${aictePct}%` }}
            />
          </div>
          <div className="mt-1.5 text-[11px] font-medium text-ink-muted">
            {aictePct}% complete toward VTU requirement
          </div>
        </div>

        <div className="rounded-3xl border border-white/80 bg-cream p-5 shadow-card transition duration-200 hover:-translate-y-1 hover:shadow-cardHover">
          <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-pastel-lavenderBg text-pastel-lavender">
            <BookOpen className="h-4 w-4" />
          </div>
          <div className="text-xs font-semibold text-ink-muted">
            Wiki Questions &amp; Answers
          </div>
          <div className="mt-1 font-display text-2xl font-extrabold text-ink">
            {user.wikiContributions} Contributions
          </div>
          <div className="mt-1 text-[11px] font-semibold text-pastel-lavender">
            {user.wikiGuidesCreated} converted to Wiki Guides
          </div>
        </div>
      </div>

      {/* Subject-Wise Readiness Tracker */}
      <div className="rounded-3xl border border-white/80 bg-cream p-6 shadow-card">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-bold text-ink">
              Subject-Wise Readiness Tracker (3rd Sem VTU)
            </h3>
            <p className="mt-0.5 text-xs text-ink-muted">
              Average readiness across core subjects:{' '}
              <strong className="text-ink">{avgReadiness}%</strong>
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSelectTab('mentors')}
            className="rounded-full border border-peach-border bg-peach-soft px-3.5 py-1.5 text-xs font-semibold text-ink transition hover:bg-ink hover:text-cream"
          >
            Find a Mentor →
          </button>
        </div>

        <div className="space-y-3.5">
          {SUBJECT_READINESS.map((subject) => (
            <div
              key={subject.code}
              className="rounded-2xl border border-peach-border bg-cream-pure p-4 transition hover:border-ink/20"
            >
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-ink">{subject.name}</span>
                <span className="inline-flex items-center gap-1.5 font-bold text-ink">
                  <span>{subject.percent}% Ready</span>
                  {subject.note && (
                    <span className="rounded-full bg-pastel-amberBg px-2 py-0.5 text-[10px] font-semibold text-pastel-amber">
                      {subject.note}
                    </span>
                  )}
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-peach-soft">
                <div
                  className="h-full rounded-full bg-ink transition-all duration-500"
                  style={{ width: `${subject.percent}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
