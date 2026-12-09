/**
 * wedding-06 "Midnight Nikah" — default metadata factory
 *
 * Muslim wedding template. Night sky, crescent, lanterns, calligraphic name reveal.
 * Photos optional and off by default.
 *
 * Section order:
 *   Hero > Name Reveal (hostMessage) > Nikah & Events (eventDetails) >
 *   Schedule > Venue > Dua (familyList) > Gallery (hidden) > RSVP > Footer (9 sections)
 */

import type { InvitationMetadata, Section, TextStyle } from '@lets-celebrate/shared';
import { text, image, button, divider, icon, metaSkeleton } from '../../_shared/factory';

// ── Palette ─────────────────────────────────────────────────────────────────
const BG = '#070B1F'; // deep night
const SURFACE = '#10193D'; // surface
const PRIMARY = '#F3D98B'; // moon gold
const SECONDARY = '#8FB4FF'; // moonlight blue
const ACCENT = '#FFB86B'; // lantern amber
const TEXT = '#F5F3EA';
const MUTED = '#A5B0D6';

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
  fontFamily: 'Fraunces',
  fontSize: 22,
  fontWeight: 500,
  color: PRIMARY,
  textAlign: 'center',
};

const bodyStyle: TextStyle = {
  fontFamily: 'Manrope',
  fontSize: 15,
  fontWeight: 400,
  color: TEXT,
  textAlign: 'center',
  lineHeight: 1.7,
};

