// packages/shared/src/metadata.ts
// InvitationMetadata: the single source of truth for an invitation.
// Templates render it, the editor edits it, the backend stores it, the public page is built from it.
//
// Conventions:
// - Every object is `.strict()`: unknown keys are rejected.
// - Timestamps are ISO-8601 strings (the document is plain JSON).
// - Element positions/sizes are percentages of the section box (see layout.ts).
// - `sections` array order IS the display order.

import { z } from 'zod';
import { EventTypeSchema } from './eventTypes';

export const CURRENT_SCHEMA_VERSION = 1;

/** Upper bound for a serialised metadata document (bytes). Enforced by validateMetadata(). */
export const MAX_METADATA_BYTES = 1_000_000;

// ---------------------------------------------------------------------------
// Primitives
// ---------------------------------------------------------------------------

export const IdSchema = z
  .string()
  .min(1)
  .max(64)
  .regex(/^[A-Za-z0-9_-]+$/, 'Id may only contain letters, digits, "_" and "-"');

export const HexColorSchema = z
  .string()
  .regex(
    /^#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i,
    'Must be a hex colour',
  );

const Timestamp = z.string().datetime({ offset: true });

/**
 * Asset URL: absolute http(s) URL, or a root-relative path (bundled samples, e.g. "/samples/a.jpg").
 * Rejects javascript:, data: and protocol-relative ("//host") URLs. CDN-host allow-listing is a
 * server concern (it needs the env), done on write.
 */
export const AssetUrlSchema = z
  .string()
  .max(2048)
  .regex(
    /^(?:https?:\/\/[^\s]+|\/(?!\/)[^\s]*)$/,
    'Must be an http(s) URL or a root-relative path',
  );

const Percent = z.number().finite();

// ---------------------------------------------------------------------------
// Enumerations
// ---------------------------------------------------------------------------

export const SECTION_TYPES = [
  'hero',
  'couple',
  'story',
  'eventDetails',
  'countdown',
  'schedule',
  'gallery',
  'venue',
  'familyList',
  'hostMessage',
  'rsvp',
  'gifts',
  'video',
  'dressCode',
  'footer',
  'custom',
] as const;
export const SectionTypeSchema = z.enum(SECTION_TYPES);
export type SectionType = z.infer<typeof SectionTypeSchema>;

export const ELEMENT_KINDS = [
  'text',
  'image',
  'button',
  'divider',
  'icon',
  'map',
  'countdown',
] as const;
export const ElementKindSchema = z.enum(ELEMENT_KINDS);
export type ElementKind = z.infer<typeof ElementKindSchema>;

export const IMAGE_ORIENTATIONS = ['landscape', 'portrait', 'square'] as const;
export const ImageOrientationSchema = z.enum(IMAGE_ORIENTATIONS);
export type ImageOrientation = z.infer<typeof ImageOrientationSchema>;

export const IMAGE_SHAPES = [
  'rect',
  'circle',
  'arch',
  'rounded',
  'heart',
  'diamond',
  'squircle',
  'octagon',
  'ogee',
  'pane',
  'polaroid',
  'capsule',
] as const;
export const ImageShapeSchema = z.enum(IMAGE_SHAPES);
export type ImageShape = z.infer<typeof ImageShapeSchema>;

export const ANIMATION_TYPES = [
  'none',
  'fadeIn',
  'fadeUp',
  'zoomIn',
  'slideLeft',
  'slideRight',
] as const;
export const AnimationTypeSchema = z.enum(ANIMATION_TYPES);
export type AnimationType = z.infer<typeof AnimationTypeSchema>;

export const BACKGROUND_PATTERNS = [
  'none',
  'floral',
  'confetti',
  'paisley',
  'geometric',
  'damask',
  'botanical',
  'dotgrid',
  'starfield',
  'lattice',
  'stone',
  'linen',
  'weave',
  'stripes',
  'polka',
  'chevron',
  'waves',
  'scallop',
  'hearts',
  'stars',
  'leaves',
  'grid',
  'sparkle',
  'artdeco',
  'rings',
  'quatrefoil',
  'zigzag',
  'bubbles',
  'crosses',
] as const;

export const RSVP_FIELDS = [
  'name',
  'email',
  'phone',
  'attending',
  'guests',
  'dietary',
  'message',
] as const;

// ---------------------------------------------------------------------------
// Theme
// ---------------------------------------------------------------------------

export const PaletteSchema = z
  .object({
    primary: HexColorSchema,
    secondary: HexColorSchema,
    accent: HexColorSchema,
    background: HexColorSchema,
    surface: HexColorSchema,
    text: HexColorSchema,
    mutedText: HexColorSchema,
  })
  .strict();
