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
export declare function percentToPx(percent: number, total: number): number;
export declare function pxToPercent(px: number, total: number): number;
export declare function clamp(value: number, min: number, max: number): number;
/** Rounds to 3 decimals so repeated drag/resize cycles do not accumulate float noise in the metadata. */
export declare function roundPercent(value: number): number;
/** Applies the mobile override (if any) on top of the base layout for the given device. */
export declare function resolveLayout(layout: Layout, device: Device): LayoutBox;
export declare function layoutToPx(layout: LayoutBox, box: Size): PxRect;
export declare function pxToLayout(
  rect: PxRect,
  box: Size,
): Pick<LayoutBox, 'x' | 'y' | 'w' | 'h'>;
/** Section box height for a given width, from the section's aspect ratio (width / height). */
export declare function sectionHeightFor(width: number, aspectRatio: number): number;
//# sourceMappingURL=layout.d.ts.map
