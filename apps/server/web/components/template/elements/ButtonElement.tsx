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
    color: '#fff',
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