export type Palette = z.infer<typeof PaletteSchema>;

export const FontSpecSchema = z
  .object({
    family: z.string().min(1).max(100),
    weight: z.number().int().min(100).max(900),
  })
  .strict();
export type FontSpec = z.infer<typeof FontSpecSchema>;

export const ThemeSchema = z
  .object({
    palette: PaletteSchema,
    fonts: z
      .object({
        heading: FontSpecSchema,
        body: FontSpecSchema,
        script: FontSpecSchema.optional(),
      })
      .strict(),
    baseFontScale: z.number().min(0.5).max(2),
    radius: z.number().min(0).max(64),
    backgroundPattern: z
      .object({
        type: z.enum(BACKGROUND_PATTERNS),
        opacity: z.number().min(0).max(1),
      })
      .strict()
      .optional(),
  })
  .strict();
export type Theme = z.infer<typeof ThemeSchema>;

// ---------------------------------------------------------------------------
// Element parts
// ---------------------------------------------------------------------------

/** Every field is optional: unset fields inherit from the theme / template defaults. */
export const TextStyleSchema = z
  .object({
    fontFamily: z.string().min(1).max(100),
    fontSize: z.number().min(6).max(400), // px at the reference width; scaled by theme.baseFontScale
    fontWeight: z.number().int().min(100).max(900),
    fontStyle: z.enum(['normal', 'italic']),
    letterSpacing: z.number().min(-0.2).max(2), // em
    lineHeight: z.number().min(0.5).max(4), // unitless multiplier
    color: HexColorSchema,
    textAlign: z.enum(['left', 'center', 'right', 'justify']),
    textTransform: z.enum(['none', 'uppercase', 'lowercase', 'capitalize']),
    opacity: z.number().min(0).max(1),
  })
  .partial()
  .strict();
export type TextStyle = z.infer<typeof TextStyleSchema>;

export const TextContentSchema = z
  .object({
    value: z.string().max(5000),
    /** Sanitised HTML subset. Sanitisation is enforced server-side on write. */
    richValue: z.string().max(20000).optional(),
    /** Binding key, e.g. "eventData.date": the renderer fills this text from eventData. */
    key: z.string().max(100).optional(),
  })
  .strict();
export type TextContent = z.infer<typeof TextContentSchema>;

export const ImageContentSchema = z
  .object({
    assetId: IdSchema,
    /** Absent for bundled sample images. */
    s3Key: z.string().max(512).optional(),
    url: AssetUrlSchema,
    thumbUrl: AssetUrlSchema.optional(),
    naturalWidth: z.number().int().positive().max(20000),
    naturalHeight: z.number().int().positive().max(20000),
    fit: z.enum(['cover', 'contain']),
    focalPoint: z
      .object({ x: z.number().min(0).max(1), y: z.number().min(0).max(1) })
      .strict(),
    crop: z
      .object({
        x: z.number().min(0).max(1),
        y: z.number().min(0).max(1),
        w: z.number().gt(0).max(1),
        h: z.number().gt(0).max(1),
      })
      .strict()
      .optional(),
    orientation: ImageOrientationSchema,
    shape: ImageShapeSchema,
    /** Optional description. When empty, renderers fall back to `imageAlt()` ("image"). */
    alt: z.string().max(300),
    filter: z
      .object({
        brightness: z.number().min(0).max(3),
        contrast: z.number().min(0).max(3),
        grayscale: z.number().min(0).max(1),
      })
      .strict()
      .optional(),
  })
  .strict();
export type ImageContent = z.infer<typeof ImageContentSchema>;

/** Alt text used for any image whose description is empty. */
export const DEFAULT_IMAGE_ALT = 'image';

/** The description to put on an `<img>`: the user's own text, or the default. */
export function imageAlt(alt?: string | null): string {
  return alt?.trim() || DEFAULT_IMAGE_ALT;
}

