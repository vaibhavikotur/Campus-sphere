import { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  ChevronDown,
  ChevronUp,
  GraduationCap,
  Sparkles,
} from 'lucide-react';
import {
  FORECAST_MONTHS,
  FORECAST_ROWS,
  WEEKLY_ACTIVITY_BARS,
  WEEKLY_ACTIVITY_TOTALS,
} from '../../data/sampleData';
import type {
  AlumniPost,
  CalendarReminder,
  Mentor,
  NavTab,
  NewsItem,
} from '../../types/campus';
import { CalendarPanel } from '../CalendarPanel';
import {
  BooksIllustration,
  EventsIllustration,
  MentorsIllustration,
  WikiIllustration,
} from '../HomeIllustrations';

interface OverviewViewProps {
  isVerified: boolean;
  userName: string;
  resourceCount: number;
  mentorCount: number;
  alumniCount: number;
  wikiCount: number;
  newsCount: number;
  mentorsPreview: Mentor[];
  alumniPosts: AlumniPost[];
  newsItems: NewsItem[];
  reminders: CalendarReminder[];
  selectedDate: string;
  onSelectDate: (iso: string) => void;
  onSelectTab: (tab: NavTab) => void;
  onRequestSession: (mentor: Mentor) => void;
}

function getBubbleSizeClass(value: number): string {
  if (value >= 100) return 'h-12 w-12 text-xs font-extrabold';
  if (value >= 60) return 'h-11 w-11 text-[11px] font-bold';
  if (value >= 45) return 'h-10 w-10 text-[11px] font-bold';
  if (value >= 30) return 'h-9 w-9 text-[10px] font-bold';
  return 'h-8 w-8 text-[10px] font-bold';
}

