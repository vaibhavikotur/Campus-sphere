import {
  Award,
  BookOpen,
  Box,
  Briefcase,
  Home,
  LogIn,
  LogOut,
  Megaphone,
  MessageSquareText,
  User,
  Users,
  X,
} from 'lucide-react';
import type { NavTab } from '../types/campus';

interface LeftSidebarProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onOpenAuth: () => void;
  onSignOut: () => void;
  isVerified: boolean;
  userName: string;
  userRole?: 'student' | 'alumni';
  userInitials: string;
  resourceCount: number;
  mentorCount: number;
  alumniCount: number;
  wikiCount: number;
  newsCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  backendOnline: boolean;
}

export function LeftSidebar({
  currentTab,
  onSelectTab,
  onOpenAuth,
  onSignOut,
  isVerified,
  userName,
  userRole,
  userInitials,
  resourceCount,
  mentorCount,
  alumniCount,
  wikiCount,
  newsCount,
  mobileOpen,
  onCloseMobile,
  backendOnline,
}: LeftSidebarProps) {
  const navItems: Array<{
    tab: NavTab;
    label: string;
    icon: typeof Home;
    badge?: number;
  }> = [
    { tab: 'overview', label: 'Home', icon: Home },
    { tab: 'resources', label: 'Resources', icon: BookOpen, badge: resourceCount },
    { tab: 'mentors', label: 'Mentors', icon: Users, badge: mentorCount },
    { tab: 'alumni', label: 'Alumni', icon: Briefcase, badge: alumniCount },
    { tab: 'wiki', label: 'Wiki', icon: MessageSquareText, badge: wikiCount },
    { tab: 'news', label: 'News', icon: Megaphone, badge: newsCount },
    { tab: 'rewards', label: 'Rewards', icon: Award },
    { tab: 'personal', label: 'Profile', icon: User },
  ];

  const handleNavClick = (tab: NavTab) => {
    onSelectTab(tab);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-cream-sidebar/60 px-4 py-5">
      <div>
        {/* Brand */}
        <div className="mb-7 flex items-center justify-between px-1.5">
          <button
            type="button"
            onClick={() => handleNavClick('overview')}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-ink text-cream shadow-sm">
              <Box className="h-4 w-4" strokeWidth={2.4} />
            </div>
            <div className="leading-tight">
              <div className="font-display text-[16px] font-extrabold tracking-tight text-ink">
                CampuSphere
              </div>
              <div className="text-[9.5px] font-semibold uppercase tracking-wider text-peach-deep">
                BMSIT&amp;M Hub
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-ink-soft hover:bg-peach-soft md:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="space-y-1" aria-label="Primary navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = currentTab === item.tab;
            return (
              <button
                key={item.tab}
                type="button"
                onClick={() => handleNavClick(item.tab)}
                aria-current={active ? 'page' : undefined}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-[14px] transition ${
                  active
                    ? 'bg-peach-soft font-semibold text-ink'
                    : 'font-medium text-ink-soft hover:bg-peach-soft/60 hover:text-ink'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={`h-[18px] w-[18px] ${active ? 'text-ink' : 'text-ink-muted'}`}
                    strokeWidth={active ? 2.2 : 1.8}
                  />
                  <span>{item.label}</span>
                </span>
                {typeof item.badge === 'number' && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      active
                        ? 'bg-cream text-ink'
                        : 'bg-peach-soft/80 text-ink-muted'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Profile + Auth + Backend Status */}
      <div className="space-y-2 border-t border-peach-border pt-4">
        <div
          className="flex items-center gap-2 px-2 py-1 text-[11px] font-medium text-ink-muted"
          title={
            backendOnline
              ? 'Connected to local CampuSphere Express backend API'
              : 'Backend offline — running on in-memory sampleData.ts fallback'
          }
        >
          <span
            className={`h-2 w-2 rounded-full ${
              backendOnline ? 'bg-pastel-mint' : 'bg-pastel-amber'
            }`}
          />
          <span>{backendOnline ? 'API Connected' : 'Demo Fallback'}</span>
        </div>

        <button
          type="button"
          onClick={() => {
            onOpenAuth();
            onCloseMobile();
          }}
          className="flex w-full items-center gap-2.5 rounded-xl px-2 py-2 text-left transition hover:bg-peach-soft"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink text-xs font-bold text-cream">
            {isVerified ? userInitials : 'G'}
          </div>
          <div className="min-w-0">
            <div className="truncate text-[13px] font-semibold text-ink">
              {isVerified ? userInitials : 'Guest'}
            </div>
            <div className="truncate text-[10px] text-ink-muted">
              {isVerified
                ? `${userRole === 'alumni' ? 'Alumni · ' : ''}${userName}`
                : 'Browse mode'}
            </div>
          </div>
        </button>

        {isVerified ? (
          <button
            type="button"
            onClick={() => {
              onSignOut();
              onCloseMobile();
            }}
            className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] font-medium text-ink-soft transition hover:bg-peach-soft hover:text-ink"
          >
            <LogOut className="h-4 w-4 text-ink-muted" />
            <span>Sign Out</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              onOpenAuth();
              onCloseMobile();
            }}
            className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] font-medium text-ink-soft transition hover:bg-peach-soft hover:text-ink"
          >
            <LogIn className="h-4 w-4 text-ink-muted" />
            <span>Sign In</span>
          </button>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop floating left sidebar */}
      <aside className="sticky top-4 my-4 ml-4 hidden h-[calc(100vh-32px)] w-[216px] shrink-0 overflow-hidden rounded-[28px] border border-white/90 bg-white/80 shadow-floating backdrop-blur-xl md:block">
        {sidebarContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-ink/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 h-full w-[240px] max-w-[82vw] border-r border-peach-border bg-cream-sidebar shadow-modal">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
