/**
 * wedding-09 "Phulkari Neo" — default metadata factory
 *
 * Sikh wedding template. Deep navy, vibrant phulkari stitch-frame, English + Gurmukhi.
 * Ik Onkar: small, static, respectful (soft glow only). No letter animation on Gurmukhi.
 *
 * Section order:
 *   Hero > Welcome (hostMessage) > Couple > Functions (schedule) > Countdown >
 *   Gallery > Venue > Gurdwara Info (familyList) > RSVP > Footer (10 sections)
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
const BG = '#7A2A10'; // deep navy
const SURFACE = '#6E2610'; // surface
const SAFFRON = '#FFB627'; // saffron thread
const MAGENTA = '#FF7AA8'; // magenta thread
const TEAL = '#4DE0D0'; // turquoise thread
const CREAM = '#FFF3DC'; // cream text
const TEXT = '#FFF3DC';
const MUTED = '#F6D2B0';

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
  fontFamily: 'Yatra One',
  fontSize: 22,
  fontWeight: 400,
  color: SAFFRON,
  textAlign: 'center',
};
const bodyStyle: TextStyle = {
  fontFamily: 'Poppins',
  fontSize: 15,
  fontWeight: 400,
  color: TEXT,
  textAlign: 'left',
  lineHeight: 1.6,
};
const patchTitle: TextStyle = {
  fontFamily: 'Poppins',
  fontSize: 17,
  fontWeight: 600,
  color: SAFFRON,
  textAlign: 'center',
};
const patchDetail: TextStyle = {
  fontFamily: 'Poppins',
  fontSize: 14,
  fontWeight: 400,
  color: TEXT,
  textAlign: 'center',
  lineHeight: 1.5,
};

export function createDefaultMetadata(draftId: string): InvitationMetadata {
  const wedding = addDays(new Date(), LEAD_DAYS);
  const day = (offset: number) => addDays(wedding, offset);
  const weddingLong = longDate(wedding);
  const year = wedding.getUTCFullYear();
  const rsvpBy = day(-14);

  const events = [
    {
      key: 'jaago',
      title: 'Jaago',
      date: day(-2),
      time: '8:00 PM',
      location: 'Singh Residence, Amritsar',
      dress: 'Festive / Colourful',
    },
    {
      key: 'mehendi',
      title: 'Mehendi',
      date: day(-1),
      time: '3:00 PM',
      location: 'Garden Hall, Amritsar',
      dress: 'Pastels & Florals',
    },
    {
      key: 'sangeet',
      title: 'Sangeet',
      date: day(-1),
      time: '7:30 PM',
      location: 'Harmony Banquets, Amritsar',
      dress: 'Festive / Ethnic',
    },
    {
      key: 'anand-karaj',
      title: 'Anand Karaj',
      date: day(0),
      time: '9:00 AM',
      location: 'Gurdwara Sri Guru Singh Sabha',
      dress: 'Modest / Traditional (head covering)',
    },
    {
      key: 'reception',
      title: 'Reception',
      date: day(0),
      time: '7:00 PM',
      location: 'Grand Pavilion, Amritsar',
      dress: 'Formal / Ethnic',
    },
  ];

  // ── HERO ───────────────────────────────────────────────────────────────────
  const hero: Section = {
    id: 'w09-hero',
    type: 'hero',
    visible: true,
    locked: true,
    layoutVariant: 'phulkari-frame',
    aspectRatio: 1.0,
    mobileAspectRatio: 0.58,
    background: solid(BG),
    elements: [
      // Ik Onkar — small, static, soft glow only. Never animated or tappable.
      icon('w09-hero-ik-onkar', 'ik-onkar', [46, 6, 8, 8], {
        slot: 'hero.ik-onkar',
        color: CREAM,
        opacity: 0.85,
        locked: true,
        animDelay: 0,
        mobile: { x: 44, y: 5.5, w: 12, h: 7 },
      }),
      // Gurmukhi line — fade as whole word, no letter animation
      text(
        'w09-hero-gurmukhi',
        'ੴ ਸਤਿ ਨਾਮੁ',
        [30, 15, 40, 6],
        {
          fontFamily: 'Anek Gurmukhi',
          fontSize: 18,
          fontWeight: 400,
          color: MUTED,
          textAlign: 'center',
        },
        {
          slot: 'hero.gurmukhi',
          key: 'hero.gurmukhi',
          animDelay: 200,
          mobile: { x: 15, y: 14, w: 70, h: 5.5 },
        },
      ),
      image('w09-hero-couple', '/samples/wedding/couple-portrait.jpg', [32, 22, 36, 40], {
        slot: 'hero.couple',
        alt: 'Harpreet and Simran',
        shape: 'diamond',
        naturalW: 800,
        naturalH: 1100,
        focalY: 0.3,
        animDelay: 300,
        mobile: { x: 25, y: 21, w: 50, h: 36 },
      }),
      text(
        'w09-hero-groom-name',
        'Harpreet',
        [8, 66, 38, 9],
        {
          fontFamily: 'Yatra One',
          fontSize: 40,
          fontWeight: 400,
          color: TEXT,
          textAlign: 'right',
        },
        {
          slot: 'hero.groomName',
          key: 'hero.groomName',
          z: 2,
          animDelay: 450,
          mobile: { x: 2, y: 61, w: 44, h: 8 },
        },
      ),
      text(
        'w09-hero-and',
        '&',
        [44, 67, 12, 7],
        {
          fontFamily: 'Yatra One',
          fontSize: 28,
          fontWeight: 400,
          color: MAGENTA,
          textAlign: 'center',
        },
        { z: 2, animDelay: 500, locked: true, mobile: { x: 42, y: 62.5, w: 16, h: 6 } },
      ),
      text(
        'w09-hero-bride-name',
        'Simran',
        [56, 66, 38, 9],
        {
          fontFamily: 'Yatra One',
          fontSize: 40,
          fontWeight: 400,
          color: TEXT,
          textAlign: 'left',
        },
        {
          slot: 'hero.brideName',
          key: 'hero.brideName',
          z: 2,
          animDelay: 450,
          mobile: { x: 54, y: 61, w: 44, h: 8 },
        },
      ),
      // Gurmukhi mirror for names
      text(
        'w09-hero-names-gurmukhi',
        'ਹਰਪ੍ਰੀਤ ਅਤੇ ਸਿਮਰਨ',
        [18, 76, 64, 5],
        {
          fontFamily: 'Noto Sans Gurmukhi',
          fontSize: 16,
          fontWeight: 400,
          color: MUTED,
          textAlign: 'center',
        },
        {
          animDelay: 550,
          mobile: { x: 5, y: 71, w: 90, h: 4.5 },
        },
      ),
      text(
        'w09-hero-date',
        `${weddingLong} · Amritsar`,
        [20, 83, 60, 5],
        {
          fontFamily: 'Poppins',
          fontSize: 14,
          fontWeight: 400,
          letterSpacing: 0.06,
          color: MUTED,
          textAlign: 'center',
        },
        {
          slot: 'hero.date',
          key: 'hero.date',
          z: 2,
          animDelay: 600,
          mobile: { x: 5, y: 77, w: 90, h: 4.5 },
        },
      ),
    ],
  };

  // ── WELCOME (hostMessage) ──────────────────────────────────────────────────
  const welcome: Section = {
    id: 'w09-welcome',
    type: 'hostMessage',
    visible: true,
    locked: false,
    layoutVariant: 'welcome-centred',
    aspectRatio: 2.2,
    mobileAspectRatio: 0.9,
    background: solid(SURFACE),
    elements: [
      text(
        'w09-welcome-sat',
        'Sat Sri Akal',
        [32, 8, 36, 8],
        {
          fontFamily: 'Poppins',
          fontSize: 16,
          fontWeight: 600,
          letterSpacing: 0.1,
          color: TEAL,
          textAlign: 'center',
        },
        { animDelay: 0, mobile: { x: 20, y: 7, w: 60, h: 7 } },
      ),
      divider('w09-welcome-rule', [40, 19, 20, 1], {
        color: SAFFRON,
        opacity: 0.5,
        mobile: { x: 35, y: 18, w: 30, h: 1 },
      }),
      text(
        'w09-welcome-message',
        'With the blessings of Waheguru, we invite you to the Anand Karaj and celebrations of our children.',
        [10, 24, 80, 40],
        {
          fontFamily: 'Poppins',
          fontSize: 18,
          fontWeight: 400,
          fontStyle: 'italic',
          color: TEXT,
          textAlign: 'center',
          lineHeight: 1.8,
        },
        {
          slot: 'welcome.message',
          key: 'welcome.message',
          animDelay: 100,
          mobile: { x: 5, y: 23, w: 90, h: 48 },
        },
      ),
      text(
        'w09-welcome-gurmukhi',
        'ਵਾਹਿਗੁਰੂ ਦੀ ਮਿਹਰ ਨਾਲ',
        [25, 68, 50, 6],
        {
          fontFamily: 'Noto Sans Gurmukhi',
          fontSize: 16,
          fontWeight: 400,
          color: MUTED,
          textAlign: 'center',
        },
        { animDelay: 150, mobile: { x: 10, y: 73, w: 80, h: 5.5 } },
      ),
    ],
  };

  // ── COUPLE ─────────────────────────────────────────────────────────────────
  const couple: Section = {
    id: 'w09-couple',
    type: 'couple',
    visible: true,
    locked: false,
    layoutVariant: 'side-by-side-circle',
    aspectRatio: 2.0,
    mobileAspectRatio: 1.4,
    background: solid(BG),
    elements: [
      image(
        'w09-couple-groom-photo',
        '/samples/wedding/groom-portrait.jpg',
        [18, 14, 25, 50],
        {
          slot: 'couple.groom',
          alt: 'Harpreet — Groom',
          shape: 'diamond',
          naturalW: 600,
          naturalH: 800,
          focalY: 0.25,
          mobile: { x: 5, y: 14, w: 36, h: 50 },
        },
      ),
      text(
        'w09-couple-groom-name',
        'Harpreet Singh',
        [13, 68, 35, 9],
        {
          fontFamily: 'Poppins',
          fontSize: 18,
          fontWeight: 700,
          color: SAFFRON,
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
        'w09-couple-and',
        '&',
        [43, 31, 14, 16],
        {
          fontFamily: 'Yatra One',
          fontSize: 50,
          fontWeight: 400,
          color: MAGENTA,
          textAlign: 'center',
        },
        { z: 2, animDelay: 200, locked: true, mobile: { x: 41, y: 28, w: 18, h: 20 } },
      ),
      image(
        'w09-couple-bride-photo',
        '/samples/wedding/bride-portrait.jpg',
        [57, 14, 25, 50],
        {
          slot: 'couple.bride',
          alt: 'Simran — Bride',
          shape: 'diamond',
          naturalW: 600,
          naturalH: 800,
          focalY: 0.2,
          mobile: { x: 59, y: 14, w: 36, h: 50 },
        },
      ),
      text(
        'w09-couple-bride-name',
        'Simran Kaur',
        [52, 68, 35, 9],
        {
          fontFamily: 'Poppins',
          fontSize: 18,
          fontWeight: 700,
          color: SAFFRON,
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

  // ── FUNCTIONS / PATCH CARDS (schedule) ────────────────────────────────────
  const timeline: Section = {
    id: 'w09-timeline',
    type: 'schedule',
    visible: true,
    locked: false,
    layoutVariant: 'patch-cards',
    aspectRatio: 1.1,
    mobileAspectRatio: 0.4,
    background: solid(SURFACE),
    elements: [
      text('w09-timeline-title', 'Celebrations', [28, 3, 44, 7], headingStyle, {
        mobile: { x: 15, y: 2.5, w: 70, h: 6.5 },
      }),
      ...events.flatMap((ev, i) => {
        const dy = 13 + i * 16;
        const my = 12 + i * 16;
        return [
          text(`w09-sch-${ev.key}-title`, ev.title, [8, dy, 84, 5], patchTitle, {
            slot: `timeline.title.${i + 1}`,
            animDelay: 80 + i * 50,
            mobile: { x: 5, y: my, w: 90, h: 4.5 },
          }),
          text(
            `w09-sch-${ev.key}-detail`,
            `${shortDate(ev.date)} · ${ev.time} · ${ev.location}\nDress: ${ev.dress}`,
            [8, dy + 5.5, 84, 9],
            patchDetail,
            {
              slot: `timeline.detail.${i + 1}`,
              animDelay: 110 + i * 50,
              mobile: { x: 5, y: my + 5, w: 90, h: 9 },
            },
          ),
        ];
      }),
    ],
  };

  // ── COUNTDOWN ──────────────────────────────────────────────────────────────
  const countdownSection: Section = {
    id: 'w09-countdown',
    type: 'countdown',
    visible: true,
    locked: false,
    layoutVariant: 'four-blocks',
    aspectRatio: 4.4,
    mobileAspectRatio: 2.1,
    background: solid(BG),
    elements: [
      text(
        'w09-countdown-label',
        'Counting down to the Anand Karaj',
        [15, 12, 70, 20],
        {
          fontFamily: 'Poppins',
          fontSize: 17,
          fontStyle: 'italic',
          color: MUTED,
          textAlign: 'center',
        },
        { mobile: { x: 5, y: 10, w: 90, h: 26 } },
      ),
      {
        ...countdown('w09-countdown-timer', [15, 40, 70, 32], {
          color: SAFFRON,
          mobile: { x: 1, y: 42, w: 98, h: 42 },
        }),
        style: { color: SAFFRON, fontSize: 24 },
      },
    ],
  };

  // ── GALLERY ────────────────────────────────────────────────────────────────
  const gallery: Section = {
    id: 'w09-gallery',
    type: 'gallery',
    visible: true,
    locked: false,
    layoutVariant: 'bento-grid',
    aspectRatio: 1.05,
    mobileAspectRatio: 0.52,
    background: solid(SURFACE),
    elements: [
      text(
        'w09-gallery-title',
        'Our Moments',
        [25, 3, 50, 9],
        {
          fontFamily: 'Kalam',
          fontSize: 42,
          color: SAFFRON,
          textAlign: 'center',
        },
        { mobile: { x: 10, y: 3, w: 80, h: 7.5 } },
      ),
      ...Array.from({ length: 6 }, (_, i) => {
        const deskPos: [number, number, number, number][] = [
          [4, 14, 29, 36],
          [35.5, 14, 29, 36],
          [67, 14, 29, 36],
          [4, 55, 29, 36],
          [35.5, 55, 29, 36],
          [67, 55, 29, 36],
        ];
        const mobPos: [number, number][] = [
          [4, 13],
          [52, 13],
          [4, 42],
          [52, 42],
          [4, 71],
          [52, 71],
        ];
        return image(
          `w09-gallery-img-${i + 1}`,
          `/samples/wedding/gallery-${i + 1}.jpg`,
          deskPos[i],
          {
            slot: `gallery.${i + 1}`,
            alt: `Wedding photo ${i + 1}`,
            shape: 'diamond',
            naturalW: 800,
            naturalH: 600,
            focalY: 0.4,
            animDelay: i * 80,
            mobile: { x: mobPos[i][0], y: mobPos[i][1], w: 44, h: 26.4 },
          },
        );
      }),
    ],
  };

  // ── VENUE ──────────────────────────────────────────────────────────────────
  const venue: Section = {
    id: 'w09-venue',
    type: 'venue',
    visible: true,
    locked: false,
    layoutVariant: 'address-map-button',
    aspectRatio: 2.4,
    mobileAspectRatio: 1.0,
    background: solid(BG),
    elements: [
      text('w09-venue-title', 'Venue', [30, 8, 40, 11], headingStyle, {
        mobile: { x: 20, y: 8, w: 60, h: 10 },
      }),
      divider('w09-venue-rule', [40, 22, 20, 1], {
        color: SAFFRON,
        opacity: 0.45,
        mobile: { x: 35, y: 20, w: 30, h: 1 },
      }),
      text(
        'w09-venue-name',
        'Gurdwara Sri Guru Singh Sabha',
        [10, 26, 80, 10],
        {
          fontFamily: 'Yatra One',
          fontSize: 22,
          fontWeight: 400,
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
        'w09-venue-address',
        'Mall Road, Amritsar,\nPunjab 143001',
        [20, 38, 60, 20],
        {
          fontFamily: 'Poppins',
          fontSize: 15,
          fontWeight: 400,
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
      button('w09-venue-map-btn', 'Open in Maps', 'map', [39, 66, 22, 14], {
        color: SAFFRON,
        animDelay: 200,
        mobile: { x: 20, y: 63, w: 60, h: 14 },
      }),
    ],
  };

  // ── GURDWARA INFO (familyList) ─────────────────────────────────────────────
  const gurdwaraInfo: Section = {
    id: 'w09-gurdwara',
    type: 'familyList',
    visible: true,
    locked: false,
    layoutVariant: 'gurdwara-info',
    aspectRatio: 2.2,
    mobileAspectRatio: 0.8,
    background: solid(SURFACE),
    elements: [
      text('w09-gurd-title', 'Gurdwara Etiquette', [22, 5, 56, 8], headingStyle, {
        mobile: { x: 10, y: 4.5, w: 80, h: 7.5 },
      }),
      ...[
        { icon: '🧣', note: 'Please cover your head before entering the Gurdwara.' },
        { icon: '👟', note: 'Remove shoes before entering; shoe stands are provided.' },
        { icon: '🚫', note: 'No alcohol or tobacco on Gurdwara premises.' },
        {
          icon: '🍲',
          note: 'Langar (community kitchen) will be served after the ceremony — all are welcome.',
        },
        {
          icon: '🚗',
          note: 'Parking available on-site; shuttle from the reception venue.',
        },
      ].map((item, i) => {
        const dy = 16 + i * 13;
        const my = 16 + i * 14;
        return text(
          `w09-gurd-note-${i + 1}`,
          `${item.icon}  ${item.note}`,
          [10, dy, 80, 10],
          {
            fontFamily: 'Poppins',
            fontSize: 14,
            fontWeight: 400,
            color: TEXT,
            textAlign: 'left',
            lineHeight: 1.6,
          },
          {
            slot: `gurdwara.note.${i + 1}`,
            animDelay: 60 + i * 50,
            mobile: { x: 5, y: my, w: 90, h: 10 },
          },
        );
      }),
    ],
  };

  // ── RSVP ───────────────────────────────────────────────────────────────────
  const rsvp: Section = {
    id: 'w09-rsvp',
    type: 'rsvp',
    visible: true,
    locked: false,
    layoutVariant: 'centred-form',
    aspectRatio: 3.0,
    mobileAspectRatio: 1.2,
    background: solid(BG),
    elements: [
      text(
        'w09-rsvp-title',
        'Will you be joining us?',
        [15, 12, 70, 20],
        {
          fontFamily: 'Yatra One',
          fontSize: 34,
          fontWeight: 400,
          color: SAFFRON,
          textAlign: 'center',
        },
        { mobile: { x: 5, y: 10, w: 90, h: 22 } },
      ),
      text(
        'w09-rsvp-deadline',
        `Please respond by ${longDate(rsvpBy)}`,
        [20, 40, 60, 10],
        {
          fontFamily: 'Poppins',
          fontSize: 14,
          color: MUTED,
          textAlign: 'center',
          fontStyle: 'italic',
        },
        {
          slot: 'rsvp.deadline',
          key: 'rsvp.deadline',
          animDelay: 100,
          mobile: { x: 5, y: 38, w: 90, h: 10 },
        },
      ),
      button('w09-rsvp-btn', 'RSVP Now', 'rsvp', [39, 60, 22, 15], {
        color: SAFFRON,
        animDelay: 200,
        mobile: { x: 25, y: 58, w: 50, h: 15 },
      }),
    ],
  };

  // ── FOOTER ─────────────────────────────────────────────────────────────────
  const footer: Section = {
    id: 'w09-footer',
    type: 'footer',
    visible: true,
    locked: true,
    layoutVariant: 'centred-thanks',
    aspectRatio: 4.0,
    mobileAspectRatio: 2.0,
    background: solid(BG),
    elements: [
      text(
        'w09-footer-message',
        'With love, Harpreet & Simran',
        [15, 18, 70, 28],
        {
          fontFamily: 'Kalam',
          fontSize: 36,
          color: TEXT,
          textAlign: 'center',
        },
        { mobile: { x: 5, y: 14, w: 90, h: 32 } },
      ),
      text(
        'w09-footer-hashtag',
        `#HarpreetSimran${year}`,
        [25, 52, 50, 10],
        {
          fontFamily: 'Poppins',
          fontSize: 13,
          fontWeight: 500,
          letterSpacing: 0.08,
          color: MAGENTA,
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
        'w09-footer-watermark',
        "Made with Let's Celebrate",
        [30, 78, 40, 8],
        {
          fontFamily: 'Poppins',
          fontSize: 11,
          fontWeight: 300,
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
      templateId: 'wedding-09',
      templateNo: 9,
      title: 'Harpreet & Simran — Phulkari Neo Wedding',
      date: isoDate(wedding),
    }),
    theme: {
      palette: {
        primary: SAFFRON,
        secondary: MAGENTA,
        accent: TEAL,
        background: BG,
        surface: SURFACE,
        text: TEXT,
        mutedText: MUTED,
      },
      fonts: {
        heading: { family: 'Yatra One', weight: 400 },
        body: { family: 'Poppins', weight: 400 },
        script: { family: 'Kalam', weight: 400 },
      },
      baseFontScale: 1,
      radius: 14,
      backgroundPattern: { type: 'weave', opacity: 0.14 },
    },
    sections: [
      hero,
      welcome,
      couple,
      timeline,
      countdownSection,
      gallery,
      venue,
      gurdwaraInfo,
      rsvp,
      footer,
    ],
    eventData: {
      hosts: [
        { name: 'Harpreet Singh', role: 'Groom' },
        { name: 'Simran Kaur', role: 'Bride' },
      ],
      date: isoDate(wedding),
      time: '09:00',
      timezone: 'Asia/Kolkata',
      venue: {
        name: 'Gurdwara Sri Guru Singh Sabha',
        address: 'Mall Road, Amritsar, Punjab 143001',
        lat: 31.634,
        lng: 74.8723,
        mapUrl: 'https://maps.google.com/?q=Amritsar+Punjab',
      },
      schedule: events.map((ev) => ({
        id: `w09-sch-${ev.key}`,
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
      ogTitle: 'Harpreet & Simran — Anand Karaj Invitation',
      ogDescription: `Join us for the Anand Karaj of Harpreet Singh and Simran Kaur on ${weddingLong} in Amritsar.`,
    },
    privacy: {
      noIndex: false,
    },
  };
}
