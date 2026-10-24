// Tileable SVG patterns for theme.backgroundPattern. Drawn in a single colour (the theme's
// secondary colour) and applied as a CSS background by TemplateRenderer.

import type { Theme } from '@lets-celebrate/shared';

type PatternType = NonNullable<Theme['backgroundPattern']>['type'];

interface Tile {
  size: number;
  body: (c: string) => string;
}

const TILES: Record<Exclude<PatternType, 'none'>, Tile> = {
  floral: {
    size: 64,
    body: (c) =>
      `<g fill="${c}"><circle cx="32" cy="32" r="3"/>${[0, 72, 144, 216, 288]
        .map(
          (a) =>
            `<ellipse cx="32" cy="20" rx="4" ry="8" transform="rotate(${a} 32 32)"/>`,
        )
        .join('')}</g>`,
  },
  confetti: {
    size: 80,
    body: (c) =>
      `<g fill="${c}"><rect x="10" y="12" width="8" height="3" rx="1" transform="rotate(25 14 13)"/><circle cx="52" cy="18" r="3"/><rect x="60" y="52" width="9" height="3" rx="1" transform="rotate(-30 64 53)"/><circle cx="22" cy="58" r="2.5"/><rect x="38" y="38" width="3" height="9" rx="1" transform="rotate(40 40 42)"/></g>`,
  },
  paisley: {
    size: 72,
    body: (c) =>
      `<g fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round"><path d="M36 14c14 0 20 12 14 24s-22 16-26 4c-3-9 5-14 11-10s2 10-3 8"/><circle cx="36" cy="14" r="2" fill="${c}"/></g>`,
  },
  geometric: {
    size: 48,
    body: (c) =>
      `<g fill="none" stroke="${c}" stroke-width="1.5"><path d="M24 4l20 20-20 20L4 24z"/><path d="M24 14l10 10-10 10-10-10z"/></g>`,
  },
};

/** CSS `background-image` value for the pattern, or undefined for none. */
export function patternImage(type: PatternType, color: string): string | undefined {
  if (type === 'none') return undefined;
  const tile = TILES[type];
  // Palette colours are validated hex, but never trust a value inside markup.
  const safe = /^#[0-9a-fA-F]{3,8}$/.test(color) ? color : '#888888';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${tile.size}" height="${tile.size}" viewBox="0 0 ${tile.size} ${tile.size}">${tile.body(safe)}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

export function patternSize(type: PatternType): number {
  return type === 'none' ? 0 : TILES[type].size;
}
