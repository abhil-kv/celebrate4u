'use client';

/** DividerElement — kind="divider". A horizontal rule with theme-aware styling. */

import React from 'react';
import type { InvitationElement } from '@lets-celebrate/shared';
import type { DividerVariant } from '@/templates/_shared/dna/weddingTheme';
import { useTemplateDna } from '../TemplateDnaContext';

interface DividerElementProps {
  element: InvitationElement;
  mode: 'edit' | 'view';
  onSelect?: (id: string) => void;
  isSelected?: boolean;
}

/** Tiled/centred line art per template DNA (unique.md part 11). `c` is the stroke colour. */
function ornament(v: DividerVariant | undefined, c: string): React.CSSProperties {
  const svg = (w: number, h: number, body: string) =>
    `url("data:image/svg+xml,${encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none" stroke="#000" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`,
    )}")`;
  // The SVG is only a mask, so the line takes the divider colour (which may be a CSS var).
  const masked = (
    w: number,
    h: number,
    body: string,
    repeat = 'no-repeat',
  ): React.CSSProperties => ({
    height: `${h}px`,
    background: c,
    WebkitMaskImage: svg(w, h, body),
    maskImage: svg(w, h, body),
    WebkitMaskRepeat: repeat,
    maskRepeat: repeat,
    WebkitMaskPosition: 'center',
    maskPosition: 'center',
    WebkitMaskSize: 'auto 100%',
    maskSize: 'auto 100%',
  });
  const centred = masked;
  switch (v) {
    case 'scroll-flourish':
      return centred(
        120,
        16,
        '<path d="M2 8h38c8 0 8-6 14-6s6 12 12 12 6-6 14-6h38"/><circle cx="60" cy="8" r="2"/>',
      );
    case 'leaf-sprig':
      return centred(
        120,
        14,
        '<path d="M0 7h50M70 7h50"/><path d="M60 12V3M60 8c-6-1-8-4-8-6 5 0 8 2 8 6zM60 8c6-1 8-4 8-6-5 0-8 2-8 6z"/>',
      );
    case 'light-pulse':
      return {
        height: '2px',
        background: `linear-gradient(90deg, transparent, ${c}, transparent)`,
        boxShadow: `0 0 10px ${c}`,
      };
    case 'constellation':
      return centred(
        160,
        16,
        '<path d="M2 12l30-6 28 6 30-8 34 8 30-4" stroke-width="0.8" stroke-dasharray="2 3"/><circle cx="32" cy="6" r="1.6"/><circle cx="60" cy="12" r="1.6"/><circle cx="90" cy="4" r="1.6"/><circle cx="124" cy="12" r="1.6"/>',
      );
    case 'eight-point-star':
      return centred(
        120,
        16,
        '<path d="M0 8h46M74 8h46" stroke-width="0.8"/><path d="M60 1v14M53 8h14M55 3l10 10M65 3L55 13"/>',
      );
    case 'horizon-star':
      return centred(
        120,
        16,
        '<path d="M0 12h120" stroke-width="0.8"/><path d="M60 2v8M56 6h8"/>',
      );
    case 'lead-arch':
      return centred(
        120,
        18,
        '<path d="M0 16h28V9c0-5 6-8 12-8s12 3 12 8v7h16V9c0-5 6-8 12-8s12 3 12 8v7h28" stroke-width="2.4"/>',
      );
    case 'washi-tape':
      return {
        height: '14px',
        background: `repeating-linear-gradient(45deg, color-mix(in srgb, ${c} 55%, transparent) 0 6px, color-mix(in srgb, ${c} 30%, transparent) 6px 12px)`,
        transform: 'rotate(-1.5deg)',
        maxWidth: '60%',
        margin: '0 auto',
      };
    case 'zigzag-stitch':
      return {
        ...masked(
          20,
          10,
          '<path d="M0 8l5-6 5 6 5-6 5 6" stroke-width="1.6" stroke-dasharray="3 2"/>',
          'repeat-x',
        ),
      };
    case 'centre-out':
      return {
        height: '1px',
        maxWidth: '24%',
        margin: '0 auto',
        background: `linear-gradient(90deg, transparent, ${c} 50%, transparent)`,
      };
    default:
      return {};
  }
}

export function DividerElement({
  element,
  mode,
  onSelect,
  isSelected,
}: DividerElementProps) {
  const { divider: variant } = useTemplateDna();
  if (element.kind !== 'divider') return null;

  const color = element.style?.color ?? 'var(--t-secondary, #c9a227)';
  const style: React.CSSProperties = {
    width: '100%',
    height: '1px',
    background: color,
    opacity: element.style?.opacity ?? 0.5,
    border: 'none',
    outline: isSelected ? '2px solid var(--t-accent)' : 'none',
    outlineOffset: '2px',
    cursor: mode === 'edit' ? 'pointer' : 'default',
    ...ornament(variant, color),
  };

  function handleClick(e: React.MouseEvent) {
    if (mode === 'edit' && onSelect) {
      e.stopPropagation();
      onSelect(element.id);
    }
  }

  return <hr style={style} onClick={handleClick} data-element-id={element.id} />;
}