export function createDefaultMetadata(draftId: string): InvitationMetadata {
  const wedding = addDays(new Date(), LEAD_DAYS);
  const day = (offset: number) => addDays(wedding, offset);
  const weddingLong = longDate(wedding);
  const year = wedding.getUTCFullYear();
  const rsvpBy = day(-14);

  const events = [
    {
      key: 'mehndi',
      title: 'Mehndi',
      date: day(-1),
      time: '4:00 PM',
      location: "Ladies' Gathering, Crescent Hall",
    },
    {
      key: 'nikah',
      title: 'Nikah',
      date: day(0),
      time: '11:00 AM',
      location: 'Main Ceremony Hall, Crescent Palace',
    },
    {
      key: 'walima',
      title: 'Walima',
      date: day(1),
      time: '7:00 PM',
      location: 'Grand Reception, Crescent Palace',
    },
  ];

  // ── HERO ───────────────────────────────────────────────────────────────────
  const hero: Section = {
    id: 'w06-hero',
    type: 'hero',
    visible: true,
    locked: true,
    layoutVariant: 'night-sky-crescent',
    aspectRatio: 1.0,
    mobileAspectRatio: 0.58,
    background: solid(BG),
    elements: [
      // Crescent moon icon — static, soft glow
      icon('w06-hero-moon', 'crescent-moon', [66, 6, 22, 26], {
        slot: 'hero.moon',
        color: PRIMARY,
        opacity: 0.9,
        locked: true,
        animDelay: 0,
        mobile: { x: 65, y: 5, w: 28, h: 22 },
      }),
      // Bismillah
      text(
        'w06-hero-bismillah',
        'بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيْمِ',
        [22, 22, 56, 7],
        {
          fontFamily: 'Amiri',
          fontSize: 20,
          fontWeight: 400,
          color: PRIMARY,
          textAlign: 'center',
        },
        {
          slot: 'hero.bismillah',
          key: 'hero.bismillah',
          animDelay: 200,
          mobile: { x: 5, y: 22, w: 90, h: 6.5 },
        },
      ),
      text(
        'w06-hero-together',
        'Together with their families',
        [22, 32, 56, 4],
        {
          fontFamily: 'Manrope',
          fontSize: 14,
          fontWeight: 400,
          letterSpacing: 0.06,
          color: MUTED,
          textAlign: 'center',
        },
        {
          animDelay: 300,
          mobile: { x: 5, y: 31, w: 90, h: 4 },
        },
      ),
      // Calligraphic name reveal
      text(
        'w06-hero-names',
        'Bilal & Sara',
        [10, 42, 80, 16],
        {
          fontFamily: 'Fraunces',
          fontSize: 58,
          fontWeight: 500,
          color: TEXT,
          textAlign: 'center',
        },
        {
          slot: 'hero.names',
          key: 'hero.names',
          z: 2,
          animDelay: 400,
          mobile: { x: 2, y: 40, w: 96, h: 13 },
        },
      ),
      // Arabic/Urdu names — fade as a whole word, no letter animation
      text(
        'w06-hero-arabic-names',
        'بلال و سارة',
        [22, 59, 56, 7],
        {
          fontFamily: 'Aref Ruqaa',
          fontSize: 22,
          fontWeight: 400,
          color: MUTED,
          textAlign: 'center',
        },
        {
          animDelay: 500,
          mobile: { x: 10, y: 55, w: 80, h: 6 },
        },
      ),
      text(
        'w06-hero-date',
        `${weddingLong}`,
        [20, 69, 60, 5],
        {
          fontFamily: 'Manrope',
          fontSize: 15,
          fontWeight: 400,
          letterSpacing: 0.08,
          color: MUTED,
          textAlign: 'center',
        },
        {
          slot: 'hero.date',
          key: 'hero.date',
          z: 2,
          animDelay: 600,
          mobile: { x: 5, y: 65, w: 90, h: 4.5 },
        },
      ),
    ],
  };

  // ── NAME REVEAL (hostMessage) ───────────────────────────────────────────────
  const nameReveal: Section = {
    id: 'w06-namereveal',
    type: 'hostMessage',
    visible: true,
    locked: false,
    layoutVariant: 'name-reveal',
    aspectRatio: 1.8,
    mobileAspectRatio: 0.7,
    background: solid(SURFACE),
    elements: [
      text(
        'w06-nr-names',
        'Bilal & Sara',
        [10, 12, 80, 20],
        {
          fontFamily: 'Fraunces',
          fontSize: 52,
          fontWeight: 500,
          color: PRIMARY,
          textAlign: 'center',
        },
        { mobile: { x: 5, y: 10, w: 90, h: 18 } },
      ),
      text(
        'w06-nr-message',
        'Join us for the Nikah as we begin a new chapter, under the blessings of Allah.',
        [15, 38, 70, 30],
        {
          fontFamily: 'Manrope',
          fontSize: 18,
          fontWeight: 400,
          color: TEXT,
          textAlign: 'center',
          lineHeight: 1.8,
          fontStyle: 'italic',
        },
        {
          slot: 'namereveal.message',
          key: 'namereveal.message',
          animDelay: 100,
          mobile: { x: 5, y: 34, w: 90, h: 35 },
        },
      ),
      text(
        'w06-nr-arabic-message',
        'نسأل الله أن يبارك لهما',
        [25, 72, 50, 8],
        {
          fontFamily: 'Amiri',
          fontSize: 18,
          fontWeight: 400,
          color: MUTED,
          textAlign: 'center',
        },
        { animDelay: 200, mobile: { x: 10, y: 74, w: 80, h: 7 } },
      ),
    ],
  };

  // ── NIKAH & EVENTS (eventDetails) ─────────────────────────────────────────
  const nikahDetails: Section = {
    id: 'w06-nikah',
    type: 'eventDetails',
    visible: true,
    locked: false,
    layoutVariant: 'nikah-timeline',
    aspectRatio: 2.8,
    mobileAspectRatio: 1.0,
    background: solid(BG),
    elements: [
      text('w06-nikah-title', 'Nikah & Events', [25, 5, 50, 9], headingStyle, {
        mobile: { x: 15, y: 4.5, w: 70, h: 8 },
      }),
      ...events.flatMap((ev, i) => {
        const dy = 18 + i * 22;
        const my = 17 + i * 23;
        return [
          text(
            `w06-ev-${ev.key}-title`,
            ev.title,
            [22, dy, 56, 6],
            {
              fontFamily: 'Fraunces',
              fontSize: 20,
              fontWeight: 500,
              color: ACCENT,
              textAlign: 'left',
            },
            {
              slot: `nikah.title.${i + 1}`,
              animDelay: 100 + i * 60,
              mobile: { x: 15, y: my, w: 72, h: 5.5 },
            },
          ),
          text(
            `w06-ev-${ev.key}-detail`,
            `${shortDate(ev.date)} · ${ev.time}\n${ev.location}`,
            [22, dy + 7, 56, 12],
            bodyStyle,
            {
              slot: `nikah.detail.${i + 1}`,
              animDelay: 130 + i * 60,
              mobile: { x: 15, y: my + 6.5, w: 72, h: 12 },
            },
          ),
          divider(`w06-ev-${ev.key}-rule`, [18, dy + 20, 64, 1], {
            color: SECONDARY,
            opacity: 0.25,
            mobile: { x: 10, y: my + 20, w: 80, h: 1 },
          }),
        ];
      }),
    ],
  };

  // ── VENUE ──────────────────────────────────────────────────────────────────
  const venue: Section = {
    id: 'w06-venue',
    type: 'venue',
    visible: true,
    locked: false,
    layoutVariant: 'address-map-button',
    aspectRatio: 2.4,
    mobileAspectRatio: 1.0,
    background: solid(SURFACE),
    elements: [
      text('w06-venue-title', 'Venue', [30, 8, 40, 11], headingStyle, {
        mobile: { x: 20, y: 8, w: 60, h: 10 },
      }),
      divider('w06-venue-rule', [40, 22, 20, 1], {
        color: PRIMARY,
        opacity: 0.4,
        mobile: { x: 35, y: 21, w: 30, h: 1 },
      }),
      text(
        'w06-venue-name',
        'Crescent Palace',
        [15, 26, 70, 10],
        {
          fontFamily: 'Fraunces',
          fontSize: 26,
          fontWeight: 500,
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
        'w06-venue-address',
        '45 Mughal Road, Hyderabad,\nTelangana 500002',
        [20, 38, 60, 20],
        {
          fontFamily: 'Manrope',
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
      button('w06-venue-map-btn', 'Open in Maps', 'map', [39, 66, 22, 14], {
        color: PRIMARY,
        animDelay: 200,
        mobile: { x: 20, y: 63, w: 60, h: 14 },
      }),
    ],
  };

  // ── DUA (familyList) ───────────────────────────────────────────────────────
  const dua: Section = {
    id: 'w06-dua',
    type: 'familyList',
    visible: true,
    locked: false,
    layoutVariant: 'dua-notes',
    aspectRatio: 3.0,
    mobileAspectRatio: 1.0,
    background: solid(BG),
    elements: [
      text('w06-dua-title', 'A Dua for Our Journey', [22, 5, 56, 9], headingStyle, {
        mobile: { x: 10, y: 4.5, w: 80, h: 8 },
      }),
      text(
        'w06-dua-arabic',
        'رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ',
        [12, 18, 76, 12],
        {
          fontFamily: 'Amiri',
          fontSize: 20,
          fontWeight: 400,
          color: PRIMARY,
          textAlign: 'center',
          lineHeight: 1.9,
        },
        { animDelay: 100, mobile: { x: 5, y: 17, w: 90, h: 14 } },
      ),
      text(
        'w06-dua-translation',
        '"Our Lord, grant us from among our wives and offspring comfort to our eyes."\n— Quran 25:74',
        [15, 34, 70, 24],
        {
          fontFamily: 'Manrope',
          fontSize: 15,
          fontWeight: 400,
          fontStyle: 'italic',
          color: TEXT,
          textAlign: 'center',
          lineHeight: 1.8,
        },
        { animDelay: 150, mobile: { x: 5, y: 34, w: 90, h: 26 } },
      ),
      text(
        'w06-dua-halal',
        '🍽 Halal catering · محتشمة اللباس مطلوبة',
        [18, 64, 64, 7],
        {
          fontFamily: 'Manrope',
          fontSize: 13,
          fontWeight: 400,
          color: ACCENT,
          textAlign: 'center',
        },
        { animDelay: 200, mobile: { x: 5, y: 64, w: 90, h: 7 } },
      ),
    ],
  };

  // ── RSVP ───────────────────────────────────────────────────────────────────
  const rsvp: Section = {
    id: 'w06-rsvp',
    type: 'rsvp',
    visible: true,
    locked: false,
    layoutVariant: 'centred-form',
    aspectRatio: 3.0,
    mobileAspectRatio: 1.2,
    background: solid(SURFACE),
    elements: [
      text(
        'w06-rsvp-title',
        'Will you join us?',
        [15, 12, 70, 20],
        {
          fontFamily: 'Fraunces',
          fontSize: 36,
          fontWeight: 500,
          color: PRIMARY,
          textAlign: 'center',
        },
        { mobile: { x: 5, y: 10, w: 90, h: 22 } },
      ),
      text(
        'w06-rsvp-deadline',
        `Please respond by ${longDate(rsvpBy)}`,
        [20, 38, 60, 10],
        {
          fontFamily: 'Manrope',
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
      button('w06-rsvp-btn', 'RSVP Now', 'rsvp', [39, 58, 22, 15], {
        color: PRIMARY,
        animDelay: 200,
        mobile: { x: 25, y: 56, w: 50, h: 15 },
      }),
    ],
  };

  // ── FOOTER ─────────────────────────────────────────────────────────────────
  const footer: Section = {
    id: 'w06-footer',
    type: 'footer',
    visible: true,
    locked: true,
    layoutVariant: 'centred-thanks',
    aspectRatio: 4.0,
    mobileAspectRatio: 2.0,
    background: solid(BG),
    elements: [
      text(
        'w06-footer-message',
        'With love & duas, Bilal & Sara',
        [15, 18, 70, 28],
        {
          fontFamily: 'Fraunces',
          fontSize: 32,
          fontWeight: 500,
          color: TEXT,
          textAlign: 'center',
        },
        { mobile: { x: 5, y: 14, w: 90, h: 32 } },
      ),
      text(
        'w06-footer-hashtag',
        `#BilalAndSara${year}`,
        [25, 52, 50, 10],
        {
          fontFamily: 'Manrope',
          fontSize: 13,
          letterSpacing: 0.08,
          color: SECONDARY,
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
        'w06-footer-watermark',
        "Made with Let's Celebrate",
        [30, 78, 40, 8],
        {
          fontFamily: 'Manrope',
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
      templateId: 'wedding-06',
      templateNo: 6,
      title: 'Bilal & Sara — Midnight Nikah',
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
        heading: { family: 'Fraunces', weight: 500 },
        body: { family: 'Manrope', weight: 400 },
        script: { family: 'Aref Ruqaa', weight: 400 },
      },
      baseFontScale: 1,
      radius: 10,
      backgroundPattern: { type: 'none', opacity: 0 },
    },
    sections: [hero, nameReveal, nikahDetails, venue, dua, rsvp, footer],
    eventData: {
      hosts: [
        { name: 'Bilal Ahmed', role: 'Groom' },
        { name: 'Sara Khan', role: 'Bride' },
      ],
      date: isoDate(wedding),
      time: '11:00',
      timezone: 'Asia/Kolkata',
      venue: {
        name: 'Crescent Palace',
        address: '45 Mughal Road, Hyderabad, Telangana 500002',
        lat: 17.385,
        lng: 78.4867,
        mapUrl: 'https://maps.google.com/?q=Hyderabad+Telangana',
      },
      schedule: events.map((ev) => ({
        id: `w06-sch-${ev.key}`,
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
      ogTitle: 'Bilal & Sara — Nikah Invitation',
      ogDescription: `Join us for the Nikah of Bilal Ahmed and Sara Khan on ${weddingLong} in Hyderabad.`,
    },
    privacy: {
      noIndex: false,
    },
  };
}
