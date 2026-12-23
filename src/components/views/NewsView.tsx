import { useState } from 'react';
import { Bell, Calendar, MapPin, Search, X } from 'lucide-react';
import type { NewsCategory, NewsItem } from '../../types/campus';

interface NewsViewProps {
  newsItems: NewsItem[];
  globalSearch: string;
  onSaveReminder: (title: string, date: string) => void;
  onOpenAddNews: (defaultCategory: NewsCategory) => void;
}

const NEWS_CATEGORIES: Array<{
  category: NewsCategory;
  title: string;
  subtitle: string;
  dotClass: string;
  badgeClass: string;
}> = [
  {
    category: 'AICTE Points',
    title: 'AICTE Activity Points Opportunities',
    subtitle:
      'Verified community, rural outreach & sustainability drives counting toward VTU 100-point requirement',
    dotClass: 'bg-pastel-mint',
    badgeClass: 'bg-pastel-mintBg text-pastel-mint',
  },
  {
    category: 'Main College Events',
    title: 'Main College Events & Official Circulars',
    subtitle:
      'Institute-wide fests like Kalarava 2026, VTU exam schedules & academic announcements',
    dotClass: 'bg-pastel-lavender',
    badgeClass: 'bg-pastel-lavenderBg text-pastel-lavender',
  },
  {
    category: 'Club Events',
    title: 'Technical & Cultural Club Events',
    subtitle:
      'Workshops, coding sprints & bootcamps hosted by OS Code Club, IEEE & student societies',
    dotClass: 'bg-pastel-amber',
    badgeClass: 'bg-pastel-amberBg text-pastel-amber',
  },
];

