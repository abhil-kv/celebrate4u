// packages/shared/src/contrast.ts
// WCAG 2.x contrast maths for hex colours. Pure, so the editor, the submit checklist and the
// server all agree on the numbers.

export interface Rgba {
  r: number; // 0..255
  g: number;
  b: number;
  a: number; // 0..1
}

/** Parses #rgb, #rgba, #rrggbb and #rrggbbaa. Returns null for anything else. */
export function parseHexColor(value: string): Rgba | null {
  const m = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(value.trim());
  if (!m) return null;
  let hex = m[1];
  if (hex.length <= 4) {
    hex = [...hex].map((c) => c + c).join('');
  }
  const n = (i: number) => parseInt(hex.slice(i, i + 2), 16);
  return { r: n(0), g: n(2), b: n(4), a: hex.length === 8 ? n(6) / 255 : 1 };
}

/** `fg` composited over `bg` (alpha of `bg` is ignored: callers pass an opaque backdrop). */
function over(fg: Rgba, bg: Rgba, extraOpacity: number): Rgba {
  const a = Math.min(1, Math.max(0, fg.a * extraOpacity));
  return {
    r: fg.r * a + bg.r * (1 - a),
    g: fg.g * a + bg.g * (1 - a),
    b: fg.b * a + bg.b * (1 - a),
    a: 1,
  };
}

function channel(v: number): number {
  const c = v / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

export function relativeLuminance({ r, g, b }: Rgba): number {
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/**
 * Contrast ratio (1..21) of text colour `fg` on backdrop `bg`. `fgOpacity` is the element's CSS
 * opacity. A translucent backdrop is composited over white. `overlay` is the opacity of a black
 * layer drawn over the backdrop (a section's `overlayOpacity`). Returns null if a colour cannot
 * be parsed.
 */
export function contrastRatio(
  fg: string,
  bg: string,
  fgOpacity = 1,
  overlay = 0,
): number | null {
  const f = parseHexColor(fg);
  const b = parseHexColor(bg);
  if (!f || !b) return null;
  const white: Rgba = { r: 255, g: 255, b: 255, a: 1 };
  const black: Rgba = { r: 0, g: 0, b: 0, a: 1 };
  const backdrop = over(black, over(b, white, 1), overlay);
  const text = over(f, backdrop, fgOpacity);
  const l1 = relativeLuminance(text);
  const l2 = relativeLuminance(backdrop);
  const [hi, lo] = l1 >= l2 ? [l1, l2] : [l2, l1];
  return (hi + 0.05) / (lo + 0.05);
}

/** WCAG AA threshold: 3:1 for large text (>= 24px, or >= 18.66px bold), 4.5:1 otherwise. */
export function requiredContrast(fontSizePx: number, fontWeight: number): 3 | 4.5 {
  const large = fontSizePx >= 24 || (fontSizePx >= 18.66 && fontWeight >= 700);
  return large ? 3 : 4.5;
}
