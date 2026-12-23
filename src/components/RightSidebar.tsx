import { ArrowUpRight, Bell, Check, Plus } from 'lucide-react';
import { CALENDAR_WEEK_DAYS } from '../data/sampleData';
import type {
  CalendarReminder,
  NavTab,
  PendingItem,
  StudentNotification,
} from '../types/campus';

interface RightSidebarProps {
  pendingItems: PendingItem[];
  notifications: StudentNotification[];
  reminders: CalendarReminder[];
  onCompletePending: (id: number) => void;
  onSelectTab: (tab: NavTab) => void;
  onOpenQuickAdd: () => void;
}

export function RightSidebar({
  pendingItems,
  notifications,
  reminders,
  onCompletePending,
  onSelectTab,
  onOpenQuickAdd,
}: RightSidebarProps) {
  return (
    <aside className="flex w-full shrink-0 flex-col justify-between border-t border-peach-border bg-cream p-5 lg:sticky lg:top-0 lg:h-screen lg:w-[324px] lg:overflow-y-auto lg:border-l lg:border-t-0">
      <div className="space-y-6">
        {/* Week Strip */}
        <div>
          <div className="mb-3 flex items-center justify-between">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-peach-deep">
                Academic Year 2026–27
              </div>
              <div className="font-display text-sm font-bold text-ink">
                Activity & Calendar
              </div>
            </div>
            <span className="rounded-full border border-peach-border bg-peach-soft px-2.5 py-1 text-[11px] font-medium text-ink-soft">
              Odd Sem
            </span>
          </div>

          <div className="grid grid-cols-7 gap-1 rounded-2xl border border-peach-border bg-peach-soft p-2 text-center text-[10px]">
            {CALENDAR_WEEK_DAYS.map((item) => (
              <div
                key={item.date}
                className={`rounded-xl py-1.5 transition ${
                  item.active
                    ? 'bg-ink font-bold text-cream shadow-sm'
                    : 'text-ink-muted'
                }`}
              >
                <div>{item.day}</div>
                <div className={item.active ? 'font-bold text-cream' : 'font-semibold text-ink'}>
                  {item.date}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Pending Queue */}
        <div>
          <div className="mb-2.5 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-0.5 text-[11px] font-bold text-cream">
              Pending
              <span className="rounded-full bg-peach px-1.5 text-[10px] font-bold text-ink">
                {pendingItems.length}
              </span>
            </span>
            <span className="text-[10px] font-medium text-ink-muted">
              Sessions & Items
            </span>
          </div>

          {pendingItems.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-peach-border bg-peach-soft/60 p-4 text-center text-xs text-ink-muted">
              All caught up for now.
            </div>
          ) : (
            <div className="space-y-2">
              {pendingItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 rounded-2xl border border-peach-border bg-cream-pure p-3 shadow-card transition hover:border-ink/25"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-bold text-peach-deep">
                        {item.kind}
                      </span>
                      <span className="text-[10px] text-ink-subtle">
                        · {item.status}
                      </span>
                    </div>
                    <div className="mt-0.5 truncate text-xs font-semibold text-ink">
                      {item.title}
                    </div>
                    <div className="truncate text-[10px] text-ink-muted">
                      {item.sub}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onCompletePending(item.id)}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-ink text-cream transition hover:bg-ink-hover"
                    title="Mark as completed"
                    aria-label={`Mark ${item.title} as completed`}
                  >
                    <Check className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Notifications */}
        <div>
          <div className="mb-2.5 flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-bold text-ink">
              <span className="h-2 w-2 rounded-full bg-[#3730A3]" />
              Notifications
            </span>
            <span className="text-[10px] font-medium text-ink-muted">
              Peer & Campus
            </span>
          </div>
          <div className="space-y-2">
            {notifications.map((notif) => (
              <button
                key={notif.id}
                type="button"
                onClick={() => onSelectTab('news')}
                className="w-full rounded-2xl border border-peach-border bg-peach-soft/75 p-3 text-left transition hover:border-ink/25 hover:bg-peach-soft"
              >
                <div className="text-xs leading-snug text-ink">{notif.text}</div>
                <div className="mt-1 text-[10px] font-medium text-[#3730A3]">
                  {notif.time} · View in News
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Calendar Activity Reminders */}
        <div>
          <div className="mb-2.5 flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-bold text-ink">
              <span className="h-2 w-2 rounded-full bg-[#B45309]" />
              Calendar Reminders
            </span>
            <span className="text-[10px] font-medium text-ink-muted">
              {reminders.length} saved
            </span>
          </div>
          <div className="space-y-2">
            {reminders.map((rem) => (
              <div
                key={rem.id}
                className="flex items-center justify-between gap-2 rounded-2xl border border-peach-border bg-cream-pure p-3"
              >
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold text-ink">
                    {rem.title}
                  </div>
                  <div className="mt-0.5 text-[10px] font-medium text-[#92400E]">
                    {rem.date}
                  </div>
                </div>
                <Bell className="h-4 w-4 shrink-0 text-[#B45309]" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Actions */}
      <div className="mt-6 flex items-center gap-2.5 border-t border-peach-border pt-4">
        <button
          type="button"
          onClick={() => onSelectTab('personal')}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-full border border-ink bg-cream-pure px-4 py-2.5 text-xs font-semibold text-ink transition hover:bg-peach-soft"
        >
          <span>Personal Assessment</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={onOpenQuickAdd}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink text-cream shadow-md transition hover:bg-ink-hover"
          title="Quick Add"
          aria-label="Open quick action menu"
        >
          <Plus className="h-5 w-5" />
        </button>
      </div>
    </aside>
  );
}
