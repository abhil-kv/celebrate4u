/**
 * Per-template design tokens for the wedding set (readmeFiles/unique.md sections 3 and 4).
 *
 * `dna.json` (next to each template) names the variant of every part. This file holds what the
 * renderer needs to turn a handful of those parts into pixels: the theme choices that must
 * match the DNA card (heading and body family, radius, background pattern, ground colour), the
 * CSS tokens for shadow, stroke and easing, and the element variants (button, divider,
 * countdown) that TemplateRenderer exposes to the element components through context.
 */

import type { Theme } from '@lets-celebrate/shared';

export type ButtonVariant =
  | 'filigree-pill'
  | 'underlined-link'
  | 'glass-pill'
  | 'star-circle'
  | 'octagon-outline'
  | 'lantern'
  | 'pointed-arch'
  | 'wax-seal'
  | 'stitched-patch'
  | 'ghost-rect';

export type DividerVariant =
  | 'scroll-flourish'
  | 'leaf-sprig'
  | 'light-pulse'
  | 'constellation'
  | 'eight-point-star'
  | 'horizon-star'
  | 'lead-arch'
  | 'washi-tape'
  | 'zigzag-stitch'
  | 'centre-out';

export type CountdownVariant =
  | 'medallion'
  | 'sentence'
  | 'flip-tiles'
  | 'orbit-rings'
  | 'star-markers'
  | 'lantern-numbers'
  | 'pane-tiles'
  | 'tear-off'
  | 'stitched-counters'
  | 'days-bar';

export type MotionEase = 'easeOut' | 'easeInOut' | 'circOut' | 'backOut';

export interface WeddingDna {
  /** Heading and body families, radius, pattern and ground must match the DNA card. */
  heading: string;
  body: string;
  radius: number;
  pattern: NonNullable<Theme['backgroundPattern']>['type'];
  patternOpacity: number;
  ground: string;
  /** CSS tokens, exposed as --t-shadow, --t-stroke and --t-ease-ms. */
  shadow: string;
  stroke: string;
  easingMs: number;
  ease: MotionEase;
  button: ButtonVariant;
  divider: DividerVariant;
  countdown: CountdownVariant;
}

