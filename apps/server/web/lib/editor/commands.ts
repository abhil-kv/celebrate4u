// Editor commands. Every mutation of the invitation is a Command: a pure function from the
// current metadata (+ the template manifest) to new metadata, or to a friendly refusal code.
// The store runs commands, validates the result and records undo history.

import type {
  EventData,
  ImageContent,
  InvitationElement,
  InvitationMetadata,
  Layout,
  LayoutBox,
  Music,
  Palette,
  Section,
  SectionType,
  TemplateManifest,
  TextStyle,
  Theme,
} from '@lets-celebrate/shared';
import { nearestWeight } from '../fonts';
import { GALLERY_LAYOUTS, galleryTopReserve, placeGalleryLayout } from './galleryLayouts';
import { propagateBindings, reverseBindings } from './bindings';
import { isHexColor, normHex } from './color';
import { PALETTE_KEYS } from './palettes';

export type NoticeCode =
  | 'textLocked'
  | 'fontNotAllowed'
  | 'iconNotAllowed'
  | 'scheduleFull'
  | 'invalid'
  | 'notFound'
  | 'locked'
  | 'maxInstances'
  | 'moveLocked'
  | 'resizeLocked'
  | 'sizeLimitViolation';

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
  /** Joins the previous undo step instead of starting one (a follow-up to the last edit). */
  mergeIntoPrevious?: boolean;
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

/**
 * Called when the user finishes editing a text on the template. If the edit changed a value that
 * comes from the event details (date, time, venue, names...), the event data follows and every
 * other text showing that value is rewritten in the same step. `before` is the text as it was
 * when editing started.
 */
