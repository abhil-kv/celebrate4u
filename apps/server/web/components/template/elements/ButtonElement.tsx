'use client';

/** ButtonElement — kind="button". Styled from element.button + theme variables. */

import React, { useState } from 'react';
import type { EventData, InvitationElement } from '@lets-celebrate/shared';
import type { ButtonVariant } from '@/templates/_shared/dna/weddingTheme';
import { useTemplateDna } from '../TemplateDnaContext';
import { useTemplateAction } from '../TemplateActionContext';

interface ButtonElementProps {
  element: InvitationElement;
  mode: 'edit' | 'view';
  onSelect?: (id: string) => void;
  isSelected?: boolean;
}

/** Dark text on light fills, white text otherwise (keeps >= 4.5:1 for hex fills). */
function readableTextOn(bg: string): string {
  const m = /^#([0-9a-f]{6})$/i.exec(bg);
  if (!m) return '#fff';
  const lin = [0, 2, 4].map((i) => {
    const c = parseInt(m[1].slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  const lum = 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
  return lum > 0.18 ? '#2a0a0e' : '#fff';
}

/** Visual treatment per template DNA (unique.md part 12). Colour comes from `fill`. */
function variantStyle(v: ButtonVariant | undefined, fill: string): React.CSSProperties {
  const ink = readableTextOn(fill);
  switch (v) {
    case 'filigree-pill':
      return {
        borderRadius: '999px',
        outline: `1px solid ${fill}`,
        outlineOffset: '-5px',
        boxShadow: 'var(--t-shadow)',
        letterSpacing: '0.08em',
      };
    case 'underlined-link':
      return {
        background: 'transparent',
        color: 'var(--t-primary)',
        borderRadius: 0,
        padding: '0.2em 0',
        borderBottom: '1px solid currentColor',
        fontWeight: 400,
      };
    case 'glass-pill':
      return {
        background: 'color-mix(in srgb, var(--t-text) 12%, transparent)',
        color: 'var(--t-text)',
        backdropFilter: 'blur(10px)',
        border: 'var(--t-stroke)',
        borderRadius: '999px',
        boxShadow: 'var(--t-shadow)',
      };
    case 'star-circle':
      return {
        borderRadius: '50%',
        aspectRatio: '1 / 1',
        width: 'auto',
        background: fill,
        color: ink,
        boxShadow: 'var(--t-shadow)',
        padding: '0.6em',
      };
    case 'octagon-outline':
      return {
        background: 'transparent',
        color: 'var(--t-primary)',
        borderRadius: 0,
        border: 'var(--t-stroke)',
        clipPath:
          'polygon(12% 0, 88% 0, 100% 30%, 100% 70%, 88% 100%, 12% 100%, 0 70%, 0 30%)',
        fontVariant: 'small-caps',
      };
    case 'lantern':
      return {
        borderRadius: '40% 40% 12px 12px',
        background: `linear-gradient(180deg, ${fill}, color-mix(in srgb, ${fill} 70%, #000))`,
        color: ink,
        boxShadow: 'var(--t-shadow)',
        fontStyle: 'italic',
      };
    case 'pointed-arch':
      return {
        borderRadius: 0,
        clipPath: 'polygon(0 100%, 0 40%, 50% 0, 100% 40%, 100% 100%)',
        paddingTop: '1.1em',
      };
    case 'wax-seal':
      return {
        borderRadius: '50%',
        aspectRatio: '1 / 1',
        width: 'auto',
        background: `radial-gradient(circle at 35% 30%, color-mix(in srgb, ${fill} 80%, #fff), ${fill} 70%)`,
        color: ink,
        boxShadow: 'var(--t-shadow)',
        padding: '0.6em',
      };
    case 'stitched-patch':
      return {
        background: fill,
        color: ink,
        border: 'var(--t-stroke)',
        outline: `2px solid ${fill}`,
        outlineOffset: '-6px',
        boxShadow: 'var(--t-shadow)',
      };
    case 'ghost-rect':
      return {
        background: 'transparent',
        color: 'var(--t-text)',
        borderRadius: 0,
        border: 'var(--t-stroke)',
        fontWeight: 300,
        letterSpacing: '0.12em',
        textTransform: 'lowercase',
      };
    default:
      return {};
  }
}

function icsDate(date: string, time?: string): string {
  const d = date.replace(/-/g, '');
  if (!time) return d;
  return `${d}T${time.replace(':', '')}00`;
}

function calendarRange(
  date: string,
  time?: string,
): { start: string; end: string; allDay: boolean } {
  const start = icsDate(date, time);
  const allDay = !time;
  if (allDay) {
    const d = new Date(date);
    d.setDate(d.getDate() + 1);
    return { start, end: d.toISOString().slice(0, 10).replace(/-/g, ''), allDay };
  }
  const base = new Date(`${date}T${time}:00`);
  base.setHours(base.getHours() + 1);
  return {
    start,
    end: icsDate(base.toISOString().slice(0, 10), base.toTimeString().slice(0, 5)),
    allDay,
  };
}

function downloadIcsFile(title: string, eventData: EventData) {
  if (!eventData.date) return;
  const { start, end, allDay } = calendarRange(eventData.date, eventData.time);
  const location = eventData.venue
    ? [eventData.venue.name, eventData.venue.address].filter(Boolean).join(', ')
    : undefined;
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//LetsCelebrate//EN',
    'BEGIN:VEVENT',
    `DTSTART${allDay ? ';VALUE=DATE' : ''}:${start}`,
    `DTEND${allDay ? ';VALUE=DATE' : ''}:${end}`,
    `SUMMARY:${title.replace(/\n/g, '\\n')}`,
    location ? `LOCATION:${location.replace(/\n/g, '\\n')}` : null,
    'END:VEVENT',
    'END:VCALENDAR',
  ]
    .filter(Boolean)
    .join('\r\n');
  const blob = new Blob([lines], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${title.replace(/[^a-z0-9]/gi, '_').toLowerCase() || 'event'}.ics`;
  a.click();
  URL.revokeObjectURL(url);
}

function googleCalendarUrl(title: string, eventData?: EventData): string | undefined {
  if (!eventData?.date) return undefined;
  const { start, end } = calendarRange(eventData.date, eventData.time);
  const location = eventData.venue
    ? [eventData.venue.name, eventData.venue.address].filter(Boolean).join(', ')
    : undefined;
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${start}/${end}`,
    ...(location ? { location } : {}),
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function googleMapsUrl(
  venue?: EventData['venue'],
  fallbackHref?: string,
): string | undefined {
  if (!venue) return fallbackHref;
  if (venue.mapUrl) return venue.mapUrl;
  const query =
    venue.lat && venue.lng
      ? `${venue.lat},${venue.lng}`
      : encodeURIComponent(`${venue.name} ${venue.address}`.trim());
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}

function appleMapsUrl(
  venue?: EventData['venue'],
  fallbackHref?: string,
): string | undefined {
  if (!venue) return fallbackHref;
  return venue.lat && venue.lng
    ? `https://maps.apple.com/?ll=${venue.lat},${venue.lng}&q=${encodeURIComponent(venue.name)}`
    : `https://maps.apple.com/?q=${encodeURIComponent(`${venue.name} ${venue.address}`.trim())}`;
}

function ShareActionIcon({
  action,
  copied,
}: {
  action: NonNullable<InvitationElement['button']>['action'];
  copied: boolean;
}) {
  if (action === 'shareCopy') {
    if (copied) {
      return (
        <svg
          aria-hidden="true"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="20 6 9 17 4 12" />
        </svg>
      );
    }
    return (
      <svg
        aria-hidden="true"
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
        <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
      </svg>
    );
  }
  if (action === 'shareWhatsapp') {
    return (
      <svg
        aria-hidden="true"
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="currentColor"
      >
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
      </svg>
    );
  }
  if (action === 'shareEmail') {
    return (
      <svg
        aria-hidden="true"
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
        <polyline points="22,6 12,13 2,6" />
      </svg>
    );
  }
  if (action === 'shareInstagram') {
    return (
      <svg
        aria-hidden="true"
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
      </svg>
    );
  }
  return null;
}

function CalendarActionIcon() {
  return (
    <svg
      aria-hidden="true"
      width="10"
      height="10"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ flexShrink: 0 }}
    >
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}

export function ButtonElement({
  element,
  mode,
  onSelect,
  isSelected,
}: ButtonElementProps) {
  const { button: variant } = useTemplateDna();
  const { eventData, title, shareUrl } = useTemplateAction();
  const [copied, setCopied] = useState(false);
  const [hovered, setHovered] = useState(false);
  if (element.kind !== 'button' || !element.button) return null;

  const btn = element.button;
  // Palette-based styling is driven by theme CSS variables; the metadata schema
  // does not store per-button colours (those are in element.style).
  const bgColor = element.style?.color ?? 'var(--t-primary)';

  const isIconShare =
    btn.action === 'shareCopy' ||
    btn.action === 'shareWhatsapp' ||
    btn.action === 'shareEmail' ||
    btn.action === 'shareInstagram';

  const isCalendarAction = btn.action === 'calendar' || btn.action === 'calendarGoogle';

  const resolvedFont = element.style?.fontFamily
    ? `"${element.style.fontFamily}", var(--t-font-body)`
    : 'var(--t-font-body)';

  const baseVariant = variantStyle(variant, bgColor);

  const style: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.45em',
    padding: isIconShare ? '0.45em' : '0.55em 1.1em',
    background: bgColor,
    color: readableTextOn(bgColor),
    borderRadius: 'var(--t-radius, 8px)',
    border: 'none',
    fontFamily: resolvedFont,
    fontSize: element.style?.fontSize
      ? `calc(${element.style.fontSize}px * var(--t-font-scale, 1))`
      : '0.88em',
    fontWeight: element.style?.fontWeight ?? 600,
    textDecoration: 'none',
    cursor: 'pointer',
    outline: isSelected ? '2px solid var(--t-accent)' : 'none',
    outlineOffset: '2px',
    whiteSpace: 'nowrap',
    width: '100%',
    height: '100%',
    transition:
      'transform 200ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 200ms ease, opacity 200ms ease',
    ...baseVariant,
    ...(mode === 'view' && hovered
      ? {
          transform: 'translateY(-2px) scale(1.03)',
          boxShadow: '0 6px 18px rgba(0, 0, 0, 0.18)',
        }
      : {}),
    ...(isSelected ? { outline: '2px solid var(--t-accent)', outlineOffset: '2px' } : {}),
  };

  const buttonContent = isIconShare ? (
    <ShareActionIcon action={btn.action} copied={copied} />
  ) : isCalendarAction ? (
    <>
      <CalendarActionIcon />
      <span>{btn.label}</span>
    </>
  ) : copied ? (
    'Copied!'
  ) : (
    btn.label
  );

  function handleClick(e: React.MouseEvent) {
    if (mode === 'edit' && onSelect) {
      e.stopPropagation();
      onSelect(element.id);
      return;
    }
    if (mode !== 'view') return;
    if (btn.action === 'calendar' && eventData?.date) {
      downloadIcsFile(title || 'Event', eventData);
    } else if (btn.action === 'shareCopy' || btn.action === 'shareInstagram') {
      const targetUrl =
        shareUrl || (typeof window !== 'undefined' ? window.location.href : '');
      if (targetUrl && navigator.clipboard) {
        void navigator.clipboard.writeText(targetUrl).then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        });
      }
      if (btn.action === 'shareInstagram') {
        window.open('https://www.instagram.com/', '_blank', 'noopener,noreferrer');
      }
    } else if (btn.action === 'rsvp') {
      document
        .querySelector('[data-section-type="rsvp"]')
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  // In view mode render external/deep-link actions as anchors.
  if (mode === 'view') {
    const resolvedTitle = title || 'Event';
    const resolvedUrl =
      shareUrl || (typeof window !== 'undefined' ? window.location.href : '');
    const shareMessage = title ? `${title}\n${resolvedUrl}` : resolvedUrl;

    let href: string | undefined;
    let external = false;

    if (btn.action === 'link' && btn.href) {
      href = btn.href;
      external = /^https?:\/\//i.test(btn.href);
    } else if (btn.action === 'calendarGoogle') {
      href = googleCalendarUrl(resolvedTitle, eventData);
      external = true;
    } else if (btn.action === 'map') {
      href = googleMapsUrl(eventData?.venue, btn.href);
      external = true;
    } else if (btn.action === 'mapApple') {
      href = appleMapsUrl(eventData?.venue, btn.href);
      external = true;
    } else if (btn.action === 'shareWhatsapp' && resolvedUrl) {
      href = `https://wa.me/?text=${encodeURIComponent(shareMessage)}`;
      external = true;
    } else if (btn.action === 'shareEmail' && resolvedUrl) {
      href = `mailto:?subject=${encodeURIComponent(title || "You're invited!")}&body=${encodeURIComponent(shareMessage)}`;
    }

    if (href) {
      return (
        <a
          href={href}
          style={style}
          aria-label={isIconShare ? btn.label : undefined}
          title={isIconShare ? btn.label : undefined}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          {...(external ? { target: '_blank' } : {})}
          rel="noopener noreferrer"
          data-element-id={element.id}
        >
          {buttonContent}
        </a>
      );
    }
  }

  return (
    <button
      type="button"
      style={style}
      onClick={handleClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      aria-label={isIconShare ? btn.label : undefined}
      title={isIconShare ? (copied ? 'Copied!' : btn.label) : undefined}
      data-element-id={element.id}
    >
      {buttonContent}
    </button>
  );
}
