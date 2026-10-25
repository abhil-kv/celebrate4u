// apps/server/src/services/sanitize.ts
// Strict server-side sanitisation of every user-authored string in an invitation, plus the check
// that image/audio URLs only point at places we serve assets from.
//
// Plain text stays plain text: React escapes on render, so stored values must not be HTML-encoded
// (otherwise "Priya & Rahul" would render as "Priya &amp; Rahul"). Rich text keeps a tiny
// allow-list of formatting tags and no attributes.

import sanitizeHtml from 'sanitize-html';
import type { InvitationMetadata } from '@lets-celebrate/shared';

import { env } from '../lib/env.js';

const MAX_PASSES = 5;

const ENTITY_DECODE: ReadonlyArray<readonly [RegExp, string]> = [
  [/&lt;/g, '<'],
  [/&gt;/g, '>'],
  [/&quot;/g, '"'],
  [/&#39;/g, "'"],
  [/&amp;/g, '&'],
];

function runSanitizer(input: string, options: sanitizeHtml.IOptions): string {
  // `&` is pre-encoded so the parser leaves literal ampersands alone; entities are decoded after.
  const encoded = input.replace(/&/g, '&amp;');
  let out = sanitizeHtml(encoded, { ...options, parser: { decodeEntities: false } });
  for (const [re, ch] of ENTITY_DECODE) out = out.replace(re, ch);
  return out;
}

/** Repeats until the output stops changing, so nested tricks like `<<b>script>` cannot survive. */
function toFixpoint(input: string, pass: (s: string) => string): string {
  let current = input;
  for (let i = 0; i < MAX_PASSES; i++) {
    const next = pass(current);
    if (next === current) return next;
    current = next;
  }
  // Still changing after MAX_PASSES: strip angle brackets rather than trust it.
  return current.replace(/[<>]/g, '');
}

const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

/** Strips all markup and control characters; keeps ordinary text, newlines and tabs. */
export function sanitizePlainText(input: string): string {
  const stripped = toFixpoint(input, (s) =>
    runSanitizer(s, {
      allowedTags: [],
      allowedAttributes: {},
      disallowedTagsMode: 'discard',
    }),
  );
  return stripped.replace(CONTROL_CHARS, '');
}

export const RICH_TEXT_TAGS = ['b', 'strong', 'i', 'em', 'u', 'br', 'p'] as const;

/** Keeps only simple formatting tags, without any attributes. */
export function sanitizeRichText(input: string): string {
  const stripped = toFixpoint(input, (s) =>
    runSanitizer(s, {
      allowedTags: [...RICH_TEXT_TAGS],
      allowedAttributes: {},
      disallowedTagsMode: 'discard',
    }),
  );
  return stripped.replace(CONTROL_CHARS, '');
}

/** Returns a deep copy of the metadata with every free-text field sanitised. */
export function sanitizeMetadata(metadata: InvitationMetadata): InvitationMetadata {
  const m = structuredClone(metadata);

  m.meta.title = sanitizePlainText(m.meta.title);

  for (const section of m.sections) {
    for (const el of section.elements) {
      if (el.text) {
        el.text.value = sanitizePlainText(el.text.value);
        if (el.text.richValue !== undefined) {
          el.text.richValue = sanitizeRichText(el.text.richValue);
        }
      }
      if (el.button) el.button.label = sanitizePlainText(el.button.label);
      if (el.image) el.image.alt = sanitizePlainText(el.image.alt);
    }
  }

  const ev = m.eventData;
  for (const host of ev.hosts) {
    host.name = sanitizePlainText(host.name);
    if (host.role !== undefined) host.role = sanitizePlainText(host.role);
  }
  if (ev.venue) {
    ev.venue.name = sanitizePlainText(ev.venue.name);
    ev.venue.address = sanitizePlainText(ev.venue.address);
  }
  for (const item of ev.schedule) {
    item.title = sanitizePlainText(item.title);
    item.time = sanitizePlainText(item.time);
    if (item.location !== undefined) item.location = sanitizePlainText(item.location);
    if (item.description !== undefined) {
      item.description = sanitizePlainText(item.description);
    }
  }

  if (m.music?.title !== undefined) m.music.title = sanitizePlainText(m.music.title);
  if (m.seo.ogTitle !== undefined) m.seo.ogTitle = sanitizePlainText(m.seo.ogTitle);
  if (m.seo.ogDescription !== undefined) {
    m.seo.ogDescription = sanitizePlainText(m.seo.ogDescription);
  }

  return m;
}

// ---------------------------------------------------------------------------
// Asset URLs
// ---------------------------------------------------------------------------

export interface UrlProblem {
  path: string;
  message: string;
}

/** Bundled sample images are served by the app itself under /samples/. */
const SAMPLE_PREFIX = '/samples/';

function isAllowedAssetUrl(url: string): boolean {
  if (url.startsWith('/')) {
    // Root-relative: only the bundled samples, and no path traversal.
    return url.startsWith(SAMPLE_PREFIX) && !(url.split(/[?#]/)[0] ?? '').includes('..');
  }
  try {
    const parsed = new URL(url);
    const cdn = new URL(env.CDN_BASE_URL);
    if (parsed.origin !== cdn.origin) return false;
    const basePath = cdn.pathname.endsWith('/') ? cdn.pathname : `${cdn.pathname}/`;
    return parsed.pathname.startsWith(basePath) && !parsed.pathname.includes('..');
  } catch {
    return false;
  }
}

/** Every image, background, music and og:image URL must be a bundled sample or on the CDN. */
export function findDisallowedUrls(metadata: InvitationMetadata): UrlProblem[] {
  const problems: UrlProblem[] = [];
  const check = (url: string | undefined, path: string): void => {
    if (url !== undefined && !isAllowedAssetUrl(url)) {
      problems.push({ path, message: 'Media must be uploaded through Let’s Celebrate' });
    }
  };

  metadata.sections.forEach((section, si) => {
    if (section.background.type === 'image') {
      check(section.background.value, `sections.${si}.background.value`);
    }
    section.elements.forEach((el, ei) => {
      const base = `sections.${si}.elements.${ei}.image`;
      check(el.image?.url, `${base}.url`);
      check(el.image?.thumbUrl, `${base}.thumbUrl`);
    });
  });
  check(metadata.music?.url, 'music.url');
  check(metadata.seo.ogImage?.url, 'seo.ogImage.url');
  return problems;
}
