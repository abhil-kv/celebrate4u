/**
 * _shared/factory.ts
 *
 * Lightweight helpers used by every template's defaultMetadata factory.
 * Import from here — never duplicate element/section builders in individual templates.
 */

import type {
  InvitationElement,
  Section,
  InvitationMetadata,
  EventType,
  TemplateManifest,
} from '@lets-celebrate/shared';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type El = InvitationElement;

/** Short-form layout tuple: [x, y, w, h] → z defaults to 1, rotation to 0 */
export type LayoutTuple = [number, number, number, number];

export interface MobileLayout {
  x?: number;
  y?: number;
  w?: number;
  h?: number;
}

// ---------------------------------------------------------------------------
// Element builders
// ---------------------------------------------------------------------------

/** Build a text element */
export function text(
  id: string,
  value: string,
  layout: LayoutTuple,
  style: InvitationElement['style'] = {},
  opts: {
    z?: number;
    rotation?: number;
    mobile?: MobileLayout;
    slot?: string;
    key?: string;
    animType?: NonNullable<InvitationElement['animation']>['type'];
    animDelay?: number;
    locked?: boolean;
  } = {},
): El {
  const [x, y, w, h] = layout;
  return {
    id,
    ...(opts.slot ? { slot: opts.slot } : {}),
    kind: 'text' as const,
    text: { value, ...(opts.key ? { key: opts.key } : {}) },
    style,
    layout: {
      x,
      y,
      w,
      h,
      z: opts.z ?? 1,
      rotation: opts.rotation ?? 0,
      ...(opts.mobile ? { breakpoints: { mobile: opts.mobile } } : {}),
    },
    animation: {
      type: opts.animType ?? 'fadeIn',
      delay: opts.animDelay ?? 0,
      duration: 700,
    },
    editable: {
      text: !opts.locked,
      move: false,
      resize: false,
      delete: false,
    },
  };
}

/** Build an image element */
export function image(
  id: string,
  src: string,
  layout: LayoutTuple,
  opts: {
    slot?: string;
    alt?: string;
    shape?: NonNullable<InvitationElement['image']>['shape'];
    naturalW?: number;
    naturalH?: number;
    orientation?: 'portrait' | 'landscape' | 'square';
    focalX?: number;
    focalY?: number;
    z?: number;
    rotation?: number;
    mobile?: MobileLayout;
    animDelay?: number;
    animType?: NonNullable<InvitationElement['animation']>['type'];
    moveable?: boolean;
    resizable?: boolean;
  } = {},
): El {
  const [x, y, w, h] = layout;
  const thumb = src.replace(/(\.\w+)$/, '-thumb$1');
  return {
    id,
    ...(opts.slot ? { slot: opts.slot } : {}),
    kind: 'image' as const,
    image: {
      assetId: `sample-${id}`,
      url: src,
      thumbUrl: thumb,
      naturalWidth: opts.naturalW ?? 800,
      naturalHeight: opts.naturalH ?? 1000,
      fit: 'cover',
      focalPoint: { x: opts.focalX ?? 0.5, y: opts.focalY ?? 0.3 },
      orientation: opts.orientation ?? 'portrait',
      shape: opts.shape ?? 'rect',
      alt: opts.alt ?? '',
    },
    layout: {
      x,
      y,
      w,
      h,
      z: opts.z ?? 1,
      rotation: opts.rotation ?? 0,
      ...(opts.mobile ? { breakpoints: { mobile: opts.mobile } } : {}),
    },
    animation: {
      type: opts.animType ?? 'fadeIn',
      delay: opts.animDelay ?? 0,
      duration: 800,
    },
    editable: {
      text: false,
      move: opts.moveable ?? false,
      resize: opts.resizable ?? true,
      delete: false,
    },
  };
}

