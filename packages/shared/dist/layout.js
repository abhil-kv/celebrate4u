'use strict';
// packages/shared/src/layout.ts
// Layout math: elements are stored in percent of the section box; renderers/editors need pixels.
Object.defineProperty(exports, '__esModule', { value: true });
exports.percentToPx = percentToPx;
exports.pxToPercent = pxToPercent;
exports.clamp = clamp;
exports.roundPercent = roundPercent;
exports.resolveLayout = resolveLayout;
exports.layoutToPx = layoutToPx;
exports.pxToLayout = pxToLayout;
exports.sectionHeightFor = sectionHeightFor;
function percentToPx(percent, total) {
  return (percent / 100) * total;
}
function pxToPercent(px, total) {
  if (total <= 0) return 0;
  return (px / total) * 100;
}
function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}
/** Rounds to 3 decimals so repeated drag/resize cycles do not accumulate float noise in the metadata. */
function roundPercent(value) {
  return Math.round(value * 1000) / 1000;
}
/** Applies the mobile override (if any) on top of the base layout for the given device. */
function resolveLayout(layout, device) {
  const { breakpoints, ...base } = layout;
  if (device === 'mobile' && breakpoints?.mobile) {
    return { ...base, ...breakpoints.mobile };
  }
  return base;
}
function layoutToPx(layout, box) {
  return {
    x: percentToPx(layout.x, box.width),
    y: percentToPx(layout.y, box.height),
    w: percentToPx(layout.w, box.width),
    h: percentToPx(layout.h, box.height),
  };
}
function pxToLayout(rect, box) {
  return {
    x: roundPercent(pxToPercent(rect.x, box.width)),
    y: roundPercent(pxToPercent(rect.y, box.height)),
    w: roundPercent(pxToPercent(rect.w, box.width)),
    h: roundPercent(pxToPercent(rect.h, box.height)),
  };
}
/** Section box height for a given width, from the section's aspect ratio (width / height). */
function sectionHeightFor(width, aspectRatio) {
  return width / aspectRatio;
}
//# sourceMappingURL=layout.js.map
