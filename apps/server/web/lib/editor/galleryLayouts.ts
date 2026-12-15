// Gallery wall layouts. Each preset is a set of picture frames (sizes in cm, as on a printed
// gallery-wall guide). `placeGalleryLayout` fits a preset into a gallery section: it returns the
// section aspect ratio and every frame as a percent box of that section.

import type { Section } from '@lets-celebrate/shared';

/** [x, y, w, h] in cm, measured from the top-left corner of the whole arrangement. */
export type Frame = readonly [x: number, y: number, w: number, h: number];

export interface GalleryLayout {
  id: string;
  name: string;
  /** Approximate size of the whole wall, for display. */
  dimensions: string;
  frames: readonly Frame[];
}

export const GALLERY_LAYOUTS: readonly GalleryLayout[] = [
  {
    id: 'compact-60x42',
    name: 'Compact Gallery Wall',
    dimensions: '60 × 42 cm',
    frames: [
      [0, 0, 15, 21],
      [17, 0, 15, 21],
      [1, 23, 30, 21],
      [35, 1, 30, 42],
    ],
  },
  {
    id: 'compact-90x65',
    name: 'Compact Gallery Wall',
    dimensions: '90 × 65 cm',
    frames: [
      [0, 10, 30, 42],
      [32, 0, 21, 30],
      [32, 32, 21, 30],
      [55, 10, 30, 42],
    ],
  },
  {
    id: 'small-120x75',
    name: 'Small Gallery Wall',
    dimensions: '120 × 75 cm',
    frames: [
      [0, 14, 21, 30],
      [27, 3, 30, 42],
      [63, 0, 40, 50],
      [108, 21, 21, 30],
      [4, 49, 50, 40],
      [62, 56, 50, 40],
    ],
  },
  {
    id: 'small-120x90',
    name: 'Small Gallery Wall',
    dimensions: '120 × 90 cm',
    frames: [
      [0, 0, 60, 42],
      [66, 0, 30, 42],
      [105, 0, 30, 42],
      [28, 51, 30, 42],
      [66, 51, 30, 42],
      [104, 51, 60, 42],
    ],
  },
  {
    id: 'medium-150x110',
    name: 'Medium Gallery Wall',
    dimensions: '150 × 110 cm',
    frames: [
      [27, 0, 42, 60],
      [75, 15, 60, 42],
      [0, 64, 60, 42],
      [63, 64, 42, 60],
      [111, 64, 42, 30],
    ],
  },
  {
    id: 'medium-180x130',
    name: 'Medium Gallery Wall',
    dimensions: '180 × 130 cm',
    frames: [
      [0, 32, 42, 60],
      [50, 0, 60, 84],
      [117, 18, 30, 42],
      [117, 70, 30, 42],
      [156, 34, 42, 60],
      [50, 90, 60, 42],
    ],
  },
  {
    id: 'medium-150x150',
    name: 'Medium Gallery Wall',
    dimensions: '150 × 150 cm',
    frames: [
      [0, 0, 42, 60],
      [63, 0, 30, 42],
      [111, 1, 60, 42],
      [0, 68, 42, 30],
      [55, 54, 60, 42],
      [126, 51, 42, 30],
      [0, 107, 60, 42],
      [75, 107, 30, 42],
      [126, 92, 42, 60],
    ],
  },
  {
    id: 'large-190x175',
    name: 'Large Gallery Wall',
    dimensions: '190 × 175 cm',
    frames: [
      [2, 28, 30, 42],
      [36, 0, 60, 85],
      [100, 38, 21, 30],
      [125, 12, 42, 60],
      [171, 38, 21, 30],
      [0, 92, 21, 30],
      [25, 92, 42, 60],
      [71, 92, 30, 42],
      [105, 92, 21, 30],
      [130, 92, 60, 85],
    ],
  },
  {
    id: 'large-225x170',
    name: 'Large Gallery Wall',
    dimensions: '225 × 170 cm',
    frames: [
      [0, 16, 80, 120],
      [94, 0, 50, 70],
      [94, 81, 50, 70],
      [157, 8, 70, 100],
      [155, 112, 42, 60],
      [199, 112, 42, 60],
    ],
  },
  {
    id: 'large-240x190',
    name: 'Large Gallery Wall',
    dimensions: '240 × 190 cm',
    frames: [
      [0, 28, 70, 50],
      [76, 29, 38, 54],
      [121, 24, 46, 64],
      [174, 0, 70, 100],
      [31, 88, 70, 100],
      [109, 105, 34, 45],
      [149, 105, 50, 68],
      [206, 104, 70, 50],
    ],
  },
  {
    id: 'large-230x210',
    name: 'Large Gallery Wall',
    dimensions: '230 × 210 cm',
    frames: [
      [8, 28, 70, 95],
      [93, 7, 46, 35],
      [153, 0, 34, 47],
      [199, 0, 34, 47],
      [90, 52, 50, 71],
      [153, 60, 97, 72],
      [0, 134, 35, 48],
      [45, 134, 35, 48],
      [90, 131, 50, 69],
      [148, 141, 30, 42],
      [184, 141, 30, 42],
      [220, 141, 30, 42],
    ],
  },
  {
    id: 'large-300x210',
    name: 'Large Gallery Wall',
    dimensions: '300 × 210 cm',
    frames: [0, 1].flatMap((row) =>
      [0, 1, 2, 3].map((col): Frame => [col * 74, row * 104, 70, 100]),
    ),
  },
];

