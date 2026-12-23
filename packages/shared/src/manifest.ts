// packages/shared/src/manifest.ts
// Template manifest: tells the editor what the user may do with a given template.
// Each template ships one manifest (plus a createDefaultMetadata() added with the templates in Step 4).

import { z } from 'zod';
import { EventTypeSchema } from './eventTypes';
import { ElementKindSchema, SectionTypeSchema } from './metadata';
import type { InvitationMetadata } from './metadata';

const SizeLimitSchema = z
  .object({
    minW: z.number().min(0).max(200),
    minH: z.number().min(0).max(200),
    maxW: z.number().min(0).max(200),
    maxH: z.number().min(0).max(200),
  })
  .strict()
  .refine((s) => s.minW <= s.maxW && s.minH <= s.maxH, {
    message: 'min must not exceed max',
  });
export type SizeLimit = z.infer<typeof SizeLimitSchema>;

export const ManifestSectionSchema = z
  .object({
    type: SectionTypeSchema,
    /** Present in the default metadata. */
    defaultVisible: z.boolean(),
    /** Locked sections cannot be deleted or hidden (e.g. hero). */
    locked: z.boolean(),
    /** Allowed layoutVariant values; the first is the default. */
    layoutVariants: z.array(z.string().min(1).max(50)).min(1),
    /** Element slots the user cannot move, resize or delete (their text stays editable). */
    lockedSlots: z.array(z.string().min(1).max(100)),
    /** How many instances of this section type the user may have. */
    maxInstances: z.number().int().min(1).max(10),
    /** Max repeating entries inside one instance (e.g. timeline events). Enforced by the editor. */
    maxItems: z.number().int().min(1).max(50).optional(),
  })
  .strict();
export type ManifestSection = z.infer<typeof ManifestSectionSchema>;

export const TemplateManifestSchema = z
  .object({
    templateId: z.string().min(1).max(64),
    eventType: EventTypeSchema,
    templateNo: z.number().int().min(1).max(99),
    name: z.string().min(1).max(100),
    description: z.string().max(300),
    /** Sections in default display order. */
    sections: z.array(ManifestSectionSchema).min(1).max(30),
    /** Section types the user may add beyond the defaults. */
    addableSections: z.array(SectionTypeSchema),
    /** Font families the editor offers for this template. */
    allowedFonts: z.array(z.string().min(1).max(100)).min(1),
    /** Element kinds the user may add inside a section. */
    addableElementKinds: z.array(ElementKindSchema),
    /** Default size limits per element kind, in percent of the section box. */
    sizeLimits: z.record(ElementKindSchema, SizeLimitSchema),
    /** Per-slot overrides of sizeLimits, keyed by element slot. */
    slotSizeLimits: z.record(z.string(), SizeLimitSchema).optional(),
    /** Icon names the user may pick for an icon slot, keyed by element slot. */
    iconChoices: z
      .record(z.string(), z.array(z.string().min(1).max(50)).min(1))
      .optional(),
    supportsMobileLayout: z.boolean(),
  })
  .strict()
  .superRefine((m, ctx) => {
    const expected = `${m.eventType}-${String(m.templateNo).padStart(2, '0')}`;
    if (m.templateId !== expected) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['templateId'],
        message: `templateId must be "${expected}"`,
      });
    }
    const counts = new Map<string, number>();
    m.sections.forEach((s, i) => {
      const n = (counts.get(s.type) ?? 0) + 1;
      counts.set(s.type, n);
      if (n > s.maxInstances) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['sections', i, 'type'],
          message: `More than maxInstances (${s.maxInstances}) of "${s.type}"`,
        });
      }
    });
  });
export type TemplateManifest = z.infer<typeof TemplateManifestSchema>;

/**
 * Google Fonts offered in the editor for every template, on top of the template's own
 * `allowedFonts`. Latin-script faces only; weights live in the web app's font catalog.
 */
