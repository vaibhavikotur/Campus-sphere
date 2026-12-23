import { Award, GraduationCap, User } from 'lucide-react';
import { REWARD_ACTIONS } from '../../data/sampleData';
import type { NavTab, RewardAction } from '../../types/campus';
import { getMentorTier } from '../../utils/campusHelpers';
import { PageHeroBanner } from '../PageHeroBanner';

interface RewardsViewProps {
  mentorPoints: number;
  mentorSessionsCount: number;
  mentorRating: number;
  onLogRewardAction: (action: RewardAction) => void;
  onSelectTab: (tab: NavTab) => void;
}

export function RewardsView({
  mentorPoints,
  mentorSessionsCount,
  mentorRating,
  onLogRewardAction,
  onSelectTab,
}: RewardsViewProps) {
  const tier = getMentorTier(mentorPoints);

  const tierClass =
    tier === 'Platinum'
      ? 'bg-ink text-cream'
      : tier === 'Gold'
        ? 'bg-pastel-amberBg text-pastel-amber'
        : 'bg-peach-soft text-ink-soft';

  return (
    <section className="space-y-5">
      <div className="inline-flex rounded-full border border-peach-border bg-cream p-1 shadow-sm">
        <button
          type="button"
          onClick={() => onSelectTab('rewards')}
          className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-1.5 text-xs font-semibold text-cream"
        >
          <Award className="h-3.5 w-3.5" />
          Mentor Rewards
        </button>
        <button
          type="button"
          onClick={() => onSelectTab('personal')}
          className="inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold text-ink-soft transition hover:text-ink"
        >
          <User className="h-3.5 w-3.5" />
          Personal Assessment
        </button>
      </div>

      {/* Seamless Blended 3D Rewards Banner */}
      <PageHeroBanner
        imageSrc="/banner-rewards.jpg"
        imageAlt="Student mentor holding a golden trophy with stars and badges"
        badge={`${tier} Mentor Tier`}
        badgeIcon={<Award className="h-3 w-3" />}
        title="Verified recognition for helping fellow students"
        description="Mentor sessions (1:1 & group workshops) are counted separately from contribution points earned via Wiki guides, answers, and training."
        imagePositionClass="object-[78%_center]"
        stats={[
          { value: mentorSessionsCount, label: 'Sessions' },
          { value: mentorPoints, label: 'Points' },
          { value: mentorRating.toFixed(1), label: 'Rating' },
        ]}
      />

      <div className="max-w-4xl rounded-3xl border border-peach-border bg-cream p-6 shadow-card sm:p-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl font-bold text-ink">Mentor Rewards</h2>
          <span className="rounded-full bg-pastel-mintBg px-3 py-1 text-xs font-bold text-pastel-mint">
            Verified Recognition
          </span>
        </div>

        <div className="mb-3 text-[11px] font-bold uppercase tracking-widest text-ink-muted">
          Active Mentor Profile
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-peach-border pb-6">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-ink text-cream">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div>
              <div className="font-display text-base font-bold text-ink">
                Verified Senior Mentor
              </div>
              <div className="text-xs text-ink-muted">
                Computer Science · BMSIT&M Peer Profile
              </div>
            </div>
          </div>
          <span className={`rounded-full px-3.5 py-1 text-xs font-bold ${tierClass}`}>
            {tier}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-4 border-b border-peach-border py-7">
          <div>
            <div className="font-display text-3xl font-bold text-ink">
              {mentorSessionsCount}
            </div>
            <div className="mt-1 text-xs font-semibold text-ink-soft">
              Mentor Sessions
            </div>
            <div className="text-[10px] text-ink-muted">1:1 & group only</div>
          </div>
          <div>
            <div className="font-display text-3xl font-bold text-ink">
              {mentorPoints}
            </div>
            <div className="mt-1 text-xs font-semibold text-ink-soft">
              Reward Points
            </div>
            <div className="text-[10px] text-ink-muted">All contributions</div>
          </div>
          <div>
            <div className="font-display text-3xl font-bold text-ink">
              {mentorRating.toFixed(1)}
            </div>
            <div className="mt-1 text-xs font-semibold text-ink-soft">Rating</div>
            <div className="text-[10px] text-ink-muted">Peer feedback</div>
          </div>
        </div>

        <div className="py-6">
          <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-sm font-bold text-ink">
              Reward structure (Click &ldquo;+ Log&rdquo; to test live updates)
            </h3>
            <span className="text-xs font-semibold text-ink-muted">Points</span>
          </div>
          <p className="mb-4 text-[11px] text-ink-muted">
            Mentor sessions are counted separately from reward points: only 1:1 and group
            sessions increment the Sessions total.
          </p>

          <div className="divide-y divide-peach-border text-sm">
            {REWARD_ACTIONS.map((action) => (
              <div
                key={action.id}
                className="flex items-center justify-between gap-3 py-3.5"
              >
                <div className="min-w-0">
                  <span className="font-medium text-ink">{action.label}</span>
                  <span
                    className={`ml-2 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      action.countsAsSession
                        ? 'bg-pastel-mintBg text-pastel-mint'
                        : 'bg-peach-soft text-ink-muted'
                    }`}
                  >
                    {action.countsAsSession ? '+1 session' : 'points only'}
                  </span>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onLogRewardAction(action)}
                    className="rounded-full bg-ink px-3 py-1 text-[11px] font-semibold text-cream transition hover:bg-ink-hover"
                  >
                    + Log
                  </button>
                  <span className="w-6 text-right font-bold text-ink">
                    {action.points}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-start gap-3 border-t border-peach-border pt-4">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-pastel-amberBg text-pastel-amber">
            <Award className="h-5 w-5" />
          </div>
          <div>
            <div className="font-display text-sm font-bold text-ink">
              Achievement unlocked
            </div>
            <div className="mt-0.5 text-sm font-medium text-ink-soft">
              Outstanding Mentor – Monthly Recognition
            </div>
            <div className="mt-0.5 text-xs text-ink-muted">
              Sample badge preview — final verification requires administrator review in
              Phase 2.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
