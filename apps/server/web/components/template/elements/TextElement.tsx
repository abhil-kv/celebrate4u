'use client';

/**
 * TextElement — renders a text node from InvitationElement with kind="text".
 * In view mode it is static. In edit mode it is selectable, and while `editing` it swaps to an
 * inline <textarea> styled identically, so the user types straight onto the canvas.
 * All styling comes from element.style and falls back to theme CSS variables.
 */

import React, { useLayoutEffect, useRef } from 'react';
import type { InvitationElement } from '@lets-celebrate/shared';

interface TextElementProps {
  element: InvitationElement;
  mode: 'edit' | 'view';
  onSelect?: (id: string) => void;
  isSelected?: boolean;
  /** Edit mode: render the inline editor instead of static text. */
  editing?: boolean;
  onChange?: (id: string, value: string) => void;
  /** Called when the inline editor loses focus or the user presses Escape / Ctrl+Enter. */
  onStopEditing?: () => void;
  /** Accessible name for the inline editor. */
  editLabel?: string;
}

function InlineEditor({
  element,
  value,
  style,
  onChange,
  onStopEditing,
  label,
}: {
  element: InvitationElement;
  value: string;
  style: React.CSSProperties;
  onChange?: (id: string, value: string) => void;
  onStopEditing?: () => void;
  label?: string;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);

  // Focus with the caret at the end, once.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.focus();
    el.setSelectionRange(el.value.length, el.value.length);
  }, []);

  // Grow with the content so the text never scrolls inside its box.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [value]);

  return (
    <textarea
      ref={ref}
      value={value}
      aria-label={label}
      data-editor-input
      rows={1}
      spellCheck
      onChange={(e) => onChange?.(element.id, e.target.value)}
      onBlur={() => onStopEditing?.()}
      onClick={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
      onKeyDown={(e) => {
        if (e.key === 'Escape' || (e.key === 'Enter' && (e.metaKey || e.ctrlKey))) {
          e.preventDefault();
          e.stopPropagation();
          onStopEditing?.();
        }
      }}
      style={{
        ...style,
        display: 'block',
        width: '100%',
        margin: 0,
        padding: 0,
        border: 0,
        background: 'transparent',
        resize: 'none',
        overflow: 'hidden',
        whiteSpace: 'pre-wrap',
        cursor: 'text',
        userSelect: 'text',
        outline: '2px solid #7c3aed',
        outlineOffset: '2px',
      }}
    />
  );
}

export function TextElement({
  element,
  mode,
  onSelect,
  isSelected,
  editing,
  onChange,
  onStopEditing,
  editLabel,
}: TextElementProps) {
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

  if (mode === 'edit' && editing) {
    return (
      <InlineEditor
        element={element}
        value={element.text.value}
        style={style}
        onChange={onChange}
        onStopEditing={onStopEditing}
        label={editLabel}
      />
    );
  }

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
