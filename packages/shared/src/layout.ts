// packages/shared/src/layout.ts
// Layout math: elements are stored in percent of the section box; renderers/editors need pixels.

import type { Layout, LayoutBox } from './metadata';

export type Device = 'desktop' | 'tablet' | 'mobile';

export interface Size {
  width: number;
  height: number;
}

export interface PxRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export function percentToPx(percent: number, total: number): number {
  return (percent / 100) * total;
}

export function pxToPercent(px: number, total: number): number {
  if (total <= 0) return 0;
  return (px / total) * 100;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Rounds to 3 decimals so repeated drag/resize cycles do not accumulate float noise in the metadata. */
export function roundPercent(value: number): number {
  return Math.round(value * 1000) / 1000;
}

/** Applies the mobile override (if any) on top of the base layout for the given device. */
export function resolveLayout(layout: Layout, device: Device): LayoutBox {
  const { breakpoints, ...base } = layout;
  if (device === 'mobile' && breakpoints?.mobile) {
    return { ...base, ...breakpoints.mobile };
  }
  return base;
}

export function layoutToPx(layout: LayoutBox, box: Size): PxRect {
  return {
    x: percentToPx(layout.x, box.width),
    y: percentToPx(layout.y, box.height),
    w: percentToPx(layout.w, box.width),
    h: percentToPx(layout.h, box.height),
  };
}

export function pxToLayout(
  rect: PxRect,
  box: Size,
): Pick<LayoutBox, 'x' | 'y' | 'w' | 'h'> {
  return {
    x: roundPercent(pxToPercent(rect.x, box.width)),
    y: roundPercent(pxToPercent(rect.y, box.height)),
    w: roundPercent(pxToPercent(rect.w, box.width)),
    h: roundPercent(pxToPercent(rect.h, box.height)),
  };
}

/** Section box height for a given width, from the section's aspect ratio (width / height). */
export function sectionHeightFor(width: number, aspectRatio: number): number {
  return width / aspectRatio;
}
