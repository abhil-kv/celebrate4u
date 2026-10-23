'use strict';
// packages/shared/src/metadata.ts
// InvitationMetadata: the single source of truth for an invitation.
// Templates render it, the editor edits it, the backend stores it, the public page is built from it.
//
// Conventions:
// - Every object is `.strict()`: unknown keys are rejected.
// - Timestamps are ISO-8601 strings (the document is plain JSON).
// - Element positions/sizes are percentages of the section box (see layout.ts).
// - `sections` array order IS the display order.
Object.defineProperty(exports, '__esModule', { value: true });
exports.InvitationMetadataSchema =
  exports.PrivacySchema =
  exports.SeoSchema =
  exports.MusicSchema =
  exports.MetaSchema =
  exports.EventDataSchema =
  exports.SectionSchema =
  exports.SectionBackgroundSchema =
  exports.ElementSchema =
  exports.EditableFlagsSchema =
  exports.AnimationSchema =
  exports.LayoutSchema =
  exports.IconContentSchema =
  exports.ButtonContentSchema =
  exports.ImageContentSchema =
  exports.TextContentSchema =
  exports.TextStyleSchema =
  exports.ThemeSchema =
  exports.FontSpecSchema =
  exports.PaletteSchema =
  exports.RSVP_FIELDS =
  exports.BACKGROUND_PATTERNS =
  exports.AnimationTypeSchema =
  exports.ANIMATION_TYPES =
  exports.ImageShapeSchema =
  exports.IMAGE_SHAPES =
  exports.ImageOrientationSchema =
  exports.IMAGE_ORIENTATIONS =
  exports.ElementKindSchema =
  exports.ELEMENT_KINDS =
  exports.SectionTypeSchema =
  exports.SECTION_TYPES =
  exports.AssetUrlSchema =
  exports.HexColorSchema =
  exports.IdSchema =
  exports.MAX_METADATA_BYTES =
  exports.CURRENT_SCHEMA_VERSION =
    void 0;
const zod_1 = require('zod');
const eventTypes_1 = require('./eventTypes');
exports.CURRENT_SCHEMA_VERSION = 1;
/** Upper bound for a serialised metadata document (bytes). Enforced by validateMetadata(). */
exports.MAX_METADATA_BYTES = 1_000_000;
// ---------------------------------------------------------------------------
// Primitives
// ---------------------------------------------------------------------------
exports.IdSchema = zod_1.z
  .string()
  .min(1)
  .max(64)
  .regex(/^[A-Za-z0-9_-]+$/, 'Id may only contain letters, digits, "_" and "-"');
exports.HexColorSchema = zod_1.z
  .string()
  .regex(
    /^#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i,
    'Must be a hex colour',
  );
const Timestamp = zod_1.z.string().datetime({ offset: true });
/**
 * Asset URL: absolute http(s) URL, or a root-relative path (bundled samples, e.g. "/samples/a.jpg").
 * Rejects javascript:, data: and protocol-relative ("//host") URLs. CDN-host allow-listing is a
 * server concern (it needs the env), done on write.
 */
exports.AssetUrlSchema = zod_1.z
  .string()
  .max(2048)
  .regex(
    /^(?:https?:\/\/[^\s]+|\/(?!\/)[^\s]*)$/,
    'Must be an http(s) URL or a root-relative path',
  );
const Percent = zod_1.z.number().finite();
// ---------------------------------------------------------------------------
// Enumerations
// ---------------------------------------------------------------------------
exports.SECTION_TYPES = [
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
];
exports.SectionTypeSchema = zod_1.z.enum(exports.SECTION_TYPES);
exports.ELEMENT_KINDS = [
  'text',
  'image',
  'button',
  'divider',
  'icon',
  'map',
  'countdown',
];
exports.ElementKindSchema = zod_1.z.enum(exports.ELEMENT_KINDS);
exports.IMAGE_ORIENTATIONS = ['landscape', 'portrait', 'square'];
exports.ImageOrientationSchema = zod_1.z.enum(exports.IMAGE_ORIENTATIONS);
exports.IMAGE_SHAPES = ['rect', 'circle', 'arch', 'rounded', 'heart'];
exports.ImageShapeSchema = zod_1.z.enum(exports.IMAGE_SHAPES);
exports.ANIMATION_TYPES = [
  'none',
  'fadeIn',
  'fadeUp',
  'zoomIn',
  'slideLeft',
  'slideRight',
];
exports.AnimationTypeSchema = zod_1.z.enum(exports.ANIMATION_TYPES);
exports.BACKGROUND_PATTERNS = ['none', 'floral', 'confetti', 'paisley', 'geometric'];
exports.RSVP_FIELDS = [
  'name',
  'email',
  'phone',
  'attending',
  'guests',
  'dietary',
  'message',
];
// ---------------------------------------------------------------------------
// Theme
// ---------------------------------------------------------------------------
exports.PaletteSchema = zod_1.z
  .object({
    primary: exports.HexColorSchema,
    secondary: exports.HexColorSchema,
    accent: exports.HexColorSchema,
    background: exports.HexColorSchema,
    surface: exports.HexColorSchema,
    text: exports.HexColorSchema,
    mutedText: exports.HexColorSchema,
  })
  .strict();
