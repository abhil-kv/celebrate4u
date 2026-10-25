// Two-way sync between the event details form (`eventData`) and the texts on the template.
//
// Forward (form -> template): when event data changes, the old value inside every editable text is
// swapped for the new one, so "Saturday, 14 March 2026 · 11 AM" keeps its wording while the
// weekday, date and time follow the form. Texts with a `text.key` are always synced; other
// editable texts are synced whenever they contain a value from the form (date, time, venue,
// RSVP deadline, host names, schedule titles / locations).
//
// Reverse (template -> form): once an edit of a text is finished, the edit is located inside one
// of the form values the old text showed. If the new wording of that value is understood (a real
// date, a clock time, any text for names / venue), the form follows, and the change then flows
// forward to every other text that shows the same value.
//
// Limitations: a value that was cleared (empty) cannot be located again, and an edit that changes
// two different values at once, or a date / time that is not a recognisable date / time, only
// changes the text. Matches are whole words only, so a short name never rewrites letters inside
// other words. A schedule title is only synced when it is the whole text, so a heading such as
// "Wedding Celebrations" is not mistaken for the "Wedding" entry.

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

const WEEKDAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

const pad2 = (n: number) => String(n).padStart(2, '0');

/** `2026-03-21` -> `21 March 2026`. */
export function formatLongDate(iso: string | undefined): string {
  const m = iso ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso) : null;
  if (!m) return '';
  const month = MONTHS[Number(m[2]) - 1];
  return month ? `${Number(m[3])} ${month} ${m[1]}` : '';
}

function weekdayName(iso: string | undefined): string {
  const m = iso ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso) : null;
  if (!m) return '';
  const day = new Date(
    Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])),
  ).getUTCDay();
  return WEEKDAYS[day] ?? '';
}

/** `21 March 2026` or `Saturday, 21 March 2026` -> `2026-03-21`; null when not a real date. */
function parseLongDate(text: string): string | null {
  const m = /^(?:\p{L}+[\s,·]+)?(\d{1,2})\s+(\p{L}+)\s+(\d{4})$/u.exec(text.trim());
  if (!m) return null;
  const month = MONTHS.findIndex((name) => name.toLowerCase() === m[2]!.toLowerCase());
  if (month < 0) return null;
  const [day, year] = [Number(m[1]), Number(m[3])];
  const probe = new Date(Date.UTC(year, month, day));
  if (probe.getUTCMonth() !== month || probe.getUTCDate() !== day) return null;
  return `${m[3]}-${pad2(month + 1)}-${pad2(day)}`;
}

/** `19:00` -> `7:00 PM`; with `short`, a whole hour reads `7 PM`. */
function formatClock(time: string | undefined, short: boolean): string {
  const m = time ? /^(\d{2}):(\d{2})$/.exec(time) : null;
  if (!m) return '';
  const hour = Number(m[1]);
  const suffix = hour < 12 ? 'AM' : 'PM';
  const h12 = hour % 12 || 12;
  return short && m[2] === '00' ? `${h12} ${suffix}` : `${h12}:${m[2]} ${suffix}`;
}

/** `7 PM` or `7:30 pm` -> `19:30`; null when not a clock time. */
function parseClock(text: string): string | null {
  const m = /^(\d{1,2})(?::(\d{2}))?\s*([AP]M)$/i.exec(text.trim());
  if (!m) return null;
  const h12 = Number(m[1]);
  const min = Number(m[2] ?? '0');
  if (h12 < 1 || h12 > 12 || min > 59) return null;
  const pm = m[3]!.toUpperCase() === 'PM';
  return `${pad2((h12 % 12) + (pm ? 12 : 0))}:${pad2(min)}`;
}

// ---------------------------------------------------------------------------
// Fields: one value of the event form and the ways a template may write it
// ---------------------------------------------------------------------------

interface Field {
  /** Ways the value may appear in a template, in a stable order. Empty = not known. */
  forms(data: EventData): string[];
  /** What form number `form` should read for `data`. */
  render(data: EventData, form: number): string;
  /** Event-data change for a new text shown in place of the value, or null if not understood. */
  parse(captured: string, data: EventData): Partial<EventData> | null;
  /** The value only counts when it is the whole text, not a word inside a longer text. */
  exact?: boolean;
}

/** A plain text value; any non-empty text is accepted as the new value. */
function textField(
  get: (d: EventData) => string | undefined,
  set: (d: EventData, value: string) => Partial<EventData> | null,
  exact = false,
): Field {
  const value = (d: EventData) => get(d)?.trim() ?? '';
  return {
    forms: (d) => (value(d).length >= 2 ? [value(d)] : []),
    render: (d) => value(d),
    parse: (captured, d) => {
      const next = captured.trim();
      return next ? set(d, next) : null;
    },
    exact,
  };
}

