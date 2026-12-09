/**
 * wedding-03 "Neon Mandap" — default metadata factory
 *
 * Hindu wedding template. Dark midnight-indigo with neon saffron-gold mandala.
 *
 * Section order:
 *   Hero > Invocation (hostMessage) > Couple > Functions Timeline (schedule) >
 *   Countdown > Gallery > Venue > Family > RSVP > Footer (10 sections)
 */

import type { InvitationMetadata, Section, TextStyle } from '@lets-celebrate/shared';
import {
  text,
  image,
  button,
  divider,
  icon,
  countdown,
  metaSkeleton,
} from '../../_shared/factory';

// ── Palette ─────────────────────────────────────────────────────────────────
const BG = '#0B0A24'; // midnight indigo
const SURFACE = '#15133A'; // surface
const PRIMARY = '#FFB000'; // neon saffron-gold
const SECONDARY = '#FF4D8D'; // rose neon
const ACCENT = '#00E5C8'; // cyan-teal highlight
const TEXT = '#F7F3FF';
const MUTED = '#A9A5D1';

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

// ── Shared text styles ──────────────────────────────────────────────────────
const timelineTitle: TextStyle = {
  fontFamily: 'Cinzel',
  fontSize: 22,
  fontWeight: 600,
  color: PRIMARY,
  textAlign: 'left',
};
const timelineDetail: TextStyle = {
  fontFamily: 'Marcellus',
  fontSize: 16,
  fontWeight: 400,
  color: TEXT,
  textAlign: 'left',
  lineHeight: 1.5,
};
const familyHeading: TextStyle = {
  fontFamily: 'Cinzel',
  fontSize: 18,
  fontWeight: 600,
  color: PRIMARY,
  textAlign: 'center',
  letterSpacing: 0.06,
};
const familyBody: TextStyle = {
  fontFamily: 'Marcellus',
  fontSize: 16,
  fontWeight: 400,
  color: TEXT,
  textAlign: 'center',
  lineHeight: 1.7,
};

const solid = (value: string) => ({ type: 'color' as const, value, overlayOpacity: 0 });

