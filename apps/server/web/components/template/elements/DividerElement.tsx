'use client';

/** DividerElement — kind="divider". A horizontal rule with theme-aware styling. */

import React from 'react';
import type { InvitationElement } from '@lets-celebrate/shared';

interface DividerElementProps {
  element: InvitationElement;
  mode: 'edit' | 'view';
  onSelect?: (id: string) => void;
  isSelected?: boolean;
}

export function DividerElement({
  element,
  mode,
  onSelect,
  isSelected,
}: DividerElementProps) {
  if (element.kind !== 'divider') return null;

  const style: React.CSSProperties = {
    width: '100%',
    height: '1px',
    background: element.style?.color ?? 'var(--t-secondary, #c9a227)',
    opacity: element.style?.opacity ?? 0.5,
    border: 'none',
    outline: isSelected ? '2px solid var(--t-accent)' : 'none',
    outlineOffset: '2px',
    cursor: mode === 'edit' ? 'pointer' : 'default',
  };

  function handleClick(e: React.MouseEvent) {
    if (mode === 'edit' && onSelect) {
      e.stopPropagation();
      onSelect(element.id);
    }
  }

  return <hr style={style} onClick={handleClick} data-element-id={element.id} />;
}
