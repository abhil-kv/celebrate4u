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
  damask: {
    size: 80,
    body: (c) =>
      `<g fill="none" stroke="${c}" stroke-width="1.4" stroke-linecap="round"><path d="M40 6c10 10 10 20 0 30-10-10-10-20 0-30z"/><path d="M40 74c10-10 10-20 0-30-10 10-10 20 0 30z"/><path d="M6 40c10-10 20-10 30 0-10 10-20 10-30 0zM74 40c-10-10-20-10-30 0 10 10 20 10 30 0z"/><circle cx="40" cy="40" r="3" fill="${c}"/></g>`,
  },
  botanical: {
    size: 90,
    body: (c) =>
      `<g fill="none" stroke="${c}" stroke-width="1"><path d="M20 78C24 56 32 40 52 24"/><path d="M30 60c-10-2-14-8-14-14 8 0 14 5 14 14zM38 48c-9 0-14-6-15-12 8-1 14 4 15 12zM46 38c8-2 12-8 11-14-8 0-12 6-11 14z"/></g>`,
  },
  dotgrid: {
    size: 24,
    body: (c) => `<circle cx="12" cy="12" r="1.2" fill="${c}"/>`,
  },
  starfield: {
    size: 120,
    body: (c) =>
      `<g fill="${c}"><circle cx="14" cy="18" r="1.2"/><circle cx="72" cy="40" r="0.9"/><circle cx="38" cy="92" r="1.1"/><circle cx="100" cy="100" r="1.4"/><circle cx="96" cy="12" r="0.8"/><circle cx="58" cy="66" r="0.7"/></g>`,
  },
  lattice: {
    size: 56,
    body: (c) =>
      `<g fill="none" stroke="${c}" stroke-width="1"><path d="M17 0h22l17 17v22L39 56H17L0 39V17z"/><path d="M28 14l14 14-14 14-14-14z"/></g>`,
  },
  stone: {
    size: 96,
    body: (c) =>
      `<g fill="none" stroke="${c}" stroke-width="1"><path d="M0 32h96M0 64h96M48 0v32M24 32v32M72 32v32M48 64v32"/></g>`,
  },
  linen: {
    size: 8,
    body: (c) =>
      `<path d="M0 0h8M0 4h8" stroke="${c}" stroke-width="0.5"/><path d="M0 0v8M4 0v8" stroke="${c}" stroke-width="0.35"/>`,
  },
  weave: {
    size: 24,
    body: (c) =>
      `<path fill="none" stroke="${c}" stroke-width="0.8" d="M0 3h12M0 6h12M0 9h12M12 15h12M12 18h12M12 21h12M15 0v12M18 0v12M21 0v12M3 12v12M6 12v12M9 12v12"/>`,
  },
  stripes: {
    size: 16,
    body: (c) =>
      `<path d="M0 16L16 0M-4 4L4 -4M12 20L20 12" stroke="${c}" stroke-width="1.2" fill="none"/>`,
  },
  polka: {
    size: 32,
    body: (c) =>
      `<g fill="${c}"><circle cx="8" cy="8" r="3"/><circle cx="24" cy="24" r="3"/></g>`,
  },
  chevron: {
    size: 32,
    body: (c) =>
      `<path d="M0 12L16 4L32 12M0 28L16 20L32 28" stroke="${c}" stroke-width="1.4" fill="none"/>`,
  },
  waves: {
    size: 32,
    body: (c) =>
      `<path d="M0 8Q8 0 16 8T32 8M0 24Q8 16 16 24T32 24" stroke="${c}" stroke-width="1.4" fill="none"/>`,
  },
  scallop: {
    size: 32,
    body: (c) =>
      `<path d="M0 8a8 8 0 0 0 16 0a8 8 0 0 0 16 0M-8 24a8 8 0 0 0 16 0a8 8 0 0 0 16 0a8 8 0 0 0 16 0" stroke="${c}" stroke-width="1.2" fill="none"/>`,
  },
  hearts: {
    size: 48,
    body: (c) => `<path d="M24 32C10 22 14 12 24 20C34 12 38 22 24 32Z" fill="${c}"/>`,
  },
  stars: {
    size: 48,
    body: (c) =>
      `<g fill="${c}"><polygon points="24,17 25.76,21.57 30.66,21.84 26.85,24.93 28.11,29.66 24,27 19.89,29.66 21.15,24.93 17.34,21.84 22.24,21.57"/><circle cx="6" cy="40" r="1.2"/><circle cx="42" cy="8" r="1"/></g>`,
  },
  leaves: {
    size: 60,
    body: (c) =>
      `<g fill="none" stroke="${c}" stroke-width="1.2" stroke-linecap="round"><path d="M30 10c8 8 8 18 0 26-8-8-8-18 0-26z"/><path d="M30 36v14"/></g>`,
  },
  grid: {
    size: 32,
    body: (c) =>
      `<path d="M0 0H32M0 0V32" stroke="${c}" stroke-width="0.8" fill="none"/>`,
  },
  sparkle: {
    size: 64,
    body: (c) =>
      `<g fill="${c}"><path d="M32 20Q33 31 44 32Q33 33 32 44Q31 33 20 32Q31 31 32 20Z"/><path d="M8 4Q8.6 7.4 12 8Q8.6 8.6 8 12Q7.4 8.6 4 8Q7.4 7.4 8 4Z"/><path d="M54 48Q54.6 51.4 58 52Q54.6 52.6 54 56Q53.4 52.6 50 52Q53.4 51.4 54 48Z"/></g>`,
  },
  artdeco: {
    size: 48,
    body: (c) =>
      `<g fill="none" stroke="${c}" stroke-width="1">${[
        [0, 0],
        [48, 0],
        [0, 48],
        [48, 48],
      ]
        .map(
          ([x, y]) =>
            `<circle cx="${x}" cy="${y}" r="12"/><circle cx="${x}" cy="${y}" r="24"/>`,
        )
        .join('')}</g>`,
  },
  rings: {
    size: 40,
    body: (c) =>
      `<g fill="none" stroke="${c}" stroke-width="1">${[
        [0, 0],
        [40, 0],
        [0, 40],
        [40, 40],
        [20, 20],
      ]
        .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="20"/>`)
        .join('')}</g>`,
  },
  quatrefoil: {
    size: 48,
    body: (c) =>
      `<g fill="none" stroke="${c}" stroke-width="1.2"><circle cx="24" cy="16" r="8"/><circle cx="24" cy="32" r="8"/><circle cx="16" cy="24" r="8"/><circle cx="32" cy="24" r="8"/></g>`,
  },
  zigzag: {
    size: 24,
    body: (c) =>
      `<path d="M0 6L6 0L12 6L18 0L24 6M0 18L6 12L12 18L18 12L24 18" stroke="${c}" stroke-width="1.2" fill="none"/>`,
  },
  bubbles: {
    size: 72,
    body: (c) =>
      `<g fill="none" stroke="${c}" stroke-width="1.2"><circle cx="16" cy="18" r="8"/><circle cx="50" cy="12" r="4"/><circle cx="40" cy="46" r="10"/><circle cx="12" cy="56" r="5"/><circle cx="64" cy="62" r="6"/></g>`,
  },
  crosses: {
    size: 20,
    body: (c) =>
      `<path d="M7 7l6 6M13 7l-6 6" stroke="${c}" stroke-width="1.2" stroke-linecap="round" fill="none"/>`,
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