export function NewsView({
  newsItems,
  globalSearch,
  onSaveReminder,
  onOpenAddNews,
}: NewsViewProps) {
  const [localSearch, setLocalSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | NewsCategory>('ALL');

  const normGlobal = globalSearch.toLowerCase().trim();
  const normLocal = localSearch.toLowerCase().trim();

  const filtered = newsItems.filter((item) => {
    const text = `${item.title} ${item.description} ${item.category} ${item.organizer}`.toLowerCase();
    return (
      (!normGlobal || text.includes(normGlobal)) &&
      (!normLocal || text.includes(normLocal))
    );
  });

  const visibleCategories =
    categoryFilter === 'ALL'
      ? NEWS_CATEGORIES
      : NEWS_CATEGORIES.filter((c) => c.category === categoryFilter);

  return (
    <section className="space-y-6">
      {/* Spotlight Cards */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Magazine Cover Spotlight Card with continuous smooth drift */}
        <div className="animate-fade-up relative min-h-[280px] overflow-hidden rounded-[28px] border border-white/60 bg-ink shadow-floating lg:col-span-7">
          <img
            src="/bmsit-aerial.jpg"
            alt="Aerial view of BMSIT&M campus buildings and greenery"
            className="animate-ken-burns pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
            style={{
              filter: 'contrast(1.04) saturate(1.06)',
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(22,35,59,0.22) 0%, rgba(22,35,59,0.52) 45%, rgba(22,35,59,0.92) 100%)',
            }}
          />
          <div className="relative z-10 flex h-full flex-col justify-between p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-full bg-cream px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-ink shadow">
                Main Campus Spotlight
              </span>
              <span className="rounded-full border border-white/25 bg-ink/40 px-2.5 py-1 text-[10px] font-semibold text-peach backdrop-blur-sm">
                Dec 11 – Dec 13, 2026
              </span>
            </div>

            <div>
              <h2 className="font-display text-2xl font-extrabold leading-tight text-white drop-shadow sm:text-[26px]">
                Kalarava 2026 — Annual Cultural &amp; Tech Fest
              </h2>
              <p className="mt-2 max-w-xl text-xs leading-relaxed text-white/85">
                Inter-departmental music, dance, street play, UI/UX designathon, and
                hackathon tracks. Student volunteers earn verified VTU AICTE points.
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4">
                <span className="text-xs font-semibold text-peach">
                  Volunteer Quota: +15 AICTE Pts · Amphitheatre
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onSaveReminder(
                      'Kalarava 2026 Fest & Volunteer Auditions',
                      'Thu, 11 Dec · 9:30 AM'
                    )
                  }
                  className="rounded-full bg-cream px-4 py-2 text-xs font-bold text-ink shadow transition hover:bg-peach"
                >
                  + Add to Reminders
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-3xl border border-peach-border bg-cream p-6 shadow-card lg:col-span-5">
          <div>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-full bg-pastel-lavenderBg px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-pastel-lavender">
                VTU AICTE Points Tracker
              </span>
              <span className="text-xs font-bold text-ink">100 Pts Mandatory</span>
            </div>
            <h3 className="font-display text-lg font-bold text-ink">
              Rural Digital Literacy & Campus Sustainability Drive
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-ink-soft">
              Organized by BMSIT&M NSS & Dept. of CSE in Yelahanka govt. schools.
              Complete 2 weekend modules to earn{' '}
              <strong className="text-ink">20 AICTE Activity Points</strong> toward
              your VTU B.E. degree requirement.
            </p>
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-peach-border pt-4">
            <span className="text-xs font-bold text-pastel-amber">
              Thu, 24 Dec · 8:30 AM
            </span>
            <button
              type="button"
              onClick={() =>
                onSaveReminder(
                  'AICTE Points Drive: Rural Digital Literacy',
                  '8:30 AM · Main Gate'
                )
              }
              className="rounded-full bg-ink px-3.5 py-2 text-xs font-semibold text-cream transition hover:bg-ink-hover"
            >
              Save Reminder
            </button>
          </div>
        </div>
      </div>

      {/* Search & Category Filter */}
      <div className="space-y-3 rounded-3xl border border-peach-border bg-cream p-4 shadow-card">
        <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
            <input
              type="text"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Search announcements (Kalarava, AICTE points, OS Code Club, VTU exams)..."
              className="w-full rounded-xl border border-peach-border bg-cream-pure py-2.5 pl-10 pr-9 text-xs text-ink placeholder:text-ink-subtle focus:border-ink focus:outline-none"
            />
            {localSearch && (
              <button
                type="button"
                onClick={() => setLocalSearch('')}
                aria-label="Clear news search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-ink-subtle hover:bg-peach-soft hover:text-ink"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() =>
              onOpenAddNews(
                categoryFilter === 'ALL' ? 'AICTE Points' : categoryFilter
              )
            }
            className="shrink-0 rounded-xl bg-ink px-4 py-2.5 text-xs font-semibold text-cream transition hover:bg-ink-hover"
          >
            + Post Announcement
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          {(
            [
              'ALL',
              'AICTE Points',
              'Main College Events',
              'Club Events',
            ] as const
          ).map((cat) => {
            const active = categoryFilter === cat;
            const count =
              cat === 'ALL'
                ? filtered.length
                : filtered.filter((item) => item.category === cat).length;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-ink text-cream shadow-sm'
                    : 'border border-peach-border bg-peach-soft text-ink-soft hover:bg-peach-muted hover:text-ink'
                }`}
              >
                <span>{cat === 'ALL' ? 'All Categories' : cat}</span>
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
        {visibleCategories.map((sec) => {
          const items = filtered.filter((n) => n.category === sec.category);
          return (
            <div
              key={sec.category}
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
                  onClick={() => onOpenAddNews(sec.category)}
                  className="self-start rounded-full border border-ink/30 bg-peach-soft px-3.5 py-1.5 text-xs font-semibold text-ink transition hover:bg-ink hover:text-cream sm:self-auto"
                >
                  + Post to {sec.category}
                </button>
              </div>

              {items.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-peach-border bg-peach-soft/50 py-6 text-center text-xs text-ink-muted">
                  No announcements under <strong>{sec.category}</strong> for this filter.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {items.map((item) => (
                    <article
                      key={item.id}
                      className="flex flex-col justify-between rounded-2xl border border-peach-border bg-cream-pure p-4"
                    >
                      <div>
                        <div className="mb-2.5 flex items-center justify-between gap-2">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${sec.badgeClass}`}
                          >
                            {item.badge}
                          </span>
                          <span className="text-[11px] font-medium text-ink-muted">
                            {item.branch}
                          </span>
                        </div>
                        <h3 className="font-display text-sm font-bold leading-snug text-ink">
                          {item.title}
                        </h3>
                        <p className="mt-2 text-xs leading-relaxed text-ink-soft">
                          {item.description}
                        </p>
                        <div className="mt-3 space-y-1 border-t border-peach-border pt-2.5 text-[11px] text-ink-muted">
                          <div className="flex flex-wrap items-center gap-3">
                            <span className="inline-flex items-center gap-1 font-medium text-ink">
                              <Calendar className="h-3.5 w-3.5 text-peach-deep" />
                              {item.date}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3.5 w-3.5 text-ink-subtle" />
                              {item.venue}
                            </span>
                          </div>
                          <div>
                            Host:{' '}
                            <span className="font-medium text-ink">{item.organizer}</span>
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSaveReminder(item.title, item.date)}
                        className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-ink py-2 text-xs font-semibold text-cream transition hover:bg-ink-hover"
                      >
                        <Bell className="h-3.5 w-3.5" />
                        Save to Calendar Reminders
                      </button>
                    </article>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