export const ButtonContentSchema = z
  .object({
    label: z.string().max(100),
    action: z.enum([
      'link',
      'rsvp',
      'calendar',
      'calendarGoogle',
      'map',
      'mapApple',
      'shareCopy',
      'shareWhatsapp',
      'shareEmail',
      'shareInstagram',
    ]),
    /** Only for action "link": http(s), mailto:, tel: or an in-page "#anchor". */
    href: z
      .string()
      .max(2048)
      .regex(/^(?:https?:\/\/[^\s]+|mailto:[^\s]+|tel:[+0-9\-() ]+|#[A-Za-z0-9_-]+)$/)
      .optional(),
  })
  .strict();
export type ButtonContent = z.infer<typeof ButtonContentSchema>;

export const IconContentSchema = z
  .object({
    /** Icon name resolved by the web app's icon set (e.g. "om", "crescent", "cake"). */
    name: z.string().min(1).max(50),
  })
  .strict();
export type IconContent = z.infer<typeof IconContentSchema>;

const LayoutBoxSchema = z
  .object({
    // Percent of the section box. Slightly negative / >100 is allowed for decorative bleed.
    x: Percent.min(-50).max(150),
    y: Percent.min(-50).max(150),
    w: Percent.min(0).max(200),
    h: Percent.min(0).max(200),
    z: z.number().int().min(0).max(1000),
    rotation: z.number().min(-360).max(360),
  })
  .strict();

export const LayoutSchema = LayoutBoxSchema.extend({
  breakpoints: z
    .object({ mobile: LayoutBoxSchema.partial().strict().optional() })
    .strict()
    .optional(),
}).strict();
export type Layout = z.infer<typeof LayoutSchema>;
export type LayoutBox = z.infer<typeof LayoutBoxSchema>;

export const AnimationSchema = z
  .object({
    type: AnimationTypeSchema,
    delay: z.number().min(0).max(10000), // ms
    duration: z.number().min(0).max(10000), // ms
  })
  .strict();
export type Animation = z.infer<typeof AnimationSchema>;

export const EditableFlagsSchema = z
  .object({
    text: z.boolean(),
    move: z.boolean(),
    resize: z.boolean(),
    delete: z.boolean(),
  })
  .strict();
export type EditableFlags = z.infer<typeof EditableFlagsSchema>;

export const ElementSchema = z
  .object({
    id: IdSchema,
    kind: ElementKindSchema,
    /** Stable template-defined slot name (e.g. "hero.title"); the manifest locks elements by slot. */
    slot: z.string().min(1).max(100).optional(),
    text: TextContentSchema.optional(),
    style: TextStyleSchema.optional(),
    image: ImageContentSchema.optional(),
    button: ButtonContentSchema.optional(),
    icon: IconContentSchema.optional(),
    layout: LayoutSchema,
    animation: AnimationSchema.optional(),
    editable: EditableFlagsSchema,
  })
  .strict()
  .superRefine((el, ctx) => {
    const required: Partial<Record<ElementKind, 'text' | 'image' | 'button' | 'icon'>> = {
      text: 'text',
      image: 'image',
      button: 'button',
      icon: 'icon',
    };
    const field = required[el.kind];
    if (field && el[field] === undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: [field],
        message: `Element of kind "${el.kind}" requires "${field}"`,
      });
    }
  });
export type InvitationElement = z.infer<typeof ElementSchema>;

// ---------------------------------------------------------------------------
// Sections
// ---------------------------------------------------------------------------

const GRADIENT_RE = /^(?:linear|radial|conic)-gradient\([#0-9a-zA-Z\s.,%()-]+\)$/;

export const SectionBackgroundSchema = z
  .object({
    type: z.enum(['color', 'image', 'gradient']),
    /** color: hex. image: asset URL. gradient: a CSS *-gradient(...) expression (no url()). */
    value: z.string().min(1).max(2048),
    overlayOpacity: z.number().min(0).max(1),
  })
  .strict()
  .superRefine((bg, ctx) => {
    let ok = true;
    if (bg.type === 'color') ok = HexColorSchema.safeParse(bg.value).success;
    else if (bg.type === 'image') ok = AssetUrlSchema.safeParse(bg.value).success;
    else ok = GRADIENT_RE.test(bg.value) && !/url\(/i.test(bg.value);
    if (!ok) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['value'],
        message: `Invalid value for background type "${bg.type}"`,
      });
    }
  });
export type SectionBackground = z.infer<typeof SectionBackgroundSchema>;

export const SectionSchema = z
  .object({
    id: IdSchema,
    type: SectionTypeSchema,
    visible: z.boolean(),
    locked: z.boolean().optional(),
    layoutVariant: z.string().min(1).max(50),
    /** Section box width / height. Percent layouts are resolved against this box. */
    aspectRatio: z.number().min(0.2).max(10),
    mobileAspectRatio: z.number().min(0.2).max(10).optional(),
    background: SectionBackgroundSchema,
    elements: z.array(ElementSchema).max(100),
  })
  .strict();
export type Section = z.infer<typeof SectionSchema>;

