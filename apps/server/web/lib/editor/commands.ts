// Editor commands. Every mutation of the invitation is a Command: a pure function from the
// current metadata (+ the template manifest) to new metadata, or to a friendly refusal code.
// The store runs commands, validates the result and records undo history.

import type {
  EventData,
  InvitationElement,
  InvitationMetadata,
  Palette,
  Section,
  TemplateManifest,
  TextStyle,
  Theme,
} from '@lets-celebrate/shared';
import { nearestWeight } from '../fonts';
import { propagateBindings } from './bindings';
import { isHexColor, normHex } from './color';
import { PALETTE_KEYS } from './palettes';

export type NoticeCode =
  | 'textLocked'
  | 'fontNotAllowed'
  | 'iconNotAllowed'
  | 'scheduleFull'
  | 'invalid'
  | 'notFound';

export interface CommandContext {
  manifest: TemplateManifest;
  /** The template's default metadata (for "Reset to template defaults"). */
  defaults: InvitationMetadata;
}

export type CommandResult =
  { ok: true; metadata: InvitationMetadata } | { ok: false; code: NoticeCode };

export interface Command {
  /** Commands with the same key issued within the coalesce window merge into one undo step. */
  coalesceKey?: string;
  run(metadata: InvitationMetadata, ctx: CommandContext): CommandResult;
}

const ok = (metadata: InvitationMetadata): CommandResult => ({ ok: true, metadata });
const fail = (code: NoticeCode): CommandResult => ({ ok: false, code });

/** Fallback used when a template does not cap the number of schedule entries. */
export const MAX_SCHEDULE_ITEMS = 50;

// ---------------------------------------------------------------------------
// Lookup helpers
// ---------------------------------------------------------------------------

export function findElement(
  metadata: InvitationMetadata,
  elementId: string,
): { section: Section; element: InvitationElement } | null {
  for (const section of metadata.sections) {
    const element = section.elements.find((e) => e.id === elementId);
    if (element) return { section, element };
  }
  return null;
}

export function findSection(
  metadata: InvitationMetadata,
  sectionId: string,
): Section | null {
  return metadata.sections.find((s) => s.id === sectionId) ?? null;
}

/** Applies `fn` to one element. `fn` returns the new element, the same one (no-op) or a refusal. */
function mapElement(
  metadata: InvitationMetadata,
  elementId: string,
  fn: (element: InvitationElement) => InvitationElement | NoticeCode,
): CommandResult {
  const found = findElement(metadata, elementId);
  if (!found) return fail('notFound');
  const next = fn(found.element);
  if (typeof next === 'string') return fail(next);
  if (next === found.element) return ok(metadata);
  return ok({
    ...metadata,
    sections: metadata.sections.map((s) =>
      s === found.section
        ? { ...s, elements: s.elements.map((e) => (e === found.element ? next : e)) }
        : s,
    ),
  });
}

// ---------------------------------------------------------------------------
// Text and element styling
// ---------------------------------------------------------------------------

export function editText(elementId: string, value: string): Command {
  return {
    coalesceKey: `text:${elementId}`,
    run: (m) =>
      mapElement(m, elementId, (el) => {
        if (el.kind !== 'text' || !el.text) return 'notFound';
        if (!el.editable.text) return 'textLocked';
        if (el.text.value === value) return el;
        return { ...el, text: { ...el.text, value } };
      }),
  };
}

/** Merges `patch` into the element style; an `undefined` value clears that style field. */
export function patchStyle(elementId: string, patch: Partial<TextStyle>): Command {
  return {
    coalesceKey: `style:${elementId}:${Object.keys(patch).sort().join(',')}`,
    run: (m, ctx) =>
      mapElement(m, elementId, (el) => {
        if ((el.kind === 'text' || el.kind === 'button') && !el.editable.text) {
          return 'textLocked';
        }
        if (
          patch.fontFamily !== undefined &&
          !ctx.manifest.allowedFonts.includes(patch.fontFamily)
        ) {
          return 'fontNotAllowed';
        }
        const style: Record<string, unknown> = { ...el.style };
        for (const [key, value] of Object.entries(patch)) {
          if (value === undefined) delete style[key];
          else style[key] = value;
        }
        return { ...el, style: style as TextStyle };
      }),
  };
}