export const EXTRA_FONT_FAMILIES = [
  // Serif
  'Alegreya',
  'Bitter',
  'Cardo',
  'Cormorant',
  'Crimson Text',
  'Gilda Display',
  'Italiana',
  'Libre Bodoni',
  'Libre Caslon Text',
  'Merriweather',
  'Old Standard TT',
  'Playfair Display SC',
  'Prata',
  'Rufina',
  'Spectral',
  'Vollkorn',
  'Zilla Slab',
  // Sans
  'Albert Sans',
  'Archivo',
  'Barlow',
  'Cabin',
  'Comfortaa',
  'Figtree',
  'Fredoka',
  'Josefin Slab',
  'Karla',
  'Lexend',
  'Manrope',
  'Mulish',
  'Outfit',
  'Plus Jakarta Sans',
  'Poiret One',
  'Raleway',
  'Red Hat Display',
  'Roboto',
  'Urbanist',
  'Work Sans',
  // Display
  'Anton',
  'Bricolage Grotesque',
  'Gloock',
  'Lilita One',
  'Shrikhand',
  'Unbounded',
  // Script and handwriting
  'Alex Brush',
  'Birthstone',
  'Cookie',
  'Courgette',
  'Indie Flower',
  'Italianno',
  'Kaushan Script',
  'Lobster Two',
  'Playball',
  'Shadows Into Light',
  'Tangerine',
  'WindSong',
  // Monospace
  'DM Mono',
  'JetBrains Mono',
  'Roboto Mono',
] as const;

/** True when the template allows `family` itself or the family is a shared editor font. */
export function isFontAllowed(
  manifest: Pick<TemplateManifest, 'allowedFonts'>,
  family: string,
): boolean {
  return (
    manifest.allowedFonts.includes(family) ||
    (EXTRA_FONT_FAMILIES as readonly string[]).includes(family)
  );
}

export interface ManifestViolation {
  path: (string | number)[];
  message: string;
}

/**
 * Checks a metadata document against its template manifest. Returns an empty array when compliant.
 * Used by the editor (friendly messages) and by the server on submit.
 */
export function checkAgainstManifest(
  metadata: InvitationMetadata,
  manifest: TemplateManifest,
): ManifestViolation[] {
  const violations: ManifestViolation[] = [];
  const add = (path: (string | number)[], message: string) =>
    violations.push({ path, message });

  if (metadata.meta.templateId !== manifest.templateId) {
    add(
      ['meta', 'templateId'],
      `Metadata is for "${metadata.meta.templateId}", manifest is "${manifest.templateId}"`,
    );
    return violations;
  }

  const addable = new Set(manifest.addableSections);
  const counts = new Map<string, number>();

  metadata.sections.forEach((section, si) => {
    const spec = manifest.sections.find((s) => s.type === section.type);
    const count = (counts.get(section.type) ?? 0) + 1;
    counts.set(section.type, count);

    if (!spec) {
      if (!addable.has(section.type))
        add(['sections', si, 'type'], `Section type "${section.type}" is not allowed`);
      return;
    }
    if (count > spec.maxInstances) {
      add(
        ['sections', si, 'type'],
        `At most ${spec.maxInstances} "${section.type}" section(s) allowed`,
      );
    }
    if (!spec.layoutVariants.includes(section.layoutVariant)) {
      add(
        ['sections', si, 'layoutVariant'],
        `Layout "${section.layoutVariant}" is not available for this section`,
      );
    }
    if (spec.locked && !section.visible) {
      add(['sections', si, 'visible'], `The "${section.type}" section cannot be hidden`);
    }

    section.elements.forEach((el, ei) => {
      const limits =
        (el.slot && manifest.slotSizeLimits?.[el.slot]) || manifest.sizeLimits[el.kind];
      if (limits) {
        const { w, h } = el.layout;
        if (w < limits.minW || w > limits.maxW || h < limits.minH || h > limits.maxH) {
          add(
            ['sections', si, 'elements', ei, 'layout'],
            `Size must stay between ${limits.minW}x${limits.minH}% and ${limits.maxW}x${limits.maxH}%`,
          );
        }
      }
      if (el.kind === 'icon' && el.slot && el.icon) {
        const choices = manifest.iconChoices?.[el.slot];
        if (choices && !choices.includes(el.icon.name)) {
          add(
            ['sections', si, 'elements', ei, 'icon', 'name'],
            `Icon "${el.icon.name}" is not available for this slot`,
          );
        }
      }
      const family = el.style?.fontFamily;
      if (family && !isFontAllowed(manifest, family)) {
        add(
          ['sections', si, 'elements', ei, 'style', 'fontFamily'],
          `Font "${family}" is not available in this template`,
        );
      }
    });
  });

  // Locked sections must not be deleted.
  for (const spec of manifest.sections) {
    if (spec.locked && !counts.has(spec.type)) {
      add(['sections'], `The "${spec.type}" section is required and cannot be removed`);
    }
  }

  return violations;
}