export function syncEventFromText(elementId: string, before: string): Command {
  return {
    mergeIntoPrevious: true,
    run: (m, ctx) => {
      const found = findElement(m, elementId);
      const current = found?.element.text;
      if (!current) return ok(m);
      const patch = reverseBindings(before, current.value, m.eventData, current.key);
      return patch ? patchEventData(patch).run(m, ctx) : ok(m);
    },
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

// ---------------------------------------------------------------------------
// Image commands
// ---------------------------------------------------------------------------

export function setElementImage(
  elementId: string,
  patch: Partial<ImageContent> | null,
  coalesceKey?: string,
): Command {
  return {
    coalesceKey,
    run: (m) =>
      mapElement(m, elementId, (el) => {
        if (el.kind !== 'image') return el;
        if (patch === null) {
          return {
            ...el,
            image: {
              assetId: `placeholder-${elementId.slice(0, 40)}`,
              url: '/samples/placeholder.png',
              naturalWidth: 800,
              naturalHeight: 800,
              fit: 'cover',
              focalPoint: { x: 0.5, y: 0.5 },
              shape: el.image?.shape ?? 'rect',
              alt: '',
              orientation: 'landscape',
            },
          };
        }
        const current = el.image ?? {
          assetId: `placeholder-${elementId.slice(0, 40)}`,
          url: '/samples/placeholder.png',
          naturalWidth: 800,
          naturalHeight: 800,
          fit: 'cover',
          focalPoint: { x: 0.5, y: 0.5 },
          shape: 'rect',
          alt: '',
          orientation: 'landscape',
        };
        return {
          ...el,
          image: {
            ...current,
            ...patch,
          } as ImageContent,
        };
      }),
  };
}

export function removeElementImage(elementId: string): Command {
  return setElementImage(elementId, null);
}

export function fillGallery(sectionId: string, newImages: ImageContent[]): Command {
  return {
    run: (m) => {
      const section = findSection(m, sectionId);
      if (!section) return fail('notFound');

      const remaining = [...newImages];
      const nextElements: InvitationElement[] = [];

      for (const el of section.elements) {
        if (
          el.kind === 'image' &&
          (!el.image?.url || !el.image?.assetId) &&
          remaining.length > 0
        ) {
          const nextImg = remaining.shift()!;
          nextElements.push({
            ...el,
            image: { ...el.image, ...nextImg },
          });
        } else {
          nextElements.push(el);
        }
      }

      // If there are still images left, append them with calculated grid positions
      const existingImages = nextElements.filter((e) => e.kind === 'image');
      while (remaining.length > 0) {
        const nextImg = remaining.shift()!;
        const idx = existingImages.length;
        const cols = 2;
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const w = 45;
        const h = 35;
        const x = col === 0 ? 3 : 52;
        const y = 16 + row * (h + 4);

        const newEl: InvitationElement = {
          id: `${sectionId}-img-${idx + 1}-${Date.now().toString(36)}`,
          kind: 'image',
          image: nextImg,
          layout: { x, y, w, h, z: 1, rotation: 0 },
          editable: { text: false, move: true, resize: true, delete: true },
        };
        nextElements.push(newEl);
        existingImages.push(newEl);
      }

      return ok({
        ...m,
        sections: m.sections.map((s) =>
          s.id === sectionId ? { ...s, elements: nextElements } : s,
        ),
      });
    },
  };
}

export function reorderGalleryImages(
  sectionId: string,
  orderedElementIds: string[],
): Command {
  return {
    run: (m) => {
      const section = findSection(m, sectionId);
      if (!section) return fail('notFound');

      const imageMap = new Map<string, InvitationElement>();
      section.elements.forEach((e) => {
        if (e.kind === 'image') imageMap.set(e.id, e);
      });

      const existingImages = section.elements.filter((e) => e.kind === 'image');
      const layouts = existingImages.map((e) => ({ ...e.layout }));

      const reorderedImages: InvitationElement[] = [];
      orderedElementIds.forEach((id, idx) => {
        const el = imageMap.get(id);
        if (el) {
          const targetLayout = layouts[idx] ?? el.layout;
          reorderedImages.push({
            ...el,
            layout: targetLayout,
          });
        }
      });

      let imgIdx = 0;
      const nextElements = section.elements.map((e) => {
        if (e.kind === 'image') {
          return reorderedImages[imgIdx++] ?? e;
        }
        return e;
      });

      return ok({
        ...m,
        sections: m.sections.map((s) =>
          s.id === sectionId ? { ...s, elements: nextElements } : s,
        ),
      });
    },
  };
}

const GALLERY_SLOT = /^gallery\.(\d+)$/;

const isEmptyFrame = (el: InvitationElement) =>
  !el.image || el.image.assetId.startsWith('placeholder-');

/**
 * Rearranges a gallery section into one of the gallery-wall layouts. Photos keep their order and
 * fill the frames one by one. When the layout has fewer frames, the surplus photos (empty frames
 * first) are removed; when it has more, empty frames are added. Text in the section keeps its
 * on-screen size and distance from the top, because the section height changes with the layout.
 */
export function setGalleryLayout(sectionId: string, layoutId: string): Command {
  return {
    run: (m, ctx) => {
      const layout = GALLERY_LAYOUTS.find((l) => l.id === layoutId);
      const section = findSection(m, sectionId);
      if (!layout || !section || section.type !== 'gallery') return fail('notFound');
      const spec = ctx.manifest.sections.find((s) => s.type === 'gallery');
      if (section.locked || spec?.locked) return fail('locked');

      const photos = section.elements.filter((e) => e.kind === 'image');
      if (photos.some((e) => e.slot && spec?.lockedSlots.includes(e.slot))) {
        return fail('locked');
      }

      // Which photos stay: drop empty frames from the end first, then the last photos.
      const kept = [...photos];
      while (kept.length > layout.frames.length) {
        const emptyAt = kept.map(isEmptyFrame).lastIndexOf(true);
        kept.splice(emptyAt >= 0 ? emptyAt : kept.length - 1, 1);
      }

      // Frames the layout has and the section lacks start empty.
      const usedIds = new Set(section.elements.map((e) => e.id));
      const usedSlots = new Set(kept.map((e) => e.slot));
      const useSlots = photos.some((e) => GALLERY_SLOT.test(e.slot ?? ''));
      const model = photos[0];
      const added: InvitationElement[] = [];
      let idN = 1;
      let slotN = 1;
      while (kept.length + added.length < layout.frames.length) {
        let id: string;
        do id = `${section.id.slice(0, 40)}-new-${idN++}`;
        while (usedIds.has(id));
        usedIds.add(id);
        let slot: string | undefined;
        if (useSlots) {
          while (usedSlots.has(`gallery.${slotN}`)) slotN++;
          slot = `gallery.${slotN}`;
          usedSlots.add(slot);
        }
        added.push({
          id,
          ...(slot ? { slot } : {}),
          kind: 'image',
          image: {
            assetId: `placeholder-${id.slice(0, 40)}`,
            url: '/samples/placeholder.png',
            naturalWidth: 800,
            naturalHeight: 800,
            fit: 'cover',
            focalPoint: { x: 0.5, y: 0.5 },
            shape: model?.image?.shape ?? 'rect',
            alt: '',
            orientation: 'square',
          },
          layout: { x: 0, y: 0, w: 10, h: 10, z: model?.layout.z ?? 1, rotation: 0 },
          ...(model?.animation ? { animation: model.animation } : {}),
          editable: { text: false, move: false, resize: true, delete: true },
        });
      }

      // Section geometry. Without its own mobile ratio the section uses one box on every device.
      const hasMobile = section.mobileAspectRatio !== undefined;
      const desktop = placeGalleryLayout(layout, galleryTopReserve(section, false));
      const mobile = hasMobile
        ? placeGalleryLayout(layout, galleryTopReserve(section, true))
        : desktop;
      const oldMobileRatio = section.mobileAspectRatio ?? section.aspectRatio;
      const deskScale = desktop.aspectRatio / section.aspectRatio;
      const mobScale = mobile.aspectRatio / oldMobileRatio;

      const keptSet = new Set(kept);
      const stay = section.elements
        .filter((e) => e.kind !== 'image' || keptSet.has(e))
        .map((e): InvitationElement => {
          if (e.kind === 'image') return e;
          const mob = e.layout.breakpoints?.mobile;
          return {
            ...e,
            layout: {
              ...e.layout,
              y: e.layout.y * deskScale,
              h: e.layout.h * deskScale,
              ...(mob
                ? {
                    breakpoints: {
                      mobile: {
                        ...mob,
                        ...(mob.y !== undefined ? { y: mob.y * mobScale } : {}),
                        ...(mob.h !== undefined ? { h: mob.h * mobScale } : {}),
                      },
                    },
                  }
                : {}),
            },
          };
        });

      let frame = 0;
      const elements = [...stay, ...added].map((e): InvitationElement => {
        if (e.kind !== 'image') return e;
        const d = desktop.boxes[frame];
        const mo = mobile.boxes[frame];
        frame++;
        return {
          ...e,
          layout: {
            ...d,
            z: e.layout.z,
            rotation: 0,
            ...(hasMobile ? { breakpoints: { mobile: mo } } : {}),
          },
        };
      });

      return ok({
        ...m,
        sections: m.sections.map((s) =>
          s.id === sectionId
            ? {
                ...s,
                aspectRatio: desktop.aspectRatio,
                ...(hasMobile ? { mobileAspectRatio: mobile.aspectRatio } : {}),
                elements,
              }
            : s,
        ),
      });
    },
  };
}

/** Deletes one photo (and its frame) from a gallery section. */
export function deleteGalleryPhoto(elementId: string): Command {
  return {
    run: (m, ctx) => {
      const found = findElement(m, elementId);
      if (!found) return fail('notFound');
      const { section, element } = found;
      if (section.type !== 'gallery' || element.kind !== 'image') return fail('notFound');
      const spec = ctx.manifest.sections.find((s) => s.type === 'gallery');
      if (
        section.locked ||
        spec?.locked ||
        (element.slot && spec?.lockedSlots.includes(element.slot))
      ) {
        return fail('locked');
      }
      return ok({
        ...m,
        sections: m.sections.map((s) =>
          s === section
            ? { ...s, elements: s.elements.filter((e) => e.id !== elementId) }
            : s,
        ),
      });
    },
  };
}

export function setThemeMusic(music: Music | undefined): Command {
  return {
    run: (m) => ok({ ...m, music }),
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
// Section operations
// ---------------------------------------------------------------------------

/** Moves a section from `fromIndex` to `toIndex` (both absolute indices into sections[]). */
export function reorderSection(fromIndex: number, toIndex: number): Command {
  return {
    run: (m) => {
      if (fromIndex === toIndex) return ok(m);
      if (fromIndex < 0 || fromIndex >= m.sections.length) return fail('notFound');
      if (toIndex < 0 || toIndex >= m.sections.length) return fail('notFound');
      const section = m.sections[fromIndex];
      if (section.locked) return fail('locked');
      const next = [...m.sections];
      next.splice(fromIndex, 1);
      next.splice(toIndex, 0, section);
      return ok({ ...m, sections: next });
    },
  };
}

/** Toggles the `visible` flag on a section. Locked sections cannot be hidden. */
export function toggleSectionVisibility(sectionId: string): Command {
  return {
    run: (m, ctx) => {
      const idx = m.sections.findIndex((s) => s.id === sectionId);
      if (idx < 0) return fail('notFound');
      const section = m.sections[idx];
      // Check manifest: locked sections must stay visible.
      const spec = ctx.manifest.sections.find((s) => s.type === section.type);
      if (spec?.locked) return fail('locked');
      if (section.locked) return fail('locked');
      const next = m.sections.map((s) =>
        s.id === sectionId ? { ...s, visible: !s.visible } : s,
      );
      return ok({ ...m, sections: next });
    },
  };
}

/** Deep-clones a section, giving it a fresh id and unlocking it. */
export function duplicateSection(sectionId: string): Command {
  return {
    run: (m, ctx) => {
      const idx = m.sections.findIndex((s) => s.id === sectionId);
      if (idx < 0) return fail('notFound');
      const section = m.sections[idx];
      const spec = ctx.manifest.sections.find((s) => s.type === section.type);
      if (spec) {
        const count = m.sections.filter((s) => s.type === section.type).length;
        if (count >= spec.maxInstances) return fail('maxInstances');
      }
      const newId = crypto.randomUUID();
      const copy: Section = {
        ...section,
        id: newId,
        locked: false,
        elements: section.elements.map((el) => ({
          ...el,
          id: crypto.randomUUID(),
          editable: { text: true, move: true, resize: true, delete: true },
        })),
      };
      const next = [...m.sections];
      next.splice(idx + 1, 0, copy);
      return ok({ ...m, sections: next });
    },
  };
}

/** Deletes a section. Locked sections and those required by the manifest are protected. */
export function deleteSection(sectionId: string): Command {
  return {
    run: (m, ctx) => {
      const idx = m.sections.findIndex((s) => s.id === sectionId);
      if (idx < 0) return fail('notFound');
      const section = m.sections[idx];
      if (section.locked) return fail('locked');
      const spec = ctx.manifest.sections.find((s) => s.type === section.type);
      if (spec?.locked) return fail('locked');
      return ok({ ...m, sections: m.sections.filter((s) => s.id !== sectionId) });
    },
  };
}

/** Adds a new blank section of the given type after `afterSectionId` (or at the end). */
export function addSection(
  type: SectionType,
  afterSectionId: string | null,
  sectionTemplate: Section,
): Command {
  return {
    run: (m, ctx) => {
      const allowed =
        ctx.manifest.sections.some((s) => s.type === type) ||
        ctx.manifest.addableSections.includes(type);
      if (!allowed) return fail('notFound');
      const spec = ctx.manifest.sections.find((s) => s.type === type);
      if (spec) {
        const count = m.sections.filter((s) => s.type === type).length;
        if (count >= spec.maxInstances) return fail('maxInstances');
      }
      const newSection: Section = {
        ...sectionTemplate,
        id: crypto.randomUUID(),
        locked: false,
        elements: sectionTemplate.elements.map((el) => ({
          ...el,
          id: crypto.randomUUID(),
        })),
      };
      const insertAt =
        afterSectionId !== null
          ? m.sections.findIndex((s) => s.id === afterSectionId) + 1
          : m.sections.length;
      const next = [...m.sections];
      next.splice(insertAt < 0 ? m.sections.length : insertAt, 0, newSection);
      return ok({ ...m, sections: next });
    },
  };
}

// ---------------------------------------------------------------------------
// Element layout operations
// ---------------------------------------------------------------------------

/** Clamps a value to the range [min, max]. */
const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

/**
 * Whether an element may be dragged, nudged, rotated or aligned. Photos in a gallery section can
 * always be rearranged freely, whatever the template flags say.
 */
export function isElementMovable(
  section: Pick<Section, 'type'> | null | undefined,
  element: InvitationElement,
): boolean {
  return (
    element.editable.move || (section?.type === 'gallery' && element.kind === 'image')
  );
}

/** Refusal check shared by the move-like commands. */
const movable = (m: InvitationMetadata, el: InvitationElement) =>
  isElementMovable(findElement(m, el.id)?.section, el);

/**
 * Updates the layout of an element. When `mobile` is true the change targets
 * `layout.breakpoints.mobile` (for the mobile device view).
 */
export function moveElement(
  elementId: string,
  x: number,
  y: number,
  mobile = false,
): Command {
  return {
    coalesceKey: `move:${elementId}:${mobile ? 'm' : 'd'}`,
    run: (m, ctx) =>
      mapElement(m, elementId, (el) => {
        if (!movable(m, el)) return 'moveLocked';
        const patch: Partial<LayoutBox> = { x, y };
        return applyLayoutPatch(el, patch, mobile, ctx.manifest);
      }),
  };
}

export function resizeElement(
  elementId: string,
  x: number,
  y: number,
  w: number,
  h: number,
  mobile = false,
): Command {
  return {
    coalesceKey: `resize:${elementId}:${mobile ? 'm' : 'd'}`,
    run: (m, ctx) =>
      mapElement(m, elementId, (el) => {
        if (!el.editable.resize) return 'resizeLocked';
        const limits =
          (el.slot && ctx.manifest.slotSizeLimits?.[el.slot]) ||
          ctx.manifest.sizeLimits[el.kind];
        if (limits) {
          const cw = clamp(w, limits.minW, limits.maxW);
          const ch = clamp(h, limits.minH, limits.maxH);
          if (cw !== w || ch !== h) return 'sizeLimitViolation';
        }
        return applyLayoutPatch(el, { x, y, w, h }, mobile, ctx.manifest);
      }),
  };
}

export function rotateElement(
  elementId: string,
  rotation: number,
  mobile = false,
): Command {
  return {
    coalesceKey: `rotate:${elementId}:${mobile ? 'm' : 'd'}`,
    run: (m, ctx) =>
      mapElement(m, elementId, (el) => {
        if (!movable(m, el)) return 'moveLocked';
        return applyLayoutPatch(el, { rotation }, mobile, ctx.manifest);
      }),
  };
}

/** Brings element forward or sends it backward in z-order within its section. */
export function setElementZ(elementId: string, z: number): Command {
  return {
    run: (m, ctx) =>
      mapElement(m, elementId, (el) =>
        applyLayoutPatch(el, { z: Math.max(0, Math.min(1000, z)) }, false, ctx.manifest),
      ),
  };
}

/** Nudge by a percent amount — keyboard arrow support (1% or 5%). */
export function nudgeElement(
  elementId: string,
  dx: number,
  dy: number,
  mobile = false,
): Command {
  return {
    coalesceKey: `nudge:${elementId}:${mobile ? 'm' : 'd'}`,
    run: (m, ctx) =>
      mapElement(m, elementId, (el) => {
        if (!movable(m, el)) return 'moveLocked';
        const layout = resolveLayoutForDevice(el.layout, mobile);
        return applyLayoutPatch(
          el,
          { x: layout.x + dx, y: layout.y + dy },
          mobile,
          ctx.manifest,
        );
      }),
  };
}

export type AlignTarget = 'left' | 'hcenter' | 'right' | 'top' | 'vcenter' | 'bottom';

/** Aligns a single element to the section edges or centre lines (percent positions). */
export function alignElement(
  elementId: string,
  target: AlignTarget,
  mobile = false,
): Command {
  return {
    run: (m, ctx) =>
      mapElement(m, elementId, (el) => {
        if (!movable(m, el)) return 'moveLocked';
        const layout = resolveLayoutForDevice(el.layout, mobile);
        let { x, y } = layout;
        switch (target) {
          case 'left':
            x = 0;
            break;
          case 'hcenter':
            x = 50 - layout.w / 2;
            break;
          case 'right':
            x = 100 - layout.w;
            break;
          case 'top':
            y = 0;
            break;
          case 'vcenter':
            y = 50 - layout.h / 2;
            break;
          case 'bottom':
            y = 100 - layout.h;
            break;
        }
        return applyLayoutPatch(el, { x, y }, mobile, ctx.manifest);
      }),
  };
}

/** Copies the desktop layout to the mobile breakpoint override. */
export function copyDesktopToMobile(elementId: string): Command {
  return {
    run: (m) =>
      mapElement(m, elementId, (el) => {
        const { x, y, w, h, z, rotation } = el.layout;
        const mobile: LayoutBox = { x, y, w, h, z, rotation };
        return {
          ...el,
          layout: {
            ...el.layout,
            breakpoints: { ...el.layout.breakpoints, mobile },
          },
        };
      }),
  };
}

// ---------------------------------------------------------------------------
// Layout helpers (internal)
// ---------------------------------------------------------------------------

function resolveLayoutForDevice(layout: Layout, mobile: boolean): LayoutBox {
  if (mobile && layout.breakpoints?.mobile) {
    return { ...layout, ...layout.breakpoints.mobile };
  }
  return layout;
}

function applyLayoutPatch(
  el: InvitationElement,
  patch: Partial<LayoutBox>,
  mobile: boolean,
  _manifest: TemplateManifest,
): InvitationElement {
  if (!mobile) {
    return { ...el, layout: { ...el.layout, ...patch } };
  }
  const existing = el.layout.breakpoints?.mobile ?? {};
  return {
    ...el,
    layout: {
      ...el.layout,
      breakpoints: {
        ...el.layout.breakpoints,
        mobile: { ...existing, ...patch },
      },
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
