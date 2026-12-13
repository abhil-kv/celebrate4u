'use client';

/** ButtonElement — kind="button". Styled from element.button + theme variables. */

import React from 'react';
import type { InvitationElement } from '@lets-celebrate/shared';
import type { ButtonVariant } from '@/templates/_shared/dna/weddingTheme';
import { useTemplateDna } from '../TemplateDnaContext';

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

export function ButtonElement({
  element,
  mode,
  onSelect,
  isSelected,
}: ButtonElementProps) {
  const { button: variant } = useTemplateDna();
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
    transition:
      'transform var(--t-ease-ms, 200ms) ease, box-shadow var(--t-ease-ms, 200ms) ease',
    ...variantStyle(variant, bgColor),
    ...(isSelected ? { outline: '2px solid var(--t-accent)', outlineOffset: '2px' } : {}),
  };

  function handleClick(e: React.MouseEvent) {
    if (mode === 'edit' && onSelect) {
      e.stopPropagation();
      onSelect(element.id);
    }
  }

  // In view mode render as an anchor for link/calendar/map actions.
  if (mode === 'view' && btn.href && btn.action === 'link') {
    // Web links leave the invitation open and load in a new tab; mailto:, tel: and #anchors stay.
    const external = /^https?:\/\//i.test(btn.href);
    return (
      <a
        href={btn.href}
        style={style}
        {...(external ? { target: '_blank' } : {})}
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
