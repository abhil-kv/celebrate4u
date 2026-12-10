/**
 * wedding-07 "Stained Light" — default metadata factory
 *
 * Christian wedding template. Navy + jewel tones stained-glass rose window. Light beams.
 *
 * Section order:
 *   Hero > Welcome & Verse (hostMessage) > The Couple > Order of Service (schedule) >
 *   Details (eventDetails) > Gallery > Venue > RSVP > Footer (9 sections)
 */

import type { InvitationMetadata, Section, TextStyle } from '@lets-celebrate/shared';
import { text, image, button, divider, icon, metaSkeleton } from '../../_shared/factory';

// ── Palette ─────────────────────────────────────────────────────────────────
const BG = '#F4EFE6'; // navy
const SURFACE = '#E9E2D4'; // surface
const PRIMARY = '#1E2A5E'; // candle gold
const RUBY = '#A8203B'; // jewel ruby
const SAPPHIRE = '#2145C8'; // jewel sapphire
const AMBER_PANE = '#8A5200'; // jewel amber
const VIOLET_PANE = '#5B34B8'; // jewel violet
const TEXT = '#1F2433';
const MUTED = '#52586B';

// ── Dates ───────────────────────────────────────────────────────────────────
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
const LEAD_DAYS = 180;

function addDays(base: Date, days: number): Date {
  const d = new Date(base);
  d.setUTCDate(d.getUTCDate() + days);
  return d;
}
const isoDate = (d: Date) => d.toISOString().slice(0, 10);
const shortDate = (d: Date) => `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()].slice(0, 3)}`;
const longDate = (d: Date) =>
  `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;

const solid = (value: string) => ({ type: 'color' as const, value, overlayOpacity: 0 });

const headingStyle: TextStyle = {
  fontFamily: 'Libre Baskerville',
  fontSize: 22,
  fontWeight: 700,
  color: PRIMARY,
  textAlign: 'center',
};
const bodyStyle: TextStyle = {
  fontFamily: 'Lora',
  fontSize: 16,
  fontWeight: 400,
  color: TEXT,
  textAlign: 'center',
  lineHeight: 1.7,
};

// Order of Service steps
const orderSteps = [
  { key: 'processional', label: 'Processional', color: RUBY },
  { key: 'opening', label: 'Opening Prayer', color: SAPPHIRE },
  { key: 'reading', label: 'Scripture Reading', color: AMBER_PANE },
  { key: 'vows', label: 'Exchange of Vows', color: PRIMARY },
  { key: 'rings', label: 'Exchange of Rings', color: VIOLET_PANE },
  { key: 'blessing', label: 'Blessing', color: SAPPHIRE },
  { key: 'recessional', label: 'Recessional', color: RUBY },
];

export function createDefaultMetadata(draftId: string): InvitationMetadata {
  const wedding = addDays(new Date(), LEAD_DAYS);
  const day = (offset: number) => addDays(wedding, offset);
  const weddingLong = longDate(wedding);
  const year = wedding.getUTCFullYear();
  const rsvpBy = day(-14);

  // ── HERO ───────────────────────────────────────────────────────────────────
  const hero: Section = {
    id: 'w07-hero',
    type: 'hero',
    visible: true,
    locked: true,
    layoutVariant: 'rose-window',
    aspectRatio: 1.0,
    mobileAspectRatio: 0.55,
    background: solid(BG),
    elements: [
      // Optional cross glyph — top, static glow
      icon('w07-hero-cross', 'cross', [46, 3, 8, 9], {
        slot: 'hero.cross',
        color: PRIMARY,
        opacity: 0.7,
        locked: false,
        animDelay: 0,
        mobile: { x: 44, y: 2.5, w: 12, h: 7 },
      }),
      // Rose window — the main generative SVG element (renderer handles drawing)
      image('w07-hero-couple', '/samples/wedding/couple-portrait.jpg', [36, 18, 28, 28], {
        slot: 'hero.couple',
        alt: 'Daniel and Grace',
        shape: 'pane',
        naturalW: 800,
        naturalH: 800,
        focalY: 0.3,
        animDelay: 600,
        mobile: { x: 33, y: 17, w: 34, h: 26 },
      }),
      text(
        'w07-hero-groom-name',
        'Daniel',
        [8, 72, 36, 10],
        {
          fontFamily: 'Libre Baskerville',
          fontSize: 46,
          fontWeight: 700,
          color: TEXT,
          textAlign: 'right',
        },
        {
          slot: 'hero.groomName',
          key: 'hero.groomName',
          z: 2,
          animDelay: 500,
          mobile: { x: 2, y: 50, w: 43, h: 9 },
        },
      ),
      text(
        'w07-hero-and',
        'and',
        [44, 73, 12, 8],
        {
          fontFamily: 'Pinyon Script',
          fontSize: 28,
          fontWeight: 400,
          color: PRIMARY,
          textAlign: 'center',
        },
        { z: 2, animDelay: 550, locked: true, mobile: { x: 42, y: 51.5, w: 16, h: 7 } },
      ),
      text(
        'w07-hero-bride-name',
        'Grace',
        [56, 72, 36, 10],
        {
          fontFamily: 'Libre Baskerville',
          fontSize: 46,
          fontWeight: 700,
          color: TEXT,
          textAlign: 'left',
        },
        {
          slot: 'hero.brideName',
          key: 'hero.brideName',
          z: 2,
          animDelay: 500,
          mobile: { x: 55, y: 50, w: 43, h: 9 },
        },
      ),
      text(
        'w07-hero-date',
        `${weddingLong}`,
        [20, 85, 60, 5],
        {
          fontFamily: 'Lora',
          fontStyle: 'italic',
          fontSize: 14,
          fontWeight: 400,
          letterSpacing: 0.1,
          color: MUTED,
          textAlign: 'center',
        },
        {
          slot: 'hero.date',
          key: 'hero.date',
          z: 2,
          animDelay: 600,
          mobile: { x: 5, y: 63, w: 90, h: 4.5 },
        },
      ),
    ],
  };

  // ── WELCOME & VERSE (hostMessage) ──────────────────────────────────────────
  const welcome: Section = {
    id: 'w07-welcome',
    type: 'hostMessage',
    visible: true,
    locked: false,
    layoutVariant: 'welcome-verse',
    aspectRatio: 2.0,
    mobileAspectRatio: 0.8,
    background: solid(SURFACE),
    elements: [
      text(
        'w07-welcome-title',
        'Together with God and our Families',
        [10, 8, 80, 10],
        headingStyle,
        { mobile: { x: 5, y: 7, w: 90, h: 10 } },
      ),
      text(
        'w07-welcome-message',
        'We invite you to celebrate our wedding.',
        [15, 20, 70, 10],
        {
          fontFamily: 'Lora',
          fontSize: 18,
          fontWeight: 400,
          fontStyle: 'italic',
          color: TEXT,
          textAlign: 'center',
          lineHeight: 1.7,
        },
        {
          slot: 'welcome.message',
          key: 'welcome.message',
          animDelay: 100,
          mobile: { x: 5, y: 20, w: 90, h: 12 },
        },
      ),
      divider('w07-welcome-rule', [35, 34, 30, 1], {
        color: PRIMARY,
        opacity: 0.45,
        mobile: { x: 30, y: 36, w: 40, h: 1 },
      }),
      text(
        'w07-welcome-verse',
        '"Love is patient, love is kind. It does not envy, it does not boast, it is not proud."\n— 1 Corinthians 13:4',
        [15, 38, 70, 36],
        {
          fontFamily: 'Lora',
          fontSize: 18,
          fontWeight: 400,
          fontStyle: 'italic',
          color: TEXT,
          textAlign: 'center',
          lineHeight: 1.8,
        },
        {
          slot: 'welcome.verse',
          key: 'welcome.verse',
          animDelay: 150,
          mobile: { x: 5, y: 40, w: 90, h: 42 },
        },
      ),
      text(
        'w07-welcome-note',
        'Replace with your preferred reading',
        [25, 78, 50, 5],
        {
          fontFamily: 'Lora',
          fontStyle: 'italic',
          fontSize: 10,
          fontWeight: 400,
          letterSpacing: 0.12,
          color: MUTED,
          textAlign: 'center',
          opacity: 0.65,
        },
        { animDelay: 200, mobile: { x: 10, y: 84, w: 80, h: 5 } },
      ),
    ],
  };

  // ── COUPLE ─────────────────────────────────────────────────────────────────
  const couple: Section = {
    id: 'w07-couple',
    type: 'couple',
    visible: true,
    locked: false,
    layoutVariant: 'arch-side-by-side',
    aspectRatio: 1.8,
    mobileAspectRatio: 1.2,
    background: solid(BG),
    elements: [
      image(
        'w07-couple-groom-photo',
        '/samples/wedding/groom-portrait.jpg',
        [16, 10, 30, 60],
        {
          slot: 'couple.groom',
          alt: 'Daniel — Groom',
          shape: 'pane',
          naturalW: 600,
          naturalH: 900,
          focalY: 0.25,
          mobile: { x: 5, y: 10, w: 40, h: 55 },
        },
      ),
      text(
        'w07-couple-groom-name',
        'Daniel Webb',
        [8, 74, 44, 9],
        { ...headingStyle, fontSize: 20 },
        {
          slot: 'couple.groomName',
          key: 'couple.groomName',
          animDelay: 100,
          mobile: { x: 2, y: 69, w: 46, h: 24 },
        },
      ),
      text(
        'w07-couple-and',
        '&',
        [45, 32, 10, 14],
        {
          fontFamily: 'Pinyon Script',
          fontSize: 52,
          fontWeight: 400,
          color: PRIMARY,
          textAlign: 'center',
        },
        { z: 2, animDelay: 200, locked: true, mobile: { x: 43, y: 26, w: 14, h: 16 } },
      ),
      image(
        'w07-couple-bride-photo',
        '/samples/wedding/bride-portrait.jpg',
        [54, 10, 30, 60],
        {
          slot: 'couple.bride',
          alt: 'Grace — Bride',
          shape: 'pane',
          naturalW: 600,
          naturalH: 900,
          focalY: 0.2,
          mobile: { x: 55, y: 10, w: 40, h: 55 },
        },
      ),
      text(
        'w07-couple-bride-name',
        'Grace Thompson',
        [48, 74, 44, 9],
        { ...headingStyle, fontSize: 20 },
        {
          slot: 'couple.brideName',
          key: 'couple.brideName',
          animDelay: 100,
          mobile: { x: 52, y: 69, w: 46, h: 24 },
        },
      ),
    ],
  };

  // ── ORDER OF SERVICE (schedule) ─────────────────────────────────────────────
  const orderOfService: Section = {
    id: 'w07-order',
    type: 'schedule',
    visible: true,
    locked: false,
    layoutVariant: 'order-of-service',
    aspectRatio: 1.8,
    mobileAspectRatio: 0.6,
    background: solid(SURFACE),
    elements: [
      text('w07-order-title', 'Order of Service', [25, 4, 50, 8], headingStyle, {
        mobile: { x: 15, y: 3.5, w: 70, h: 7 },
      }),
      ...orderSteps.map((step, i) => {
        const dy = 15 + i * 11;
        const my = 14 + i * 11;
        return text(
          `w07-order-${step.key}`,
          step.label,
          [22, dy, 56, 8],
          {
            fontFamily: 'Lora',
            fontSize: 17,
            fontWeight: 400,
            color: TEXT,
            textAlign: 'left',
            lineHeight: 1.5,
          },
          {
            slot: `order.step.${i + 1}`,
            key: `order.step.${i + 1}`,
            animDelay: 80 + i * 50,
            mobile: { x: 15, y: my, w: 72, h: 7 },
          },
        );
      }),
    ],
  };

  // ── CEREMONY DETAILS (eventDetails) ───────────────────────────────────────
  const details: Section = {
    id: 'w07-details',
    type: 'eventDetails',
    visible: true,
    locked: false,
    layoutVariant: 'church-reception-cards',
    aspectRatio: 2.4,
    mobileAspectRatio: 0.9,
    background: solid(BG),
    elements: [
      text('w07-det-title', 'Details', [35, 5, 30, 9], headingStyle, {
        mobile: { x: 20, y: 4.5, w: 60, h: 8 },
      }),
      text(
        'w07-det-ceremony-label',
        'Ceremony',
        [8, 16, 38, 7],
        {
          fontFamily: 'Lora',
          fontStyle: 'italic',
          fontSize: 13,
          fontWeight: 400,
          letterSpacing: 0.16,
          color: RUBY,
          textAlign: 'center',
        },
        { animDelay: 100, mobile: { x: 5, y: 16, w: 90, h: 6 } },
      ),
      text(
        'w07-det-ceremony-info',
        `${weddingLong}, 3:00 PM\nSt. Mary's Church\nChurch Road, Bengaluru`,
        [8, 25, 38, 28],
        bodyStyle,
        {
          slot: 'details.ceremony',
          key: 'details.ceremony',
          animDelay: 130,
          mobile: { x: 5, y: 24, w: 90, h: 28 },
        },
      ),
      divider('w07-det-rule', [48, 16, 1, 50], {
        color: MUTED,
        opacity: 0.3,
        mobile: { x: 10, y: 55, w: 80, h: 1 },
      }),
      text(
        'w07-det-reception-label',
        'Reception',
        [54, 16, 38, 7],
        {
          fontFamily: 'Lora',
          fontStyle: 'italic',
          fontSize: 13,
          fontWeight: 400,
          letterSpacing: 0.16,
          color: SAPPHIRE,
          textAlign: 'center',
        },
        { animDelay: 100, mobile: { x: 5, y: 58, w: 90, h: 6 } },
      ),
      text(
        'w07-det-reception-info',
        `${weddingLong}, 7:00 PM\nThe Grand Pavilion\nMG Road, Bengaluru`,
        [54, 25, 38, 28],
        bodyStyle,
        {
          slot: 'details.reception',
          key: 'details.reception',
          animDelay: 130,
          mobile: { x: 5, y: 66, w: 90, h: 28 },
        },
      ),
    ],
  };

  // ── GALLERY ────────────────────────────────────────────────────────────────
  const gallery: Section = {
    id: 'w07-gallery',
    type: 'gallery',
    visible: true,
    locked: false,
    layoutVariant: 'nave-arch-grid',
    aspectRatio: 1.1,
    mobileAspectRatio: 0.55,
    background: solid(SURFACE),
    elements: [
      text('w07-gallery-title', 'Our Story', [30, 3.5, 40, 8], headingStyle, {
        mobile: { x: 15, y: 3, w: 70, h: 7 },
      }),
      ...Array.from({ length: 6 }, (_, i) => {
        const positions: [number, number, number, number][] = [
          [4, 14],
          [35.5, 14],
          [67, 14],
          [4, 55],
          [35.5, 55],
          [67, 55],
        ].map(([x, y]) => [x, y, 29, 36] as [number, number, number, number]);
        const mobilePos: [number, number][] = [
          [4, 13],
          [52, 13],
          [4, 42],
          [52, 42],
          [4, 71],
          [52, 71],
        ];
        return image(
          `w07-gallery-img-${i + 1}`,
          `/samples/wedding/gallery-${i + 1}.jpg`,
          positions[i],
          {
            slot: `gallery.${i + 1}`,
            alt: `Wedding photo ${i + 1}`,
            shape: 'pane',
            naturalW: 600,
            naturalH: 900,
            focalY: 0.35,
            animDelay: i * 80,
            mobile: { x: mobilePos[i][0], y: mobilePos[i][1], w: 44, h: 26 },
          },
        );
      }),
    ],
  };

  // ── VENUE ──────────────────────────────────────────────────────────────────
  const venue: Section = {
    id: 'w07-venue',
    type: 'venue',
    visible: true,
    locked: false,
    layoutVariant: 'address-map-button',
    aspectRatio: 2.4,
    mobileAspectRatio: 1.0,
    background: solid(BG),
    elements: [
      text('w07-venue-title', 'Venue', [30, 8, 40, 11], headingStyle, {
        mobile: { x: 20, y: 8, w: 60, h: 10 },
      }),
      divider('w07-venue-rule', [40, 22, 20, 1], {
        color: PRIMARY,
        opacity: 0.45,
        mobile: { x: 35, y: 20, w: 30, h: 1 },
      }),
      text(
        'w07-venue-name',
        "St. Mary's Church",
        [15, 26, 70, 10],
        {
          fontFamily: 'Libre Baskerville',
          fontSize: 24,
          fontWeight: 700,
          fontStyle: 'italic',
          color: TEXT,
          textAlign: 'center',
        },
        {
          slot: 'venue.name',
          key: 'venue.name',
          animDelay: 100,
          mobile: { x: 5, y: 24, w: 90, h: 10 },
        },
      ),
      text(
        'w07-venue-address',
        'Church Road, Richmond Town,\nBengaluru, Karnataka 560025',
        [20, 38, 60, 20],
        {
          fontFamily: 'Lora',
          fontSize: 16,
          color: MUTED,
          textAlign: 'center',
          lineHeight: 1.6,
        },
        {
          slot: 'venue.address',
          key: 'venue.address',
          animDelay: 150,
          mobile: { x: 5, y: 36, w: 90, h: 22 },
        },
      ),
      button('w07-venue-map-btn', 'Open in Maps', 'map', [39, 66, 22, 14], {
        color: PRIMARY,
        animDelay: 200,
        mobile: { x: 20, y: 63, w: 60, h: 14 },
      }),
    ],
  };

  // ── RSVP ───────────────────────────────────────────────────────────────────
  const rsvp: Section = {
    id: 'w07-rsvp',
    type: 'rsvp',
    visible: true,
    locked: false,
    layoutVariant: 'centred-form',
    aspectRatio: 3.0,
    mobileAspectRatio: 1.2,
    background: solid(SURFACE),
    elements: [
      text('w07-rsvp-title', 'Join us in Celebration', [15, 12, 70, 20], headingStyle, {
        mobile: { x: 5, y: 10, w: 90, h: 22 },
      }),
      text(
        'w07-rsvp-deadline',
        `Please respond by ${longDate(rsvpBy)}`,
        [20, 38, 60, 10],
        {
          fontFamily: 'Lora',
          fontSize: 14,
          color: MUTED,
          textAlign: 'center',
          fontStyle: 'italic',
        },
        {
          slot: 'rsvp.deadline',
          key: 'rsvp.deadline',
          animDelay: 100,
          mobile: { x: 5, y: 36, w: 90, h: 10 },
        },
      ),
      button('w07-rsvp-btn', 'RSVP Now', 'rsvp', [39, 58, 22, 15], {
        color: PRIMARY,
        animDelay: 200,
        mobile: { x: 25, y: 56, w: 50, h: 15 },
      }),
    ],
  };

  // ── FOOTER ─────────────────────────────────────────────────────────────────
  const footer: Section = {
    id: 'w07-footer',
    type: 'footer',
    visible: true,
    locked: true,
    layoutVariant: 'centred-thanks',
    aspectRatio: 4.0,
    mobileAspectRatio: 2.0,
    background: solid(BG),
    elements: [
      text(
        'w07-footer-message',
        'With love, Daniel & Grace',
        [15, 18, 70, 28],
        {
          fontFamily: 'Libre Baskerville',
          fontSize: 34,
          fontWeight: 400,
          fontStyle: 'italic',
          color: TEXT,
          textAlign: 'center',
        },
        { mobile: { x: 5, y: 14, w: 90, h: 32 } },
      ),
      text(
        'w07-footer-hashtag',
        `#DanielAndGrace${year}`,
        [25, 52, 50, 10],
        {
          fontFamily: 'Lora',
          fontStyle: 'italic',
          fontSize: 13,
          letterSpacing: 0.08,
          color: AMBER_PANE,
          textAlign: 'center',
        },
        {
          slot: 'footer.hashtag',
          key: 'footer.hashtag',
          animDelay: 100,
          mobile: { x: 10, y: 50, w: 80, h: 14 },
        },
      ),
      text(
        'w07-footer-watermark',
        "Made with Let's Celebrate",
        [30, 78, 40, 8],
        {
          fontFamily: 'Lora',
          fontSize: 11,
          color: MUTED,
          textAlign: 'center',
          opacity: 0.45,
        },
        {
          slot: 'footer.watermark',
          locked: true,
          animType: 'none',
          mobile: { x: 15, y: 78, w: 70, h: 10 },
        },
      ),
    ],
  };

  return {
    schemaVersion: 1,
    meta: metaSkeleton({
      draftId,
      eventType: 'wedding',
      templateId: 'wedding-07',
      templateNo: 7,
      title: 'Daniel & Grace — Stained Light Wedding',
      date: isoDate(wedding),
    }),
    theme: {
      palette: {
        primary: PRIMARY,
        secondary: RUBY,
        accent: SAPPHIRE,
        background: BG,
        surface: SURFACE,
        text: TEXT,
        mutedText: MUTED,
      },
      fonts: {
        heading: { family: 'Libre Baskerville', weight: 700 },
        body: { family: 'Lora', weight: 400 },
        script: { family: 'Pinyon Script', weight: 400 },
      },
      baseFontScale: 1,
      radius: 0,
      backgroundPattern: { type: 'stone', opacity: 0.1 },
    },
    sections: [
      hero,
      welcome,
      couple,
      orderOfService,
      details,
      gallery,
      venue,
      rsvp,
      footer,
    ],
    eventData: {
      hosts: [
        { name: 'Daniel Webb', role: 'Groom' },
        { name: 'Grace Thompson', role: 'Bride' },
      ],
      date: isoDate(wedding),
      time: '15:00',
      timezone: 'Asia/Kolkata',
      venue: {
        name: "St. Mary's Church",
        address: 'Church Road, Richmond Town, Bengaluru, Karnataka 560025',
        lat: 12.9716,
        lng: 77.5946,
        mapUrl: 'https://maps.google.com/?q=Richmond+Town+Bengaluru',
      },
      schedule: orderSteps.map((step, i) => ({
        id: `w07-sch-${step.key}`,
        title: step.label,
        time: '',
        location: "St. Mary's Church",
      })),
      rsvp: {
        enabled: true,
        deadline: isoDate(rsvpBy),
        fields: ['name', 'attending', 'guests'],
      },
    },
    seo: {
      ogTitle: 'Daniel & Grace — Wedding Invitation',
      ogDescription: `Join us for the wedding of Daniel Webb and Grace Thompson on ${weddingLong} in Bengaluru.`,
    },
    privacy: {
      noIndex: false,
    },
  };
}
