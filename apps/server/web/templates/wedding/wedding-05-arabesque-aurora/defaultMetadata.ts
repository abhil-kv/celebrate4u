/**
 * wedding-05 "Arabesque Aurora" — default metadata factory
 *
 * Muslim wedding template. Deep emerald + soft gold, Islamic geometric tiling, aurora glow.
 * Photos are optional and off by default; Bismillah header on by default.
 *
 * Section order:
 *   Hero > Bismillah & Verse (hostMessage) > The Couple > Nikah Details (eventDetails) >
 *   Events (schedule) > Gallery (hidden by default) > Venue > Dua & Notes (familyList) >
 *   RSVP > Footer (10 sections)
 */

import type { InvitationMetadata, Section, TextStyle } from '@lets-celebrate/shared';
import { text, image, button, divider, metaSkeleton } from '../../_shared/factory';

// ── Palette ─────────────────────────────────────────────────────────────────
const BG = '#03231F'; // deep emerald
const SURFACE = '#07352E'; // surface
const PRIMARY = '#D8B45A'; // soft gold
const SECONDARY = '#2FD3A0'; // aurora mint
const ACCENT = '#7BE7D0'; // teal accent
const TEXT = '#F4F1E6';
const MUTED = '#9DBDB3';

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
  fontFamily: 'Cormorant Garamond',
  fontSize: 22,
  fontWeight: 600,
  color: PRIMARY,
  textAlign: 'center',
  letterSpacing: 0.05,
};

