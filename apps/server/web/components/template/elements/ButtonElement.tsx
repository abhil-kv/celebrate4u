'use client';

/** ButtonElement — kind="button". Styled from element.button + theme variables. */

import React from 'react';
import type { InvitationElement } from '@lets-celebrate/shared';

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

export function ButtonElement({
  element,
  mode,
  onSelect,
  isSelected,
}: ButtonElementProps) {
  if (element.kind !== 'button' || !element.button) return null;

  const btn = element.button;
  // Palette-based styling is driven by theme CSS variables; the metadata schema
  // does not store per-button colours (those are in element.style).
  const bgColor = element.style?.color ?? 'var(--t-primary)';

  const style: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '0.6em 1.6em',
    background: bgColor,
    color: readableTextOn(bgColor),
    borderRadius: 'var(--t-radius, 8px)',
    border: 'none',
    fontFamily: 'var(--t-font-body)',
    fontSize: '0.9em',
    fontWeight: 600,
    textDecoration: 'none',
    cursor: 'pointer',
    outline: isSelected ? '2px solid var(--t-accent)' : 'none',
    outlineOffset: '2px',
    whiteSpace: 'nowrap',
    width: '100%',
    height: '100%',
  };

  function handleClick(e: React.MouseEvent) {
    if (mode === 'edit' && onSelect) {
      e.stopPropagation();
      onSelect(element.id);
    }
  }

  // In view mode render as an anchor for link/calendar/map actions.
  if (mode === 'view' && btn.href && btn.action === 'link') {
    return (
      <a
        href={btn.href}
        style={style}
        rel="noopener noreferrer"
        data-element-id={element.id}
      >
        {btn.label}
      </a>
    );
  }

  return (
    <button
      type="button"
      style={style}
      onClick={handleClick}
      data-element-id={element.id}
    >
      {btn.label}
    </button>
  );
}
