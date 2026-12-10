/**
 * wedding-04 "Cosmic Saptapadi" — default metadata factory
 *
 * Hindu wedding template. Deep space palette, seven-steps constellation, merging orbs hero.
 *
 * Section order:
 *   Hero > Our Story (story) > The Seven Steps (hostMessage) > Functions (schedule) >
 *   Gallery > Venue > RSVP > Footer (8 sections)
 */

import type { InvitationMetadata, Section, TextStyle } from '@lets-celebrate/shared';
import { text, image, button, divider, metaSkeleton } from '../../_shared/factory';

// ── Palette ─────────────────────────────────────────────────────────────────
const BG = '#0D0720'; // deep space
const SURFACE = '#1B1040'; // nebula surface
const PRIMARY = '#FFD369'; // star gold
const SECONDARY = '#FF7AB6'; // nebula pink
const ACCENT = '#7C5CFF'; // violet
const HIGHLIGHT = '#5CE1E6'; // cyan highlight
const TEXT = '#F6F2FF';
const MUTED = '#9C98C4';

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

// ── Shared styles ──────────────────────────────────────────────────────────
const scheduleTitle: TextStyle = {
  fontFamily: 'Space Grotesk',
  fontSize: 14,
  fontWeight: 500,
  color: PRIMARY,
  textAlign: 'center',
  letterSpacing: 0.12,
  textTransform: 'uppercase',
};
const scheduleDetail: TextStyle = {
  fontFamily: 'DM Sans',
  fontSize: 15,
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
      key: 'mehendi',
      title: 'Mehendi',
      date: day(-1),
      time: '4:00 PM',
      location: 'Garden Pavilion, Mumbai',
    },
    {
      key: 'sangeet',
      title: 'Sangeet',
      date: day(-1),
      time: '7:30 PM',
      location: 'Skyline Banquets, Mumbai',
    },
    {
      key: 'saptapadi',
      title: 'Saptapadi / Phere',
      date: day(0),
      time: '10:00 AM',
      location: 'Sacred Mandap, Taj Palace',
    },
    {
      key: 'reception',
      title: 'Reception',
      date: day(0),
      time: '7:00 PM',
      location: 'Grand Hall, Taj Palace',
    },
  ];

  // Seven Saptapadi steps
  const saptapadiSteps = [
    {
      num: 1,
      title: 'Nourishment',
      meaning: 'May we always nourish each other with love and abundance.',
      hindi: 'अन्न और पोषण की कामना',
    },
    {
      num: 2,
      title: 'Strength',
      meaning: 'May we build strength and walk through life together.',
      hindi: 'शक्ति और साहस की कामना',
    },
    {
      num: 3,
      title: 'Prosperity',
      meaning: 'May we grow in wealth, wisdom and purpose.',
      hindi: 'समृद्धि और ऐश्वर्य की कामना',
    },
    {
      num: 4,
      title: 'Happiness',
      meaning: 'May our home be filled with joy and laughter.',
      hindi: 'सुख और आनंद की कामना',
    },
    {
      num: 5,
      title: 'Family',
      meaning: 'May our family grow and flourish.',
      hindi: 'सन्तान और परिवार की कामना',
    },
    {
      num: 6,
      title: 'Health',
      meaning: 'May we live long, healthy and fulfilled lives.',
      hindi: 'स्वास्थ्य और दीर्घायु की कामना',
    },
    {
      num: 7,
      title: 'Companionship',
      meaning: 'May we be true companions, in every step of this journey.',
      hindi: 'मित्रता और सहयात्रा की कामना',
    },
  ];

  // ── HERO ───────────────────────────────────────────────────────────────────
  const hero: Section = {
    id: 'w04-hero',
    type: 'hero',
    visible: true,
    locked: true,
    layoutVariant: 'cosmos-orbs',
    aspectRatio: 1.0,
    mobileAspectRatio: 0.6,
    background: solid(BG),
    elements: [
      image('w04-hero-couple', '/samples/wedding/couple-portrait.jpg', [38, 28, 24, 24], {
        slot: 'hero.couple',
        alt: 'Arjun and Priya',
        shape: 'circle',
        naturalW: 800,
        naturalH: 800,
        focalY: 0.3,
        animDelay: 400,
        mobile: { x: 33, y: 24, w: 34, h: 28 },
      }),
      text(
        'w04-hero-tagline',
        'Seven steps. One forever.',
        [20, 8, 60, 6],
        {
          fontFamily: 'Space Grotesk',
          fontSize: 13,
          fontWeight: 500,
          letterSpacing: 0.18,
          color: MUTED,
          textAlign: 'center',
          textTransform: 'uppercase',
        },
        {
          animDelay: 200,
          mobile: { x: 5, y: 7, w: 90, h: 5 },
        },
      ),
      text(
        'w04-hero-groom-name',
        'Arjun',
        [8, 58, 36, 12],
        {
          fontFamily: 'Playfair Display',
          fontSize: 50,
          fontWeight: 600,
          fontStyle: 'italic',
          color: TEXT,
          textAlign: 'right',
        },
        {
          slot: 'hero.groomName',
          key: 'hero.groomName',
          z: 2,
          animDelay: 500,
          mobile: { x: 2, y: 57, w: 44, h: 9 },
        },
      ),
      text(
        'w04-hero-connector',
        '✦',
        [46, 60, 8, 8],
        {
          fontFamily: 'DM Sans',
          fontSize: 24,
          fontWeight: 400,
          color: PRIMARY,
          textAlign: 'center',
        },
        { z: 2, animDelay: 550, locked: true, mobile: { x: 43, y: 59, w: 14, h: 7 } },
      ),
      text(
        'w04-hero-bride-name',
        'Priya',
        [56, 58, 36, 12],
        {
          fontFamily: 'Playfair Display',
          fontSize: 50,
          fontWeight: 600,
          fontStyle: 'italic',
          color: TEXT,
          textAlign: 'left',
        },
        {
          slot: 'hero.brideName',
          key: 'hero.brideName',
          z: 2,
          animDelay: 500,
          mobile: { x: 54, y: 57, w: 44, h: 9 },
        },
      ),
      text(
        'w04-hero-date',
        `${weddingLong} · Mumbai`,
        [20, 74, 60, 5],
        {
          fontFamily: 'DM Sans',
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
          mobile: { x: 5, y: 70, w: 90, h: 4.5 },
        },
      ),
      text(
        'w04-hero-cue',
        'Begin the journey ↓',
        [35, 83, 30, 5],
        {
          fontFamily: 'Space Grotesk',
          fontSize: 12,
          fontWeight: 400,
          letterSpacing: 0.14,
          color: ACCENT,
          textAlign: 'center',
          textTransform: 'uppercase',
        },
        { animDelay: 800, mobile: { x: 20, y: 80, w: 60, h: 5 } },
      ),
    ],
  };

  // ── OUR STORY ──────────────────────────────────────────────────────────────
  const story: Section = {
    id: 'w04-story',
    type: 'story',
    visible: true,
    locked: false,
    layoutVariant: 'three-chapters',
    aspectRatio: 1.8,
    mobileAspectRatio: 0.6,
    background: solid(SURFACE),
    elements: [
      text(
        'w04-story-title',
        'Our Story',
        [30, 4, 40, 8],
        {
          fontFamily: 'Playfair Display',
          fontSize: 36,
          fontWeight: 600,
          fontStyle: 'italic',
          color: PRIMARY,
          textAlign: 'center',
        },
        { mobile: { x: 15, y: 3, w: 70, h: 7 } },
      ),
      text(
        'w04-story-ch1-title',
        'How We Met',
        [6, 16, 26, 5],
        {
          fontFamily: 'Space Grotesk',
          fontSize: 13,
          fontWeight: 500,
          letterSpacing: 0.12,
          color: SECONDARY,
          textAlign: 'left',
          textTransform: 'uppercase',
        },
        { animDelay: 100, mobile: { x: 5, y: 16, w: 90, h: 5 } },
      ),
      text(
        'w04-story-ch1-text',
        'A chance meeting turned into a friendship, and a friendship turned into forever.',
        [6, 22, 26, 30],
        {
          fontFamily: 'DM Sans',
          fontSize: 15,
          fontWeight: 400,
          color: TEXT,
          textAlign: 'left',
          lineHeight: 1.7,
        },
        {
          slot: 'story.chapter1',
          key: 'story.chapter1',
          animDelay: 150,
          mobile: { x: 5, y: 23, w: 90, h: 28 },
        },
      ),
      image('w04-story-img1', '/samples/wedding/story-1.jpg', [34, 14, 30, 40], {
        slot: 'story.photo1',
        alt: 'Story photo 1',
        shape: 'circle',
        naturalW: 800,
        naturalH: 600,
        animDelay: 100,
        mobile: { x: 5, y: 54, w: 90, h: 30 },
      }),
      text(
        'w04-story-ch2-title',
        'The Proposal',
        [67, 16, 26, 5],
        {
          fontFamily: 'Space Grotesk',
          fontSize: 13,
          fontWeight: 500,
          letterSpacing: 0.12,
          color: HIGHLIGHT,
          textAlign: 'left',
          textTransform: 'uppercase',
        },
        { animDelay: 200, mobile: { x: 5, y: 88, w: 90, h: 5 } },
      ),
      text(
        'w04-story-ch2-text',
        'Under a sky full of stars, a question was asked — and the answer changed everything.',
        [67, 22, 26, 30],
        {
          fontFamily: 'DM Sans',
          fontSize: 15,
          fontWeight: 400,
          color: TEXT,
          textAlign: 'left',
          lineHeight: 1.7,
        },
        {
          slot: 'story.chapter2',
          key: 'story.chapter2',
          animDelay: 250,
          mobile: { x: 5, y: 95, w: 90, h: 28 },
        },
      ),
    ],
  };

  // ── THE SEVEN STEPS (hostMessage repurposed) ───────────────────────────────
  const sevenSteps: Section = {
    id: 'w04-sevensteps',
    type: 'hostMessage',
    visible: true,
    locked: false,
    layoutVariant: 'seven-steps',
    aspectRatio: 1.4,
    mobileAspectRatio: 0.4,
    background: solid(BG),
    elements: [
      text(
        'w04-steps-title',
        'The Seven Steps',
        [25, 3, 50, 7],
        {
          fontFamily: 'Playfair Display',
          fontSize: 34,
          fontWeight: 600,
          fontStyle: 'italic',
          color: PRIMARY,
          textAlign: 'center',
        },
        { mobile: { x: 10, y: 2.5, w: 80, h: 6 } },
      ),
      text(
        'w04-steps-subtitle',
        'Walk the seven steps with us as we begin our journey.',
        [20, 11, 60, 5],
        {
          fontFamily: 'DM Sans',
          fontSize: 15,
          fontWeight: 400,
          color: MUTED,
          textAlign: 'center',
          lineHeight: 1.6,
        },
        { animDelay: 100, mobile: { x: 5, y: 9, w: 90, h: 5.5 } },
      ),
      ...saptapadiSteps.flatMap((step, i) => {
        const col = i % 2 === 0 ? 5 : 52;
        const row = Math.floor(i / 2);
        const dy = 18 + row * 22;
        const my = 18 + i * 12;
        return [
          text(
            `w04-step-${step.num}-num`,
            `${step.num}`,
            [col, dy, 5, 8],
            {
              fontFamily: 'Space Grotesk',
              fontSize: 22,
              fontWeight: 700,
              color: ACCENT,
              textAlign: 'center',
            },
            { animDelay: 100 + i * 60, mobile: { x: 3, y: my, w: 8, h: 6 } },
          ),
          text(
            `w04-step-${step.num}-title`,
            step.title,
            [col + 7, dy, 38, 5],
            {
              fontFamily: 'Space Grotesk',
              fontSize: 15,
              fontWeight: 600,
              color: PRIMARY,
              textAlign: 'left',
            },
            { animDelay: 120 + i * 60, mobile: { x: 14, y: my, w: 82, h: 4.5 } },
          ),
          text(
            `w04-step-${step.num}-meaning`,
            step.meaning,
            [col + 7, dy + 6, 38, 14],
            {
              fontFamily: 'DM Sans',
              fontSize: 13,
              fontWeight: 400,
              color: TEXT,
              textAlign: 'left',
              lineHeight: 1.6,
            },
            {
              slot: `step.meaning.${step.num}`,
              key: `step.meaning.${step.num}`,
              animDelay: 140 + i * 60,
              mobile: { x: 14, y: my + 5, w: 82, h: 6 },
            },
          ),
        ];
      }),
    ],
  };

  // ── SCHEDULE ───────────────────────────────────────────────────────────────
  const schedule: Section = {
    id: 'w04-schedule',
    type: 'schedule',
    visible: true,
    locked: false,
    layoutVariant: 'planet-carousel',
    aspectRatio: 2.0,
    mobileAspectRatio: 0.7,
    background: solid(SURFACE),
    elements: [
      text(
        'w04-schedule-title',
        'Celebrations',
        [30, 4, 40, 8],
        {
          fontFamily: 'Playfair Display',
          fontSize: 32,
          fontWeight: 600,
          fontStyle: 'italic',
          color: PRIMARY,
          textAlign: 'center',
        },
        { mobile: { x: 15, y: 3.5, w: 70, h: 7 } },
      ),
      ...events.flatMap((ev, i) => {
        const x = 5 + i * 24;
        const my = 16 + i * 20;
        return [
          text(`w04-sch-${ev.key}-title`, ev.title, [x, 16, 22, 6], scheduleTitle, {
            slot: `schedule.title.${i + 1}`,
            animDelay: 100 + i * 60,
            mobile: { x: 10, y: my, w: 80, h: 5 },
          }),
          text(
            `w04-sch-${ev.key}-detail`,
            `${shortDate(ev.date)} · ${ev.time}\n${ev.location}`,
            [x, 24, 22, 20],
            scheduleDetail,
            {
              slot: `schedule.detail.${i + 1}`,
              animDelay: 120 + i * 60,
              mobile: { x: 10, y: my + 6, w: 80, h: 12 },
            },
          ),
        ];
      }),
    ],
  };

  // ── GALLERY ────────────────────────────────────────────────────────────────
  const gallery: Section = {
    id: 'w04-gallery',
    type: 'gallery',
    visible: true,
    locked: false,
    layoutVariant: 'masonry-glass',
    aspectRatio: 1.2,
    mobileAspectRatio: 0.55,
    background: solid(BG),
    elements: [
      text(
        'w04-gallery-title',
        'Our Universe',
        [28, 3, 44, 8],
        {
          fontFamily: 'Playfair Display',
          fontSize: 38,
          fontWeight: 600,
          fontStyle: 'italic',
          color: PRIMARY,
          textAlign: 'center',
        },
        { mobile: { x: 15, y: 3, w: 70, h: 7 } },
      ),
      ...Array.from({ length: 6 }, (_, i) => {
        const positions: [number, number, number, number][] = [
          [5, 14, 28, 38],
          [35, 14, 28, 24],
          [65, 14, 28, 24],
          [35, 40, 28, 24],
          [65, 40, 28, 24],
          [5, 55, 28, 36],
        ];
        const mobilePos: [number, number, number, number][] = [
          [4, 13, 44, 26],
          [52, 13, 44, 26],
          [4, 42, 44, 26],
          [52, 42, 44, 26],
          [4, 71, 44, 26],
          [52, 71, 44, 26],
        ];
        return image(
          `w04-gallery-img-${i + 1}`,
          `/samples/wedding/gallery-${i + 1}.jpg`,
          positions[i],
          {
            slot: `gallery.${i + 1}`,
            alt: `Wedding photo ${i + 1}`,
            shape: 'circle',
            naturalW: 800,
            naturalH: 600,
            focalY: 0.4,
            animDelay: i * 80,
            mobile: {
              x: mobilePos[i][0],
              y: mobilePos[i][1],
              w: mobilePos[i][2],
              h: mobilePos[i][3],
            },
          },
        );
      }),
    ],
  };

  // ── VENUE ──────────────────────────────────────────────────────────────────
  const venue: Section = {
    id: 'w04-venue',
    type: 'venue',
    visible: true,
    locked: false,
    layoutVariant: 'address-map-button',
    aspectRatio: 2.4,
    mobileAspectRatio: 1.0,
    background: solid(SURFACE),
    elements: [
      text(
        'w04-venue-title',
        'Venue',
        [30, 8, 40, 12],
        {
          fontFamily: 'Space Grotesk',
          fontSize: 13,
          fontWeight: 600,
          color: ACCENT,
          textAlign: 'center',
          letterSpacing: 0.18,
          textTransform: 'uppercase',
        },
        { mobile: { x: 20, y: 8, w: 60, h: 10 } },
      ),
      divider('w04-venue-divider', [40, 23, 20, 1], {
        color: PRIMARY,
        opacity: 0.4,
        mobile: { x: 35, y: 21, w: 30, h: 1 },
      }),
      text(
        'w04-venue-name',
        'Taj Palace, Mumbai',
        [15, 27, 70, 11],
        {
          fontFamily: 'Playfair Display',
          fontSize: 26,
          fontWeight: 600,
          fontStyle: 'italic',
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
        'w04-venue-address',
        'Apollo Bunder, Colaba,\nMumbai, Maharashtra 400001',
        [20, 40, 60, 22],
        {
          fontFamily: 'DM Sans',
          fontSize: 16,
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
      button('w04-venue-map-btn', 'Open in Maps', 'map', [39, 70, 22, 14], {
        color: PRIMARY,
        animDelay: 200,
        mobile: { x: 20, y: 68, w: 60, h: 14 },
      }),
    ],
  };

  // ── RSVP ───────────────────────────────────────────────────────────────────
  const rsvp: Section = {
    id: 'w04-rsvp',
    type: 'rsvp',
    visible: true,
    locked: false,
    layoutVariant: 'centred-form',
    aspectRatio: 3.0,
    mobileAspectRatio: 1.2,
    background: solid(BG),
    elements: [
      text(
        'w04-rsvp-title',
        'Join Our Journey',
        [15, 12, 70, 20],
        {
          fontFamily: 'Playfair Display',
          fontSize: 38,
          fontWeight: 600,
          fontStyle: 'italic',
          color: PRIMARY,
          textAlign: 'center',
        },
        { mobile: { x: 5, y: 10, w: 90, h: 22 } },
      ),
      text(
        'w04-rsvp-deadline',
        `Please respond by ${longDate(rsvpBy)}`,
        [20, 40, 60, 10],
        {
          fontFamily: 'DM Sans',
          fontSize: 15,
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
      button('w04-rsvp-btn', 'RSVP Now', 'rsvp', [39, 58, 22, 15], {
        color: PRIMARY,
        animDelay: 200,
        mobile: { x: 25, y: 58, w: 50, h: 15 },
      }),
    ],
  };

  // ── FOOTER ─────────────────────────────────────────────────────────────────
  const footer: Section = {
    id: 'w04-footer',
    type: 'footer',
    visible: true,
    locked: true,
    layoutVariant: 'centred-thanks',
    aspectRatio: 4.0,
    mobileAspectRatio: 2.0,
    background: solid(BG),
    elements: [
      text(
        'w04-footer-message',
        'With love, Arjun & Priya',
        [15, 18, 70, 28],
        {
          fontFamily: 'Playfair Display',
          fontSize: 34,
          fontWeight: 400,
          fontStyle: 'italic',
          color: TEXT,
          textAlign: 'center',
        },
        { mobile: { x: 5, y: 14, w: 90, h: 32 } },
      ),
      text(
        'w04-footer-hashtag',
        `#ArjunWedsPriya${year}`,
        [25, 52, 50, 10],
        {
          fontFamily: 'Space Grotesk',
          fontSize: 13,
          letterSpacing: 0.1,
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
        'w04-footer-watermark',
        "Made with Let's Celebrate",
        [30, 78, 40, 8],
        {
          fontFamily: 'DM Sans',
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
      templateId: 'wedding-04',
      templateNo: 4,
      title: 'Arjun & Priya — Cosmic Saptapadi Wedding',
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
        heading: { family: 'Playfair Display', weight: 600 },
        body: { family: 'DM Sans', weight: 400 },
        script: { family: 'Space Grotesk', weight: 500 },
      },
      baseFontScale: 1,
      radius: 32,
      backgroundPattern: { type: 'starfield', opacity: 0.35 },
    },
    sections: [hero, story, sevenSteps, schedule, gallery, venue, rsvp, footer],
    eventData: {
      hosts: [
        { name: 'Arjun Kapoor', role: 'Groom' },
        { name: 'Priya Mehta', role: 'Bride' },
      ],
      date: isoDate(wedding),
      time: '10:00',
      timezone: 'Asia/Kolkata',
      venue: {
        name: 'Taj Palace, Mumbai',
        address: 'Apollo Bunder, Colaba, Mumbai 400001',
        lat: 18.9217,
        lng: 72.8333,
        mapUrl: 'https://maps.google.com/?q=Taj+Mahal+Palace+Mumbai',
      },
      schedule: events.map((ev) => ({
        id: `w04-sch-${ev.key}`,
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
      ogTitle: 'Arjun & Priya — Cosmic Saptapadi Wedding',
      ogDescription: `Join us for the wedding of Arjun Kapoor and Priya Mehta on ${weddingLong} in Mumbai.`,
    },
    privacy: {
      noIndex: false,
    },
  };
}
