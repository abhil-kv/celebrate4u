'use client';
/**
 * MarigoldGarland — hangs a strip of marigolds from the top edge of a section, acting as the
 * divider between sections. Inline SVG pattern; the thread follows `--t-secondary`.
 * Keep content at least ~30px below the section top (templates use y >= 5%).
 */

import React, { useId } from 'react';

export const GARLAND_HEIGHT = 26;

export function MarigoldGarland() {
  const id = `w01g${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <svg
      aria-hidden="true"
      width="100%"
      height={GARLAND_HEIGHT}
      style={{ position: 'absolute', top: 0, left: 0, pointerEvents: 'none', zIndex: 1 }}
    >
      <defs>
        <pattern id={id} width="34" height={GARLAND_HEIGHT} patternUnits="userSpaceOnUse">
          <path
            d="M0 2 Q17 15 34 2"
            style={{ stroke: 'var(--t-secondary)', fill: 'none', strokeWidth: 1.2 }}
          />
          <ellipse
            cx="7"
            cy="9"
            rx="4"
            ry="1.7"
            fill="#3f7a2e"
            transform="rotate(35 7 9)"
          />
          <ellipse
            cx="27"
            cy="9"
            rx="4"
            ry="1.7"
            fill="#3f7a2e"
            transform="rotate(-35 27 9)"
          />
          <circle cx="17" cy="14" r="7.5" fill="#D98A1F" />
          <circle cx="17" cy="14" r="5" fill="#F2B632" />
          <circle cx="17" cy="14" r="1.8" fill="#F4E2B8" />
        </pattern>
      </defs>
      <rect width="100%" height={GARLAND_HEIGHT} fill={`url(#${id})`} />
    </svg>
  );
}