export interface GalleryPlacement {
  aspectRatio: number;
  boxes: { x: number; y: number; w: number; h: number }[];
}

// Section geometry, in fractions of the section width.
const SIDE_MARGIN = 0.04;
const BOTTOM_MARGIN = 0.04;
const DEFAULT_TOP = 0.12;
const MIN_TOP = 0.08;
const MAX_TOP = 0.3;

const round = (n: number, places = 2) => {
  const f = 10 ** places;
  return Math.round(n * f) / f;
};

export function layoutBounds(layout: GalleryLayout): {
  minX: number;
  minY: number;
  w: number;
  h: number;
} {
  const minX = Math.min(...layout.frames.map((f) => f[0]));
  const minY = Math.min(...layout.frames.map((f) => f[1]));
  const maxX = Math.max(...layout.frames.map((f) => f[0] + f[2]));
  const maxY = Math.max(...layout.frames.map((f) => f[1] + f[3]));
  return { minX, minY, w: maxX - minX, h: maxY - minY };
}

/**
 * Fits a layout into a section. `top` is the room kept free above the frames (for the title), as
 * a fraction of the section width.
 */
export function placeGalleryLayout(layout: GalleryLayout, top: number): GalleryPlacement {
  const b = layoutBounds(layout);
  const scale = (1 - 2 * SIDE_MARGIN) / b.w; // section widths per cm
  const height = top + b.h * scale + BOTTOM_MARGIN; // section height, in section widths
  return {
    aspectRatio: round(1 / height, 4),
    boxes: layout.frames.map(([x, y, w, h]) => ({
      x: round((SIDE_MARGIN + (x - b.minX) * scale) * 100),
      y: round(((top + (y - b.minY) * scale) / height) * 100),
      w: round(w * scale * 100),
      h: round(((h * scale) / height) * 100),
    })),
  };
}

/**
 * Room the frames must leave above them: the lowest edge of any text near the top of the
 * section (the title) on the given device, as a fraction of the section width.
 */
export function galleryTopReserve(section: Section, mobile: boolean): number {
  const ratio = mobile
    ? (section.mobileAspectRatio ?? section.aspectRatio)
    : section.aspectRatio;
  let bottom = 0;
  for (const el of section.elements) {
    if (el.kind !== 'text') continue;
    const { y, h } = mobile
      ? { ...el.layout, ...el.layout.breakpoints?.mobile }
      : el.layout;
    if (y < 30) bottom = Math.max(bottom, (y + h) / 100 / ratio);
  }
  if (bottom === 0) return DEFAULT_TOP;
  return Math.min(MAX_TOP, Math.max(MIN_TOP, bottom + 0.02));
}

const TOLERANCE = 0.3; // percent

/** The preset a gallery section currently follows, or null once the photos were moved by hand. */
export function detectGalleryLayout(section: Section): string | null {
  const photos = section.elements.filter((e) => e.kind === 'image');
  if (photos.length === 0) return null;
  // Read the room above the frames from the photos themselves; the title may have moved.
  const top = Math.min(...photos.map((p) => p.layout.y)) / 100 / section.aspectRatio;
  for (const layout of GALLERY_LAYOUTS) {
    if (layout.frames.length !== photos.length) continue;
    const { aspectRatio, boxes } = placeGalleryLayout(layout, top);
    if (Math.abs(aspectRatio - section.aspectRatio) > 0.01) continue;
    const free = [...boxes];
    const matches = photos.every((p) => {
      const i = free.findIndex(
        (b) =>
          Math.abs(b.x - p.layout.x) <= TOLERANCE &&
          Math.abs(b.y - p.layout.y) <= TOLERANCE &&
          Math.abs(b.w - p.layout.w) <= TOLERANCE &&
          Math.abs(b.h - p.layout.h) <= TOLERANCE,
      );
      if (i < 0) return false;
      free.splice(i, 1);
      return true;
    });
    if (matches) return layout.id;
  }
  return null;
}