exports.FontSpecSchema = zod_1.z
  .object({
    family: zod_1.z.string().min(1).max(100),
    weight: zod_1.z.number().int().min(100).max(900),
  })
  .strict();
exports.ThemeSchema = zod_1.z
  .object({
    palette: exports.PaletteSchema,
    fonts: zod_1.z
      .object({
        heading: exports.FontSpecSchema,
        body: exports.FontSpecSchema,
        script: exports.FontSpecSchema.optional(),
      })
      .strict(),
    baseFontScale: zod_1.z.number().min(0.5).max(2),
    radius: zod_1.z.number().min(0).max(64),
    backgroundPattern: zod_1.z
      .object({
        type: zod_1.z.enum(exports.BACKGROUND_PATTERNS),
        opacity: zod_1.z.number().min(0).max(1),
      })
      .strict()
      .optional(),
  })
  .strict();
// ---------------------------------------------------------------------------
// Element parts
// ---------------------------------------------------------------------------
/** Every field is optional: unset fields inherit from the theme / template defaults. */
exports.TextStyleSchema = zod_1.z
  .object({
    fontFamily: zod_1.z.string().min(1).max(100),
    fontSize: zod_1.z.number().min(6).max(400), // px at the reference width; scaled by theme.baseFontScale
    fontWeight: zod_1.z.number().int().min(100).max(900),
    fontStyle: zod_1.z.enum(['normal', 'italic']),
    letterSpacing: zod_1.z.number().min(-0.2).max(2), // em
    lineHeight: zod_1.z.number().min(0.5).max(4), // unitless multiplier
    color: exports.HexColorSchema,
    textAlign: zod_1.z.enum(['left', 'center', 'right', 'justify']),
    textTransform: zod_1.z.enum(['none', 'uppercase', 'lowercase', 'capitalize']),
    opacity: zod_1.z.number().min(0).max(1),
  })
  .partial()
  .strict();
exports.TextContentSchema = zod_1.z
  .object({
    value: zod_1.z.string().max(5000),
    /** Sanitised HTML subset. Sanitisation is enforced server-side on write. */
    richValue: zod_1.z.string().max(20000).optional(),
    /** Binding key, e.g. "eventData.date": the renderer fills this text from eventData. */
    key: zod_1.z.string().max(100).optional(),
  })
  .strict();
exports.ImageContentSchema = zod_1.z
  .object({
    assetId: exports.IdSchema,
    /** Absent for bundled sample images. */
    s3Key: zod_1.z.string().max(512).optional(),
    url: exports.AssetUrlSchema,
    thumbUrl: exports.AssetUrlSchema.optional(),
    naturalWidth: zod_1.z.number().int().positive().max(20000),
    naturalHeight: zod_1.z.number().int().positive().max(20000),
    fit: zod_1.z.enum(['cover', 'contain']),
    focalPoint: zod_1.z
      .object({ x: zod_1.z.number().min(0).max(1), y: zod_1.z.number().min(0).max(1) })
      .strict(),
    crop: zod_1.z
      .object({
        x: zod_1.z.number().min(0).max(1),
        y: zod_1.z.number().min(0).max(1),
        w: zod_1.z.number().gt(0).max(1),
        h: zod_1.z.number().gt(0).max(1),
      })
      .strict()
      .optional(),
    orientation: exports.ImageOrientationSchema,
    shape: exports.ImageShapeSchema,
    /** May be empty in a draft; the submit checklist requires it. */
    alt: zod_1.z.string().max(300),
    filter: zod_1.z
      .object({
        brightness: zod_1.z.number().min(0).max(3),
        contrast: zod_1.z.number().min(0).max(3),
        grayscale: zod_1.z.number().min(0).max(1),
      })
      .strict()
      .optional(),
  })
  .strict();
