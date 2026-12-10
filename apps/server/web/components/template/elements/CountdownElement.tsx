'use client';

/**
 * CountdownElement — kind="countdown".
 * Live countdown to `eventData.date + time` (passed via context, see TemplateRenderer).
 * Falls back to a static "00 : 00 : 00 : 00" display when the target date is not set.
 */

import React, { useEffect, useState } from 'react';
import type { InvitationElement } from '@lets-celebrate/shared';
import type { CountdownVariant } from '@/templates/_shared/dna/weddingTheme';
import { useTemplateDna } from '../TemplateDnaContext';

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

/** Per-unit box treatment (unique.md part 19). The number and label styles stay shared. */
function unitStyle(v: CountdownVariant | undefined): React.CSSProperties {
  switch (v) {
    case 'medallion':
      return {
        borderRadius: '50%',
        border: 'var(--t-stroke)',
        width: '4.2em',
        height: '4.2em',
        justifyContent: 'center',
        boxShadow: 'var(--t-shadow)',
      };
    case 'flip-tiles':
      return {
        background: 'color-mix(in srgb, var(--t-text) 10%, transparent)',
        border: 'var(--t-stroke)',
        borderRadius: 'var(--t-radius)',
        padding: '0.5em 0.6em',
        boxShadow: 'var(--t-shadow)',
      };
    case 'orbit-rings':
      return {
        borderRadius: '50%',
        border: 'var(--t-stroke)',
        width: '4.4em',
        height: '4.4em',
        justifyContent: 'center',
        boxShadow: 'var(--t-shadow)',
      };
    case 'star-markers':
      return {
        clipPath:
          'polygon(30% 0, 70% 0, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0 70%, 0 30%)',
        border: 'var(--t-stroke)',
        width: '4em',
        height: '4em',
        justifyContent: 'center',
        background: 'color-mix(in srgb, var(--t-primary) 10%, transparent)',
      };
    case 'lantern-numbers':
      return {
        borderRadius: '40% 40% 10px 10px',
        border: 'var(--t-stroke)',
        padding: '0.6em 0.7em',
        boxShadow: 'var(--t-shadow)',
      };
    case 'pane-tiles':
      return {
        border: 'var(--t-stroke)',
        padding: '0.5em 0.7em',
        background: 'color-mix(in srgb, var(--t-accent) 14%, transparent)',
      };
    case 'tear-off':
      return {
        background: '#ffffff',
        color: '#2b2f3a',
        borderTop: '0.5em solid var(--t-primary)',
        padding: '0.3em 0.7em',
        boxShadow: 'var(--t-shadow)',
      };
    case 'stitched-counters':
      return {
        border: 'var(--t-stroke)',
        borderRadius: 'var(--t-radius)',
        padding: '0.5em 0.7em',
        boxShadow: 'var(--t-shadow)',
      };
    default:
      return {};
  }
}

export function CountdownElement({
  element,
  targetDate,
  mode,
  onSelect,
  isSelected,
}: CountdownElementProps) {
  const { countdown: variant } = useTemplateDna();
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
    ...unitStyle(variant),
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

  if (variant === 'sentence' || variant === 'days-bar') {
    const total = 365;
    const pct = Math.max(0, Math.min(100, 100 - (timeLeft.days / total) * 100));
    return (
      <div
        style={{
          ...containerStyle,
          flexDirection: 'column',
          alignItems: 'center',
          gap: '0.5em',
        }}
        onClick={handleClick}
        data-element-id={element.id}
        data-kind="countdown"
      >
        <span
          style={{
            ...numStyle,
            fontSize: variant === 'days-bar' ? '2.4em' : '1.2em',
            fontWeight: 400,
          }}
        >
          {variant === 'days-bar'
            ? `${timeLeft.days}`
            : `${timeLeft.days} days, ${timeLeft.hours} hours and ${timeLeft.minutes} minutes to go`}
        </span>
        {variant === 'days-bar' && (
          <>
            <span style={labelStyle}>days to go</span>
            <span
              aria-hidden="true"
              style={{
                display: 'block',
                width: '60%',
                height: '1px',
                background: 'color-mix(in srgb, var(--t-text) 25%, transparent)',
              }}
            >
              <span
                style={{
                  display: 'block',
                  width: `${pct}%`,
                  height: '1px',
                  background: 'var(--t-primary)',
                }}
              />
            </span>
          </>
        )}
      </div>
    );
  }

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
