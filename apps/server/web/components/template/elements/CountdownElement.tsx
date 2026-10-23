'use client';

/**
 * CountdownElement — kind="countdown".
 * Live countdown to `eventData.date + time` (passed via context, see TemplateRenderer).
 * Falls back to a static "00 : 00 : 00 : 00" display when the target date is not set.
 */

import React, { useEffect, useState } from 'react';
import type { InvitationElement } from '@lets-celebrate/shared';

interface CountdownElementProps {
  element: InvitationElement;
  /** ISO date string for the target event (from metadata.eventData.date + time). */
  targetDate?: string;
  mode: 'edit' | 'view';
  onSelect?: (id: string) => void;
  isSelected?: boolean;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function calcTimeLeft(target: Date): TimeLeft {
  const diff = target.getTime() - Date.now();
  if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);
  return { days, hours, minutes, seconds };
}

function pad(n: number) {
  return String(n).padStart(2, '0');
}

export function CountdownElement({
  element,
  targetDate,
  mode,
  onSelect,
  isSelected,
}: CountdownElementProps) {
  if (element.kind !== 'countdown') return null;

  const target = targetDate ? new Date(targetDate) : null;
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(
    target ? calcTimeLeft(target) : { days: 0, hours: 0, minutes: 0, seconds: 0 },
  );

  useEffect(() => {
    if (!target) return;
    const id = setInterval(() => setTimeLeft(calcTimeLeft(target)), 1000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetDate]);

  const textColor = element.style?.color ?? 'var(--t-text)';

  const blockStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '2px',
    minWidth: '3em',
  };

  const numStyle: React.CSSProperties = {
    fontFamily: 'var(--t-font-heading)',
    fontSize: '2em',
    fontWeight: 700,
    color: textColor,
    lineHeight: 1,
  };

  const labelStyle: React.CSSProperties = {
    fontFamily: 'var(--t-font-body)',
    fontSize: '0.6em',
    color: textColor,
    opacity: 0.7,
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
  };

  const containerStyle: React.CSSProperties = {
    // Numbers are 2em, labels 0.6em: the element's fontSize scales the whole block.
    fontSize: element.style?.fontSize
      ? `calc(${element.style.fontSize}px * var(--t-font-scale, 1))`
      : undefined,
    display: 'flex',
    gap: '1.2em',
    justifyContent: 'center',
    alignItems: 'flex-end',
    width: '100%',
    height: '100%',
    outline: isSelected ? '2px solid var(--t-accent)' : 'none',
    outlineOffset: '4px',
    cursor: mode === 'edit' ? 'pointer' : 'default',
  };

  function handleClick(e: React.MouseEvent) {
    if (mode === 'edit' && onSelect) {
      e.stopPropagation();
      onSelect(element.id);
    }
  }

  const units = [
    { value: timeLeft.days, label: 'Days' },
    { value: timeLeft.hours, label: 'Hours' },
    { value: timeLeft.minutes, label: 'Mins' },
    { value: timeLeft.seconds, label: 'Secs' },
  ];

  return (
    <div
      style={containerStyle}
      onClick={handleClick}
      data-element-id={element.id}
      data-kind="countdown"
    >
      {units.map(({ value, label }) => (
        <div key={label} style={blockStyle}>
          <span style={numStyle}>{pad(value)}</span>
          <span style={labelStyle}>{label}</span>
        </div>
      ))}
    </div>
  );
}