export function createDefaultMetadata(draftId: string): InvitationMetadata {
  const wedding = addDays(new Date(), LEAD_DAYS);
  const day = (offset: number) => addDays(wedding, offset);
  const weddingLong = longDate(wedding);
  const year = wedding.getUTCFullYear();
  const rsvpBy = day(-14);

  const events = [
    {
      key: 'haldi',
      title: 'Haldi',
      date: day(-2),
      time: '10:00 AM',
      location: 'Sharma Residence, New Delhi',
      dress: 'Yellow / Mustard',
    },
    {
      key: 'mehendi',
      title: 'Mehendi',
      date: day(-2),
      time: '4:00 PM',
      location: 'Garden Pavilion, New Delhi',
      dress: 'Earthy & Floral',
    },
    {
      key: 'sangeet',
      title: 'Sangeet',
      date: day(-1),
      time: '7:00 PM',
      location: 'Royal Courtyard, New Delhi',
      dress: 'Festive / Ethnic',
    },
    {
      key: 'baraat',
      title: 'Baraat & Milni',
      date: day(0),
      time: '9:00 AM',
      location: 'Mandap, Grand Palace Banquets',
      dress: 'Traditional / Formal',
    },
    {
      key: 'phere',
      title: 'Phere',
      date: day(0),
      time: '11:00 AM',
      location: 'Sacred Mandap, Grand Palace',
      dress: 'Traditional / Formal',
    },
    {
      key: 'reception',
      title: 'Reception',
      date: day(0),
      time: '7:30 PM',
      location: 'Grand Ballroom, Grand Palace',
      dress: 'Formal / Cocktail',
    },
  ];

  // ── HERO ───────────────────────────────────────────────────────────────────
  const hero: Section = {
    id: 'w03-hero',
    type: 'hero',
    visible: true,
    locked: true,
    layoutVariant: 'centred-mandala',
    aspectRatio: 1.0,
    mobileAspectRatio: 0.55,
    background: solid(BG),
    elements: [
      icon('w03-hero-mandala', 'mandala', [10, 5, 80, 70], {
        slot: 'hero.mandala',
        color: PRIMARY,
        opacity: 0.85,
        locked: true,
        animDelay: 0,
        mobile: { x: 5, y: 5, w: 90, h: 60 },
      }),
      text(
        'w03-hero-invocation',
        '|| Shree Ganeshaya Namah ||',
        [20, 4, 60, 4],
        {
          fontFamily: 'Noto Sans Devanagari',
          fontSize: 13,
          fontWeight: 400,
          letterSpacing: 0.1,
          color: MUTED,
          textAlign: 'center',
        },
        {
          slot: 'hero.invocation',
          key: 'hero.invocation',
          animDelay: 300,
          mobile: { x: 5, y: 3, w: 90, h: 4 },
        },
      ),
      image('w03-hero-couple', '/samples/wedding/couple-portrait.jpg', [34, 16, 32, 38], {
        slot: 'hero.couple',
        alt: 'Aarav and Meera',
        shape: 'circle',
        naturalW: 800,
        naturalH: 1100,
        focalY: 0.3,
        animDelay: 400,
        mobile: { x: 28, y: 15, w: 44, h: 36 },
      }),
      text(
        'w03-hero-groom-name',
        'Aarav',
        [8, 64, 38, 10],
        {
          fontFamily: 'Cinzel',
          fontSize: 44,
          fontWeight: 600,
          color: TEXT,
          textAlign: 'right',
        },
        {
          slot: 'hero.groomName',
          key: 'hero.groomName',
          z: 2,
          animDelay: 500,
          mobile: { x: 2, y: 56, w: 42, h: 8 },
        },
      ),
      text(
        'w03-hero-weds',
        'weds',
        [42, 65, 16, 8],
        {
          fontFamily: 'Pinyon Script',
          fontSize: 28,
          fontWeight: 400,
          color: PRIMARY,
          textAlign: 'center',
        },
        {
          z: 2,
          animDelay: 550,
          locked: true,
          mobile: { x: 38, y: 57.5, w: 24, h: 6 },
        },
      ),
      text(
        'w03-hero-bride-name',
        'Meera',
        [54, 64, 38, 10],
        {
          fontFamily: 'Cinzel',
          fontSize: 44,
          fontWeight: 600,
          color: TEXT,
          textAlign: 'left',
        },
        {
          slot: 'hero.brideName',
          key: 'hero.brideName',
          z: 2,
          animDelay: 500,
          mobile: { x: 56, y: 56, w: 42, h: 8 },
        },
      ),
      text(
        'w03-hero-date',
        `${weddingLong} · New Delhi`,
        [20, 76, 60, 5],
        {
          fontFamily: 'Marcellus',
          fontSize: 16,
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
          mobile: { x: 5, y: 68, w: 90, h: 4.5 },
        },
      ),
      button('w03-hero-cta', 'Save the Date', 'calendar', [38, 84, 24, 5], {
        color: PRIMARY,
        z: 2,
        animDelay: 700,
        mobile: { x: 25, y: 76, w: 50, h: 5.5 },
      }),
    ],
  };

  // ── INVOCATION (hostMessage) ────────────────────────────────────────────────
  const invocation: Section = {
    id: 'w03-invocation',
    type: 'hostMessage',
    visible: true,
    locked: false,
    layoutVariant: 'invocation-centred',
    aspectRatio: 2.4,
    mobileAspectRatio: 1.0,
    background: solid(SURFACE),
    elements: [
      text(
        'w03-inv-shloka',
        'ॐ श्री गणेशाय नमः',
        [20, 12, 60, 18],
        {
          fontFamily: 'Noto Serif Devanagari',
          fontSize: 28,
          fontWeight: 500,
          color: PRIMARY,
          textAlign: 'center',
        },
        {
          slot: 'invocation.shloka',
          key: 'invocation.shloka',
          mobile: { x: 5, y: 10, w: 90, h: 18 },
        },
      ),
      divider('w03-inv-rule', [42, 33, 16, 1], {
        color: PRIMARY,
        opacity: 0.5,
        mobile: { x: 35, y: 30, w: 30, h: 1 },
      }),
      text(
        'w03-inv-message',
        'With the blessings of our elders, we invite you to celebrate the beginning of our forever.',
        [15, 38, 70, 40],
        {
          fontFamily: 'Marcellus',
          fontSize: 22,
          fontWeight: 400,
          fontStyle: 'italic',
          color: TEXT,
          textAlign: 'center',
          lineHeight: 1.8,
        },
        {
          slot: 'invocation.message',
          key: 'invocation.message',
          animDelay: 100,
          mobile: { x: 5, y: 35, w: 90, h: 50 },
        },
      ),
    ],
  };

  // ── COUPLE ─────────────────────────────────────────────────────────────────
  const couple: Section = {
    id: 'w03-couple',
    type: 'couple',
    visible: true,
    locked: false,
    layoutVariant: 'side-by-side-circle',
    aspectRatio: 2.0,
    mobileAspectRatio: 1.4,
    background: solid(BG),
    elements: [
      image(
        'w03-couple-groom-photo',
        '/samples/wedding/groom-portrait.jpg',
        [18, 14, 25, 50],
        {
          slot: 'couple.groom',
          alt: 'Aarav — Groom',
          shape: 'circle',
          naturalW: 600,
          naturalH: 800,
          focalY: 0.25,
          mobile: { x: 5, y: 14, w: 36, h: 50 },
        },
      ),
      text(
        'w03-couple-groom-name',
        'Aarav Sharma',
        [13, 68, 35, 9],
        {
          fontFamily: 'Cinzel',
          fontSize: 20,
          fontWeight: 600,
          color: PRIMARY,
          textAlign: 'center',
        },
        {
          slot: 'couple.groomName',
          key: 'couple.groomName',
          animDelay: 100,
          mobile: { x: 2, y: 68, w: 42, h: 24 },
        },
      ),
      text(
        'w03-couple-and',
        '&',
        [43, 31, 14, 16],
        {
          fontFamily: 'Pinyon Script',
          fontSize: 56,
          fontWeight: 400,
          color: SECONDARY,
          textAlign: 'center',
        },
        { z: 2, animDelay: 200, locked: true, mobile: { x: 41, y: 28, w: 18, h: 20 } },
      ),
      image(
        'w03-couple-bride-photo',
        '/samples/wedding/bride-portrait.jpg',
        [57, 14, 25, 50],
        {
          slot: 'couple.bride',
          alt: 'Meera — Bride',
          shape: 'circle',
          naturalW: 600,
          naturalH: 800,
          focalY: 0.2,
          mobile: { x: 59, y: 14, w: 36, h: 50 },
        },
      ),
      text(
        'w03-couple-bride-name',
        'Meera Patel',
        [52, 68, 35, 9],
        {
          fontFamily: 'Cinzel',
          fontSize: 20,
          fontWeight: 600,
          color: PRIMARY,
          textAlign: 'center',
        },
        {
          slot: 'couple.brideName',
          key: 'couple.brideName',
          animDelay: 100,
          mobile: { x: 56, y: 68, w: 42, h: 24 },
        },
      ),
    ],
  };

  // ── FUNCTIONS TIMELINE (schedule) ──────────────────────────────────────────
  const timeline: Section = {
    id: 'w03-timeline',
    type: 'schedule',
    visible: true,
    locked: false,
    layoutVariant: 'glowing-timeline',
    aspectRatio: 1.2,
    mobileAspectRatio: 0.45,
    background: solid(SURFACE),
    elements: [
      text(
        'w03-timeline-title',
        'Wedding Celebrations',
        [10, 3, 80, 7],
        {
          fontFamily: 'Cinzel',
          fontSize: 24,
          fontWeight: 600,
          color: PRIMARY,
          textAlign: 'center',
          letterSpacing: 0.06,
        },
        { slot: 'timeline.heading', mobile: { x: 2, y: 4, w: 96, h: 8 } },
      ),
      ...events.flatMap((ev, i) => {
        const n = i + 1;
        const dy = 14 + i * 14;
        const my = 15 + i * 14;
        return [
          text(`w03-timeline-${ev.key}-title`, ev.title, [22, dy, 60, 5], timelineTitle, {
            slot: `timeline.title.${n}`,
            animDelay: 100 + i * 50,
            mobile: { x: 17, y: my, w: 78, h: 4 },
          }),
          text(
            `w03-timeline-${ev.key}-details`,
            `${shortDate(ev.date)} · ${ev.time}\n${ev.location}\nDress: ${ev.dress}`,
            [22, dy + 5, 60, 8],
            timelineDetail,
            {
              slot: `timeline.details.${n}`,
              animDelay: 100 + i * 50,
              mobile: { x: 17, y: my + 4, w: 78, h: 9 },
            },
          ),
        ];
      }),
    ],
  };

  // ── COUNTDOWN ──────────────────────────────────────────────────────────────
  const countdownSection: Section = {
    id: 'w03-countdown',
    type: 'countdown',
    visible: true,
    locked: false,
    layoutVariant: 'glass-four-blocks',
    aspectRatio: 4.4,
    mobileAspectRatio: 2.1,
    background: solid(BG),
    elements: [
      text(
        'w03-countdown-label',
        'Counting down to the big day',
        [20, 12, 60, 20],
        {
          fontFamily: 'Marcellus',
          fontSize: 18,
          fontStyle: 'italic',
          color: MUTED,
          textAlign: 'center',
        },
        { mobile: { x: 5, y: 10, w: 90, h: 26 } },
      ),
      {
        ...countdown('w03-countdown-timer', [15, 40, 70, 32], {
          color: PRIMARY,
          mobile: { x: 1, y: 42, w: 98, h: 42 },
        }),
        style: { color: PRIMARY, fontSize: 24 },
      },
    ],
  };

  // ── GALLERY ────────────────────────────────────────────────────────────────
  const galleryFiles = [
    { w: 600, h: 800, o: 'portrait' as const },
    { w: 800, h: 600, o: 'landscape' as const },
    { w: 600, h: 800, o: 'portrait' as const },
    { w: 800, h: 600, o: 'landscape' as const },
    { w: 600, h: 800, o: 'portrait' as const },
    { w: 800, h: 800, o: 'square' as const },
  ];
  const galDesktop: [number, number][] = [
    [4, 15],
    [35.5, 15],
    [67, 15],
    [4, 56],
    [35.5, 56],
    [67, 56],
  ];
  const galMobile: [number, number][] = [
    [4, 13],
    [52, 13],
    [4, 42],
    [52, 42],
    [4, 71],
    [52, 71],
  ];
  const gallery: Section = {
    id: 'w03-gallery',
    type: 'gallery',
    visible: true,
    locked: false,
    layoutVariant: 'bento-grid',
    aspectRatio: 1.05,
    mobileAspectRatio: 0.52,
    background: solid(SURFACE),
    elements: [
      text(
        'w03-gallery-title',
        'Our Moments',
        [25, 3, 50, 9],
        {
          fontFamily: 'Pinyon Script',
          fontSize: 44,
          color: PRIMARY,
          textAlign: 'center',
        },
        { mobile: { x: 10, y: 3, w: 80, h: 7.5 } },
      ),
      ...galleryFiles.map((f, i) =>
        image(
          `w03-gallery-img-${i + 1}`,
          `/samples/wedding/gallery-${i + 1}.jpg`,
          [galDesktop[i][0], galDesktop[i][1], 29, 36],
          {
            slot: `gallery.${i + 1}`,
            alt: `Wedding photo ${i + 1}`,
            shape: 'rounded',
            naturalW: f.w,
            naturalH: f.h,
            orientation: f.o,
            focalY: 0.4,
            animDelay: i * 80,
            mobile: { x: galMobile[i][0], y: galMobile[i][1], w: 44, h: 26.4 },
          },
        ),
      ),
    ],
  };

  // ── VENUE ──────────────────────────────────────────────────────────────────
  const venue: Section = {
    id: 'w03-venue',
    type: 'venue',
    visible: true,
    locked: false,
    layoutVariant: 'address-map-button',
    aspectRatio: 2.4,
    mobileAspectRatio: 1.0,
    background: solid(BG),
    elements: [
      text(
        'w03-venue-title',
        'Venue',
        [30, 8, 40, 12],
        {
          fontFamily: 'Cinzel',
          fontSize: 24,
          fontWeight: 600,
          color: PRIMARY,
          textAlign: 'center',
          letterSpacing: 0.12,
        },
        { mobile: { x: 20, y: 8, w: 60, h: 10 } },
      ),
      divider('w03-venue-divider', [40, 23, 20, 1], {
        color: PRIMARY,
        opacity: 0.5,
        mobile: { x: 35, y: 21, w: 30, h: 1 },
      }),
      text(
        'w03-venue-name',
        'Grand Palace Banquets',
        [15, 27, 70, 11],
        {
          fontFamily: 'Marcellus',
          fontSize: 26,
          fontWeight: 400,
          color: TEXT,
          textAlign: 'center',
        },
        {
          slot: 'venue.name',
          key: 'venue.name',
          animDelay: 100,
          mobile: { x: 5, y: 24, w: 90, h: 11 },
        },
      ),
      text(
        'w03-venue-address',
        'Sardar Patel Marg, New Delhi,\nDelhi 110021',
        [20, 40, 60, 22],
        {
          fontFamily: 'Marcellus',
          fontSize: 17,
          color: MUTED,
          textAlign: 'center',
          lineHeight: 1.6,
        },
        {
          slot: 'venue.address',
          key: 'venue.address',
          animDelay: 150,
          mobile: { x: 5, y: 37, w: 90, h: 24 },
        },
      ),
      button('w03-venue-map-btn', 'Open in Maps', 'map', [39, 70, 22, 14], {
        color: PRIMARY,
        animDelay: 200,
        mobile: { x: 20, y: 68, w: 60, h: 14 },
      }),
    ],
  };

  // ── FAMILY LIST ────────────────────────────────────────────────────────────
  const family: Section = {
    id: 'w03-family',
    type: 'familyList',
    visible: true,
    locked: false,
    layoutVariant: 'glass-two-column',
    aspectRatio: 2.0,
    mobileAspectRatio: 0.7,
    background: solid(SURFACE),
    elements: [
      text(
        'w03-family-title',
        'With Blessings of Our Families',
        [10, 7, 80, 12],
        {
          fontFamily: 'Cinzel',
          fontSize: 22,
          fontWeight: 600,
          color: PRIMARY,
          textAlign: 'center',
          letterSpacing: 0.04,
        },
        { mobile: { x: 5, y: 5, w: 90, h: 11 } },
      ),
      text('w03-family-groom-heading', "Groom's Family", [5, 26, 43, 9], familyHeading, {
        animDelay: 100,
        mobile: { x: 5, y: 19, w: 90, h: 5.5 },
      }),
      text(
        'w03-family-groom-side',
        'Rajesh & Sunita Sharma\n(Parents of Aarav)\n\nKiran & Pradeep Sharma\n(Uncle & Aunt)',
        [5, 37, 43, 50],
        familyBody,
        { animDelay: 100, mobile: { x: 5, y: 25, w: 90, h: 24.5 } },
      ),
      text('w03-family-bride-heading', "Bride's Family", [52, 26, 43, 9], familyHeading, {
        animDelay: 150,
        mobile: { x: 5, y: 55, w: 90, h: 5.5 },
      }),
      text(
        'w03-family-bride-side',
        'Vijay & Lakshmi Patel\n(Parents of Meera)\n\nSuresh & Rekha Patel\n(Uncle & Aunt)',
        [52, 37, 43, 50],
        familyBody,
        { animDelay: 150, mobile: { x: 5, y: 61, w: 90, h: 24.5 } },
      ),
    ],
  };

  // ── RSVP ───────────────────────────────────────────────────────────────────
  const rsvp: Section = {
    id: 'w03-rsvp',
    type: 'rsvp',
    visible: true,
    locked: false,
    layoutVariant: 'centred-form',
    aspectRatio: 3.0,
    mobileAspectRatio: 1.2,
    background: solid(BG),
    elements: [
      text(
        'w03-rsvp-title',
        'Will you be joining us?',
        [15, 12, 70, 22],
        {
          fontFamily: 'Pinyon Script',
          fontSize: 38,
          color: PRIMARY,
          textAlign: 'center',
        },
        { mobile: { x: 5, y: 10, w: 90, h: 24 } },
      ),
      text(
        'w03-rsvp-deadline',
        `Please respond by ${longDate(rsvpBy)}`,
        [20, 40, 60, 10],
        {
          fontFamily: 'Marcellus',
          fontSize: 16,
          color: MUTED,
          textAlign: 'center',
          fontStyle: 'italic',
        },
        {
          slot: 'rsvp.deadline',
          key: 'rsvp.deadline',
          animDelay: 100,
          mobile: { x: 5, y: 40, w: 90, h: 10 },
        },
      ),
      button('w03-rsvp-btn', 'RSVP Now', 'rsvp', [39, 60, 22, 15], {
        color: PRIMARY,
        animDelay: 200,
        mobile: { x: 25, y: 60, w: 50, h: 15 },
      }),
    ],
  };

  // ── FOOTER ─────────────────────────────────────────────────────────────────
  const footer: Section = {
    id: 'w03-footer',
    type: 'footer',
    visible: true,
    locked: true,
    layoutVariant: 'centred-thanks',
    aspectRatio: 4.0,
    mobileAspectRatio: 2.0,
    background: solid(BG),
    elements: [
      text(
        'w03-footer-message',
        'With love, Aarav & Meera',
        [15, 18, 70, 28],
        {
          fontFamily: 'Pinyon Script',
          fontSize: 36,
          color: TEXT,
          textAlign: 'center',
        },
        { mobile: { x: 5, y: 14, w: 90, h: 32 } },
      ),
      text(
        'w03-footer-hashtag',
        `#AaravWedsMeera${year}`,
        [25, 52, 50, 10],
        {
          fontFamily: 'Marcellus',
          fontSize: 14,
          letterSpacing: 0.08,
          color: PRIMARY,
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
        'w03-footer-watermark',
        "Made with Let's Celebrate",
        [30, 78, 40, 8],
        {
          fontFamily: 'Marcellus',
          fontSize: 11,
          color: MUTED,
          textAlign: 'center',
          opacity: 0.5,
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
      templateId: 'wedding-03',
      templateNo: 3,
      title: 'Aarav & Meera — Neon Mandap Wedding',
      date: isoDate(wedding),
    }),
    theme: {
      palette: {
        primary: PRIMARY,
        secondary: SECONDARY,
        accent: ACCENT,
        background: BG,
        surface: SURFACE,
        text: TEXT,
        mutedText: MUTED,
      },
      fonts: {
        heading: { family: 'Cinzel', weight: 600 },
        body: { family: 'Marcellus', weight: 400 },
        script: { family: 'Pinyon Script', weight: 400 },
      },
      baseFontScale: 1,
      radius: 12,
      backgroundPattern: { type: 'none', opacity: 0 },
    },
    sections: [
      hero,
      invocation,
      couple,
      timeline,
      countdownSection,
      gallery,
      venue,
      family,
      rsvp,
      footer,
    ],
    eventData: {
      hosts: [
        { name: 'Aarav Sharma', role: 'Groom' },
        { name: 'Meera Patel', role: 'Bride' },
      ],
      date: isoDate(wedding),
      time: '11:00',
      timezone: 'Asia/Kolkata',
      venue: {
        name: 'Grand Palace Banquets',
        address: 'Sardar Patel Marg, New Delhi, Delhi 110021',
        lat: 28.6139,
        lng: 77.209,
        mapUrl: 'https://maps.google.com/?q=Sardar+Patel+Marg+New+Delhi',
      },
      schedule: events.map((ev) => ({
        id: `w03-sch-${ev.key}`,
        title: ev.title,
        time: `${shortDate(ev.date)}, ${ev.time}`,
        location: ev.location,
      })),
      rsvp: {
        enabled: true,
        deadline: isoDate(rsvpBy),
        fields: ['name', 'attending', 'guests'],
      },
    },
    seo: {
      ogTitle: 'Aarav & Meera — Wedding Invitation',
      ogDescription: `Join us for the wedding of Aarav Sharma and Meera Patel on ${weddingLong} in New Delhi.`,
    },
    privacy: {
      noIndex: false,
    },
  };
}
