import { useEffect, useRef, useState } from 'react';
import { Bell, Check, Menu, Plus, Search, X } from 'lucide-react';
import type { NavTab, PendingItem, StudentNotification } from '../types/campus';

interface TopBarProps {
  globalSearch: string;
  onSearchChange: (value: string) => void;
  isVerified: boolean;
  userUsn: string;
  onOpenAuth: () => void;
  onOpenNew: () => void;
  onOpenMobileNav: () => void;
  notifications: StudentNotification[];
  pendingItems: PendingItem[];
  onCompletePending: (id: number) => void;
  onSelectTab: (tab: NavTab) => void;
}

export function TopBar({
  globalSearch,
  onSearchChange,
  isVerified,
  userUsn,
  onOpenAuth,
  onOpenNew,
  onOpenMobileNav,
  notifications,
  pendingItems,
  onCompletePending,
  onSelectTab,
}: TopBarProps) {
  const [bellOpen, setBellOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!bellOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        setBellOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setBellOpen(false);
    };
    window.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      window.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [bellOpen]);

  const totalAlerts = notifications.length + pendingItems.length;

  return (
    <header className="sticky top-4 z-20 mx-3 mt-4 flex items-center justify-between gap-3 rounded-2xl border border-white/90 bg-white/80 px-4 py-2.5 shadow-floating backdrop-blur-xl sm:mx-6 sm:px-5">
      <div className="flex flex-1 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileNav}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-peach-border bg-cream text-ink hover:bg-peach-soft md:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-4 w-4" />
        </button>

        <div className="relative w-full max-w-[380px]">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
          <input
            type="text"
            value={globalSearch}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search resources, mentors, events..."
            aria-label="Global search"
            className="w-full rounded-xl border border-peach-border bg-cream-pure py-2 pl-10 pr-8 text-[13px] text-ink placeholder:text-ink-subtle focus:border-ink/50 focus:outline-none"
          />
          {globalSearch && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-ink-subtle hover:bg-peach-soft hover:text-ink"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onOpenAuth}
          className={`hidden items-center gap-2 rounded-xl border px-3.5 py-2 text-[13px] font-semibold transition sm:inline-flex ${
            isVerified
              ? 'border-peach-border bg-peach-soft text-ink hover:border-ink/40'
              : 'border-ink/20 bg-cream-pure text-ink hover:border-ink/50 hover:bg-peach-soft'
          }`}
        >
          {isVerified ? (
            <>
              <span className="h-2 w-2 rounded-full bg-pastel-mint" />
              <span>{userUsn}</span>
            </>
          ) : (
            <span>Sign In</span>
          )}
        </button>

        <button
          type="button"
          onClick={onOpenNew}
          className="inline-flex items-center gap-1.5 rounded-xl bg-ink px-4 py-2 text-[13px] font-semibold text-cream shadow-sm transition hover:bg-ink-hover"
        >
          <Plus className="h-4 w-4" strokeWidth={2.5} />
          <span>New</span>
        </button>

        {/* Notification Bell & Popover */}
        <div className="relative" ref={popoverRef}>
          <button
            type="button"
            onClick={() => setBellOpen((prev) => !prev)}
            className="relative flex h-9 w-9 items-center justify-center rounded-xl text-ink-soft transition hover:bg-peach-soft hover:text-ink"
            aria-label="Notifications and pending items"
            aria-expanded={bellOpen}
          >
            <Bell className="h-[18px] w-[18px]" strokeWidth={1.9} />
            {totalAlerts > 0 && (
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-pastel-coral ring-2 ring-cream" />
            )}
          </button>

          {bellOpen && (
            <div className="absolute right-0 mt-2 w-[320px] max-w-[90vw] rounded-2xl border border-peach-border bg-cream p-4 shadow-modal">
              <div className="mb-3 flex items-center justify-between">
                <span className="font-display text-sm font-bold text-ink">
                  Activity & Alerts
                </span>
                <span className="rounded-full bg-peach-soft px-2 py-0.5 text-[10px] font-bold text-ink-soft">
                  {pendingItems.length} pending
                </span>
              </div>

              {pendingItems.length > 0 && (
                <div className="mb-3">
                  <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-ink-muted">
                    Pending Queue
                  </div>
                  <div className="space-y-1.5">
                    {pendingItems.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-peach-border bg-cream-pure px-3 py-2"
                      >
                        <div className="min-w-0">
                          <div className="truncate text-xs font-semibold text-ink">
                            {item.title}
                          </div>
                          <div className="truncate text-[10px] text-ink-muted">
                            {item.kind} · {item.sub}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onCompletePending(item.id)}
                          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-ink text-cream hover:bg-ink-hover"
                          title="Mark complete"
                          aria-label={`Mark ${item.title} complete`}
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-ink-muted">
                  Notifications
                </div>
                <div className="max-h-48 space-y-1.5 overflow-y-auto">
                  {notifications.map((notif) => (
                    <button
                      key={notif.id}
                      type="button"
                      onClick={() => {
                        setBellOpen(false);
                        onSelectTab('news');
                      }}
                      className="w-full rounded-xl bg-peach-soft/75 px-3 py-2 text-left transition hover:bg-peach-soft"
                    >
                      <div className="text-xs leading-snug text-ink">{notif.text}</div>
                      <div className="mt-0.5 text-[10px] font-medium text-ink-muted">
                        {notif.time} · View news
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