function dateField(
  get: (d: EventData) => string | undefined,
  set: (d: EventData, iso: string) => Partial<EventData>,
): Field {
  // "21 March 2026", then "<weekday>, 21 March 2026" and "<weekday> · 21 March 2026" for every
  // weekday, so a template whose weekday does not match its date still follows along.
  const SEPARATORS = [', ', ' · '];
  const forms = (d: EventData): string[] => {
    const long = formatLongDate(get(d));
    if (!long) return [];
    return [
      long,
      ...WEEKDAYS.flatMap((day) => SEPARATORS.map((sep) => `${day}${sep}${long}`)),
    ];
  };
  return {
    forms,
    render: (d, i) => {
      const iso = get(d);
      const long = formatLongDate(iso);
      if (!long) return '';
      if (i === 0) return long;
      return `${weekdayName(iso)}${SEPARATORS[(i - 1) % SEPARATORS.length]}${long}`;
    },
    parse: (captured, d) => {
      const iso = parseLongDate(captured);
      return iso ? set(d, iso) : null;
    },
  };
}

const timeField: Field = {
  forms: (d) => [formatClock(d.time, false), formatClock(d.time, true)],
  render: (d, i) => formatClock(d.time, i === 1),
  parse: (captured) => {
    const time = parseClock(captured);
    return time ? { time } : null;
  },
};

const dateOfEvent = dateField(
  (d) => d.date,
  (_d, date) => ({ date }),
);

const rsvpDeadline = dateField(
  (d) => d.rsvp.deadline,
  (d, deadline) => ({ rsvp: { ...d.rsvp, deadline } }),
);

const emptyVenue = { name: '', address: '' };

const venueName = textField(
  (d) => d.venue?.name,
  (d, name) =>
    name.length <= 200 ? { venue: { ...(d.venue ?? emptyVenue), name } } : null,
);

const venueAddress = textField(
  (d) => d.venue?.address,
  (d, address) =>
    address.length <= 500 ? { venue: { ...(d.venue ?? emptyVenue), address } } : null,
);

const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? '';
const NOT_A_FIRST_NAME = new Set(['the', 'mr', 'mrs', 'ms', 'dr', 'team', 'family']);

/** Only multi-word names whose first word is a real given name get a first-name form. */
const hasGivenName = (name: string) => {
  const words = name.trim().split(/\s+/);
  const first = words[0] ?? '';
  return (
    words.length >= 2 && first.length >= 3 && !NOT_A_FIRST_NAME.has(first.toLowerCase())
  );
};

/** A host's full name, or just the first word of it. `locate` finds the host in any data. */
function hostField(
  locate: (d: EventData) => number,
  part: 'full' | 'first',
  onlyGivenNames: boolean,
): Field {
  const nameOf = (d: EventData) => d.hosts[locate(d)]?.name.trim() ?? '';
  const shown = (d: EventData) => (part === 'full' ? nameOf(d) : firstName(nameOf(d)));
  return {
    forms: (d) => {
      if (part === 'first' && onlyGivenNames && !hasGivenName(nameOf(d))) return [];
      return shown(d).length >= 2 ? [shown(d)] : [];
    },
    render: (d) => shown(d),
    parse: (captured, d) => {
      const index = locate(d);
      const host = d.hosts[index];
      const typed = captured.trim();
      if (!host || !typed) return null;
      const name =
        part === 'full'
          ? typed
          : [typed, ...host.name.trim().split(/\s+/).slice(1)].join(' ');
      if (name.length > 200) return null;
      return { hosts: d.hosts.map((h, j) => (j === index ? { ...h, name } : h)) };
    },
  };
}

const hostWithRole = (role: 'groom' | 'bride') => (d: EventData) =>
  d.hosts.findIndex((h) => h.role?.trim().toLowerCase() === role);

/** Fields a binding key stands for. */
function keyedFields(key: string | undefined): Field[] {
  switch (key) {
    case 'hero.date':
      return [dateOfEvent];
    case 'rsvp.deadline':
      return [rsvpDeadline];
    case 'venue.name':
    case 'hero.venueName':
      return [venueName];
    case 'venue.address':
      return [venueAddress];
    case 'couple.groomName':
      return [hostField(hostWithRole('groom'), 'full', false)];
    case 'couple.brideName':
      return [hostField(hostWithRole('bride'), 'full', false)];
    case 'hero.names':
      return [
        hostField(hostWithRole('groom'), 'first', false),
        hostField(hostWithRole('bride'), 'first', false),
      ];
    default:
      return [];
  }
}

/** Schedule entries are found by id, so adding or removing one never confuses the others. */
function scheduleFields(data: EventData): Field[] {
  return data.schedule.flatMap((item) => [
    textField(
      (d) => d.schedule.find((i) => i.id === item.id)?.title,
      (d, title) =>
        title.length > 200
          ? null
          : { schedule: d.schedule.map((i) => (i.id === item.id ? { ...i, title } : i)) },
      true,
    ),
    textField(
      (d) => d.schedule.find((i) => i.id === item.id)?.location,
      (d, location) =>
        location.length > 200
          ? null
          : {
              schedule: d.schedule.map((i) =>
                i.id === item.id ? { ...i, location } : i,
              ),
            },
    ),
  ]);
}

/**
 * Fields looked for in any editable text, whether or not it has a binding key. Hosts are found by
 * position, so they are left out when hosts were added or removed.
 */
