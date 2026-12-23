import { useState } from 'react';
import { BookOpen, HandHelping, Info, Search, X } from 'lucide-react';
import type { ResourceItem, ResourceMode, StudentNeed } from '../../types/campus';
import { PageHeroBanner } from '../PageHeroBanner';

interface ResourcesViewProps {
  resources: ResourceItem[];
  studentNeeds: StudentNeed[];
  globalSearch: string;
  onClaimResource: (resourceId: number) => void;
  onFulfillNeed: (needId: number) => void;
  onOpenAddResource: (defaultMode: ResourceMode) => void;
  onOpenRequestNeed: () => void;
}

const SECTION_CONFIGS: Array<{
  mode: ResourceMode;
  title: string;
  subtitle: string;
  badgeClass: string;
  dotClass: string;
  actionVerb: string;
  note?: string;
}> = [
  {
    mode: 'Borrow',
    title: 'Borrow (Free Peer Lending)',
    subtitle: 'Short-term free borrowing for exams, labs, and assessments',
    badgeClass: 'bg-pastel-coralBg text-pastel-coral',
    dotClass: 'bg-pastel-coral',
    actionVerb: 'Borrow',
  },
  {
    mode: 'Rent',
    title: 'Rent (Low-Cost Weekly Rentals)',
    subtitle: 'Affordable weekly rentals for Arduino kits, microcontrollers & project hardware',
    badgeClass: 'bg-pastel-amberBg text-pastel-amber',
    dotClass: 'bg-pastel-amber',
    actionVerb: 'Rent',
  },
  {
    mode: 'Sell',
    title: 'Sell (Student-to-Student Marketplace)',
    subtitle: 'Buy pre-owned calculators, textbooks, and drafters directly from seniors',
    badgeClass: 'bg-pastel-lavenderBg text-pastel-lavender',
    dotClass: 'bg-pastel-lavender',
    actionVerb: 'Buy',
    note: 'No online payments inside CampuSphere — buyers and sellers coordinate pickup and direct payment on campus.',
  },
  {
    mode: 'Donate',
    title: 'Donate (Free Giveaways & Notes)',
    subtitle: 'Zero-cost printed notes, lab records, and study material passed down by seniors',
    badgeClass: 'bg-pastel-mintBg text-pastel-mint',
    dotClass: 'bg-pastel-mint',
    actionVerb: 'Claim Free',
  },
];

