/**
 * wedding-01 "Royal Mandap" — default metadata factory
 *
 * Section order:
 *   Hero > Blessings (hostMessage) > Couple > Event Timeline (schedule) >
 *   Countdown > Gallery > Venue > Family > RSVP > Footer
 *
 * Layout coordinates: (x, y, w × h) = percentages of the section box.
 * A section box is `width / aspectRatio` tall, so a LOWER aspectRatio means a TALLER section.
 * Heights below are worked out for a 1200px desktop and a 390px mobile column; circles use
 * w% × width = h% × height so they stay round.
 *
 * All dates are derived from "today" so a new draft never opens with a past date or a dead
 * countdown.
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
const BG = '#3B0910'; // background
const SURFACE = '#4E0E17'; // alternate section background
const GOLD = '#C9A227'; // secondary
const CREAM = '#F4E2B8'; // accent
const TEXT = '#FBEFD0';
const MUTED = '#D9C089';
/** Google Maps link for the placeholder venue; opened by the "Open in Maps" button. */
const MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=Kesar+Mahal+Banquets+Amer+Road+Jaipur';
/** Google Maps search link for a place name; used by each event card's "Open in Maps" button. */
const mapsSearch = (place: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    place.includes('Jaipur') ? place : `${place}, Jaipur`,
  )}`;

/** Google Calendar "add event" link for one celebration (2 hours from its start). */
const calendarLink = (
  ev: { title: string; date: Date; t24: string; location: string },
  wedding: string,
) => {
  const [hh, mm] = ev.t24.split(':').map(Number);
  const start = new Date(
    Date.UTC(
      ev.date.getUTCFullYear(),
      ev.date.getUTCMonth(),
      ev.date.getUTCDate(),
      hh,
      mm,
    ),
  );
  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
  const f = (d: Date) => d.toISOString().slice(0, 19).replace(/[-:]/g, '');
  const q = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${ev.title} · ${wedding}`,
    dates: `${f(start)}/${f(end)}`,
    ctz: 'Asia/Kolkata',
    location: ev.location,
  });
  return `https://calendar.google.com/calendar/render?${q.toString()}`;
};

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
/** Placeholder wedding day is this many days after "today". */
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
/** Event title on the card: uppercase with open tracking (the stored text keeps its case). */
const timelineTitle: TextStyle = {
  fontFamily: 'Cinzel Decorative',
  fontSize: 22,
  fontWeight: 700,
  color: GOLD,
  textAlign: 'left',
  textTransform: 'uppercase',
  letterSpacing: 0.14,
  lineHeight: 1.3,
};
/** Time on the brass stamp (the stamp itself is drawn by decor/TimelineRail.tsx). */
const timelineStamp: TextStyle = {
  fontFamily: 'Cinzel',
  fontSize: 12,
  fontWeight: 600,
  color: GOLD,
  textAlign: 'center',
  textTransform: 'uppercase',
  letterSpacing: 0.14,
  lineHeight: 2,
};
const timelineVenue: TextStyle = {
  fontFamily: 'EB Garamond',
  fontSize: 17,
  fontWeight: 500,
  color: TEXT,
  textAlign: 'left',
  lineHeight: 1.3,
};
/** Dress code: a footnote, italic serif after a small gold dot drawn by the decor. */
const timelineDress: TextStyle = {
  fontFamily: 'EB Garamond',
  fontSize: 14,
  fontWeight: 500,
  fontStyle: 'italic',
  color: MUTED,
  textAlign: 'left',
  lineHeight: 1.85,
};
const timelineDay: TextStyle = {
  fontFamily: 'Cinzel',
  fontSize: 12,
  fontWeight: 600,
  color: GOLD,
  textAlign: 'center',
  textTransform: 'uppercase',
  letterSpacing: 0.24,
  lineHeight: 2.7,
};
const familyHeading: TextStyle = {
  fontFamily: 'Cinzel Decorative',
  fontSize: 18,
  fontWeight: 700,
  color: GOLD,
  textAlign: 'center',
  letterSpacing: 0.06,
};
const familyBody: TextStyle = {
  fontFamily: 'EB Garamond',
  fontSize: 17,
  fontWeight: 500,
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

  // The five celebrations, in order. Drives both the timeline section and eventData.schedule.
  const events = [
    {
      key: 'mehendi',
      t24: '16:00',
      title: 'Mehendi',
      date: day(-2),
      time: '4:00 PM',
      location: 'Gulmohar Garden, Jaipur',
      dress: 'Earthy tones',
    },
    {
      key: 'haldi',
      t24: '10:00',
      title: 'Haldi',
      date: day(-1),
      time: '10:00 AM',
      location: 'Sharma Residence, Jaipur',
      dress: 'Yellow / Mustard',
    },
    {
      key: 'sangeet',
      t24: '19:00',
      title: 'Sangeet',
      date: day(-1),
      time: '7:00 PM',
      location: 'Kesar Mahal Courtyard, Jaipur',
      dress: 'Festive',
    },
    {
      key: 'wedding',
      t24: '09:00',
      title: 'Wedding',
      date: day(0),
      time: '9:00 AM',
      location: 'Mandap, Kesar Mahal Banquets',
      dress: 'Traditional / Formal',
    },
    {
      key: 'reception',
      t24: '19:30',
      title: 'Reception',
      date: day(0),
      time: '7:30 PM',
      location: 'Grand Ballroom, Kesar Mahal',
      dress: 'Formal / Cocktail',
    },
  ];

  // ── HERO ───────────────────────────────────────────────────────────────────
  // 1200 × 1200 desktop, 390 × 709 mobile.
  const hero: Section = {
    id: 'w01-hero',
    type: 'hero',
    visible: true,
    locked: true,
    layoutVariant: 'centred-arch',
    aspectRatio: 1.0,
    mobileAspectRatio: 0.55,
    background: solid(BG),
    elements: [
      icon('w01-hero-motif', 'om', [42, 4, 16, 12], {
        slot: 'hero.motif',
        color: GOLD,
        opacity: 0.9,
        locked: true,
        animDelay: 200,
        mobile: { x: 38, y: 3, w: 24, h: 13 },
      }),
      text(
        'w01-hero-subtitle',
        'Together with their families',
        [25, 16.2, 50, 3],
        {
          fontFamily: 'Cinzel',
          fontSize: 12,
          fontWeight: 400,
          letterSpacing: 0.16,
          color: MUTED,
          textAlign: 'center',
          textTransform: 'uppercase',
        },
        {
          slot: 'hero.subtitle',
          key: 'hero.subtitle',
          animDelay: 400,
          mobile: { x: 5, y: 18.5, w: 90, h: 3 },
        },
      ),
      image('w01-hero-couple', '/samples/wedding/couple-portrait.jpg', [30, 20, 40, 48], {
        slot: 'hero.couple',
        alt: 'Aarav and Meera',
        shape: 'arch',
        naturalW: 800,
        naturalH: 1100,
        focalY: 0.35,
        animDelay: 300,
        mobile: { x: 17, y: 23.5, w: 66, h: 48 },
      }),
      text(
        'w01-hero-names',
        'Aarav weds Meera',
        [10, 70, 80, 10],
        {
          fontFamily: 'Great Vibes',
          fontSize: 50,
          fontWeight: 400,
          color: CREAM,
          textAlign: 'center',
        },
        {
          slot: 'hero.names',
          key: 'hero.names',
          z: 2,
          animDelay: 500,
          mobile: { x: 2, y: 73, w: 96, h: 9 },
        },
      ),
      text(
        'w01-hero-date',
        `${weddingLong} · Jaipur`,
        [20, 83, 60, 6],
        {
          fontFamily: 'EB Garamond',
          fontSize: 18,
          fontWeight: 500,
          letterSpacing: 0.12,
          color: MUTED,
          textAlign: 'center',
        },
        {
          slot: 'hero.date',
          key: 'hero.date',
          z: 2,
          animDelay: 600,
          mobile: { x: 5, y: 83, w: 90, h: 4 },
        },
      ),
      button('w01-hero-cta', 'Save the Date', 'calendar', [38, 91, 24, 5], {
        color: GOLD,
        z: 2,
        animDelay: 700,
        mobile: { x: 25, y: 89, w: 50, h: 5.5 },
      }),
    ],
  };

  // ── BLESSINGS (hostMessage) ────────────────────────────────────────────────
  // 1200 × 545 desktop, 390 × 390 mobile.
  const blessings: Section = {
    id: 'w01-blessings',
    type: 'hostMessage',
    visible: true,
    locked: false,
    layoutVariant: 'shloka-centred',
    aspectRatio: 2.2,
    mobileAspectRatio: 1.0,
    background: solid(SURFACE),
    elements: [
      text(
        'w01-blessings-shloka',
        'ॐ श्री गणेशाय नमः',
        [20, 14, 60, 16],
        {
          fontFamily: 'Noto Serif Devanagari',
          fontSize: 30,
          fontWeight: 500,
          color: GOLD,
          textAlign: 'center',
        },
        {
          slot: 'blessings.shloka',
          key: 'blessings.shloka',
          mobile: { x: 5, y: 12, w: 90, h: 16 },
        },
      ),
      divider('w01-blessings-rule', [44, 34, 12, 1], {
        color: GOLD,
        opacity: 0.6,
        mobile: { x: 35, y: 31, w: 30, h: 1 },
      }),
      text(
        'w01-blessings-message',
        'With the blessings of our elders and the love of our families, we invite you to celebrate our wedding.',
        [15, 38, 70, 40],
        {
          fontFamily: 'EB Garamond',
          fontSize: 24,
          fontWeight: 500,
          fontStyle: 'italic',
          color: TEXT,
          textAlign: 'center',
          lineHeight: 1.7,
        },
        {
          slot: 'blessings.message',
          key: 'blessings.message',
          animDelay: 100,
          mobile: { x: 5, y: 36, w: 90, h: 50 },
        },
      ),
    ],
  };

  // ── COUPLE ─────────────────────────────────────────────────────────────────
  // Desktop 1200 × 600: 300px circles = 25% × 50%.  Mobile 390 × 279: 140px = 36% × 50%.
  const couple: Section = {
    id: 'w01-couple',
    type: 'couple',
    visible: true,
    locked: false,
    layoutVariant: 'side-by-side-circle',
    aspectRatio: 2.0,
    mobileAspectRatio: 1.4,
    background: solid(BG),
    elements: [
      image(
        'w01-couple-groom-photo',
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
        'w01-couple-groom-name',
        'Aarav Sharma',
        [13, 68, 35, 9],
        {
          fontFamily: 'Cinzel Decorative',
          fontSize: 20,
          fontWeight: 700,
          color: GOLD,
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
        'w01-couple-and',
        '&',
        [43, 31, 14, 16],
        {
          fontFamily: 'Great Vibes',
          fontSize: 56,
          fontWeight: 400,
          color: CREAM,
          textAlign: 'center',
        },
        { z: 2, animDelay: 200, locked: true, mobile: { x: 41, y: 28, w: 18, h: 20 } },
      ),
      image(
        'w01-couple-bride-photo',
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
        'w01-couple-bride-name',
        'Meera Patel',
        [52, 68, 35, 9],
        {
          fontFamily: 'Cinzel Decorative',
          fontSize: 20,
          fontWeight: 700,
          color: GOLD,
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

  // ── EVENT TIMELINE (schedule) ──────────────────────────────────────────────
  // Editorial zig-zag around a central spine. Desktop 1200 × 1143 (aspect 1.05), mobile 390 × 1330.
  // Layouts are written in px and converted to % of the section box. Each event is a card of
  // slotted parts (timeline.<part>.N): a time stamp, title, venue (pin), a hairline rule, then a
  // footer row with the dress code (gold dot) on the left and the Calendar / Maps chips on the
  // right. decor/TimelineRail.tsx draws the spine, nodes, cards, stamps, rules and frame, and
  // styles the chips (hairline, icon, gold fill on hover). Elements use z=3, above the decor
  // (z<=2) and the theme pattern (z=1).
  const TL_ASPECT = 1.05;
  const TL_M_ASPECT = 0.293;
  const dH = 1200 / TL_ASPECT;
  const mH = 390 / TL_M_ASPECT;
  const dyp = (px: number) => +((px / dH) * 100).toFixed(2);
  const mxp = (px: number) => +((px / 390) * 100).toFixed(2);
  const myp = (px: number) => +((px / mH) * 100).toFixed(2);
  const dayOf = [1, 2, 2, 3, 3];
  // Desktop: card inner top (px). Mobile: card inner top (px); the mobile footer chips are 40px tall.
  const deskT = [232, 484, 574, 826, 916];
  const mobT = [176, 430, 640, 896, 1106];
  const deskDayY = [150, 402, 744];
  const mobDayY = [124, 374, 842];
  const CW = 36; // desktop card content width, % of the section
  const Z = 3;

  const timeline: Section = {
    id: 'w01-timeline',
    type: 'schedule',
    visible: true,
    locked: false,
    layoutVariant: 'vertical-timeline',
    aspectRatio: TL_ASPECT,
    mobileAspectRatio: TL_M_ASPECT,
    background: solid(SURFACE),
    elements: [
      text(
        'w01-timeline-title',
        'Wedding Celebrations',
        [10, dyp(54), 80, dyp(72)],
        {
          fontFamily: 'Cinzel Decorative',
          fontSize: 24,
          fontWeight: 700,
          color: GOLD,
          textAlign: 'center',
          letterSpacing: 0.06,
        },
        {
          slot: 'timeline.heading',
          z: Z,
          mobile: { x: 2, y: myp(46), w: 96, h: myp(64) },
        },
      ),
      ...[1, 2, 3].map((d) => {
        const ev = events[dayOf.indexOf(d)];
        return text(
          `w01-timeline-day-${d}`,
          `Day 0${d} · ${shortDate(ev.date)}`,
          [41, dyp(deskDayY[d - 1]), 18, dyp(34)],
          timelineDay,
          {
            slot: `timeline.day.${d}`,
            z: Z,
            animDelay: 100 + d * 50,
            mobile: { x: 16, y: myp(mobDayY[d - 1]), w: 76, h: myp(24) },
          },
        );
      }),
      ...events.flatMap((ev, i) => {
        const n = i + 1;
        const left = i % 2 === 0; // zig-zag: odd events on the left of the spine
        const x0 = left ? 9 : 100 - 9 - CW;
        const T = deskT[i];
        const M = mobT[i];
        const delay = 100 + i * 50;
        const chip = (
          part: 'cal' | 'map',
          label: string,
          href: string,
          d: number[],
          m: number[],
        ) => ({
          ...button(
            `w01-timeline-${ev.key}-${part}`,
            label,
            'link',
            [d[0], dyp(T + 104), d[1], dyp(28)],
            {
              href,
              color: GOLD,
              fontFamily: 'EB Garamond',
              fontSize: 12,
              fontWeight: 500,
              z: Z,
              animDelay: delay,
              mobile: { x: mxp(m[0]), y: myp(M + 130), w: mxp(m[1]), h: myp(40) },
            },
          ),
          slot: `timeline.${part}.${n}`,
        });
        return [
          text(
            `w01-timeline-${ev.key}-when`,
            ev.time,
            [x0, dyp(T), 9.5, dyp(24)],
            timelineStamp,
            {
              slot: `timeline.when.${n}`,
              z: Z,
              animDelay: delay,
              mobile: { x: 16, y: myp(M), w: mxp(96), h: myp(24) },
            },
          ),
          text(
            `w01-timeline-${ev.key}-title`,
            ev.title,
            [x0, dyp(T + 32), CW, dyp(30)],
            timelineTitle,
            {
              slot: `timeline.title.${n}`,
              z: Z,
              animDelay: delay,
              mobile: { x: 16, y: myp(M + 32), w: 76, h: myp(28) },
            },
          ),
          text(
            `w01-timeline-${ev.key}-venue`,
            ev.location,
            [x0 + 2, dyp(T + 66), CW - 2, dyp(24)],
            timelineVenue,
            {
              slot: `timeline.venue.${n}`,
              z: Z,
              animDelay: delay,
              mobile: { x: 21, y: myp(M + 64), w: 71, h: myp(22) },
            },
          ),
          text(
            `w01-timeline-${ev.key}-dress`,
            `Dress · ${ev.dress}`,
            [x0 + 2, dyp(T + 105), 17.2, dyp(28)],
            timelineDress,
            {
              slot: `timeline.dress.${n}`,
              z: Z,
              animDelay: delay,
              mobile: { x: 21, y: myp(M + 100), w: 71, h: myp(26) },
            },
          ),
          chip(
            'cal',
            'Calendar',
            calendarLink(ev, weddingLong),
            [x0 + 19.4, 8.4],
            [151, 122],
          ),
          chip('map', 'Maps', mapsSearch(ev.location), [x0 + CW - 7.8, 7.8], [281, 78]),
        ];
      }),
    ],
  };

  // ── COUNTDOWN ──────────────────────────────────────────────────────────────
  // 1200 × 273 desktop, 390 × 186 mobile.
  const countdownSection: Section = {
    id: 'w01-countdown',
    type: 'countdown',
    visible: true,
    locked: false,
    layoutVariant: 'four-blocks',
    aspectRatio: 4.4,
    mobileAspectRatio: 2.1,
    background: solid(BG),
    elements: [
      text(
        'w01-countdown-label',
        'Counting down to the big day',
        [20, 14, 60, 20],
        {
          fontFamily: 'EB Garamond',
          fontSize: 20,
          fontStyle: 'italic',
          color: MUTED,
          textAlign: 'center',
        },
        { mobile: { x: 5, y: 12, w: 90, h: 26 } },
      ),
      {
        ...countdown('w01-countdown-timer', [15, 42, 70, 30], {
          color: CREAM,
          mobile: { x: 1, y: 45, w: 98, h: 40 },
        }),
        style: { color: CREAM, fontSize: 24 },
      },
    ],
  };

  // ── GALLERY ────────────────────────────────────────────────────────────────
  // Desktop 1200 × 1143: 3 × 2 tiles of 29% × 36%.  Mobile 390 × 750: 2 × 3 tiles of 44% × 26.4%.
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
    id: 'w01-gallery',
    type: 'gallery',
    visible: true,
    locked: false,
    layoutVariant: 'grid-rounded-gold',
    aspectRatio: 1.05,
    mobileAspectRatio: 0.52,
    background: solid(SURFACE),
    elements: [
      text(
        'w01-gallery-title',
        'Our Moments',
        [25, 3, 50, 9],
        {
          fontFamily: 'Great Vibes',
          fontSize: 44,
          color: GOLD,
          textAlign: 'center',
        },
        { mobile: { x: 10, y: 3.5, w: 80, h: 7.5 } },
      ),
      ...galleryFiles.map((f, i) =>
        image(
          `w01-gallery-img-${i + 1}`,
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
  // 1200 × 500 desktop, 390 × 390 mobile.
  const venue: Section = {
    id: 'w01-venue',
    type: 'venue',
    visible: true,
    locked: false,
    layoutVariant: 'address-map-button',
    aspectRatio: 2.4,
    mobileAspectRatio: 1.0,
    background: solid(BG),
    elements: [
      text(
        'w01-venue-title',
        'Venue',
        [30, 8, 40, 12],
        {
          fontFamily: 'Cinzel Decorative',
          fontSize: 24,
          fontWeight: 700,
          color: GOLD,
          textAlign: 'center',
          letterSpacing: 0.12,
        },
        { mobile: { x: 20, y: 8, w: 60, h: 10 } },
      ),
      divider('w01-venue-divider', [40, 23, 20, 1], {
        color: GOLD,
        opacity: 0.5,
        mobile: { x: 35, y: 21, w: 30, h: 1 },
      }),
      text(
        'w01-venue-name',
        'Kesar Mahal Banquets',
        [15, 27, 70, 11],
        {
          fontFamily: 'EB Garamond',
          fontSize: 28,
          fontWeight: 600,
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
        'w01-venue-address',
        'Amer Road, Jaipur,\nRajasthan 302002',
        [20, 40, 60, 22],
        {
          fontFamily: 'EB Garamond',
          fontSize: 18,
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
      button('w01-venue-map-btn', 'Open in Maps', 'link', [39, 70, 22, 14], {
        href: MAPS_URL,
        color: GOLD,
        animDelay: 200,
        mobile: { x: 20, y: 68, w: 60, h: 14 },
      }),
    ],
  };

  // ── FAMILY LIST ────────────────────────────────────────────────────────────
  // 1200 × 600 desktop (two columns, the decor draws the gold rule at 50%), 390 × 557 mobile (stacked).
  const family: Section = {
    id: 'w01-family',
    type: 'familyList',
    visible: true,
    locked: false,
    layoutVariant: 'two-column',
    aspectRatio: 2.0,
    mobileAspectRatio: 0.7,
    background: solid(SURFACE),
    elements: [
      text(
        'w01-family-title',
        'With Blessings of Our Families',
        [10, 7, 80, 12],
        {
          fontFamily: 'Cinzel Decorative',
          fontSize: 22,
          fontWeight: 700,
          color: GOLD,
          textAlign: 'center',
          letterSpacing: 0.04,
        },
        { mobile: { x: 5, y: 5.5, w: 90, h: 11 } },
      ),
      text('w01-family-groom-heading', "Groom's Family", [5, 26, 43, 9], familyHeading, {
        animDelay: 100,
        mobile: { x: 5, y: 19, w: 90, h: 5.5 },
      }),
      text(
        'w01-family-groom-side',
        'Rajesh & Sunita Sharma\n(Parents of Aarav)\n\nKiran & Pradeep Sharma\n(Uncle & Aunt)',
        [5, 37, 43, 50],
        familyBody,
        { animDelay: 100, mobile: { x: 5, y: 25, w: 90, h: 24.5 } },
      ),
      text('w01-family-bride-heading', "Bride's Family", [52, 26, 43, 9], familyHeading, {
        animDelay: 150,
        mobile: { x: 5, y: 55, w: 90, h: 5.5 },
      }),
      text(
        'w01-family-bride-side',
        'Vijay & Lakshmi Patel\n(Parents of Meera)\n\nSuresh & Rekha Patel\n(Uncle & Aunt)',
        [52, 37, 43, 50],
        familyBody,
        { animDelay: 150, mobile: { x: 5, y: 61, w: 90, h: 24.5 } },
      ),
    ],
  };

  // ── RSVP ───────────────────────────────────────────────────────────────────
  // 1200 × 400 desktop, 390 × 325 mobile.
  const rsvp: Section = {
    id: 'w01-rsvp',
    type: 'rsvp',
    visible: true,
    locked: false,
    layoutVariant: 'centred-form',
    aspectRatio: 3.0,
    mobileAspectRatio: 1.2,
    background: solid(BG),
    elements: [
      text(
        'w01-rsvp-title',
        'Will you be joining us?',
        [15, 12, 70, 22],
        {
          fontFamily: 'Great Vibes',
          fontSize: 38,
          color: GOLD,
          textAlign: 'center',
        },
        { mobile: { x: 5, y: 10, w: 90, h: 24 } },
      ),
      text(
        'w01-rsvp-deadline',
        `Please respond by ${longDate(rsvpBy)}`,
        [20, 40, 60, 10],
        {
          fontFamily: 'EB Garamond',
          fontSize: 17,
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
      button('w01-rsvp-btn', 'RSVP Now', 'rsvp', [39, 60, 22, 15], {
        color: GOLD,
        animDelay: 200,
        mobile: { x: 25, y: 60, w: 50, h: 15 },
      }),
    ],
  };

  // ── FOOTER ─────────────────────────────────────────────────────────────────
  // 1200 × 300 desktop, 390 × 195 mobile.
  const footer: Section = {
    id: 'w01-footer',
    type: 'footer',
    visible: true,
    locked: true,
    layoutVariant: 'centred-thanks',
    aspectRatio: 4.0,
    mobileAspectRatio: 2.0,
    background: solid(BG),
    elements: [
      text(
        'w01-footer-message',
        'With love, Aarav & Meera',
        [15, 18, 70, 28],
        {
          fontFamily: 'Great Vibes',
          fontSize: 36,
          color: CREAM,
          textAlign: 'center',
        },
        { mobile: { x: 5, y: 14, w: 90, h: 32 } },
      ),
      text(
        'w01-footer-hashtag',
        `#AaravWedsMeera${year}`,
        [25, 52, 50, 10],
        {
          fontFamily: 'EB Garamond',
          fontSize: 15,
          letterSpacing: 0.08,
          color: GOLD,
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
        'w01-footer-watermark',
        "Made with Let's Celebrate",
        [30, 78, 40, 8],
        {
          fontFamily: 'EB Garamond',
          fontSize: 12,
          color: MUTED,
          textAlign: 'center',
          opacity: 0.6,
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
      templateId: 'wedding-01',
      templateNo: 1,
      title: 'Aarav & Meera — Wedding Invitation',
      date: isoDate(wedding),
    }),
    theme: {
      palette: {
        primary: '#6B0F1A',
        secondary: GOLD,
        accent: CREAM,
        background: BG,
        surface: SURFACE,
        text: TEXT,
        mutedText: MUTED,
      },
      fonts: {
        heading: { family: 'Cinzel Decorative', weight: 700 },
        body: { family: 'EB Garamond', weight: 500 },
        script: { family: 'Great Vibes', weight: 400 },
      },
      baseFontScale: 1,
      radius: 0,
      backgroundPattern: { type: 'damask', opacity: 0.08 },
    },
    sections: [
      hero,
      blessings,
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
      time: '09:00',
      timezone: 'Asia/Kolkata',
      venue: {
        name: 'Kesar Mahal Banquets',
        address: 'Amer Road, Jaipur, Rajasthan 302002',
        lat: 26.9124,
        lng: 75.7873,
        mapUrl: MAPS_URL,
      },
      schedule: events.map((ev) => ({
        id: `w01-sch-${ev.key}`,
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
      ogDescription: `Join us for the wedding of Aarav Sharma and Meera Patel on ${weddingLong} in Jaipur.`,
    },
    privacy: {
      noIndex: false,
    },
  };
}