/** Build a button element */
export function button(
  id: string,
  label: string,
  action: NonNullable<InvitationElement['button']>['action'],
  layout: LayoutTuple,
  opts: {
    href?: string;
    color?: string;
    fontFamily?: string;
    fontSize?: number;
    fontWeight?: number;
    z?: number;
    mobile?: MobileLayout;
    animDelay?: number;
    move?: boolean;
    resize?: boolean;
  } = {},
): El {
  const [x, y, w, h] = layout;
  const style: El['style'] = {};
  if (opts.color) style.color = opts.color;
  if (opts.fontFamily) style.fontFamily = opts.fontFamily;
  if (opts.fontSize) style.fontSize = opts.fontSize;
  if (opts.fontWeight) style.fontWeight = opts.fontWeight;
  return {
    id,
    kind: 'button' as const,
    button: { label, action, ...(opts.href ? { href: opts.href } : {}) },
    style,
    layout: {
      x,
      y,
      w,
      h,
      z: opts.z ?? 1,
      rotation: 0,
      ...(opts.mobile ? { breakpoints: { mobile: opts.mobile } } : {}),
    },
    animation: { type: 'fadeIn', delay: opts.animDelay ?? 0, duration: 600 },
    editable: {
      text: true,
      move: opts.move ?? false,
      resize: opts.resize ?? false,
      delete: false,
    },
  };
}

/** Build a divider element */
export function divider(
  id: string,
  layout: LayoutTuple,
  opts: { color?: string; opacity?: number; z?: number; mobile?: MobileLayout } = {},
): El {
  const [x, y, w, h] = layout;
  return {
    id,
    kind: 'divider' as const,
    style: {
      ...(opts.color ? { color: opts.color } : {}),
      ...(opts.opacity !== undefined ? { opacity: opts.opacity } : {}),
    },
    layout: {
      x,
      y,
      w,
      h,
      z: opts.z ?? 1,
      rotation: 0,
      ...(opts.mobile ? { breakpoints: { mobile: opts.mobile } } : {}),
    },
    animation: { type: 'none', delay: 0, duration: 0 },
    editable: { text: false, move: false, resize: false, delete: false },
  };
}

/** Build an icon element */
export function icon(
  id: string,
  name: string,
  layout: LayoutTuple,
  opts: {
    slot?: string;
    color?: string;
    opacity?: number;
    z?: number;
    locked?: boolean;
    animDelay?: number;
    mobile?: MobileLayout;
  } = {},
): El {
  const [x, y, w, h] = layout;
  return {
    id,
    ...(opts.slot ? { slot: opts.slot } : {}),
    kind: 'icon' as const,
    icon: { name },
    style: {
      ...(opts.color ? { color: opts.color } : {}),
      ...(opts.opacity !== undefined ? { opacity: opts.opacity } : {}),
    },
    layout: {
      x,
      y,
      w,
      h,
      z: opts.z ?? 2,
      rotation: 0,
      ...(opts.mobile ? { breakpoints: { mobile: opts.mobile } } : {}),
    },
    animation: { type: 'fadeIn', delay: opts.animDelay ?? 0, duration: 800 },
    editable: {
      text: false,
      move: !opts.locked,
      resize: !opts.locked,
      delete: !opts.locked,
    },
  };
}

/** Build a countdown element */
export function countdown(
  id: string,
  layout: LayoutTuple,
  opts: { color?: string; z?: number; mobile?: MobileLayout } = {},
): El {
  const [x, y, w, h] = layout;
  return {
    id,
    kind: 'countdown' as const,
    style: opts.color ? { color: opts.color } : {},
    layout: {
      x,
      y,
      w,
      h,
      z: opts.z ?? 1,
      rotation: 0,
      ...(opts.mobile ? { breakpoints: { mobile: opts.mobile } } : {}),
    },
    animation: { type: 'none', delay: 0, duration: 0 },
    editable: { text: false, move: false, resize: false, delete: false },
  };
}

// ---------------------------------------------------------------------------
// Section builders
// ---------------------------------------------------------------------------

