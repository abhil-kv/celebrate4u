'use client';

// Countdown — live countdown to the event date on the public invitation page.
// Reads the target ISO instant and ticks every second in the browser.
// Server-renders as "–" strings so the HTML is valid before hydration.

import { useEffect, useState } from 'react';
import { useInviteLocale } from './InviteLocaleProvider';

interface CountdownProps {
  /** Absolute ISO 8601 instant — e.g. "2027-02-14T09:00:00.000Z" */
  targetIso: string;
  className?: string;
}

interface Parts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  past: boolean;
}

function diff(targetMs: number): Parts {
  const delta = targetMs - Date.now();
  if (delta <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, past: true };
  const totalSec = Math.floor(delta / 1000);
  return {
    days: Math.floor(totalSec / 86400),
    hours: Math.floor((totalSec % 86400) / 3600),
    minutes: Math.floor((totalSec % 3600) / 60),
    seconds: totalSec % 60,
    past: false,
  };
}

function pad(n: number) {
  return String(n).padStart(2, '0');
}

export function Countdown({ targetIso, className = '' }: CountdownProps) {
  const { s, format } = useInviteLocale();
  const targetMs = new Date(targetIso).getTime();
  const [parts, setParts] = useState<Parts | null>(null);

  useEffect(() => {
    setParts(diff(targetMs));
    const id = setInterval(() => setParts(diff(targetMs)), 1000);
    return () => clearInterval(id);
  }, [targetMs]);

  if (!parts) {
    // Server / pre-hydration placeholder — prevents layout shift.
    return (
      <div className={`flex gap-3 ${className}`} aria-live="off" aria-atomic="true">
        {['–', '–', '–', '–'].map((v, i) => (
          <Unit key={i} value={v} label={[s.days, s.hours, s.mins, s.secs][i]!} />
        ))}
      </div>
    );
  }

  if (parts.past) {
    return <p className={`text-sm text-gray-500 ${className}`}>{s.eventPassed}</p>;
  }

  return (
    <div
      className={`flex gap-3 ${className}`}
      aria-live="polite"
      aria-atomic="true"
      aria-label={format(s.remainingAria, {
        days: parts.days,
        hours: parts.hours,
        minutes: parts.minutes,
        seconds: parts.seconds,
      })}
    >
      <Unit value={String(parts.days)} label={s.days} />
      <Unit value={pad(parts.hours)} label={s.hours} />
      <Unit value={pad(parts.minutes)} label={s.mins} />
      <Unit value={pad(parts.seconds)} label={s.secs} />
    </div>
  );
}

function Unit({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex min-w-[3.5rem] flex-col items-center rounded-xl bg-white/10 px-3 py-2 backdrop-blur-sm ring-1 ring-white/20">
      <span className="text-2xl font-bold tabular-nums leading-none">{value}</span>
      <span className="mt-1 text-[10px] uppercase tracking-widest opacity-70">
        {label}
      </span>
    </div>
  );
}