export function OverviewView({
  isVerified,
  userName,
  resourceCount,
  mentorCount,
  alumniCount,
  wikiCount,
  newsCount,
  mentorsPreview,
  alumniPosts,
  newsItems,
  reminders,
  selectedDate,
  onSelectDate,
  onSelectTab,
  onRequestSession,
}: OverviewViewProps) {
  const [showInsights, setShowInsights] = useState(false);
  const firstName = userName.trim().split(/\s+/)[0] || 'there';

  const featuredAlumniPost = alumniPosts[0];
  const featuredNews = newsItems[0];

  const heroCards = [
    {
      tab: 'resources' as NavTab,
      title: 'Borrow Books',
      subtitle: 'Textbooks, lab kits & notes',
      cta: 'Browse all',
      badge: `${resourceCount} items`,
      badgeClass: 'bg-pastel-coralBg text-pastel-coral',
      accentRing: 'hover:border-pastel-coral/35',
      glowBg: 'bg-pastel-coralBg/80',
      illustration: <BooksIllustration />,
    },
    {
      tab: 'mentors' as NavTab,
      title: 'Ask a Senior',
      subtitle: '1-on-1 peer mentorship',
      cta: 'Find mentors',
      badge: `${mentorCount} mentors`,
      badgeClass: 'bg-pastel-mintBg text-pastel-mint',
      accentRing: 'hover:border-pastel-mint/35',
      glowBg: 'bg-pastel-mintBg/80',
      illustration: <MentorsIllustration />,
    },
    {
      tab: 'wiki' as NavTab,
      title: 'Campus Q&A',
      subtitle: 'Lab guides & course answers',
      cta: 'View questions',
      badge: `${wikiCount} threads`,
      badgeClass: 'bg-pastel-amberBg text-pastel-amber',
      accentRing: 'hover:border-pastel-amber/35',
      glowBg: 'bg-pastel-amberBg/80',
      illustration: <WikiIllustration />,
    },
    {
      tab: 'news' as NavTab,
      title: 'Upcoming Events',
      subtitle: 'Workshops & AICTE activities',
      cta: 'Explore events',
      badge: `${newsCount} events`,
      badgeClass: 'bg-pastel-lavenderBg text-pastel-lavender',
      accentRing: 'hover:border-pastel-lavender/35',
      glowBg: 'bg-pastel-lavenderBg/80',
      illustration: <EventsIllustration />,
    },
  ];

  return (
    <section className="space-y-6">
      {/* BMSIT&M Campus Photo Banner — crisp HD with continuous smooth drift */}
      <div className="animate-fade-up relative overflow-hidden rounded-[28px] border border-white/60 bg-ink shadow-floating">
        <img
          src="/bmsit-campus.jpg"
          alt="BMSIT&M main campus entrance"
          className="animate-ken-burns pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
          style={{
            filter: 'contrast(1.04) saturate(1.06)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(95deg, rgba(22, 35, 59, 0.90) 0%, rgba(22, 35, 59, 0.68) 52%, rgba(22, 35, 59, 0.30) 100%)',
          }}
        />

        <div className="relative z-10 flex flex-col justify-between gap-5 p-6 sm:p-7 lg:flex-row lg:items-end">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[10.5px] font-semibold uppercase tracking-wider text-peach backdrop-blur-md">
              <GraduationCap className="h-3.5 w-3.5" />
              BMSIT&amp;M · Bengaluru · Odd Sem 2026–27
            </span>
            <h1 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-white drop-shadow sm:text-3xl">
              {isVerified ? `Welcome back, ${firstName}!` : 'Hi, welcome back!'}
            </h1>
            <p className="mt-1.5 text-sm text-white/85">
              What do you need today? Jump straight into resources, mentors, alumni
              referrals, or campus events.
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onSelectTab('mentors')}
                className="inline-flex items-center gap-1.5 rounded-full bg-cream px-4 py-2 text-xs font-bold text-ink shadow-md transition hover:bg-peach"
              >
                <span>Book a Mentor</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onSelectTab('alumni')}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/15 px-4 py-2 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-white/25"
              >
                <Briefcase className="h-3.5 w-3.5" />
                <span>Alumni Network ({alumniCount})</span>
              </button>
            </div>
          </div>

          {/* Mini glass stats on the right side of the banner */}
          <div className="grid grid-cols-3 gap-2.5 lg:w-[290px] lg:shrink-0">
            <div className="rounded-2xl border border-white/20 bg-ink/45 px-3 py-2.5 text-center backdrop-blur-md">
              <div className="font-display text-lg font-extrabold text-peach">
                {resourceCount}
              </div>
              <div className="text-[10px] font-medium text-white/80">Resources</div>
            </div>
            <div className="rounded-2xl border border-white/20 bg-ink/45 px-3 py-2.5 text-center backdrop-blur-md">
              <div className="font-display text-lg font-extrabold text-peach">
                {mentorCount}
              </div>
              <div className="text-[10px] font-medium text-white/80">Mentors</div>
            </div>
            <div className="rounded-2xl border border-white/20 bg-ink/45 px-3 py-2.5 text-center backdrop-blur-md">
              <div className="font-display text-lg font-extrabold text-peach">
                {alumniCount}
              </div>
              <div className="text-[10px] font-medium text-white/80">Alumni</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Grid: Left 2x2 Cards + Campus Pulse | Right Calendar */}
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[1fr_308px]">
        <div className="space-y-6">
          {/* 2x2 Pastel-Illustrated Quick Access Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {heroCards.map((card) => (
              <button
                key={card.tab}
                type="button"
                onClick={() => onSelectTab(card.tab)}
                className={`group relative flex flex-col items-start overflow-hidden rounded-3xl border border-white/80 bg-cream p-5 text-left shadow-card transition duration-200 hover:-translate-y-1 hover:shadow-cardHover sm:p-6 ${card.accentRing}`}
              >
                {/* Soft pastel ambient corner accent */}
                <div
                  className={`pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full blur-2xl ${card.glowBg}`}
                />

                <div className="relative mb-4 flex w-full items-start justify-between gap-2">
                  <div className="transition-transform duration-200 group-hover:scale-105">
                    {card.illustration}
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-bold ${card.badgeClass}`}
                  >
                    {card.badge}
                  </span>
                </div>

                <h2 className="relative font-display text-[18px] font-bold tracking-tight text-ink">
                  {card.title}
                </h2>
                <p className="relative mt-0.5 text-[13px] text-ink-muted">
                  {card.subtitle}
                </p>
                <span className="relative mt-4 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-ink-soft transition group-hover:text-ink">
                  {card.cta}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </button>
            ))}
          </div>

          {/* Live Campus Pulse Highlights (Alumni Referral + Featured Campus Event) */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {featuredAlumniPost && (
              <button
                type="button"
                onClick={() => onSelectTab('alumni')}
                className="group flex flex-col justify-between rounded-3xl border border-peach-border bg-cream p-5 text-left shadow-card transition hover:-translate-y-0.5 hover:border-pastel-lavender/40"
              >
                <div>
                  <div className="mb-2.5 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-pastel-lavenderBg px-2.5 py-0.5 text-[10px] font-bold text-pastel-lavender">
                      <Briefcase className="h-3 w-3" />
                      {featuredAlumniPost.type}
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-ink-muted transition group-hover:text-ink" />
                  </div>
                  <h3 className="font-display text-sm font-bold leading-snug text-ink">
                    {featuredAlumniPost.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs text-ink-muted">
                    {featuredAlumniPost.company} · {featuredAlumniPost.dateOrDeadline}
                  </p>
                </div>
                <div className="mt-3 text-[11px] font-semibold text-pastel-lavender">
                  Shared by {featuredAlumniPost.authorName} → Open Alumni Hub
                </div>
              </button>
            )}

            {featuredNews && (
              <button
                type="button"
                onClick={() => onSelectTab('news')}
                className="group flex flex-col justify-between rounded-3xl border border-peach-border bg-cream p-5 text-left shadow-card transition hover:-translate-y-0.5 hover:border-pastel-mint/40"
              >
                <div>
                  <div className="mb-2.5 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-pastel-mintBg px-2.5 py-0.5 text-[10px] font-bold text-pastel-mint">
                      <Sparkles className="h-3 w-3" />
                      {featuredNews.badge}
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-ink-muted transition group-hover:text-ink" />
                  </div>
                  <h3 className="font-display text-sm font-bold leading-snug text-ink">
                    {featuredNews.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs text-ink-muted">
                    {featuredNews.date} · {featuredNews.venue}
                  </p>
                </div>
                <div className="mt-3 text-[11px] font-semibold text-pastel-mint">
                  {featuredNews.organizer} → Explore Events
                </div>
              </button>
            )}
          </div>

          {/* Toggle for Detailed Analytics & Top Seniors */}
          <div>
            <button
              type="button"
              onClick={() => setShowInsights((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-full border border-peach-border bg-cream px-4 py-2 text-xs font-semibold text-ink-soft shadow-card transition hover:border-ink/25 hover:text-ink"
            >
              <span>
                {showInsights
                  ? 'Hide circulation forecast & top seniors'
                  : 'View circulation forecast & top seniors'}
              </span>
              {showInsights ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>

        {/* Right Monthly Calendar & Selected Day Events */}
        <CalendarPanel
          reminders={reminders}
          selectedDate={selectedDate}
          onSelectDate={onSelectDate}
        />
      </div>

      {/* Expandable Insights & Quick Senior Booking */}
      {showInsights && (
        <div className="space-y-6 border-t border-peach-border pt-6">
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
            {/* 6-Month Circulation Outlook */}
            <div className="rounded-3xl border border-peach-border bg-cream p-5 shadow-card sm:p-6 xl:col-span-8">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-base font-bold text-ink">
                    Campus circulation outlook (6-Month Forecast)
                  </h3>
                  <p className="text-xs text-ink-muted">
                    Larger bubble = higher projected student demand
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium text-ink-soft">
                  <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-pastel-coral" />
                    Resources
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-pastel-mint" />
                    Mentors
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-pastel-lavender" />
                    Wiki
                  </span>
                </div>
              </div>

              <div className="overflow-x-auto">
                <div className="min-w-[460px]">
                  <div className="grid grid-cols-7 border-b border-peach-border pb-2.5 text-center text-[11px] font-semibold text-ink-muted">
                    <div className="text-left text-[10px] uppercase tracking-wider">
                      Sector
                    </div>
                    {FORECAST_MONTHS.map((m) => (
                      <div key={m.label}>
                        {m.label}
                        <span className="block text-[9px] font-normal">
                          {m.sub}
                        </span>
                      </div>
                    ))}
                  </div>
                  {FORECAST_ROWS.map((row, idx) => {
                    const color =
                      idx === 0
                        ? 'bg-pastel-coralBg text-pastel-coral border border-pastel-coral/30'
                        : idx === 1
                          ? 'bg-pastel-mintBg text-pastel-mint border border-pastel-mint/30'
                          : 'bg-pastel-lavenderBg text-pastel-lavender border border-pastel-lavender/30';
                    return (
                      <div
                        key={row.id}
                        className={`grid grid-cols-7 items-center py-3 ${
                          idx < FORECAST_ROWS.length - 1
                            ? 'border-b border-peach-border/60'
                            : ''
                        }`}
                      >
                        <div className="text-xs font-bold text-ink">
                          {row.sector}
                        </div>
                        {row.bubbles.map((bubble) => (
                          <div
                            key={bubble.month}
                            className="flex justify-center"
                          >
                            <button
                              type="button"
                              onClick={() => onSelectTab(row.tab)}
                              className={`bubble-float flex items-center justify-center rounded-full ${color} ${getBubbleSizeClass(
                                bubble.value
                              )}`}
                            >
                              {bubble.value}
                            </button>
                          </div>
                        ))}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Weekly Peer Activity */}
            <div className="flex flex-col justify-between rounded-3xl border border-peach-border bg-cream p-5 shadow-card xl:col-span-4">
              <div>
                <div className="mb-1 flex items-center justify-between">
                  <h3 className="font-display text-sm font-bold text-ink">
                    Weekly peer activity
                  </h3>
                  <button
                    type="button"
                    onClick={() => onSelectTab('wiki')}
                    className="flex h-7 w-7 items-center justify-center rounded-full bg-peach-soft text-ink hover:bg-ink hover:text-cream"
                    aria-label="Open Wiki"
                  >
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="mb-5 text-[11px] text-ink-muted">
                  {WEEKLY_ACTIVITY_TOTALS.dateRange}
                </p>

                <div className="grid h-32 grid-cols-7 items-end gap-2">
                  {WEEKLY_ACTIVITY_BARS.map((bar) => (
                    <div
                      key={`${bar.day}-${bar.month}`}
                      className="flex h-full flex-col items-center justify-end gap-1.5"
                    >
                      <div
                        className={`w-3.5 rounded-full ${
                          bar.active ? 'bg-ink' : 'bg-[#EAD4C2]'
                        }`}
                        style={{ height: `${bar.heightPct}%` }}
                      />
                      <span className="text-[10px] text-ink-muted">
                        {bar.day}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-peach-border pt-3 text-xs">
                <div>
                  <div className="text-ink-muted">Questions</div>
                  <div className="font-display text-base font-bold text-ink">
                    {WEEKLY_ACTIVITY_TOTALS.questions}
                  </div>
                </div>
                <div>
                  <div className="text-ink-muted">Wiki Guides</div>
                  <div className="font-display text-base font-bold text-ink">
                    {WEEKLY_ACTIVITY_TOTALS.wikiGuides}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Top Seniors Preview */}
          <div className="rounded-3xl border border-peach-border bg-cream p-5 shadow-card sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-ink">
                Top Senior Mentors
              </h3>
              <button
                type="button"
                onClick={() => onSelectTab('mentors')}
                className="text-xs font-semibold text-ink-soft hover:text-ink"
              >
                View all →
              </button>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {mentorsPreview.map((mentor) => (
                <div
                  key={mentor.id}
                  className="flex flex-col justify-between rounded-2xl border border-peach-border bg-cream-sidebar p-4"
                >
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <span className="rounded-full bg-pastel-mintBg px-2.5 py-0.5 text-[10px] font-bold text-pastel-mint">
                        ✓ {mentor.branch}
                      </span>
                      <span className="text-xs font-bold text-pastel-amber">
                        ★ {mentor.rating.toFixed(1)}
                      </span>
                    </div>
                    <h4 className="font-display text-sm font-bold text-ink">
                      {mentor.name}
                    </h4>
                    <p className="text-[11px] text-ink-muted">{mentor.year}</p>
                    <p className="mt-2 text-xs text-ink-soft">
                      {mentor.subjects.join(' · ')}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRequestSession(mentor)}
                    className="mt-4 w-full rounded-xl bg-ink py-2 text-xs font-semibold text-cream transition hover:bg-ink-hover"
                  >
                    Request Session
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
