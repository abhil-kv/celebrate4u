/**
 * wedding-10 "Anand Karaj Glow" — default metadata factory
 *
 * Sikh wedding template. Warm white + kesari saffron, fine-line geometry, serene & reverent.
 * Ik Onkar: small, static, soft glow only. Shabad block: NO animation at all.
 * No letter animation on Gurmukhi — animate by word or fade as whole.
 *
 * Section order:
 *   Hero > Welcome (hostMessage) > Shabad (story) > Couple > Anand Karaj & Events (schedule) >
 *   Venue > Etiquette (familyList) > Gallery (hidden by default) > RSVP > Footer (10 sections)
 */

import type { InvitationMetadata, Section, TextStyle } from '@lets-celebrate/shared';
import { text, image, button, divider, icon, metaSkeleton } from '../../_shared/factory';

// ── Palette ─────────────────────────────────────────────────────────────────
const BG = '#FFFDF8'; // warm white
const SURFACE = '#FFF8F0'; // soft surface
const PRIMARY = '#A8500A'; // kesari saffron
const SECONDARY = '#FFD9A0'; // soft saffron
const ACCENT = '#1E3A8A'; // navy blue accent
const TEXT = '#2A2623';
const MUTED = '#5F564C';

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
  fontFamily: 'Libre Caslon Display',
  fontSize: 22,
  fontWeight: 400,
  color: PRIMARY,
  textAlign: 'center',
};
const bodyStyle: TextStyle = {
  fontFamily: 'Jost',
  fontSize: 15,
  fontWeight: 300,
  color: TEXT,
  textAlign: 'center',
  lineHeight: 1.8,
};
const labelStyle: TextStyle = {
  fontFamily: 'Jost',
  fontSize: 11,
  fontWeight: 400,
  letterSpacing: 0.18,
  color: MUTED,
  textAlign: 'center',
  textTransform: 'uppercase',
};
const timelineTitle: TextStyle = {
  fontFamily: 'Libre Caslon Display',
  fontSize: 20,
  fontWeight: 400,
  color: PRIMARY,
  textAlign: 'left',
};
const timelineDetail: TextStyle = {
  fontFamily: 'Jost',
  fontSize: 14,
  fontWeight: 300,
  color: TEXT,
  textAlign: 'left',
  lineHeight: 1.6,
};

