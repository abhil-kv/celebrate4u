'use client';

// AddToCalendar — generates a .ics download and a Google Calendar deep-link.
// Pure client component; no server round-trip needed.

import { useCallback } from 'react';
import { useInviteLocale } from './InviteLocaleProvider';

export interface CalendarEvent {
  title: string;
  /** ISO date string or YYYY-MM-DD */
  date: string;
  /** HH:mm (optional) */
  time?: string;
  /** IANA time zone (optional) */
  timezone?: string;
  /** Venue name + address */
  location?: string;
  description?: string;
}

function icsDate(date: string, time?: string): string {
  // All-day: YYYYMMDD. Timed: YYYYMMDDTHHmmss
  const d = date.replace(/-/g, '');
  if (!time) return d;
  const t = time.replace(':', '') + '00';
  return `${d}T${t}`;
}

function makeIcs(ev: CalendarEvent): string {
  const start = icsDate(ev.date, ev.time);
  const isAllDay = !ev.time;
  // End is 1 hour after start (or next day for all-day)
  let end: string;
  if (isAllDay) {
    const d = new Date(ev.date);
    d.setDate(d.getDate() + 1);
    end = d.toISOString().slice(0, 10).replace(/-/g, '');
  } else {
    const base = new Date(`${ev.date}T${ev.time}:00`);
    base.setHours(base.getHours() + 1);
    end = icsDate(base.toISOString().slice(0, 10), base.toTimeString().slice(0, 5));
  }

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//LetsCelebrate//EN',
    'BEGIN:VEVENT',
    `DTSTART${isAllDay ? ';VALUE=DATE' : ''}:${start}`,
    `DTEND${isAllDay ? ';VALUE=DATE' : ''}:${end}`,
    `SUMMARY:${ev.title.replace(/\n/g, '\\n')}`,
    ev.location ? `LOCATION:${ev.location.replace(/\n/g, '\\n')}` : null,
    ev.description ? `DESCRIPTION:${ev.description.replace(/\n/g, '\\n')}` : null,
    'END:VEVENT',
    'END:VCALENDAR',
  ]
    .filter(Boolean)
    .join('\r\n');

  return lines;
}

function googleCalendarUrl(ev: CalendarEvent): string {
  const startDate = icsDate(ev.date, ev.time);
  let endDate: string;
  if (!ev.time) {
    const d = new Date(ev.date);
    d.setDate(d.getDate() + 1);
    endDate = d.toISOString().slice(0, 10).replace(/-/g, '');
  } else {
    const base = new Date(`${ev.date}T${ev.time}:00`);
    base.setHours(base.getHours() + 1);
    endDate = icsDate(base.toISOString().slice(0, 10), base.toTimeString().slice(0, 5));
  }
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: ev.title,
    dates: `${startDate}/${endDate}`,
    ...(ev.location ? { location: ev.location } : {}),
    ...(ev.description ? { details: ev.description } : {}),
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

interface AddToCalendarProps {
  event: CalendarEvent;
  className?: string;
}

export function AddToCalendar({ event, className = '' }: AddToCalendarProps) {
  const { s } = useInviteLocale();
  const downloadIcs = useCallback(() => {
    const blob = new Blob([makeIcs(event)], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${event.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.ics`;
    a.click();
    URL.revokeObjectURL(url);
  }, [event]);

  const btnClass = `inline-flex items-center gap-1.5 rounded-full border border-current px-4 py-2 text-sm font-medium hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current transition-opacity ${className}`;

  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" onClick={downloadIcs} className={btnClass}>
        <CalIcon />
        {s.addToCalendar}
      </button>
      <a
        href={googleCalendarUrl(event)}
        target="_blank"
        rel="noopener noreferrer"
        className={btnClass}
      >
        <CalIcon />
        Google Calendar
      </a>
    </div>
  );
}

function CalIcon() {
  return (
    <svg
      aria-hidden="true"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}
