// Resolves an element's (partly unset) text style into concrete values for the editor controls.

import type { InvitationElement, Theme } from '@lets-celebrate/shared';
import { nearestWeight } from '../fonts';

export type TextAlign = 'left' | 'center' | 'right' | 'justify';

export interface ResolvedTextStyle {
  fontFamily: string;
  fontSize: number;
  fontWeight: number;
  italic: boolean;
  color: string;
  textAlign: TextAlign;
  letterSpacing: number;
  lineHeight: number;
  uppercase: boolean;
}

export const FONT_SIZE_RANGE = { min: 6, max: 400 } as const;
export const LETTER_SPACING_RANGE = { min: -0.2, max: 2 } as const;
export const LINE_HEIGHT_RANGE = { min: 0.5, max: 4 } as const;

export function resolveTextStyle(el: InvitationElement, theme: Theme): ResolvedTextStyle {
  const s = el.style ?? {};
  return {
    fontFamily: s.fontFamily ?? theme.fonts.body.family,
    fontSize: s.fontSize ?? 16,
    fontWeight: s.fontWeight ?? theme.fonts.body.weight,
    italic: s.fontStyle === 'italic',
    color: s.color ?? theme.palette.text,
    textAlign: s.textAlign ?? 'left',
    letterSpacing: s.letterSpacing ?? 0,
    lineHeight: s.lineHeight ?? 1.3,
    uppercase: s.textTransform === 'uppercase',
  };
}

export const isBold = (weight: number): boolean => weight >= 600;

/** The weight the Bold button switches to: regular when bold, otherwise bold (family permitting). */
export function toggledWeight(family: string, weight: number): number {
  return nearestWeight(family, isBold(weight) ? 400 : 700);
}
