import type { Section } from '@lets-celebrate/shared';
import type { CardDef } from './types';

/**
 * Group elements into cards by numbered slot: `cardsBySlot(section, ['timeline.title.', 'timeline.details.'])`
 * returns one card per index, so events the user adds or removes in the editor stay grouped.
 */
export function cardsBySlot(
  section: Section,
  prefixes: string[],
  base: Omit<CardDef, 'key' | 'ids'>,
  key = 'card',
): CardDef[] {
  const groups = new Map<string, string[]>();
  for (const el of section.elements) {
    const slot = el.slot;
    if (!slot) continue;
    const prefix = prefixes.find((p) => slot.startsWith(p));
    if (!prefix) continue;
    const n = slot.slice(prefix.length);
    groups.set(n, [...(groups.get(n) ?? []), el.id]);
  }
  return [...groups.entries()].map(([n, ids]) => ({ ...base, key: `${key}-${n}`, ids }));
}