// ---------------------------------------------------------------------------
// Event data (stored once, reused by many elements)
// ---------------------------------------------------------------------------

export const EventDataSchema = z
  .object({
    hosts: z
      .array(
        z
          .object({ name: z.string().max(200), role: z.string().max(100).optional() })
          .strict(),
      )
      .max(20),
    date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD')
      .optional(),
    time: z
      .string()
      .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use HH:mm')
      .optional(),
    /** IANA time zone, e.g. "Asia/Kolkata". */
    timezone: z.string().max(64).optional(),
    venue: z
      .object({
        name: z.string().max(200),
        address: z.string().max(500),
        lat: z.number().min(-90).max(90).optional(),
        lng: z.number().min(-180).max(180).optional(),
        mapUrl: z
          .string()
          .max(2048)
          .regex(/^https?:\/\/[^\s]+$/)
          .optional(),
      })
      .strict()
      .optional(),
    schedule: z
      .array(
        z
          .object({
            id: IdSchema,
            title: z.string().max(200),
            time: z.string().max(50),
            location: z.string().max(200).optional(),
            description: z.string().max(1000).optional(),
          })
          .strict(),
      )
      .max(50),
    rsvp: z
      .object({
        enabled: z.boolean(),
        deadline: z
          .string()
          .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD')
          .optional(),
        fields: z.array(z.enum(RSVP_FIELDS)).max(RSVP_FIELDS.length),
      })
      .strict(),
  })
  .strict();
export type EventData = z.infer<typeof EventDataSchema>;

// ---------------------------------------------------------------------------
// Root document
// ---------------------------------------------------------------------------

export const MetaSchema = z
  .object({
    draftId: IdSchema,
    eventType: EventTypeSchema,
    /** e.g. "wedding-01". Must equal `${eventType}-0${templateNo}`. */
    templateId: z.string().min(1).max(64),
    templateNo: z.number().int().min(1).max(99),
    title: z.string().max(200),
    language: z
      .string()
      .regex(/^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/, 'Use a BCP 47 tag, e.g. "en" or "hi"'),
    direction: z.enum(['ltr', 'rtl']),
    createdAt: Timestamp,
    updatedAt: Timestamp,
    lastSavedLocalAt: Timestamp.optional(),
  })
  .strict();
export type Meta = z.infer<typeof MetaSchema>;

export const MusicSchema = z
  .object({
    assetId: IdSchema,
    url: AssetUrlSchema,
    title: z.string().max(200).optional(),
    loop: z.boolean(),
  })
  .strict();
export type Music = z.infer<typeof MusicSchema>;

export const SeoSchema = z
  .object({
    ogTitle: z.string().max(120).optional(),
    ogDescription: z.string().max(300).optional(),
    ogImage: z.object({ assetId: IdSchema, url: AssetUrlSchema }).strict().optional(),
  })
  .strict();
export type Seo = z.infer<typeof SeoSchema>;

export const PrivacySchema = z
  .object({
    /** Hash only. Never the plain passcode. Must be stripped from public responses (toPublicMetadata). */
    passcodeHash: z.string().max(255).optional(),
    noIndex: z.boolean(),
    expiresAt: Timestamp.optional(),
  })
  .strict();
export type Privacy = z.infer<typeof PrivacySchema>;

export const InvitationMetadataSchema = z
  .object({
    schemaVersion: z.literal(CURRENT_SCHEMA_VERSION),
    meta: MetaSchema,
    theme: ThemeSchema,
    music: MusicSchema.optional(),
    sections: z.array(SectionSchema).min(1).max(30),
    eventData: EventDataSchema,
    seo: SeoSchema,
    privacy: PrivacySchema,
  })
  .strict()
  .superRefine((m, ctx) => {
    const expectedTemplateId = `${m.meta.eventType}-${String(m.meta.templateNo).padStart(2, '0')}`;
    if (m.meta.templateId !== expectedTemplateId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['meta', 'templateId'],
        message: `templateId must be "${expectedTemplateId}"`,
      });
    }

    const seen = new Set<string>();
    m.sections.forEach((section, si) => {
      if (seen.has(section.id)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['sections', si, 'id'],
          message: `Duplicate id "${section.id}"`,
        });
      }
      seen.add(section.id);
      section.elements.forEach((el, ei) => {
        if (seen.has(el.id)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['sections', si, 'elements', ei, 'id'],
            message: `Duplicate id "${el.id}"`,
          });
        }
        seen.add(el.id);
      });
    });
  });
export type InvitationMetadata = z.infer<typeof InvitationMetadataSchema>;