export function createDefaultMetadata(draftId: string): InvitationMetadata {
  const wedding = addDays(new Date(), LEAD_DAYS);
  const day = (offset: number) => addDays(wedding, offset);
  const weddingLong = longDate(wedding);
  const year = wedding.getUTCFullYear();
  const rsvpBy = day(-14);

  const events = [
    {
      key: 'milni',
      title: 'Milni',
      date: day(0),
      time: '8:30 AM',
      location: 'Gurdwara Entrance, Patiala',
    },
    {
      key: 'anand-karaj',
      title: 'Anand Karaj',
      date: day(0),
      time: '9:00 AM',
      location: 'Darbar Sahib Hall, Gurdwara',
    },
    {
      key: 'langar',
      title: 'Langar',
      date: day(0),
      time: '11:30 AM',
      location: 'Langar Hall, Gurdwara',
    },
    {
      key: 'reception',
      title: 'Reception',
      date: day(0),
      time: '7:00 PM',
      location: 'The Grand, Patiala',
    },
  ];

  // ── HERO ───────────────────────────────────────────────────────────────────
  const hero: Section = {
    id: 'w10-hero',
    type: 'hero',
    visible: true,
    locked: true,
    layoutVariant: 'lotus-geometry',
    aspectRatio: 1.0,
    mobileAspectRatio: 0.6,
    background: solid(BG),
    elements: [
      // Ik Onkar — small, static, soft glow only. Never bounces, spins or flickers.
      icon('w10-hero-ik-onkar', 'ik-onkar', [47, 3, 6, 6], {
        slot: 'hero.ik-onkar',
        color: PRIMARY,
        opacity: 0.75,
        locked: true,
        animDelay: 0,
        mobile: { x: 45, y: 2.5, w: 10, h: 5.5 },
      }),
      // Fine-line lotus geometry — drawn in over ~4 s, then fully still
      image('w10-hero-couple', '/samples/wedding/couple-portrait.jpg', [40, 22, 20, 24], {
        slot: 'hero.couple',
        alt: 'Gurpreet and Amrit',
        shape: 'capsule',
        naturalW: 800,
        naturalH: 800,
        focalY: 0.3,
        animDelay: 400,
        mobile: { x: 35, y: 20, w: 30, h: 26 },
      }),
      text(
        'w10-hero-groom-name',
        'Gurpreet',
        [8, 54, 38, 10],
        {
          fontFamily: 'Libre Caslon Display',
          fontSize: 44,
          fontWeight: 400,
          color: TEXT,
          textAlign: 'right',
        },
        {
          slot: 'hero.groomName',
          key: 'hero.groomName',
          z: 2,
          animDelay: 500,
          mobile: { x: 2, y: 52, w: 44, h: 9 },
        },
      ),
      text(
        'w10-hero-and',
        '&',
        [45, 55.5, 10, 7],
        {
          fontFamily: 'Libre Caslon Display',
          fontSize: 30,
          fontWeight: 400,
          fontStyle: 'italic',
          color: PRIMARY,
          textAlign: 'center',
        },
        { z: 2, animDelay: 550, locked: true, mobile: { x: 43, y: 54, w: 14, h: 6 } },
      ),
      text(
        'w10-hero-bride-name',
        'Amrit',
        [54, 54, 38, 10],
        {
          fontFamily: 'Libre Caslon Display',
          fontSize: 44,
          fontWeight: 400,
          color: TEXT,
          textAlign: 'left',
        },
        {
          slot: 'hero.brideName',
          key: 'hero.brideName',
          z: 2,
          animDelay: 500,
          mobile: { x: 54, y: 52, w: 44, h: 9 },
        },
      ),
      // Gurmukhi mirror line — fade, no letter animation
      text(
        'w10-hero-gurmukhi',
        'ਗੁਰਪ੍ਰੀਤ ਅਤੇ ਅੰਮ੍ਰਿਤ',
        [20, 66, 60, 5],
        {
          fontFamily: 'Noto Sans Gurmukhi',
          fontSize: 16,
          fontWeight: 400,
          color: MUTED,
          textAlign: 'center',
        },
        {
          animDelay: 600,
          mobile: { x: 5, y: 63, w: 90, h: 4.5 },
        },
      ),
      text('w10-hero-ceremony-label', 'Anand Karaj', [36, 73, 28, 4], labelStyle, {
        animDelay: 650,
        mobile: { x: 30, y: 70, w: 40, h: 4 },
      }),
      text(
        'w10-hero-date',
        `${weddingLong}`,
        [20, 78, 60, 5],
        {
          fontFamily: 'Jost',
          fontSize: 15,
          fontWeight: 300,
          letterSpacing: 0.06,
          color: MUTED,
          textAlign: 'center',
        },
        {
          slot: 'hero.date',
          key: 'hero.date',
          z: 2,
          animDelay: 700,
          mobile: { x: 5, y: 75, w: 90, h: 4.5 },
        },
      ),
      text(
        'w10-hero-venue-name',
        'Gurdwara Sri Dukh Niwaran Sahib, Patiala',
        [15, 84, 70, 5],
        {
          fontFamily: 'Jost',
          fontSize: 13,
          fontWeight: 300,
          color: MUTED,
          textAlign: 'center',
        },
        {
          slot: 'hero.venueName',
          key: 'hero.venueName',
          z: 2,
          animDelay: 750,
          mobile: { x: 5, y: 81, w: 90, h: 4.5 },
        },
      ),
    ],
  };

  // ── WELCOME (hostMessage) ──────────────────────────────────────────────────
  const welcome: Section = {
    id: 'w10-welcome',
    type: 'hostMessage',
    visible: true,
    locked: false,
    layoutVariant: 'welcome-centred',
    aspectRatio: 2.4,
    mobileAspectRatio: 0.9,
    background: solid(SURFACE),
    elements: [
      text(
        'w10-welcome-title',
        'By the grace of Waheguru',
        [18, 8, 64, 10],
        {
          ...headingStyle,
          fontSize: 24,
          fontStyle: 'italic',
        },
        { mobile: { x: 5, y: 7, w: 90, h: 10 } },
      ),
      divider('w10-welcome-rule', [40, 22, 20, 1], {
        color: PRIMARY,
        opacity: 0.45,
        mobile: { x: 35, y: 22, w: 30, h: 1 },
      }),
      text(
        'w10-welcome-message',
        'We joyfully invite you to witness the Anand Karaj of our children.',
        [15, 26, 70, 30],
        {
          fontFamily: 'Libre Caslon Display',
          fontSize: 20,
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
          mobile: { x: 5, y: 26, w: 90, h: 35 },
        },
      ),
      text(
        'w10-welcome-gurmukhi',
        'ਵਾਹਿਗੁਰੂ ਜੀ ਕਾ ਖਾਲਸਾ ਵਾਹਿਗੁਰੂ ਜੀ ਕੀ ਫਤਿਹ',
        [12, 62, 76, 7],
        {
          fontFamily: 'Anek Gurmukhi',
          fontSize: 16,
          fontWeight: 400,
          color: MUTED,
          textAlign: 'center',
        },
        { animDelay: 150, mobile: { x: 5, y: 64, w: 90, h: 7 } },
      ),
    ],
  };

  // ── SHABAD BLOCK (story repurposed) ───────────────────────────────────────
  // IMPORTANT: This section has NO animation. The Shabad text is sacred and
  // must be displayed statically, undisturbed. animType: 'none' on all elements.
  const shabad: Section = {
    id: 'w10-shabad',
    type: 'story',
    visible: true,
    locked: true,
    layoutVariant: 'shabad-block',
    aspectRatio: 1.8,
    mobileAspectRatio: 0.65,
    background: solid(BG),
    elements: [
      text('w10-shabad-label', 'Shabad', [36, 5, 28, 6], labelStyle, {
        animType: 'none',
        mobile: { x: 30, y: 4.5, w: 40, h: 5.5 },
      }),
      text(
        'w10-shabad-gurmukhi',
        'ਸਤਿਗੁਰੁ ਸਾਚਾ ਮਨਿ ਵਸੈ ਸਾਚੀ ਕਾਰ ਕਮਾਇ ॥',
        [10, 14, 80, 14],
        {
          fontFamily: 'Anek Gurmukhi',
          fontSize: 22,
          fontWeight: 400,
          color: PRIMARY,
          textAlign: 'center',
          lineHeight: 2.0,
        },
        {
          slot: 'shabad.text',
          key: 'shabad.text',
          locked: true,
          animType: 'none',
          mobile: { x: 5, y: 12, w: 90, h: 18 },
        },
      ),
      text(
        'w10-shabad-transliteration',
        'Satigur saachaa man vasai saachee kaar kamaai.',
        [10, 30, 80, 8],
        {
          fontFamily: 'Jost',
          fontSize: 14,
          fontWeight: 300,
          fontStyle: 'italic',
          color: MUTED,
          textAlign: 'center',
          lineHeight: 1.6,
        },
        {
          slot: 'shabad.transliteration',
          animType: 'none',
          mobile: { x: 5, y: 32, w: 90, h: 8 },
        },
      ),
      text(
        'w10-shabad-translation',
        '"The True Guru dwells within the mind; true deeds are done."',
        [12, 40, 76, 14],
        {
          fontFamily: 'Libre Caslon Display',
          fontSize: 18,
          fontWeight: 400,
          fontStyle: 'italic',
          color: TEXT,
          textAlign: 'center',
          lineHeight: 1.7,
        },
        {
          slot: 'shabad.translation',
          animType: 'none',
          mobile: { x: 5, y: 42, w: 90, h: 16 },
        },
      ),
      text(
        'w10-shabad-note',
        'Please confirm this text with your family or Granthi.',
        [22, 58, 56, 5],
        {
          fontFamily: 'Jost',
          fontSize: 10,
          fontWeight: 300,
          letterSpacing: 0.1,
          color: MUTED,
          textAlign: 'center',
          opacity: 0.65,
        },
        { animType: 'none', mobile: { x: 5, y: 62, w: 90, h: 5 } },
      ),
    ],
  };

  // ── COUPLE ─────────────────────────────────────────────────────────────────
  const couple: Section = {
    id: 'w10-couple',
    type: 'couple',
    visible: true,
    locked: false,
    layoutVariant: 'side-by-side-circle',
    aspectRatio: 2.0,
    mobileAspectRatio: 1.4,
    background: solid(SURFACE),
    elements: [
      image(
        'w10-couple-groom-photo',
        '/samples/wedding/groom-portrait.jpg',
        [18, 14, 25, 50],
        {
          slot: 'couple.groom',
          alt: 'Gurpreet — Groom',
          shape: 'capsule',
          naturalW: 600,
          naturalH: 800,
          focalY: 0.25,
          mobile: { x: 5, y: 14, w: 36, h: 50 },
        },
      ),
      text(
        'w10-couple-groom-name',
        'Gurpreet Singh',
        [13, 68, 35, 9],
        {
          fontFamily: 'Libre Caslon Display',
          fontSize: 20,
          fontWeight: 400,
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
        'w10-couple-and',
        '&',
        [43, 32, 14, 14],
        {
          fontFamily: 'Libre Caslon Display',
          fontSize: 48,
          fontWeight: 400,
          fontStyle: 'italic',
          color: SECONDARY,
          textAlign: 'center',
        },
        { z: 2, animDelay: 200, locked: true, mobile: { x: 41, y: 28, w: 18, h: 18 } },
      ),
      image(
        'w10-couple-bride-photo',
        '/samples/wedding/bride-portrait.jpg',
        [57, 14, 25, 50],
        {
          slot: 'couple.bride',
          alt: 'Amrit — Bride',
          shape: 'capsule',
          naturalW: 600,
          naturalH: 800,
          focalY: 0.2,
          mobile: { x: 59, y: 14, w: 36, h: 50 },
        },
      ),
      text(
        'w10-couple-bride-name',
        'Amrit Kaur',
        [52, 68, 35, 9],
        {
          fontFamily: 'Libre Caslon Display',
          fontSize: 20,
          fontWeight: 400,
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

  // ── ANAND KARAJ & EVENTS (schedule) ───────────────────────────────────────
  const schedule: Section = {
    id: 'w10-schedule',
    type: 'schedule',
    visible: true,
    locked: false,
    layoutVariant: 'glass-timeline',
    aspectRatio: 1.6,
    mobileAspectRatio: 0.52,
    background: solid(BG),
    elements: [
      text('w10-sch-title', 'The Day', [32, 3, 36, 8], headingStyle, {
        mobile: { x: 20, y: 3, w: 60, h: 7.5 },
      }),
      ...events.flatMap((ev, i) => {
        const dy = 14 + i * 20;
        const my = 13 + i * 20;
        return [
          text(`w10-sch-${ev.key}-title`, ev.title, [22, dy, 60, 5], timelineTitle, {
            slot: `schedule.title.${i + 1}`,
            animDelay: 80 + i * 50,
            mobile: { x: 15, y: my, w: 72, h: 4.5 },
          }),
          text(
            `w10-sch-${ev.key}-detail`,
            `${shortDate(ev.date)} · ${ev.time}\n${ev.location}`,
            [22, dy + 6, 60, 12],
            timelineDetail,
            {
              slot: `schedule.detail.${i + 1}`,
              animDelay: 110 + i * 50,
              mobile: { x: 15, y: my + 5.5, w: 72, h: 12 },
            },
          ),
          divider(`w10-sch-${ev.key}-rule`, [18, dy + 19, 64, 0.5], {
            color: SECONDARY,
            opacity: 0.4,
            mobile: { x: 10, y: my + 18.5, w: 80, h: 0.5 },
          }),
        ];
      }),
    ],
  };

  // ── VENUE ──────────────────────────────────────────────────────────────────
  const venue: Section = {
    id: 'w10-venue',
    type: 'venue',
    visible: true,
    locked: false,
    layoutVariant: 'address-map-button',
    aspectRatio: 2.4,
    mobileAspectRatio: 1.0,
    background: solid(SURFACE),
    elements: [
      text('w10-venue-title', 'Gurdwara', [30, 8, 40, 11], headingStyle, {
        mobile: { x: 20, y: 8, w: 60, h: 10 },
      }),
      divider('w10-venue-rule', [40, 22, 20, 1], {
        color: PRIMARY,
        opacity: 0.4,
        mobile: { x: 35, y: 20, w: 30, h: 1 },
      }),
      text(
        'w10-venue-name',
        'Gurdwara Sri Dukh Niwaran Sahib',
        [10, 26, 80, 10],
        {
          fontFamily: 'Libre Caslon Display',
          fontSize: 22,
          fontWeight: 400,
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
        'w10-venue-address',
        'Lehal Road, Patiala,\nPunjab 147001',
        [20, 38, 60, 20],
        {
          fontFamily: 'Jost',
          fontSize: 15,
          fontWeight: 300,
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
      button('w10-venue-map-btn', 'Open in Maps', 'map', [39, 66, 22, 14], {
        color: PRIMARY,
        animDelay: 200,
        mobile: { x: 20, y: 63, w: 60, h: 14 },
      }),
    ],
  };

  // ── ETIQUETTE (familyList) ─────────────────────────────────────────────────
  const etiquette: Section = {
    id: 'w10-etiquette',
    type: 'familyList',
    visible: true,
    locked: false,
    layoutVariant: 'gurdwara-info',
    aspectRatio: 2.2,
    mobileAspectRatio: 0.8,
    background: solid(BG),
    elements: [
      text('w10-etq-title', 'Gurdwara Etiquette', [20, 5, 60, 8], headingStyle, {
        mobile: { x: 10, y: 4.5, w: 80, h: 7.5 },
      }),
      ...[
        { icon: '🧣', note: 'Please cover your head before entering the Gurdwara.' },
        { icon: '👟', note: 'Remove shoes before entering; shoe stands are available.' },
        { icon: '🚫', note: 'No alcohol or tobacco on Gurdwara premises.' },
        {
          icon: '🍲',
          note: 'Langar (community meal) will be served — all are warmly welcome.',
        },
        { icon: '👶', note: 'Children are welcome and cherished.' },
      ].map((item, i) => {
        const dy = 16 + i * 13;
        const my = 16 + i * 14;
        return text(
          `w10-etq-note-${i + 1}`,
          `${item.icon}  ${item.note}`,
          [10, dy, 80, 10],
          {
            fontFamily: 'Jost',
            fontSize: 14,
            fontWeight: 300,
            color: TEXT,
            textAlign: 'left',
            lineHeight: 1.6,
          },
          {
            slot: `etiquette.note.${i + 1}`,
            animDelay: 60 + i * 50,
            mobile: { x: 5, y: my, w: 90, h: 10 },
          },
        );
      }),
    ],
  };

  // ── RSVP ───────────────────────────────────────────────────────────────────
  const rsvp: Section = {
    id: 'w10-rsvp',
    type: 'rsvp',
    visible: true,
    locked: false,
    layoutVariant: 'centred-form',
    aspectRatio: 3.0,
    mobileAspectRatio: 1.2,
    background: solid(SURFACE),
    elements: [
      text(
        'w10-rsvp-title',
        'Bless us with your presence',
        [12, 12, 76, 20],
        {
          fontFamily: 'Libre Caslon Display',
          fontSize: 34,
          fontWeight: 400,
          fontStyle: 'italic',
          color: PRIMARY,
          textAlign: 'center',
        },
        { mobile: { x: 5, y: 10, w: 90, h: 22 } },
      ),
      text(
        'w10-rsvp-deadline',
        `Please respond by ${longDate(rsvpBy)}`,
        [20, 38, 60, 10],
        {
          fontFamily: 'Jost',
          fontSize: 14,
          fontWeight: 300,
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
      button('w10-rsvp-btn', 'RSVP Now', 'rsvp', [39, 58, 22, 15], {
        color: PRIMARY,
        animDelay: 200,
        mobile: { x: 25, y: 56, w: 50, h: 15 },
      }),
    ],
  };

  // ── FOOTER ─────────────────────────────────────────────────────────────────
  const footer: Section = {
    id: 'w10-footer',
    type: 'footer',
    visible: true,
    locked: true,
    layoutVariant: 'centred-thanks',
    aspectRatio: 4.0,
    mobileAspectRatio: 2.0,
    background: solid(BG),
    elements: [
      text(
        'w10-footer-message',
        'With love, Gurpreet & Amrit',
        [15, 18, 70, 28],
        {
          fontFamily: 'Libre Caslon Display',
          fontSize: 34,
          fontWeight: 400,
          fontStyle: 'italic',
          color: TEXT,
          textAlign: 'center',
        },
        { mobile: { x: 5, y: 14, w: 90, h: 32 } },
      ),
      text(
        'w10-footer-hashtag',
        `#GurpreetAmrit${year}`,
        [25, 52, 50, 10],
        {
          fontFamily: 'Jost',
          fontSize: 13,
          fontWeight: 300,
          letterSpacing: 0.1,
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
        'w10-footer-watermark',
        "Made with Let's Celebrate",
        [30, 78, 40, 8],
        {
          fontFamily: 'Jost',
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
      templateId: 'wedding-10',
      templateNo: 10,
      title: 'Gurpreet & Amrit — Anand Karaj Glow',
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
        heading: { family: 'Libre Caslon Display', weight: 400 },
        body: { family: 'Jost', weight: 300 },
        script: { family: 'Anek Gurmukhi', weight: 400 },
      },
      baseFontScale: 1,
      radius: 0,
      backgroundPattern: { type: 'none', opacity: 0 },
    },
    sections: [hero, welcome, shabad, couple, schedule, venue, etiquette, rsvp, footer],
    eventData: {
      hosts: [
        { name: 'Gurpreet Singh', role: 'Groom' },
        { name: 'Amrit Kaur', role: 'Bride' },
      ],
      date: isoDate(wedding),
      time: '09:00',
      timezone: 'Asia/Kolkata',
      venue: {
        name: 'Gurdwara Sri Dukh Niwaran Sahib',
        address: 'Lehal Road, Patiala, Punjab 147001',
        lat: 30.3398,
        lng: 76.3869,
        mapUrl: 'https://maps.google.com/?q=Patiala+Punjab',
      },
      schedule: events.map((ev) => ({
        id: `w10-sch-${ev.key}`,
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
      ogTitle: 'Gurpreet & Amrit — Anand Karaj Invitation',
      ogDescription: `Join us for the Anand Karaj of Gurpreet Singh and Amrit Kaur on ${weddingLong} in Patiala.`,
    },
    privacy: {
      noIndex: false,
    },
  };
}