/** Standard RSVP section */
export function rsvpSection(
  id: string,
  bgColor: string,
  titleText: string,
  deadlineText: string,
  btnColor: string,
  titleFont: string,
  titleColor: string,
  deadlineFont: string,
  deadlineColor: string,
): Section {
  return {
    id,
    type: 'rsvp' as const,
    visible: true,
    locked: false,
    layoutVariant: 'centred-form',
    aspectRatio: 0.45,
    background: { type: 'color', value: bgColor, overlayOpacity: 0 },
    elements: [
      text(`${id}-title`, titleText, [15, 8, 70, 14], {
        fontFamily: titleFont,
        fontSize: 38,
        fontWeight: 400,
        color: titleColor,
        textAlign: 'center',
      }),
      text(`${id}-deadline`, deadlineText, [20, 28, 60, 8], {
        fontFamily: deadlineFont,
        fontSize: 14,
        fontStyle: 'italic',
        color: deadlineColor,
        textAlign: 'center',
      }),
      button(`${id}-btn`, 'RSVP Now', 'rsvp', [35, 55, 30, 10], { color: btnColor }),
    ],
  };
}

/** Standard footer section */
export function footerSection(
  id: string,
  bgColor: string,
  closingText: string,
  hashtag: string,
  closingFont: string,
  closingColor: string,
  hashtagFont: string,
  hashtagColor: string,
): Section {
  return {
    id,
    type: 'footer' as const,
    visible: true,
    locked: true,
    layoutVariant: 'centred-thanks',
    aspectRatio: 0.28,
    background: { type: 'color', value: bgColor, overlayOpacity: 0 },
    elements: [
      divider(`${id}-div`, [10, 8, 80, 1], { color: hashtagColor, opacity: 0.3 }),
      text(`${id}-msg`, closingText, [15, 18, 70, 20], {
        fontFamily: closingFont,
        fontSize: 32,
        fontWeight: 400,
        color: closingColor,
        textAlign: 'center',
      }),
      text(`${id}-tag`, hashtag, [25, 52, 50, 7], {
        fontFamily: hashtagFont,
        fontSize: 12,
        letterSpacing: 0.08,
        color: hashtagColor,
        textAlign: 'center',
      }),
      text(
        `${id}-wm`,
        "Made with Let's Celebrate",
        [30, 76, 40, 6],
        {
          fontFamily: hashtagFont,
          fontSize: 10,
          color: hashtagColor,
          textAlign: 'center',
          opacity: 0.45,
        },
        { locked: true, slot: 'footer.watermark' },
      ),
    ],
  };
}

/** Standard venue section */
export function venueSection(
  id: string,
  bgColor: string,
  venueName: string,
  address: string,
  headingFont: string,
  headingColor: string,
  bodyFont: string,
  bodyColor: string,
  btnColor: string,
): Section {
  return {
    id,
    type: 'venue' as const,
    visible: true,
    locked: false,
    layoutVariant: 'address-map-button',
    aspectRatio: 2.2,
    mobileAspectRatio: 1.1,
    background: { type: 'color', value: bgColor, overlayOpacity: 0 },
    elements: [
      text(
        `${id}-name`,
        venueName,
        [15, 14, 70, 14],
        {
          fontFamily: headingFont,
          fontSize: 22,
          fontWeight: 600,
          color: headingColor,
          textAlign: 'center',
        },
        { slot: 'venue.name', key: 'venue.name', mobile: { x: 6, y: 12, w: 88, h: 14 } },
      ),
      text(
        `${id}-addr`,
        address,
        [15, 32, 70, 22],
        {
          fontFamily: bodyFont,
          fontSize: 14,
          color: bodyColor,
          textAlign: 'center',
          lineHeight: 1.7,
        },
        {
          slot: 'venue.address',
          key: 'venue.address',
          mobile: { x: 6, y: 30, w: 88, h: 24 },
        },
      ),
      button(`${id}-map`, 'Google Maps', 'map', [24, 64, 23, 13], {
        color: btnColor,
        fontFamily: bodyFont,
        move: true,
        resize: true,
        mobile: { x: 10, y: 66, w: 38, h: 14 },
      }),
      button(`${id}-map-apple`, 'Apple Maps', 'mapApple', [53, 64, 23, 13], {
        color: btnColor,
        fontFamily: bodyFont,
        move: true,
        resize: true,
        mobile: { x: 52, y: 66, w: 38, h: 14 },
      }),
    ],
  };
}

// ---------------------------------------------------------------------------
// Template-themed event action sections (Countdown, Venue, & Clubbed Footer)
// ---------------------------------------------------------------------------

