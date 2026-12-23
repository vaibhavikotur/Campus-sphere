import {
  Award,
  BookOpen,
  LayoutGrid,
  LogIn,
  Newspaper,
  Package,
  User,
  Users,
} from 'lucide-react';
import type { NavTab } from '../types/campus';

interface LeftNavRailProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onOpenAuth: () => void;
  isVerified: boolean;
  mentorCount: number;
  resourceCount: number;
  wikiCount: number;
  newsCount: number;
  userInitials: string;
}

export function LeftNavRail({
  currentTab,
  onSelectTab,
  onOpenAuth,
  isVerified,
  mentorCount,
  resourceCount,
  wikiCount,
  newsCount,
  userInitials,
}: LeftNavRailProps) {
  const navItems: Array<{
    tab: NavTab;
    label: string;
    title: string;
    icon: typeof LayoutGrid;
    badge?: number;
    badgeClass?: string;
  }> = [
    {
      tab: 'overview',
      label: 'Overview',
      title: '1. Campus Overview',
      icon: LayoutGrid,
    },
    {
      tab: 'resources',
      label: 'Resources',
      title: '2. Resource Hub (Borrow / Rent / Sell / Donate)',
      icon: Package,
      badge: resourceCount,
      badgeClass: 'bg-peach-deep text-white',
    },
    {
      tab: 'mentors',
      label: 'Mentors',
      title: '3. Peer Mentorship & Workshops',
      icon: Users,
      badge: mentorCount,
      badgeClass: 'bg-peach-deep text-white',
    },
    {
      tab: 'wiki',
      label: 'Wiki',
      title: '4. Campus Wiki & Q&A',
      icon: BookOpen,
      badge: wikiCount,
      badgeClass: 'bg-peach-deep text-white',
    },
    {
      tab: 'news',
      label: 'News',
      title: '5. Campus News & Announcements',
      icon: Newspaper,
      badge: newsCount,
      badgeClass: 'bg-[#B45309] text-white',
    },
    {
      tab: 'rewards',
      label: 'Rewards',
      title: '6. Mentor Rewards',
      icon: Award,
    },
    {
      tab: 'personal',
      label: 'Profile',
      title: '7. Personal Assessment & Profile',
      icon: User,
    },
  ];

  return (
    <aside className="sticky top-0 z-30 flex w-full shrink-0 items-center justify-between gap-2 border-b border-peach-border bg-cream px-3 py-2.5 lg:h-screen lg:w-[88px] lg:flex-col lg:border-b-0 lg:border-r lg:px-2 lg:py-5">
      <button
        type="button"
        onClick={() => onSelectTab('overview')}
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ink font-display text-lg font-extrabold tracking-tighter text-cream shadow-sm transition hover:bg-ink-hover"
        title="CampuSphere Home"
        aria-label="CampuSphere Home"
      >
        //
      </button>

      <nav
        className="flex items-center gap-1 overflow-x-auto py-0.5 lg:flex-col lg:gap-1.5 lg:overflow-visible"
        aria-label="Primary navigation"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = currentTab === item.tab;
          return (
            <button
              key={item.tab}
              type="button"
              onClick={() => onSelectTab(item.tab)}
              title={item.title}
              aria-current={active ? 'page' : undefined}
              className={`group relative flex shrink-0 flex-col items-center justify-center gap-0.5 rounded-2xl px-2.5 py-1.5 transition lg:h-[52px] lg:w-[68px] lg:px-0 lg:py-0 ${
                active
                  ? 'bg-ink text-cream shadow-sm'
                  : 'text-ink-soft hover:bg-peach-soft hover:text-ink'
              }`}
            >
              <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
              <span className="text-[9px] font-semibold leading-none tracking-tight">
                {item.label}
              </span>
              {typeof item.badge === 'number' && (
                <span
                  className={`absolute -right-0.5 -top-0.5 rounded-full px-1.5 py-[1px] text-[9px] font-bold leading-tight shadow-sm lg:right-0.5 lg:top-0.5 ${
                    active ? 'bg-peach text-ink' : item.badgeClass ?? 'bg-ink text-cream'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <button
        type="button"
        onClick={onOpenAuth}
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-display text-xs font-bold shadow-sm transition hover:scale-105 ${
          isVerified
            ? 'bg-ink text-cream hover:bg-ink-hover'
            : 'border-2 border-dashed border-ink/50 bg-peach-soft text-ink hover:border-ink hover:bg-peach-muted'
        }`}
        title={
          isVerified
            ? 'Verified Student Profile (Click to edit or sign out)'
            : 'Guest Mode — Click to Verify Institutional USN'
        }
        aria-label={isVerified ? 'Open verified student profile' : 'Verify student USN'}
      >
        {isVerified ? userInitials : <LogIn className="h-4 w-4" />}
      </button>
    </aside>
  );
}
