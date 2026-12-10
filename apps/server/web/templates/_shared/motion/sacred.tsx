'use client';

/**
 * Sacred-content guard (§3). One place decides what may never receive a depth effect, so a
 * template cannot override it:
 *   - elements whose slot is listed in the template's sacred rules
 *   - any text containing Devanagari, Arabic, Urdu or Gurmukhi script
 *   - sacred symbol icons (Om, Ik Onkar, Khanda, crescent, cross)
 *   - every element of a section listed as sacred
 *
 * `SacredBlock` is the React-side wrapper: it forces every descendant flat and still.
 */

import React from 'react';
import type { InvitationElement, Section } from '@lets-celebrate/shared';
import type { SacredRules } from './types';

/** Devanagari, Arabic (+ supplement/extended/presentation forms) and Gurmukhi. */
const SACRED_SCRIPT =
  /[\u0900-\u097F\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF\u0A00-\u0A7F]/;

export const SACRED_ICONS = new Set([
  'om',
  'cross',
  'crescent',
  'crescent-moon',
  'ik-onkar',
  'khanda',
]);

export function matchesSlot(
  patterns: string[] | undefined,
  slot: string | undefined,
): boolean {
  if (!slot || !patterns) return false;
  return patterns.some((p) =>
    p.endsWith('*')
      ? slot.startsWith(p.slice(0, -1))
      : p.endsWith('.')
        ? slot.startsWith(p)
        : slot === p,
  );
}

export function isSacredIcon(el: InvitationElement): boolean {
  return el.kind === 'icon' && !!el.icon && SACRED_ICONS.has(el.icon.name);
}

export function isSacredElement(
  el: InvitationElement,
  section: Section,
  rules: SacredRules,
): boolean {
  if (rules.sections?.includes(section.id)) return true;
  if (matchesSlot(rules.slots, el.slot)) return true;
  if (isSacredIcon(el)) return true;
  if (el.kind === 'text' && el.text && SACRED_SCRIPT.test(el.text.value)) return true;
  return false;
}

/** True when the text may use Latin-only effects (extrusion, letter or word reveals). */
export function isLatinText(el: InvitationElement): boolean {
  return el.kind === 'text' && !!el.text && !SACRED_SCRIPT.test(el.text.value);
}

/** Forces everything inside to stay flat and still. */
export function SacredBlock({
  children,
  style,
}: {
  children?: React.ReactNode;
  style?: React.CSSProperties;
}) {
  return (
    <div data-lc-sacred="" style={{ pointerEvents: 'none', ...style }}>
      {children}
    </div>
  );
}