/**
 * Ensures every template includes:
 *  - countdown & venue sections (if missing, inserted before footer)
 *  - Save the Date (Add to Calendar .ics + Google Calendar) and Share this invitation
 *    (icon-only: Copy link, WhatsApp, Email, Instagram) clubbed together with the
 *    closing message ("With love, <name>") inside the single `footer` section.
 */
export function withEventActionSections(
  metadata: InvitationMetadata,
): InvitationMetadata {
  const { theme, eventData, meta } = metadata;
  const { palette, fonts } = theme;
  const prefix = meta.templateId;
  const headingFont = fonts.heading.family;
  const bodyFont = fonts.body.family;

  const existingTypes = new Set(metadata.sections.map((s) => s.type));
  const additions: Section[] = [];

  if (!existingTypes.has('countdown')) {
    additions.push({
      id: `${prefix}-countdown`,
      type: 'countdown',
      visible: true,
      locked: false,
      layoutVariant: 'four-blocks',
      aspectRatio: 4.0,
      mobileAspectRatio: 2.0,
      background: { type: 'color', value: palette.surface, overlayOpacity: 0 },
      elements: [
        text(
          `${prefix}-cd-title`,
          'Counting down',
          [20, 14, 60, 18],
          {
            fontFamily: headingFont,
            fontSize: 22,
            fontWeight: fonts.heading.weight,
            color: palette.primary,
            textAlign: 'center',
            letterSpacing: 0.04,
          },
          { mobile: { x: 5, y: 12, w: 90, h: 22 } },
        ),
        {
          ...countdown(`${prefix}-cd-timer`, [15, 42, 70, 30], {
            color: palette.text,
            mobile: { x: 2, y: 44, w: 96, h: 30 },
          }),
          style: { color: palette.text, fontSize: 22 },
          editable: { text: false, move: true, resize: true, delete: false },
        },
      ],
    });
  }

  if (!existingTypes.has('venue')) {
    additions.push(
      venueSection(
        `${prefix}-venue`,
        palette.surface,
        eventData.venue?.name || 'Event Venue',
        eventData.venue?.address || 'Venue Address',
        headingFont,
        palette.primary,
        bodyFont,
        palette.text,
        palette.primary,
      ),
    );
  }

  // Club Save the Date (col 1) + Share icon-only (col 2) in a 2-column desktop grid
  // (stacked vertically on mobile) above the closing message inside the single footer section.
  const footerActionElements: El[] = [
    // Column 1: Save the Date
    text(
      `${prefix}-std-title`,
      'Save the Date',
      [6, 10, 40, 8],
      {
        fontFamily: headingFont,
        fontSize: 18,
        fontWeight: fonts.heading.weight,
        color: palette.primary,
        textAlign: 'center',
        letterSpacing: 0.08,
        textTransform: 'uppercase',
      },
      { mobile: { x: 6, y: 5, w: 88, h: 6 } },
    ),
    button(`${prefix}-std-ics`, 'Add to Calendar', 'calendar', [6, 23, 19, 12], {
      color: palette.primary,
      fontFamily: bodyFont,
      move: true,
      resize: true,
      mobile: { x: 6, y: 13, w: 43, h: 9 },
    }),
    button(
      `${prefix}-std-google`,
      'Google Calendar',
      'calendarGoogle',
      [27, 23, 19, 12],
      {
        color: palette.primary,
        fontFamily: bodyFont,
        move: true,
        resize: true,
        mobile: { x: 51, y: 13, w: 43, h: 9 },
      },
    ),
    // Column 2: Share this invitation (icon-only)
    text(
      `${prefix}-share-title`,
      'Share this invitation',
      [53, 10, 42, 8],
      {
        fontFamily: headingFont,
        fontSize: 18,
        fontWeight: fonts.heading.weight,
        color: palette.primary,
        textAlign: 'center',
        letterSpacing: 0.08,
        textTransform: 'uppercase',
      },
      { mobile: { x: 6, y: 27, w: 88, h: 6 } },
    ),
    button(`${prefix}-share-copy`, 'Copy link', 'shareCopy', [52, 23, 10, 12], {
      color: palette.primary,
      fontFamily: bodyFont,
      move: true,
      resize: true,
      mobile: { x: 12, y: 35, w: 16, h: 9 },
    }),
    button(`${prefix}-share-wa`, 'WhatsApp', 'shareWhatsapp', [63, 23, 10, 12], {
      color: palette.primary,
      fontFamily: bodyFont,
      move: true,
      resize: true,
      mobile: { x: 32, y: 35, w: 16, h: 9 },
    }),
    button(`${prefix}-share-email`, 'Email', 'shareEmail', [74, 23, 10, 12], {
      color: palette.primary,
      fontFamily: bodyFont,
      move: true,
      resize: true,
      mobile: { x: 52, y: 35, w: 16, h: 9 },
    }),
    button(`${prefix}-share-ig`, 'Instagram', 'shareInstagram', [85, 23, 10, 12], {
      color: palette.primary,
      fontFamily: bodyFont,
      move: true,
      resize: true,
      mobile: { x: 72, y: 35, w: 16, h: 9 },
    }),
    divider(`${prefix}-footer-actions-div`, [15, 44, 70, 1], {
      color: palette.mutedText,
      opacity: 0.3,
      mobile: { x: 10, y: 49, w: 80, h: 1 },
    }),
  ];

  const sections = metadata.sections.map((section) => {
    if (section.type !== 'footer') return section;
    const rescaled = section.elements.map((el) => {
      const mobile = el.layout.breakpoints?.mobile;
      return {
        ...el,
        layout: {
          ...el.layout,
          y: +(48 + el.layout.y * 0.46).toFixed(1),
          h: +Math.max(4, el.layout.h * 0.46).toFixed(1),
          ...(mobile
            ? {
                breakpoints: {
                  mobile: {
                    ...mobile,
                    ...(mobile.y !== undefined
                      ? { y: +(53 + mobile.y * 0.42).toFixed(1) }
                      : {}),
                    ...(mobile.h !== undefined
                      ? { h: +Math.max(4, mobile.h * 0.42).toFixed(1) }
                      : {}),
                  },
                },
              }
            : {}),
        },
      };
    });
    return {
      ...section,
      aspectRatio: 2.6,
      mobileAspectRatio: 0.95,
      elements: [...footerActionElements, ...rescaled],
    };
  });

  if (additions.length > 0) {
    const footerIdx = sections.findIndex((s) => s.type === 'footer');
    if (footerIdx >= 0) {
      sections.splice(footerIdx, 0, ...additions);
    } else {
      sections.push(...additions);
    }
  }

  return { ...metadata, sections };
}

