// packages/shared/src/checklist.ts
// The pre-submit checklist. One pure engine shared by the submit page (friendly, clickable
// results) and the server (blocking items are re-checked on every publish, so the UI is not the
// only line of defence).
//
// Items carry a stable `code` + `params` so the client can localise them; `message` is an English
// fallback used in API errors and tests.

import { contrastRatio, requiredContrast } from './contrast';
import type { InvitationElement, InvitationMetadata, Section } from './metadata';

export type ChecklistSeverity = 'error' | 'warning';
export type ChecklistGroup = 'details' | 'photos' | 'content' | 'readability';

export const CHECKLIST_CODES = [
  'title',
  'hosts',
  'date',
  'venue',
  'datePast',
  'altText',
  'placeholder',
  'sampleHosts',
  'sampleVenue',
  'sampleText',
  'contrast',
] as const;
export type ChecklistCode = (typeof CHECKLIST_CODES)[number];

export const CHECKLIST_GROUP_OF: Record<ChecklistCode, ChecklistGroup> = {
  title: 'details',
  hosts: 'details',
  date: 'details',
  venue: 'details',
  datePast: 'details',
  altText: 'photos',
  placeholder: 'content',
  sampleHosts: 'content',
  sampleVenue: 'content',
  sampleText: 'content',
  contrast: 'readability',
};

/** Order the groups are shown in. */
export const CHECKLIST_GROUPS: readonly ChecklistGroup[] = [
  'details',
  'photos',
  'content',
  'readability',
];

/** Where the editor should take the user to fix an item. */
export interface ChecklistTarget {
  sectionId?: string;
  elementId?: string;
  /** Open this properties tab (event details hold title, hosts, date and venue). */
  tab?: 'event';
}

export interface ChecklistItem {
  /** Unique within one result; stable across runs for the same problem. */
  id: string;
  code: ChecklistCode;
  severity: ChecklistSeverity;
  group: ChecklistGroup;
  /** English fallback. The UI localises from `code` + `params`. */
  message: string;
  params: Record<string, string | number>;
  target?: ChecklistTarget;
}

export interface ChecklistOptions {
  /**
   * The template's untouched default document. When given, sample names and venues that were
   * never replaced are reported.
   */
  defaults?: InvitationMetadata;
  /** Today as YYYY-MM-DD, for the "date is in the past" warning. Defaults to the UTC date. */
  today?: string;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const PLACEHOLDER_PATTERNS: readonly RegExp[] = [
  /\byour\s+(?:\w+\s+)?\w+\s+here\b/i, // "Your Name Here"
  /\b(?:name|names|text|title|date|venue|address|message)\s+here\b/i,
  /\blorem\s+ipsum\b/i,
  /^\s*(?:tbd|tba|xxx+|todo|placeholder)\s*$/i,
  /\[\s*(?:your\s+)?(?:name|names|date|venue|text|title|address|host)[^\]]*\]/i, // "[Name]"
  /\{\{[^}]*\}\}/, // "{{name}}"
];