export function ResourcesView({
  resources,
  studentNeeds,
  globalSearch,
  onClaimResource,
  onFulfillNeed,
  onOpenAddResource,
  onOpenRequestNeed,
}: ResourcesViewProps) {
  const [localSearch, setLocalSearch] = useState('');
  const [modeFilter, setModeFilter] = useState<'ALL' | ResourceMode>('ALL');

  const normGlobal = globalSearch.toLowerCase().trim();
  const normLocal = localSearch.toLowerCase().trim();

  const filtered = resources.filter((item) => {
    const text = `${item.title} ${item.category} ${item.owner} ${item.deposit}`.toLowerCase();
    return (
      (!normGlobal || text.includes(normGlobal)) &&
      (!normLocal || text.includes(normLocal))
    );
  });

  const visibleSections =
    modeFilter === 'ALL'
      ? SECTION_CONFIGS
      : SECTION_CONFIGS.filter((s) => s.mode === modeFilter);

  return (
    <section className="space-y-6">
      {/* Seamless Blended 3D Resource Hub Banner */}
      <PageHeroBanner
        imageSrc="/banner-resources.jpg"
        imageAlt="Students exchanging textbooks, calculator, and electronics kit"
        badge="Peer Resource Exchange"
        badgeIcon={<BookOpen className="h-3 w-3" />}
        title="Borrow, Rent, Sell or Donate right on campus"
        description="Swap textbooks, calculators, and lab kits with verified classmates. Direct campus handover only — no online payments required."
        actions={
          <>
            <button
              type="button"
              onClick={() => onOpenAddResource(modeFilter === 'ALL' ? 'Borrow' : modeFilter)}
              className="rounded-full bg-cream px-4 py-2 text-xs font-bold text-ink shadow transition hover:bg-peach"
            >
              + List Item
            </button>
            <button
              type="button"
              onClick={onOpenRequestNeed}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
            >
              <HandHelping className="h-3.5 w-3.5" />
              Request Need
            </button>
          </>
        }
        stats={[
          { value: resources.length, label: 'Listed' },
          { value: studentNeeds.length, label: 'Needs' },
        ]}
      />

      {/* Search & Filter Controls */}
      <div className="space-y-3 rounded-3xl border border-peach-border bg-cream p-4 shadow-card">
        <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
            <input
              type="text"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Search across Borrow, Rent, Sell & Donate items..."
              className="w-full rounded-xl border border-peach-border bg-cream-pure py-2.5 pl-10 pr-9 text-xs text-ink placeholder:text-ink-subtle focus:border-ink focus:outline-none"
            />
            {localSearch && (
              <button
                type="button"
                onClick={() => setLocalSearch('')}
                aria-label="Clear resource search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-ink-subtle hover:bg-peach-soft hover:text-ink"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          {(['ALL', 'Borrow', 'Rent', 'Sell', 'Donate'] as const).map((tab) => {
            const active = modeFilter === tab;
            const count =
              tab === 'ALL'
                ? filtered.length
                : filtered.filter((item) => item.mode === tab).length;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setModeFilter(tab)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-ink text-cream shadow-sm'
                    : 'border border-peach-border bg-peach-soft text-ink-soft hover:bg-peach-muted hover:text-ink'
                }`}
              >
                <span>{tab === 'ALL' ? 'All Sections' : tab}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none ${
                    active ? 'bg-peach text-ink' : 'bg-cream text-ink-soft'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Categorized Sections */}
      <div className="space-y-6">
        {visibleSections.map((sec) => {
          const items = filtered.filter((r) => r.mode === sec.mode);
          return (
            <div
              key={sec.mode}
              className="rounded-3xl border border-peach-border bg-cream p-5 shadow-card sm:p-6"
            >
              <div className="mb-4 flex flex-col justify-between gap-2 border-b border-peach-border pb-3 sm:flex-row sm:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`h-2.5 w-2.5 rounded-full ${sec.dotClass}`} />
                    <h2 className="font-display text-base font-bold text-ink sm:text-lg">
                      {sec.title}
                    </h2>
                    <span className="rounded-full border border-peach-border bg-peach-soft px-2.5 py-0.5 text-[11px] font-bold text-ink">
                      {items.length}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-ink-muted">{sec.subtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenAddResource(sec.mode)}
                  className="self-start rounded-full border border-ink/30 bg-peach-soft px-3.5 py-1.5 text-xs font-semibold text-ink transition hover:bg-ink hover:text-cream sm:self-auto"
                >
                  + Add to {sec.mode}
                </button>
              </div>

              {sec.note && (
                <div className="mb-4 flex items-start gap-2 rounded-2xl border border-pastel-lavender/20 bg-pastel-lavenderBg/75 px-3.5 py-2.5 text-[11px] font-medium text-pastel-lavender">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>{sec.note}</span>
                </div>
              )}

              {items.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-peach-border bg-peach-soft/50 py-6 text-center text-xs text-ink-muted">
                  No items currently listed under <strong>{sec.mode}</strong> for this filter.
                  Click &ldquo;+ Add to {sec.mode}&rdquo; to list one.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col justify-between rounded-2xl border border-peach-border bg-cream-pure p-4 transition hover:border-ink/30"
                    >
                      <div>
                        <div className="mb-2.5 flex items-center justify-between gap-2">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${sec.badgeClass}`}
                          >
                            {item.mode}
                          </span>
                          <span className="text-[11px] font-medium text-ink-muted">
                            {item.category} · {item.branch}
                          </span>
                        </div>
                        <h3 className="font-display text-sm font-bold leading-snug text-ink">
                          {item.title}
                        </h3>
                        <p className="mt-2 text-xs text-ink-muted">
                          Listed by: <span className="font-medium text-ink">{item.owner}</span>
                        </p>
                        <p className="mt-1 text-xs text-ink-soft">
                          Terms / Price:{' '}
                          <span className="font-semibold text-ink">{item.deposit}</span>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onClaimResource(item.id)}
                        disabled={item.status !== 'Available'}
                        className={`mt-4 w-full rounded-xl py-2.5 text-xs font-semibold transition ${
                          item.status === 'Available'
                            ? 'bg-ink text-cream hover:bg-ink-hover'
                            : 'cursor-not-allowed border border-peach-border bg-peach-soft text-ink-muted'
                        }`}
                      >
                        {item.status === 'Available'
                          ? `Request to ${sec.actionVerb}`
                          : '✓ Added to Pending Receive'}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Open Student Needs */}
      <div className="rounded-3xl border border-peach-border bg-cream p-5 shadow-card">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-sm font-bold text-ink">
            Open Student Resource Needs (Can you lend or sell these?)
          </h3>
          <span className="text-[11px] font-medium text-ink-muted">
            Fulfilling a need earns +8 points (points only)
          </span>
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {studentNeeds.map((need) => (
            <div
              key={need.id}
              className="flex items-center justify-between gap-3 rounded-2xl border border-peach-border bg-peach-soft/65 p-3.5"
            >
              <div className="min-w-0">
                <div className="text-xs font-bold text-ink">{need.item}</div>
                <div className="mt-0.5 text-[11px] text-ink-muted">
                  {need.requester} ·{' '}
                  <span className="font-semibold text-[#92400E]">{need.neededBy}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onFulfillNeed(need.id)}
                disabled={need.fulfilled}
                className={`shrink-0 rounded-xl px-3.5 py-2 text-[11px] font-semibold transition ${
                  need.fulfilled
                    ? 'cursor-default border border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46]'
                    : 'bg-ink text-cream hover:bg-ink-hover'
                }`}
              >
                {need.fulfilled ? '✓ Offered' : 'I Can Help'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