/**
 * Ensures a template manifest declares countdown and venue before footer
 * so editor and server validation allow them.
 */
export function withActionManifestSections(manifest: TemplateManifest): TemplateManifest {
  const existing = new Set(manifest.sections.map((s) => s.type));
  const additions: TemplateManifest['sections'] = [];

  if (!existing.has('countdown')) {
    additions.push({
      type: 'countdown',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['four-blocks'],
      lockedSlots: [],
      maxInstances: 1,
    });
  }
  if (!existing.has('venue')) {
    additions.push({
      type: 'venue',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['address-map-button'],
      lockedSlots: [],
      maxInstances: 1,
    });
  }

  if (additions.length === 0) return manifest;

  const footerIdx = manifest.sections.findIndex((s) => s.type === 'footer');
  const sections = [...manifest.sections];
  if (footerIdx >= 0) {
    sections.splice(footerIdx, 0, ...additions);
  } else {
    sections.push(...additions);
  }

  const addableSections = manifest.addableSections.filter((t) => t !== 'countdown');

  return { ...manifest, sections, addableSections };
}

// ---------------------------------------------------------------------------
// Metadata skeleton
// ---------------------------------------------------------------------------

export interface MetaSkeleton {
  draftId: string;
  eventType: EventType;
  templateId: string;
  templateNo: number;
  title: string;
  date: string;
}

export function metaSkeleton(s: MetaSkeleton): InvitationMetadata['meta'] {
  const now = new Date().toISOString();
  return {
    draftId: s.draftId,
    eventType: s.eventType,
    templateId: s.templateId,
    templateNo: s.templateNo,
    title: s.title,
    language: 'en',
    direction: 'ltr',
    createdAt: now,
    updatedAt: now,
  };
}