export function looksLikePlaceholder(text: string): boolean {
  return PLACEHOLDER_PATTERNS.some((re) => re.test(text));
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Whole-word, case-insensitive, Unicode-aware search. */
function containsWord(text: string, token: string): boolean {
  const t = token.trim();
  if (!t) return false;
  const re = new RegExp(
    `(?<![\\p{L}\\p{N}])${escapeRe(t).replace(/\s+/g, '\\s+')}(?![\\p{L}\\p{N}])`,
    'iu',
  );
  return re.test(text);
}

const snippet = (text: string, max = 40): string => {
  const flat = text.replace(/\s+/g, ' ').trim();
  return flat.length > max ? `${flat.slice(0, max - 1)}…` : flat;
};

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

function visibleSections(metadata: InvitationMetadata): Section[] {
  return metadata.sections.filter((s) => s.visible);
}

function textElements(
  metadata: InvitationMetadata,
): { section: Section; element: InvitationElement; value: string }[] {
  const out: { section: Section; element: InvitationElement; value: string }[] = [];
  for (const section of visibleSections(metadata)) {
    for (const element of section.elements) {
      const value = element.text?.value.trim();
      if (element.kind === 'text' && value) out.push({ section, element, value });
    }
  }
  return out;
}

function overlapArea(a: InvitationElement['layout'], b: InvitationElement['layout']) {
  const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  return w > 0 && h > 0 ? w * h : 0;
}

/** Text sitting on a photo has an unknown backdrop, so it is not judged against the section. */
function sitsOnImage(section: Section, el: InvitationElement): boolean {
  const area = el.layout.w * el.layout.h;
  if (area <= 0) return false;
  return section.elements.some(
    (o) => o.kind === 'image' && overlapArea(el.layout, o.layout) / area >= 0.25,
  );
}

/** Colours the text may sit on, or null when the backdrop is a photo (unknown). */
function backdropOf(section: Section): { colors: string[]; overlay: number } | null {
  const bg = section.background;
  if (bg.type === 'color') return { colors: [bg.value], overlay: bg.overlayOpacity };
  if (bg.type === 'gradient') {
    const stops = bg.value.match(/#[0-9a-f]{3,8}\b/gi) ?? [];
    return stops.length ? { colors: stops, overlay: bg.overlayOpacity } : null;
  }
  return null;
}

// ---------------------------------------------------------------------------
// The checklist
// ---------------------------------------------------------------------------

export function buildChecklist(
  metadata: InvitationMetadata,
  options: ChecklistOptions = {},
): ChecklistItem[] {
  const items: ChecklistItem[] = [];
  const add = (
    code: ChecklistCode,
    severity: ChecklistSeverity,
    id: string,
    message: string,
    params: Record<string, string | number> = {},
    target?: ChecklistTarget,
  ) =>
    items.push({
      id: `${code}:${id}`,
      code,
      severity,
      group: CHECKLIST_GROUP_OF[code],
      message,
      params,
      ...(target ? { target } : {}),
    });
  const eventTab: ChecklistTarget = { tab: 'event' };

  const { eventData, meta } = metadata;
  const defaults = options.defaults;
  const today = options.today ?? new Date().toISOString().slice(0, 10);
  const texts = textElements(metadata);

  // ── Event details ────────────────────────────────────────────────────────
  if (!meta.title.trim()) {
    add(
      'title',
      'error',
      'title',
      'Add a title. It is used for link previews.',
      {},
      eventTab,
    );
  }
  const hostNames = eventData.hosts.map((h) => h.name.trim()).filter(Boolean);
  if (hostNames.length === 0) {
    add('hosts', 'error', 'hosts', 'Add at least one host name.', {}, eventTab);
  }
  if (!eventData.date) {
    add('date', 'error', 'date', 'Choose the event date.', {}, eventTab);
  } else if (eventData.date < today) {
    add('datePast', 'warning', 'date', 'The event date is in the past.', {}, eventTab);
  }
  const hasVenueSection = visibleSections(metadata).some((s) => s.type === 'venue');
  if (
    hasVenueSection &&
    (!eventData.venue?.name.trim() || !eventData.venue.address.trim())
  ) {
    add('venue', 'error', 'venue', 'Add the venue name and address.', {}, eventTab);
  }

  // ── Photos ───────────────────────────────────────────────────────────────
  for (const section of visibleSections(metadata)) {
    for (const element of section.elements) {
      if (element.kind === 'image' && element.image && !element.image.alt.trim()) {
        add(
          'altText',
          'error',
          element.id,
          `A photo in the ${section.type} section has no description (alt text).`,
          { sectionType: section.type },
          { sectionId: section.id, elementId: element.id },
        );
      }
    }
  }

  // ── Placeholder and leftover sample text ─────────────────────────────────
  const eventPlaceholders: [string, string][] = [
    ['title', meta.title],
    ...eventData.hosts.map((h, i): [string, string] => [`host${i}`, h.name]),
    ['venueName', eventData.venue?.name ?? ''],
    ['venueAddress', eventData.venue?.address ?? ''],
  ];
  for (const [id, value] of eventPlaceholders) {
    if (value && looksLikePlaceholder(value)) {
      add(
        'placeholder',
        'error',
        id,
        `Replace the placeholder text "${snippet(value)}".`,
        { sample: snippet(value) },
        eventTab,
      );
    }
  }
  for (const { section, element, value } of texts) {
    if (looksLikePlaceholder(value)) {
      add(
        'placeholder',
        'error',
        element.id,
        `Replace the placeholder text "${snippet(value)}".`,
        { sample: snippet(value) },
        { sectionId: section.id, elementId: element.id },
      );
    }
  }

  if (defaults) {
    const sampleHosts = defaults.eventData.hosts
      .map((h) => h.name.trim())
      .filter(Boolean);
    if (
      sampleHosts.length > 0 &&
      hostNames.length > 0 &&
      hostNames.every((n) => sampleHosts.some((s) => same(s, n)))
    ) {
      add(
        'sampleHosts',
        'error',
        'hosts',
        `The host names are still the template sample (${snippet(hostNames.join(', '))}).`,
        { value: snippet(hostNames.join(', ')) },
        eventTab,
      );
    }
    const sampleVenue = defaults.eventData.venue?.name.trim();
    if (sampleVenue && eventData.venue && same(eventData.venue.name, sampleVenue)) {
      add(
        'sampleVenue',
        'error',
        'venue',
        `The venue is still the template sample (${snippet(sampleVenue)}).`,
        { value: snippet(sampleVenue) },
        eventTab,
      );
    }

    // Sample names left behind in free text. A warning, not an error: the match is a heuristic
    // ("Priya's family" may be a real person), so it must never be the thing that blocks a user.
    const currentWords = new Set(
      hostNames.flatMap((n) => n.toLowerCase().split(/\s+/)).filter(Boolean),
    );
    const sampleTokens = sampleHosts
      .flatMap((n) => n.split(/\s+/))
      .filter((w) => w.length >= 3 && !currentWords.has(w.toLowerCase()));
    // "The Garden" is only a leftover when the user's own venue does not contain it
    // ("The Garden Room" legitimately does).
    const currentVenue = eventData.venue?.name.trim().toLowerCase() ?? '';
    const sampleVenuePhrase =
      sampleVenue && !currentVenue.includes(sampleVenue.toLowerCase()) ? sampleVenue : '';
    const leftover = (value: string): string | undefined =>
      [...sampleTokens, sampleVenuePhrase].find((t) => t && containsWord(value, t));

    const sources: { id: string; value: string; target: ChecklistTarget }[] = [
      { id: 'title', value: meta.title, target: eventTab },
      ...texts.map(({ section, element, value }) => ({
        id: element.id,
        value,
        target: { sectionId: section.id, elementId: element.id },
      })),
    ];
    for (const src of sources) {
      const hit = leftover(src.value);
      if (hit) {
        add(
          'sampleText',
          'warning',
          src.id,
          `Sample text "${hit}" is still in your invitation.`,
          { sample: hit },
          src.target,
        );
      }
    }
  }

  // ── Readability (advisory) ───────────────────────────────────────────────
  const scale = metadata.theme.baseFontScale;
  for (const { section, element, value } of texts) {
    if (element.slot === 'footer.watermark') continue;
    const opacity = element.style?.opacity ?? 1;
    if (opacity === 0 || sitsOnImage(section, element)) continue;
    const backdrop = backdropOf(section);
    if (!backdrop) continue;

    const fg = element.style?.color ?? metadata.theme.palette.text;
    const ratios = backdrop.colors
      .map((bg) => contrastRatio(fg, bg, opacity, backdrop.overlay))
      .filter((r): r is number => r !== null);
    if (ratios.length === 0) continue;
    const ratio = Math.min(...ratios);
    const required = requiredContrast(
      (element.style?.fontSize ?? 16) * scale,
      element.style?.fontWeight ?? 400,
    );
    if (ratio < required) {
      const shown = (Math.floor(ratio * 10) / 10).toFixed(1);
      add(
        'contrast',
        'warning',
        element.id,
        `Text "${snippet(value)}" is hard to read here (contrast ${shown}:1, needs ${required}:1).`,
        { sample: snippet(value), ratio: shown, required },
        { sectionId: section.id, elementId: element.id },
      );
    }
  }

  return items;
}

export interface ChecklistSummary {
  errors: number;
  warnings: number;
  /** True when nothing blocks publishing. */
  canPublish: boolean;
}

export function summarizeChecklist(items: readonly ChecklistItem[]): ChecklistSummary {
  const errors = items.filter((i) => i.severity === 'error').length;
  return { errors, warnings: items.length - errors, canPublish: errors === 0 };
}
