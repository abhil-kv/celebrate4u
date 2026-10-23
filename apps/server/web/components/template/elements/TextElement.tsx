'use client';

/**
 * TextElement — renders a text node from InvitationElement with kind="text".
 * In edit mode it is selectable; in view mode it is static.
 * All styling comes from element.style and falls back to theme CSS variables.
 */

import React from 'react';
import type { InvitationElement } from '@lets-celebrate/shared';

interface TextElementProps {
  element: InvitationElement;
  mode: 'edit' | 'view';
  onSelect?: (id: string) => void;
  isSelected?: boolean;
}

export function TextElement({ element, mode, onSelect, isSelected }: TextElementProps) {
  if (element.kind !== 'text' || !element.text) return null;

  const s = element.style ?? {};

  const style: React.CSSProperties = {
    fontFamily: s.fontFamily
      ? `"${s.fontFamily}", var(--t-font-body)`
      : 'var(--t-font-body)',
    fontSize: s.fontSize ? `calc(${s.fontSize}px * var(--t-font-scale, 1))` : undefined,
    fontWeight: s.fontWeight ?? undefined,
    fontStyle: s.fontStyle ?? undefined,
    letterSpacing: s.letterSpacing !== undefined ? `${s.letterSpacing}em` : undefined,
    lineHeight: s.lineHeight ?? undefined,
    color: s.color ?? 'var(--t-text)',
    textAlign: (s.textAlign as React.CSSProperties['textAlign']) ?? undefined,
    textTransform: (s.textTransform as React.CSSProperties['textTransform']) ?? undefined,
    opacity: s.opacity ?? undefined,
    // Honour "\n" line breaks in the metadata value.
    whiteSpace: 'pre-line',
    // pointer
    cursor: mode === 'edit' ? 'pointer' : 'default',
    userSelect: mode === 'edit' ? 'none' : 'text',
    // selection ring
    outline: isSelected ? '2px solid var(--t-accent, #3b82f6)' : 'none',
    outlineOffset: '2px',
  };

  function handleClick(e: React.MouseEvent) {
    if (mode === 'edit' && onSelect) {
      e.stopPropagation();
      onSelect(element.id);
    }
  }

  return (
    <div
      style={style}
      onClick={handleClick}
      data-element-id={element.id}
      data-kind="text"
    >
      {element.text.value}
    </div>
  );
}
