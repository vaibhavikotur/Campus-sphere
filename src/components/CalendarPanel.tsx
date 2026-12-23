import { useMemo, useState } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from 'lucide-react';
import type { CalendarReminder } from '../types/campus';

interface CalendarPanelProps {
  reminders: CalendarReminder[];
  selectedDate: string;
  onSelectDate: (isoDate: string) => void;
}

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const SHORT_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const DAY_HEADERS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const TODAY_ISO = '2026-12-23';

function toIsoDate(year: number, monthIndex: number, day: number): string {
  const m = String(monthIndex + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

function formatReadableDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  return `${SHORT_MONTHS[m - 1]} ${d}`;
}

function getDotClass(color?: 'coral' | 'mint' | 'amber'): string {
  if (color === 'coral') return 'bg-[#E28A73]';
  if (color === 'mint') return 'bg-[#6DB4A0]';
  return 'bg-[#E5B85B]';
}

export function CalendarPanel({
  reminders,
  selectedDate,
  onSelectDate,
}: CalendarPanelProps) {
  const [viewYear, setViewYear] = useState(2026);
  const [viewMonth, setViewMonth] = useState(11); // December (0-indexed)
  const [showOtherDates, setShowOtherDates] = useState(false);

  const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const dotsByDate = useMemo(() => {
    const map = new Map<string, Array<'coral' | 'mint' | 'amber'>>();
    for (const rem of reminders) {
      if (!rem.isoDate) continue;
      const list = map.get(rem.isoDate) ?? [];
      list.push(rem.dotColor ?? 'amber');
      map.set(rem.isoDate, list.slice(0, 3));
    }
    return map;
  }, [reminders]);

  const selectedEvents = useMemo(
    () => reminders.filter((r) => r.isoDate === selectedDate),
    [reminders, selectedDate]
  );

  const otherEvents = useMemo(
    () =>
      reminders
        .filter((r) => r.isoDate && r.isoDate !== selectedDate)
        .sort((a, b) => (a.isoDate ?? '').localeCompare(b.isoDate ?? ''))
        .slice(0, 5),
    [reminders, selectedDate]
  );

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const goToday = () => {
    setViewYear(2026);
    setViewMonth(11);
    onSelectDate(TODAY_ISO);
  };

  const calendarCells: Array<number | null> = [];
  for (let i = 0; i < firstWeekday; i++) calendarCells.push(null);
  for (let d = 1; d <= daysInMonth; d++) calendarCells.push(d);

  return (
    <div className="space-y-4">
      {/* Interactive Monthly Calendar Card */}
      <div className="rounded-3xl border border-white/80 bg-cream p-5 shadow-card transition duration-300 hover:shadow-cardHover">
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 className="font-display text-[15px] font-bold text-ink">
            {MONTH_NAMES[viewMonth]} {viewYear}
          </h2>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={goPrevMonth}
              aria-label="Previous month"
              className="flex h-7 w-7 items-center justify-center rounded-lg text-ink-soft transition hover:bg-peach-soft hover:text-ink"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={goNextMonth}
              aria-label="Next month"
              className="flex h-7 w-7 items-center justify-center rounded-lg text-ink-soft transition hover:bg-peach-soft hover:text-ink"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={goToday}
              className="ml-1 rounded-lg border border-peach-border bg-cream-pure px-2.5 py-1 text-[11px] font-semibold text-ink transition hover:bg-peach-soft"
            >
              Today
            </button>
          </div>
        </div>

        <div className="mb-2 grid grid-cols-7 text-center text-[11px] font-medium text-ink-muted">
          {DAY_HEADERS.map((d) => (
            <div key={d} className="py-1">
              {d}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-y-1 text-center">
          {calendarCells.map((day, idx) => {
            if (day === null) {
              return <div key={`empty-${idx}`} className="h-9" />;
            }
            const iso = toIsoDate(viewYear, viewMonth, day);
            const isSelected = iso === selectedDate;
            const dots = dotsByDate.get(iso) ?? [];

            return (
              <button
                key={iso}
                type="button"
                onClick={() => onSelectDate(iso)}
                className="group flex flex-col items-center justify-center py-0.5 focus:outline-none"
                aria-label={`${MONTH_NAMES[viewMonth]} ${day}, ${viewYear}`}
                aria-pressed={isSelected}
              >
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-xl text-[13px] transition ${
                    isSelected
                      ? 'bg-ink font-bold text-cream shadow-sm'
                      : 'font-medium text-ink group-hover:bg-peach-soft'
                  }`}
                >
                  {day}
                </span>
                <span className="mt-0.5 flex h-1.5 items-center justify-center gap-0.5">
                  {!isSelected &&
                    dots.map((color, dotIdx) => (
                      <span
                        key={`${iso}-dot-${dotIdx}`}
                        className={`h-1.5 w-1.5 rounded-full ${getDotClass(color)}`}
                      />
                    ))}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Events on Selected Date Card */}
      <div className="rounded-3xl border border-peach-border bg-cream p-5 shadow-card">
        <h3 className="mb-3.5 font-display text-[15px] font-bold text-ink">
          Events on {formatReadableDate(selectedDate)}
        </h3>

        {selectedEvents.length === 0 ? (
          <div className="rounded-2xl bg-peach-soft/60 px-3.5 py-4 text-center text-xs text-ink-muted">
            No scheduled events on this day.
          </div>
        ) : (
          <div className="space-y-3">
            {selectedEvents.map((event) => (
              <div key={event.id} className="space-y-0.5">
                <div className="text-[13px] font-semibold text-ink">
                  {event.title}
                </div>
                <div className="text-xs text-ink-muted">{event.date}</div>
              </div>
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={() => setShowOtherDates((prev) => !prev)}
          className="mt-4 flex w-full items-center justify-center gap-1 pt-2 text-xs font-medium text-ink-muted transition hover:text-ink"
        >
          <span>{showOtherDates ? 'Hide other dates' : 'See other dates'}</span>
          {showOtherDates ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )}
        </button>

        {showOtherDates && (
          <div className="mt-3 space-y-2 border-t border-peach-border pt-3">
            {otherEvents.map((event) => (
              <button
                key={event.id}
                type="button"
                onClick={() => {
                  if (event.isoDate) onSelectDate(event.isoDate);
                }}
                className="flex w-full items-start justify-between gap-2 rounded-xl px-2 py-1.5 text-left transition hover:bg-peach-soft"
              >
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold text-ink">
                    {event.title}
                  </div>
                  <div className="truncate text-[11px] text-ink-muted">
                    {event.date}
                  </div>
                </div>
                {event.isoDate && (
                  <span className="shrink-0 rounded-full bg-peach-soft px-2 py-0.5 text-[10px] font-semibold text-ink-soft">
                    {formatReadableDate(event.isoDate)}
                  </span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