const bodyStyle: TextStyle = {
  fontFamily: 'Jost',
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
      location: "Ladies' Hall, Al-Noor Banquets",
    },
    {
      key: 'nikah',
      title: 'Nikah',
      date: day(0),
      time: '11:00 AM',
      location: 'Main Hall, Al-Noor Banquets',
    },
    {
      key: 'walima',
      title: 'Walima',
      date: day(1),
      time: '7:00 PM',
      location: 'Grand Pavilion, Al-Noor Banquets',
    },
  ];

  // ── HERO ───────────────────────────────────────────────────────────────────
  const hero: Section = {
    id: 'w05-hero',
    type: 'hero',
    visible: true,
    locked: true,
    layoutVariant: 'geometric-octagon',
    aspectRatio: 1.0,
    mobileAspectRatio: 0.6,
    background: solid(BG),
    elements: [
      // Bismillah — fades in softly, no letter animation (respects Arabic shaping)
      text(
        'w05-hero-bismillah',
        'بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيْمِ',
        [20, 4, 60, 8],
        {
          fontFamily: 'Amiri',
          fontSize: 22,
          fontWeight: 400,
          color: PRIMARY,
          textAlign: 'center',
        },
        {
          slot: 'hero.bismillah',
          key: 'hero.bismillah',
          animDelay: 200,
          mobile: { x: 5, y: 4, w: 90, h: 7 },
        },
      ),
      // Octagon frame for couple photo — optional, off by default
      image('w05-hero-couple', '/samples/wedding/couple-portrait.jpg', [32, 14, 36, 38], {
        slot: 'hero.couple',
        alt: 'Zayd and Amina',
        shape: 'octagon',
        naturalW: 800,
        naturalH: 800,
        focalY: 0.3,
        animDelay: 300,
        mobile: { x: 28, y: 14, w: 44, h: 34 },
      }),
      text(
        'w05-hero-names',
        'Zayd & Amina',
        [10, 58, 80, 10],
        {
          fontFamily: 'Cormorant Garamond',
          fontSize: 48,
          fontWeight: 600,
          fontStyle: 'italic',
          color: TEXT,
          textAlign: 'center',
        },
        {
          slot: 'hero.names',
          key: 'hero.names',
          z: 2,
          animDelay: 500,
          mobile: { x: 2, y: 53, w: 96, h: 9 },
        },
      ),
      text(
        'w05-hero-arabic-names',
        'زيد و أمينة',
        [20, 69, 60, 7],
        {
          fontFamily: 'Amiri',
          fontSize: 22,
          fontWeight: 400,
          color: MUTED,
          textAlign: 'center',
        },
        {
          animDelay: 550,
          mobile: { x: 10, y: 63, w: 80, h: 6 },
        },
      ),
      text(
        'w05-hero-nikah-label',
        'Nikah',
        [38, 77, 24, 5],
        {
          fontFamily: 'Jost',
          fontSize: 12,
          fontWeight: 400,
          letterSpacing: 0.2,
          color: SECONDARY,
          textAlign: 'center',
          textTransform: 'uppercase',
        },
        { animDelay: 600, mobile: { x: 35, y: 71, w: 30, h: 4 } },
      ),
      text(
        'w05-hero-date',
        `${weddingLong}`,
        [20, 83, 60, 5],
        {
          fontFamily: 'Jost',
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
          animDelay: 650,
          mobile: { x: 5, y: 76, w: 90, h: 4.5 },
        },
      ),
    ],
  };

  // ── BISMILLAH & VERSE (hostMessage) ────────────────────────────────────────
  const verse: Section = {
    id: 'w05-verse',
    type: 'hostMessage',
    visible: true,
    locked: false,
    layoutVariant: 'verse-centred',
    aspectRatio: 2.0,
    mobileAspectRatio: 0.8,
    background: solid(SURFACE),
    elements: [
      text(
        'w05-verse-arabic',
        'وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا',
        [10, 12, 80, 16],
        {
          fontFamily: 'Amiri',
          fontSize: 22,
          fontWeight: 400,
          color: PRIMARY,
          textAlign: 'center',
          lineHeight: 1.9,
        },
        {
          slot: 'verse.arabic',
          key: 'verse.arabic',
          mobile: { x: 5, y: 10, w: 90, h: 18 },
        },
      ),
      divider('w05-verse-rule', [40, 32, 20, 1], {
        color: PRIMARY,
        opacity: 0.5,
        mobile: { x: 35, y: 32, w: 30, h: 1 },
      }),
      text(
        'w05-verse-translation',
        '"And among His signs is that He created for you from yourselves mates that you may find tranquillity in them."\n— Quran 30:21',
        [15, 36, 70, 36],
        {
          fontFamily: 'Cormorant Garamond',
          fontSize: 20,
          fontWeight: 400,
          fontStyle: 'italic',
          color: TEXT,
          textAlign: 'center',
          lineHeight: 1.8,
        },
        {
          slot: 'verse.translation',
          key: 'verse.translation',
          animDelay: 100,
          mobile: { x: 5, y: 36, w: 90, h: 45 },
        },
      ),
      text(
        'w05-verse-note',
        'Replace with your preferred verse · سورة تختارها',
        [20, 76, 60, 6],
        {
          fontFamily: 'Jost',
          fontSize: 11,
          fontWeight: 400,
          color: MUTED,
          textAlign: 'center',
          opacity: 0.7,
        },
        { animDelay: 150, mobile: { x: 5, y: 82, w: 90, h: 5 } },
      ),
    ],
  };

  // ── THE COUPLE ─────────────────────────────────────────────────────────────
  const couple: Section = {
    id: 'w05-couple',
    type: 'couple',
    visible: true,
    locked: false,
    layoutVariant: 'side-by-side-circle',
    aspectRatio: 2.0,
    mobileAspectRatio: 1.4,
    background: solid(BG),
    elements: [
      text(
        'w05-couple-groom-name',
        'Zayd Hassan',
        [5, 30, 43, 10],
        { ...headingStyle, textAlign: 'center' },
        {
          slot: 'couple.groomName',
          key: 'couple.groomName',
          animDelay: 100,
          mobile: { x: 2, y: 60, w: 46, h: 10 },
        },
      ),
      text(
        'w05-couple-and',
        '&',
        [44, 32, 12, 14],
        {
          fontFamily: 'Cormorant Garamond',
          fontSize: 48,
          fontWeight: 400,
          fontStyle: 'italic',
          color: SECONDARY,
          textAlign: 'center',
        },
        { z: 2, animDelay: 200, locked: true, mobile: { x: 42, y: 26, w: 16, h: 12 } },
      ),
      text(
        'w05-couple-bride-name',
        'Amina Ahmed',
        [52, 30, 43, 10],
        { ...headingStyle, textAlign: 'center' },
        {
          slot: 'couple.brideName',
          key: 'couple.brideName',
          animDelay: 100,
          mobile: { x: 52, y: 60, w: 46, h: 10 },
        },
      ),
      text(
        'w05-couple-invitation',
        'Together with their families, we invite you to celebrate the Nikah of our children.',
        [10, 60, 80, 28],
        {
          fontFamily: 'Cormorant Garamond',
          fontSize: 18,
          fontWeight: 400,
          fontStyle: 'italic',
          color: TEXT,
          textAlign: 'center',
          lineHeight: 1.8,
        },
        {
          slot: 'couple.invitation',
          key: 'couple.invitation',
          animDelay: 200,
          mobile: { x: 5, y: 75, w: 90, h: 22 },
        },
      ),
    ],
  };

  // ── NIKAH DETAILS (eventDetails) ───────────────────────────────────────────
  const nikahDetails: Section = {
    id: 'w05-nikah',
    type: 'eventDetails',
    visible: true,
    locked: false,
    layoutVariant: 'nikah-glass-card',
    aspectRatio: 3.0,
    mobileAspectRatio: 1.2,
    background: solid(SURFACE),
    elements: [
      text('w05-nikah-title', 'Nikah Details', [30, 6, 40, 10], headingStyle, {
        mobile: { x: 15, y: 5, w: 70, h: 9 },
      }),
      divider('w05-nikah-rule', [40, 18, 20, 1], {
        color: PRIMARY,
        opacity: 0.45,
        mobile: { x: 35, y: 17, w: 30, h: 1 },
      }),
      text(
        'w05-nikah-time',
        `${shortDate(wedding)}, ${events[1].time}`,
        [20, 22, 60, 8],
        bodyStyle,
        { animDelay: 100, mobile: { x: 5, y: 21, w: 90, h: 8 } },
      ),
      text(
        'w05-nikah-venue',
        'Al-Noor Grand Banquets',
        [15, 32, 70, 8],
        { ...headingStyle, fontSize: 18 },
        {
          slot: 'nikah.venue',
          key: 'nikah.venue',
          animDelay: 150,
          mobile: { x: 5, y: 31, w: 90, h: 8 },
        },
      ),
      text(
        'w05-nikah-address',
        '12 Crescent Avenue, Lucknow, Uttar Pradesh 226001',
        [15, 42, 70, 10],
        { ...bodyStyle, fontSize: 14 },
        {
          slot: 'nikah.address',
          key: 'nikah.address',
          animDelay: 200,
          mobile: { x: 5, y: 41, w: 90, h: 10 },
        },
      ),
      text(
        'w05-nikah-dress',
        '👗 Modest attire requested',
        [25, 56, 50, 7],
        {
          fontFamily: 'Jost',
          fontSize: 13,
          fontWeight: 400,
          color: SECONDARY,
          textAlign: 'center',
          letterSpacing: 0.06,
        },
        { animDelay: 250, mobile: { x: 10, y: 55, w: 80, h: 7 } },
      ),
    ],
  };

  // ── EVENTS (schedule) ──────────────────────────────────────────────────────
  const schedule: Section = {
    id: 'w05-schedule',
    type: 'schedule',
    visible: true,
    locked: false,
    layoutVariant: 'event-trio',
    aspectRatio: 2.0,
    mobileAspectRatio: 0.65,
    background: solid(BG),
    elements: [
      text('w05-schedule-title', 'Celebrations', [28, 4, 44, 9], headingStyle, {
        mobile: { x: 15, y: 3.5, w: 70, h: 8 },
      }),
      ...events.flatMap((ev, i) => {
        const x = 5 + i * 32;
        const my = 16 + i * 24;
        return [
          text(
            `w05-sch-${ev.key}-title`,
            ev.title,
            [x + 2, 16, 28, 6],
            {
              fontFamily: 'Cormorant Garamond',
              fontSize: 20,
              fontWeight: 600,
              color: PRIMARY,
              textAlign: 'center',
            },
            {
              slot: `schedule.title.${i + 1}`,
              animDelay: 100 + i * 60,
              mobile: { x: 10, y: my, w: 80, h: 5.5 },
            },
          ),
          text(
            `w05-sch-${ev.key}-detail`,
            `${shortDate(ev.date)} · ${ev.time}\n${ev.location}`,
            [x + 2, 24, 28, 20],
            {
              fontFamily: 'Jost',
              fontSize: 13,
              fontWeight: 400,
              color: TEXT,
              textAlign: 'center',
              lineHeight: 1.6,
            },
            {
              slot: `schedule.detail.${i + 1}`,
              animDelay: 120 + i * 60,
              mobile: { x: 10, y: my + 6.5, w: 80, h: 14 },
            },
          ),
        ];
      }),
    ],
  };

  // ── VENUE ──────────────────────────────────────────────────────────────────
  const venue: Section = {
    id: 'w05-venue',
    type: 'venue',
    visible: true,
    locked: false,
    layoutVariant: 'mashrabiya-reveal',
    aspectRatio: 2.4,
    mobileAspectRatio: 1.0,
    background: solid(SURFACE),
    elements: [
      text('w05-venue-title', 'Venue', [30, 8, 40, 10], headingStyle, {
        mobile: { x: 20, y: 8, w: 60, h: 9 },
      }),
      divider('w05-venue-rule', [40, 21, 20, 1], {
        color: PRIMARY,
        opacity: 0.45,
        mobile: { x: 35, y: 20, w: 30, h: 1 },
      }),
      text(
        'w05-venue-name',
        'Al-Noor Grand Banquets',
        [15, 25, 70, 10],
        {
          fontFamily: 'Cormorant Garamond',
          fontSize: 24,
          fontWeight: 600,
          fontStyle: 'italic',
          color: TEXT,
          textAlign: 'center',
        },
        {
          slot: 'venue.name',
          key: 'venue.name',
          animDelay: 100,
          mobile: { x: 5, y: 23, w: 90, h: 10 },
        },
      ),
      text(
        'w05-venue-address',
        '12 Crescent Avenue,\nLucknow, Uttar Pradesh 226001',
        [20, 37, 60, 20],
        {
          fontFamily: 'Jost',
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
          mobile: { x: 5, y: 35, w: 90, h: 22 },
        },
      ),
      button('w05-venue-map-btn', 'Open in Maps', 'map', [39, 65, 22, 14], {
        color: PRIMARY,
        animDelay: 200,
        mobile: { x: 20, y: 62, w: 60, h: 14 },
      }),
    ],
  };

  // ── DUA & NOTES (familyList) ───────────────────────────────────────────────
  const dua: Section = {
    id: 'w05-dua',
    type: 'familyList',
    visible: true,
    locked: false,
    layoutVariant: 'dua-notes',
    aspectRatio: 2.5,
    mobileAspectRatio: 0.9,
    background: solid(BG),
    elements: [
      text('w05-dua-title', 'Dua & Notes', [28, 5, 44, 9], headingStyle, {
        mobile: { x: 15, y: 4.5, w: 70, h: 8 },
      }),
      text(
        'w05-dua-request',
        'Please keep the couple in your duas. May Allah bless their union with love, mercy and peace.',
        [15, 18, 70, 30],
        {
          fontFamily: 'Cormorant Garamond',
          fontSize: 20,
          fontWeight: 400,
          fontStyle: 'italic',
          color: TEXT,
          textAlign: 'center',
          lineHeight: 1.8,
        },
        {
          slot: 'dua.message',
          key: 'dua.message',
          animDelay: 100,
          mobile: { x: 5, y: 17, w: 90, h: 32 },
        },
      ),
      divider('w05-dua-rule', [35, 52, 30, 1], {
        color: PRIMARY,
        opacity: 0.4,
        mobile: { x: 25, y: 52, w: 50, h: 1 },
      }),
      text(
        'w05-dua-halal',
        '🍽 Halal catering will be provided',
        [20, 56, 60, 7],
        {
          fontFamily: 'Jost',
          fontSize: 13,
          fontWeight: 400,
          color: SECONDARY,
          textAlign: 'center',
          letterSpacing: 0.05,
        },
        { animDelay: 200, mobile: { x: 5, y: 56, w: 90, h: 7 } },
      ),
      text(
        'w05-dua-contact',
        'For inquiries: +91 98765 43210',
        [25, 68, 50, 6],
        {
          fontFamily: 'Jost',
          fontSize: 13,
          fontWeight: 400,
          color: MUTED,
          textAlign: 'center',
        },
        { animDelay: 250, mobile: { x: 5, y: 67, w: 90, h: 6 } },
      ),
    ],
  };

  // ── RSVP ───────────────────────────────────────────────────────────────────
  const rsvp: Section = {
    id: 'w05-rsvp',
    type: 'rsvp',
    visible: true,
    locked: false,
    layoutVariant: 'centred-form',
    aspectRatio: 3.0,
    mobileAspectRatio: 1.2,
    background: solid(SURFACE),
    elements: [
      text(
        'w05-rsvp-title',
        'Join us for the Nikah',
        [15, 12, 70, 20],
        {
          fontFamily: 'Cormorant Garamond',
          fontSize: 36,
          fontWeight: 600,
          fontStyle: 'italic',
          color: PRIMARY,
          textAlign: 'center',
        },
        { mobile: { x: 5, y: 10, w: 90, h: 22 } },
      ),
      text(
        'w05-rsvp-deadline',
        `Please respond by ${longDate(rsvpBy)}`,
        [20, 38, 60, 10],
        {
          fontFamily: 'Jost',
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
      button('w05-rsvp-btn', 'RSVP Now', 'rsvp', [39, 58, 22, 15], {
        color: PRIMARY,
        animDelay: 200,
        mobile: { x: 25, y: 56, w: 50, h: 15 },
      }),
    ],
  };

  // ── FOOTER ─────────────────────────────────────────────────────────────────
  const footer: Section = {
    id: 'w05-footer',
    type: 'footer',
    visible: true,
    locked: true,
    layoutVariant: 'centred-thanks',
    aspectRatio: 4.0,
    mobileAspectRatio: 2.0,
    background: solid(BG),
    elements: [
      text(
        'w05-footer-message',
        'With blessings, Zayd & Amina',
        [15, 18, 70, 28],
        {
          fontFamily: 'Cormorant Garamond',
          fontSize: 34,
          fontWeight: 400,
          fontStyle: 'italic',
          color: TEXT,
          textAlign: 'center',
        },
        { mobile: { x: 5, y: 14, w: 90, h: 32 } },
      ),
      text(
        'w05-footer-hashtag',
        `#ZaydAndAmina${year}`,
        [25, 52, 50, 10],
        {
          fontFamily: 'Jost',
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
        'w05-footer-watermark',
        "Made with Let's Celebrate",
        [30, 78, 40, 8],
        {
          fontFamily: 'Jost',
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
      templateId: 'wedding-05',
      templateNo: 5,
      title: 'Zayd & Amina — Arabesque Aurora Nikah',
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
        heading: { family: 'Cormorant Garamond', weight: 600 },
        body: { family: 'Jost', weight: 400 },
        script: { family: 'Amiri', weight: 400 },
      },
      baseFontScale: 1,
      radius: 0,
      backgroundPattern: { type: 'lattice', opacity: 0.1 },
    },
    sections: [hero, verse, couple, nikahDetails, schedule, venue, dua, rsvp, footer],
    eventData: {
      hosts: [
        { name: 'Zayd Hassan', role: 'Groom' },
        { name: 'Amina Ahmed', role: 'Bride' },
      ],
      date: isoDate(wedding),
      time: '11:00',
      timezone: 'Asia/Kolkata',
      venue: {
        name: 'Al-Noor Grand Banquets',
        address: '12 Crescent Avenue, Lucknow, Uttar Pradesh 226001',
        lat: 26.8467,
        lng: 80.9462,
        mapUrl: 'https://maps.google.com/?q=Lucknow+Uttar+Pradesh',
      },
      schedule: events.map((ev) => ({
        id: `w05-sch-${ev.key}`,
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
      ogTitle: 'Zayd & Amina — Nikah Invitation',
      ogDescription: `Join us for the Nikah of Zayd Hassan and Amina Ahmed on ${weddingLong} in Lucknow.`,
    },
    privacy: {
      noIndex: false,
    },
  };
}