export const WEDDING_THEME_DNA: Readonly<Record<string, WeddingDna>> = {
  'wedding-01': {
    heading: 'Cinzel Decorative',
    body: 'EB Garamond',
    radius: 0,
    pattern: 'damask',
    patternOpacity: 0.08,
    ground: '#3B0910',
    shadow: '0 0 18px color-mix(in srgb, var(--t-secondary) 35%, transparent)',
    stroke: '3px double var(--t-secondary)',
    easingMs: 700,
    ease: 'easeInOut',
    button: 'filigree-pill',
    divider: 'scroll-flourish',
    countdown: 'medallion',
  },
  'wedding-02': {
    heading: 'Instrument Serif',
    body: 'Inter',
    radius: 0,
    pattern: 'botanical',
    patternOpacity: 0.12,
    ground: '#FBF8F1',
    shadow: 'none',
    stroke: '1px solid var(--t-secondary)',
    easingMs: 200,
    ease: 'easeOut',
    button: 'underlined-link',
    divider: 'leaf-sprig',
    countdown: 'sentence',
  },
  'wedding-03': {
    heading: 'Syne',
    body: 'Inter',
    radius: 24,
    pattern: 'dotgrid',
    patternOpacity: 0.16,
    ground: '#1A0B2E',
    shadow: '0 0 22px color-mix(in srgb, var(--t-primary) 45%, transparent)',
    stroke: '1px solid color-mix(in srgb, var(--t-text) 28%, transparent)',
    easingMs: 450,
    ease: 'backOut',
    button: 'glass-pill',
    divider: 'light-pulse',
    countdown: 'flip-tiles',
  },
  'wedding-04': {
    heading: 'Playfair Display',
    body: 'DM Sans',
    radius: 32,
    pattern: 'starfield',
    patternOpacity: 0.35,
    ground: '#0D0720',
    shadow: '0 0 28px color-mix(in srgb, var(--t-accent) 50%, transparent)',
    stroke: '1px solid color-mix(in srgb, var(--t-primary) 55%, transparent)',
    easingMs: 900,
    ease: 'easeInOut',
    button: 'star-circle',
    divider: 'constellation',
    countdown: 'orbit-rings',
  },
  'wedding-05': {
    heading: 'Cormorant Garamond',
    body: 'Jost',
    radius: 0,
    pattern: 'lattice',
    patternOpacity: 0.1,
    ground: '#03231F',
    shadow: 'none',
    stroke: '1.5px solid var(--t-primary)',
    easingMs: 500,
    ease: 'circOut',
    button: 'octagon-outline',
    divider: 'eight-point-star',
    countdown: 'star-markers',
  },
  'wedding-06': {
    heading: 'Fraunces',
    body: 'Manrope',
    radius: 10,
    pattern: 'none',
    patternOpacity: 0,
    ground: '#070B1F',
    shadow:
      '0 10px 24px rgba(0, 0, 0, 0.45), inset 0 0 18px color-mix(in srgb, var(--t-accent) 22%, transparent)',
    stroke: '1px solid var(--t-accent)',
    easingMs: 800,
    ease: 'easeOut',
    button: 'lantern',
    divider: 'horizon-star',
    countdown: 'lantern-numbers',
  },
  'wedding-07': {
    heading: 'Libre Baskerville',
    body: 'Lora',
    radius: 0,
    pattern: 'stone',
    patternOpacity: 0.1,
    ground: '#F4EFE6',
    shadow: '6px 10px 28px color-mix(in srgb, var(--t-accent) 32%, transparent)',
    stroke: '3px solid var(--t-text)',
    easingMs: 600,
    ease: 'easeInOut',
    button: 'pointed-arch',
    divider: 'lead-arch',
    countdown: 'pane-tiles',
  },
  'wedding-08': {
    heading: 'Great Vibes',
    body: 'Montserrat',
    radius: 6,
    pattern: 'linen',
    patternOpacity: 0.25,
    ground: '#FBF8F3',
    shadow: '0 1px 2px rgba(0, 0, 0, 0.12), 0 6px 14px rgba(0, 0, 0, 0.1)',
    stroke: '1px dashed var(--t-muted)',
    easingMs: 500,
    ease: 'backOut',
    button: 'wax-seal',
    divider: 'washi-tape',
    countdown: 'tear-off',
  },
  'wedding-09': {
    heading: 'Yatra One',
    body: 'Poppins',
    radius: 14,
    pattern: 'weave',
    patternOpacity: 0.14,
    ground: '#7A2A10',
    shadow: '5px 5px 0 var(--t-secondary)',
    stroke: '2px dashed var(--t-primary)',
    easingMs: 350,
    ease: 'backOut',
    button: 'stitched-patch',
    divider: 'zigzag-stitch',
    countdown: 'stitched-counters',
  },
  'wedding-10': {
    heading: 'Libre Caslon Display',
    body: 'Jost',
    radius: 0,
    pattern: 'none',
    patternOpacity: 0,
    ground: '#FFFDF8',
    shadow: 'none',
    stroke: '0.5px solid var(--t-muted)',
    easingMs: 300,
    ease: 'easeOut',
    button: 'ghost-rect',
    divider: 'centre-out',
    countdown: 'days-bar',
  },
};

export function getWeddingDna(templateId: string | undefined): WeddingDna | undefined {
  return templateId ? WEDDING_THEME_DNA[templateId] : undefined;
}

/** CSS custom properties for a wedding template's shadow, stroke and easing tokens. */
export function weddingTokenVars(dna: WeddingDna): Record<string, string> {
  return {
    '--t-shadow': dna.shadow,
    '--t-stroke': dna.stroke,
    '--t-ease-ms': `${dna.easingMs}ms`,
  };
}
