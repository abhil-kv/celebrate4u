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
  action: 'link' | 'rsvp' | 'calendar' | 'map',
  layout: LayoutTuple,
  opts: {
    href?: string;
    color?: string;
    z?: number;
    mobile?: MobileLayout;
    animDelay?: number;
  } = {},
): El {
  const [x, y, w, h] = layout;
  return {
    id,
    kind: 'button' as const,
    button: { label, action, ...(opts.href ? { href: opts.href } : {}) },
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
    animation: { type: 'fadeIn', delay: opts.animDelay ?? 0, duration: 600 },
    editable: { text: true, move: false, resize: false, delete: false },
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
    aspectRatio: 0.5,
    background: { type: 'color', value: bgColor, overlayOpacity: 0 },
    elements: [
      text(`${id}-name`, venueName, [15, 15, 70, 10], {
        fontFamily: headingFont,
        fontSize: 22,
        fontWeight: 600,
        color: headingColor,
        textAlign: 'center',
      }),
      text(`${id}-addr`, address, [15, 28, 70, 18], {
        fontFamily: bodyFont,
        fontSize: 14,
        color: bodyColor,
        textAlign: 'center',
        lineHeight: 1.7,
      }),
      button(`${id}-map`, 'Open in Maps', 'map', [35, 52, 30, 9], { color: btnColor }),
    ],
  };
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
