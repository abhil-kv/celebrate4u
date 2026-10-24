// Event-data bindings: a text element with `text.key` mirrors a part of `eventData`.
// When the event data changes, the old token inside each bound text is swapped for the new one,
// so "21 March 2026 · Jaipur" keeps its " · Jaipur" while the date follows the date field.
//
// Limitation: a token that was cleared (empty) cannot be located again, so a text whose source
// field was emptied keeps its last value until the user edits it. Tokens only match as whole
// words, so a one-letter name never rewrites letters inside other words.

import type { EventData, InvitationMetadata } from '@lets-celebrate/shared';

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

/** `2026-03-21` -> `21 March 2026`. */
export function formatLongDate(iso: string | undefined): string {
  const m = iso ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso) : null;
  if (!m) return '';
  const month = MONTHS[Number(m[2]) - 1];
  return month ? `${Number(m[3])} ${month} ${m[1]}` : '';
}

function hostName(data: EventData, role: 'groom' | 'bride'): string {
  const host = data.hosts.find((h) => h.role?.trim().toLowerCase() === role);
  return host?.name.trim() ?? '';
}

const firstName = (name: string) => name.split(/\s+/)[0] ?? '';

/** The pieces of event data a binding key stands for, in a stable order. Empty = unknown. */
export function bindingTokens(key: string, data: EventData): string[] {
  switch (key) {
    case 'hero.date':
      return [formatLongDate(data.date)];
    case 'rsvp.deadline':
      return [formatLongDate(data.rsvp.deadline)];
    case 'venue.name':
    case 'hero.venueName':
      return [data.venue?.name.trim() ?? ''];
    case 'venue.address':
      return [data.venue?.address.trim() ?? ''];
    case 'couple.groomName':
      return [hostName(data, 'groom')];
    case 'couple.brideName':
      return [hostName(data, 'bride')];
    case 'hero.names':
      return [firstName(hostName(data, 'groom')), firstName(hostName(data, 'bride'))];
    default:
      return [];
  }
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** Matches the token even when the text wraps it over lines instead of single spaces. */
const flexible = (token: string) => escapeRe(token.trim()).replace(/\s+/g, '\\s+');

function replaceTokens(value: string, pairs: { from: string; to: string }[]): string {
  if (pairs.length === 0) return value;
  // Longest first, so "Meera Patel" wins over "Meera".
  const sorted = [...pairs].sort((a, b) => b.from.length - a.from.length);
  const matchers = sorted.map((p) => ({
    re: new RegExp(`^${flexible(p.from)}$`, 'u'),
    to: p.to,
  }));
  const all = new RegExp(
    `(?<![\\p{L}\\p{N}])(?:${sorted.map((p) => flexible(p.from)).join('|')})(?![\\p{L}\\p{N}])`,
    'gu',
  );
  // One pass over the original text, so swapping two names cannot cascade.
  return value.replace(all, (hit) => matchers.find((m) => m.re.test(hit))?.to ?? hit);
}

/** Rewrites every bound text for the change from `prev` to `next` event data. */
export function propagateBindings(
  metadata: InvitationMetadata,
  prev: EventData,
  next: EventData,
): InvitationMetadata {
  let changed = false;
  const sections = metadata.sections.map((section) => {
    let sectionChanged = false;
    const elements = section.elements.map((el) => {
      const key = el.text?.key;
      if (!key || !el.text) return el;
      const before = bindingTokens(key, prev);
      const after = bindingTokens(key, next);
      const pairs = before
        .map((from, i) => ({ from, to: after[i] ?? '' }))
        .filter((p) => p.from && p.to && p.from !== p.to);
      const value = replaceTokens(el.text.value, pairs);
      if (value === el.text.value) return el;
      sectionChanged = true;
      return { ...el, text: { ...el.text, value } };
    });
    if (!sectionChanged) return section;
    changed = true;
    return { ...section, elements };
  });
  return changed ? { ...metadata, sections } : metadata;
}