export function setButtonLabel(elementId: string, label: string): Command {
  return {
    coalesceKey: `button:${elementId}`,
    run: (m) =>
      mapElement(m, elementId, (el) => {
        if (el.kind !== 'button' || !el.button) return 'notFound';
        if (!el.editable.text) return 'textLocked';
        if (el.button.label === label) return el;
        return { ...el, button: { ...el.button, label } };
      }),
  };
}

export function setIcon(elementId: string, name: string): Command {
  return {
    run: (m, ctx) =>
      mapElement(m, elementId, (el) => {
        if (el.kind !== 'icon' || !el.icon) return 'notFound';
        const choices = el.slot ? ctx.manifest.iconChoices?.[el.slot] : undefined;
        if (choices && !choices.includes(name)) return 'iconNotAllowed';
        if (el.icon.name === name) return el;
        return { ...el, icon: { name } };
      }),
  };
}

// ---------------------------------------------------------------------------
// Sections
// ---------------------------------------------------------------------------

export function setSectionBackgroundColor(sectionId: string, value: string): Command {
  return {
    coalesceKey: `section-bg:${sectionId}`,
    run: (m) => {
      const section = findSection(m, sectionId);
      if (!section) return fail('notFound');
      if (section.background.type !== 'color' || !isHexColor(value))
        return fail('invalid');
      if (normHex(section.background.value) === normHex(value)) return ok(m);
      return ok({
        ...m,
        sections: m.sections.map((s) =>
          s === section ? { ...s, background: { ...s.background, value } } : s,
        ),
      });
    },
  };
}

// ---------------------------------------------------------------------------
// Theme
// ---------------------------------------------------------------------------

const HEX_IN_TEXT = /#[0-9a-fA-F]{3,8}\b/g;

/**
 * Templates hard-code their colours and fonts on elements and section backgrounds, so changing
 * only `theme` would change nothing visible. This carries the change through: every value that
 * equalled an old theme colour/font becomes the new one (one pass, so swaps cannot cascade).
 */
function remap(
  metadata: InvitationMetadata,
  colors: ReadonlyMap<string, string>,
  fonts: ReadonlyMap<string, string>,
): InvitationMetadata {
  if (colors.size === 0 && fonts.size === 0) return metadata;
  const color = (value: string) => colors.get(normHex(value));

  const sections = metadata.sections.map((section) => {
    let sectionChanged = false;

    let background = section.background;
    if (background.type === 'color') {
      const next = color(background.value);
      if (next) background = { ...background, value: next };
    } else if (background.type === 'gradient') {
      const value = background.value.replace(HEX_IN_TEXT, (hit) => color(hit) ?? hit);
      if (value !== background.value) background = { ...background, value };
    }
    if (background !== section.background) sectionChanged = true;

    const elements = section.elements.map((el) => {
      if (!el.style) return el;
      const nextColor = el.style.color ? color(el.style.color) : undefined;
      const nextFont = el.style.fontFamily ? fonts.get(el.style.fontFamily) : undefined;
      if (!nextColor && !nextFont) return el;
      sectionChanged = true;
      return {
        ...el,
        style: {
          ...el.style,
          ...(nextColor ? { color: nextColor } : {}),
          ...(nextFont ? { fontFamily: nextFont } : {}),
        },
      };
    });

    return sectionChanged ? { ...section, background, elements } : section;
  });
  return { ...metadata, sections };
}

export function setPaletteColor(key: keyof Palette, value: string): Command {
  return {
    coalesceKey: `palette:${key}`,
    run: (m) => {
      if (!isHexColor(value)) return fail('invalid');
      const old = m.theme.palette[key];
      if (normHex(old) === normHex(value)) return ok(m);
      const theme: Theme = { ...m.theme, palette: { ...m.theme.palette, [key]: value } };
      return ok(
        remap({ ...m, theme }, new Map([[normHex(old), normHex(value)]]), new Map()),
      );
    },
  };
}

