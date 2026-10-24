// Accessible names for canvas elements and sections.

import type { InvitationElement, Section } from '@lets-celebrate/shared';
import type { EditorStrings } from '@/lib/i18n/editorStrings';

const MAX_LABEL_TEXT = 40;

export function elementLabel(el: InvitationElement, s: EditorStrings): string {
  const kind = s.elementKinds[el.kind] ?? el.kind;
  const raw = el.kind === 'button' ? el.button?.label : el.text?.value;
  const text = raw?.replace(/\s+/g, ' ').trim();
  if (!text) return kind;
  return `${kind}: ${text.length > MAX_LABEL_TEXT ? `${text.slice(0, MAX_LABEL_TEXT)}…` : text}`;
}

export function sectionLabel(section: Section, s: EditorStrings): string {
  return s.sectionTypes[section.type] ?? section.type;
}