exports.ButtonContentSchema = zod_1.z
  .object({
    label: zod_1.z.string().max(100),
    action: zod_1.z.enum(['link', 'rsvp', 'calendar', 'map']),
    /** Only for action "link": http(s), mailto:, tel: or an in-page "#anchor". */
    href: zod_1.z
      .string()
      .max(2048)
      .regex(/^(?:https?:\/\/[^\s]+|mailto:[^\s]+|tel:[+0-9\-() ]+|#[A-Za-z0-9_-]+)$/)
      .optional(),
  })
  .strict();
exports.IconContentSchema = zod_1.z
  .object({
    /** Icon name resolved by the web app's icon set (e.g. "om", "crescent", "cake"). */
    name: zod_1.z.string().min(1).max(50),
  })
  .strict();
const LayoutBoxSchema = zod_1.z
  .object({
    // Percent of the section box. Slightly negative / >100 is allowed for decorative bleed.
    x: Percent.min(-50).max(150),
    y: Percent.min(-50).max(150),
    w: Percent.min(0).max(200),
    h: Percent.min(0).max(200),
    z: zod_1.z.number().int().min(0).max(1000),
    rotation: zod_1.z.number().min(-360).max(360),
  })
  .strict();
exports.LayoutSchema = LayoutBoxSchema.extend({
  breakpoints: zod_1.z
    .object({ mobile: LayoutBoxSchema.partial().strict().optional() })
    .strict()
    .optional(),
}).strict();
exports.AnimationSchema = zod_1.z
  .object({
    type: exports.AnimationTypeSchema,
    delay: zod_1.z.number().min(0).max(10000), // ms
    duration: zod_1.z.number().min(0).max(10000), // ms
  })
  .strict();
exports.EditableFlagsSchema = zod_1.z
  .object({
    text: zod_1.z.boolean(),
    move: zod_1.z.boolean(),
    resize: zod_1.z.boolean(),
    delete: zod_1.z.boolean(),
  })
  .strict();
exports.ElementSchema = zod_1.z
  .object({
    id: exports.IdSchema,
    kind: exports.ElementKindSchema,
    /** Stable template-defined slot name (e.g. "hero.title"); the manifest locks elements by slot. */
    slot: zod_1.z.string().min(1).max(100).optional(),
    text: exports.TextContentSchema.optional(),
    style: exports.TextStyleSchema.optional(),
    image: exports.ImageContentSchema.optional(),
    button: exports.ButtonContentSchema.optional(),
    icon: exports.IconContentSchema.optional(),
    layout: exports.LayoutSchema,
    animation: exports.AnimationSchema.optional(),
    editable: exports.EditableFlagsSchema,
  })
  .strict()
  .superRefine((el, ctx) => {
    const required = {
      text: 'text',
      image: 'image',
      button: 'button',
      icon: 'icon',
    };
    const field = required[el.kind];
    if (field && el[field] === undefined) {
      ctx.addIssue({
        code: zod_1.z.ZodIssueCode.custom,
        path: [field],
        message: `Element of kind "${el.kind}" requires "${field}"`,
      });
    }
  });
// ---------------------------------------------------------------------------
// Sections
// ---------------------------------------------------------------------------
const GRADIENT_RE = /^(?:linear|radial|conic)-gradient\([#0-9a-zA-Z\s.,%()-]+\)$/;
exports.SectionBackgroundSchema = zod_1.z
  .object({
    type: zod_1.z.enum(['color', 'image', 'gradient']),
    /** color: hex. image: asset URL. gradient: a CSS *-gradient(...) expression (no url()). */
    value: zod_1.z.string().min(1).max(2048),
    overlayOpacity: zod_1.z.number().min(0).max(1),
  })
  .strict()
  .superRefine((bg, ctx) => {
    let ok = true;
    if (bg.type === 'color') ok = exports.HexColorSchema.safeParse(bg.value).success;
    else if (bg.type === 'image') ok = exports.AssetUrlSchema.safeParse(bg.value).success;
    else ok = GRADIENT_RE.test(bg.value) && !/url\(/i.test(bg.value);
    if (!ok) {
      ctx.addIssue({
        code: zod_1.z.ZodIssueCode.custom,
        path: ['value'],
        message: `Invalid value for background type "${bg.type}"`,
      });
    }
  });
exports.SectionSchema = zod_1.z
  .object({
    id: exports.IdSchema,
    type: exports.SectionTypeSchema,
    visible: zod_1.z.boolean(),
    locked: zod_1.z.boolean().optional(),
    layoutVariant: zod_1.z.string().min(1).max(50),
    /** Section box width / height. Percent layouts are resolved against this box. */
    aspectRatio: zod_1.z.number().min(0.2).max(10),
    mobileAspectRatio: zod_1.z.number().min(0.2).max(10).optional(),
    background: exports.SectionBackgroundSchema,
    elements: zod_1.z.array(exports.ElementSchema).max(100),
  })
  .strict();
// ---------------------------------------------------------------------------
// Event data (stored once, reused by many elements)
// ---------------------------------------------------------------------------
exports.EventDataSchema = zod_1.z
  .object({
    hosts: zod_1.z
      .array(
        zod_1.z
          .object({
            name: zod_1.z.string().max(200),
            role: zod_1.z.string().max(100).optional(),
          })
          .strict(),
      )
      .max(20),
    date: zod_1.z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD')
      .optional(),
    time: zod_1.z
      .string()
      .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use HH:mm')
      .optional(),
    /** IANA time zone, e.g. "Asia/Kolkata". */
    timezone: zod_1.z.string().max(64).optional(),
    venue: zod_1.z
      .object({
        name: zod_1.z.string().max(200),
        address: zod_1.z.string().max(500),
        lat: zod_1.z.number().min(-90).max(90).optional(),
        lng: zod_1.z.number().min(-180).max(180).optional(),
        mapUrl: zod_1.z
          .string()
          .max(2048)
          .regex(/^https?:\/\/[^\s]+$/)
          .optional(),
      })
      .strict()
      .optional(),
    schedule: zod_1.z
      .array(
        zod_1.z
          .object({
            id: exports.IdSchema,
            title: zod_1.z.string().max(200),
            time: zod_1.z.string().max(50),
            location: zod_1.z.string().max(200).optional(),
            description: zod_1.z.string().max(1000).optional(),
          })
          .strict(),
      )
      .max(50),
    rsvp: zod_1.z
      .object({
        enabled: zod_1.z.boolean(),
        deadline: zod_1.z
          .string()
          .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD')
          .optional(),
        fields: zod_1.z
          .array(zod_1.z.enum(exports.RSVP_FIELDS))
          .max(exports.RSVP_FIELDS.length),
      })
      .strict(),
  })
  .strict();
// ---------------------------------------------------------------------------
// Root document
// ---------------------------------------------------------------------------
exports.MetaSchema = zod_1.z
  .object({
    draftId: exports.IdSchema,
    eventType: eventTypes_1.EventTypeSchema,
    /** e.g. "wedding-01". Must equal `${eventType}-0${templateNo}`. */
    templateId: zod_1.z.string().min(1).max(64),
    templateNo: zod_1.z.union([zod_1.z.literal(1), zod_1.z.literal(2)]),
    title: zod_1.z.string().max(200),
    language: zod_1.z
      .string()
      .regex(/^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/, 'Use a BCP 47 tag, e.g. "en" or "hi"'),
    direction: zod_1.z.enum(['ltr', 'rtl']),
    createdAt: Timestamp,
    updatedAt: Timestamp,
    lastSavedLocalAt: Timestamp.optional(),
  })
  .strict();
exports.MusicSchema = zod_1.z
  .object({
    assetId: exports.IdSchema,
    url: exports.AssetUrlSchema,
    title: zod_1.z.string().max(200).optional(),
    loop: zod_1.z.boolean(),
  })
  .strict();
exports.SeoSchema = zod_1.z
  .object({
    ogTitle: zod_1.z.string().max(120).optional(),
    ogDescription: zod_1.z.string().max(300).optional(),
    ogImage: zod_1.z
      .object({ assetId: exports.IdSchema, url: exports.AssetUrlSchema })
      .strict()
      .optional(),
  })
  .strict();
exports.PrivacySchema = zod_1.z
  .object({
    /** Hash only. Never the plain passcode. Must be stripped from public responses (toPublicMetadata). */
    passcodeHash: zod_1.z.string().max(255).optional(),
    noIndex: zod_1.z.boolean(),
    expiresAt: Timestamp.optional(),
  })
  .strict();
exports.InvitationMetadataSchema = zod_1.z
  .object({
    schemaVersion: zod_1.z.literal(exports.CURRENT_SCHEMA_VERSION),
    meta: exports.MetaSchema,
    theme: exports.ThemeSchema,
    music: exports.MusicSchema.optional(),
    sections: zod_1.z.array(exports.SectionSchema).min(1).max(30),
    eventData: exports.EventDataSchema,
    seo: exports.SeoSchema,
    privacy: exports.PrivacySchema,
  })
  .strict()
  .superRefine((m, ctx) => {
    const expectedTemplateId = `${m.meta.eventType}-${String(m.meta.templateNo).padStart(2, '0')}`;
    if (m.meta.templateId !== expectedTemplateId) {
      ctx.addIssue({
        code: zod_1.z.ZodIssueCode.custom,
        path: ['meta', 'templateId'],
        message: `templateId must be "${expectedTemplateId}"`,
      });
    }
    const seen = new Set();
    m.sections.forEach((section, si) => {
      if (seen.has(section.id)) {
        ctx.addIssue({
          code: zod_1.z.ZodIssueCode.custom,
          path: ['sections', si, 'id'],
          message: `Duplicate id "${section.id}"`,
        });
      }
      seen.add(section.id);
      section.elements.forEach((el, ei) => {
        if (seen.has(el.id)) {
          ctx.addIssue({
            code: zod_1.z.ZodIssueCode.custom,
            path: ['sections', si, 'elements', ei, 'id'],
            message: `Duplicate id "${el.id}"`,
          });
        }
        seen.add(el.id);
      });
    });
  });
//# sourceMappingURL=metadata.js.map