export function applyPalette(palette: Palette): Command {
  return {
    run: (m) => {
      const colors = new Map<string, string>();
      for (const key of PALETTE_KEYS) {
        const from = normHex(m.theme.palette[key]);
        const to = normHex(palette[key]);
        if (from !== to && !colors.has(from)) colors.set(from, to);
      }
      if (
        colors.size === 0 &&
        PALETTE_KEYS.every((k) => m.theme.palette[k] === palette[k])
      ) {
        return ok(m);
      }
      return ok(
        remap(
          { ...m, theme: { ...m.theme, palette: { ...palette } } },
          colors,
          new Map(),
        ),
      );
    },
  };
}

export type FontRole = 'heading' | 'body' | 'script';

/**
 * Changes a theme font. Elements that used the old family follow it, unless another theme role
 * uses the same family (the element then cannot be attributed to one role, so it is left alone).
 */
export function setThemeFont(role: FontRole, family: string): Command {
  return {
    run: (m, ctx) => {
      if (!ctx.manifest.allowedFonts.includes(family)) return fail('fontNotAllowed');
      const current = m.theme.fonts[role];
      if (current?.family === family) return ok(m);

      const fonts = {
        ...m.theme.fonts,
        [role]: { family, weight: nearestWeight(family, current?.weight ?? 400) },
      };
      const fontMap = new Map<string, string>();
      const otherRoles = (['heading', 'body', 'script'] as const).filter(
        (r) => r !== role,
      );
      if (
        current &&
        !otherRoles.some((r) => m.theme.fonts[r]?.family === current.family)
      ) {
        fontMap.set(current.family, family);
      }
      return ok(remap({ ...m, theme: { ...m.theme, fonts } }, new Map(), fontMap));
    },
  };
}

export function patchTheme(
  patch: Partial<Pick<Theme, 'baseFontScale' | 'radius' | 'backgroundPattern'>>,
): Command {
  return {
    coalesceKey: `theme:${Object.keys(patch).sort().join(',')}`,
    run: (m) => ok({ ...m, theme: { ...m.theme, ...patch } }),
  };
}

// ---------------------------------------------------------------------------
// Meta and event data
// ---------------------------------------------------------------------------

export function setTitle(title: string): Command {
  return {
    coalesceKey: 'meta:title',
    run: (m) =>
      m.meta.title === title ? ok(m) : ok({ ...m, meta: { ...m.meta, title } }),
  };
}

/**
 * Updates event data and rewrites every text bound to it in the same step, so one undo reverts
 * both. `coalesceKey` should name the field being typed in.
 */
export function patchEventData(patch: Partial<EventData>, coalesceKey?: string): Command {
  return {
    coalesceKey: coalesceKey ? `event:${coalesceKey}` : undefined,
    run: (m, ctx) => {
      const prev = m.eventData;
      const next: EventData = { ...prev, ...patch };
      const cap =
        ctx.manifest.sections.find((s) => s.type === 'schedule')?.maxItems ??
        MAX_SCHEDULE_ITEMS;
      if (next.schedule.length > cap && next.schedule.length > prev.schedule.length) {
        return fail('scheduleFull');
      }
      return ok(propagateBindings({ ...m, eventData: next }, prev, next));
    },
  };
}

// ---------------------------------------------------------------------------
// Reset
// ---------------------------------------------------------------------------

/** Re-seeds from the template defaults; the draft keeps its identity and creation time. */
export function resetToDefaults(): Command {
  return {
    run: (m, ctx) =>
      ok({
        ...ctx.defaults,
        meta: {
          ...ctx.defaults.meta,
          draftId: m.meta.draftId,
          createdAt: m.meta.createdAt,
        },
      }),
  };
}