function genericFields(data: EventData, includeHosts: boolean): Field[] {
  const fields = [dateOfEvent, rsvpDeadline, timeField, venueName, venueAddress];
  if (includeHosts) {
    data.hosts.forEach((_, i) => {
      const at = () => i;
      fields.push(hostField(at, 'full', false), hostField(at, 'first', true));
    });
  }
  return [...fields, ...scheduleFields(data)];
}

// ---------------------------------------------------------------------------
// Matching and replacing
// ---------------------------------------------------------------------------

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** Matches the value even when the text wraps it over lines or drops its commas. */
const flexible = (token: string) =>
  token
    .trim()
    .split(/[\s,]+/)
    .filter(Boolean)
    .map(escapeRe)
    .join('[\\s,]+');
const wholeWord = (token: string) =>
  `(?<![\\p{L}\\p{N}])${flexible(token)}(?![\\p{L}\\p{N}])`;

interface Pair {
  from: string;
  to: string;
  exact: boolean;
}

function replaceTokens(value: string, pairs: Pair[]): string {
  const whole = pairs.find(
    (p) => p.exact && new RegExp('^' + flexible(p.from) + '$', 'u').test(value.trim()),
  );
  if (whole) return whole.to;
  const loose = pairs.filter((p) => !p.exact);
  if (loose.length === 0) return value;
  // Longest first, so "Meera Patel" wins over "Meera".
  const sorted = [...loose].sort((a, b) => b.from.length - a.from.length);
  const matchers = sorted.map((p) => ({
    re: new RegExp(`^${flexible(p.from)}$`, 'u'),
    to: p.to,
  }));
  const all = new RegExp(sorted.map((p) => wholeWord(p.from)).join('|'), 'gu');
  // One pass over the original text, so swapping two names cannot cascade.
  return value.replace(all, (hit) => matchers.find((m) => m.re.test(hit))?.to ?? hit);
}

/**
 * from -> to pairs for the change `prev` -> `next`. Unchanged values are left out, and a value
 * that two fields want to turn into different things is dropped as ambiguous.
 */
function pairsFor(fields: Field[], prev: EventData, next: EventData): Pair[] {
  const seen = new Map<string, { to: string | null; exact: boolean }>();
  for (const field of fields) {
    field.forms(prev).forEach((from, i) => {
      const to = field.render(next, i);
      if (!from || !to || to === from) return;
      const known = seen.get(from);
      if (!known) seen.set(from, { to, exact: !!field.exact });
      else if (known.to !== to) known.to = null;
    });
  }
  return [...seen].flatMap(([from, v]) =>
    v.to ? [{ from, to: v.to, exact: v.exact }] : [],
  );
}

/** Rewrites every text that shows event data for the change from `prev` to `next`. */
export function propagateBindings(
  metadata: InvitationMetadata,
  prev: EventData,
  next: EventData,
): InvitationMetadata {
  const generic = genericFields(prev, prev.hosts.length === next.hosts.length);
  let changed = false;
  const sections = metadata.sections.map((section) => {
    let sectionChanged = false;
    const elements = section.elements.map((el) => {
      if (!el.text) return el;
      const fields = [...keyedFields(el.text.key), ...(el.editable.text ? generic : [])];
      const value = replaceTokens(el.text.value, pairsFor(fields, prev, next));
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

/**
 * Works out which event data a canvas edit changed. The edit (found by comparing the old and new
 * text) must sit inside one form value the old text showed; that value's new wording is then
 * turned back into event data. Returns null when the edit is just wording around the values.
 */
export function reverseBindings(
  oldValue: string,
  newValue: string,
  data: EventData,
  key?: string,
): Partial<EventData> | null {
  if (oldValue === newValue) return null;

  // The changed stretch of the old text is [from, to).
  const shortest = Math.min(oldValue.length, newValue.length);
  let from = 0;
  while (from < shortest && oldValue[from] === newValue[from]) from++;
  let tail = 0;
  while (
    tail < shortest - from &&
    oldValue[oldValue.length - 1 - tail] === newValue[newValue.length - 1 - tail]
  ) {
    tail++;
  }
  const to = oldValue.length - tail;

  let best: { start: number; end: number; field: Field } | null = null;
  for (const field of [...keyedFields(key), ...genericFields(data, true)]) {
    for (const form of field.forms(data)) {
      for (const m of oldValue.matchAll(new RegExp(wholeWord(form), 'gu'))) {
        const start = m.index ?? 0;
        const end = start + m[0].length;
        if (
          field.exact &&
          (oldValue.slice(0, start).trim() || oldValue.slice(end).trim())
        ) {
          continue;
        }
        // A deletion or replacement must be inside the value; typing may also continue its end.
        const covers =
          from < to ? start <= from && to <= end : start < from && from <= end;
        if (covers && (!best || end - start > best.end - best.start)) {
          best = { start, end, field };
        }
      }
    }
  }
  if (!best) return null;

  const captured = newValue.slice(
    best.start,
    newValue.length - (oldValue.length - best.end),
  );
  return best.field.parse(captured, data);
}
