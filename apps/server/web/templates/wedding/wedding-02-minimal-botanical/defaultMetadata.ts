/**
 * wedding-02 "Minimal Botanical" — default metadata factory
 *
 * Section order:
 *   Hero (split 50/50) > Welcome note > Our Story (captioned grid) > Details >
 *   Schedule > Venue > RSVP > Footer
 *
 * Layout coordinates: (x, y, w × h) = percentages of the section box.
 * A section box is `width / aspectRatio` tall, so a LOWER aspectRatio means a TALLER section.
 * Font sizes are px at the design width (1200 desktop, 390 mobile) and are shared by both
 * layouts, so every box is sized to hold its text on the narrowest layout it appears in.
 *
 * Contrast: all text is ink or dark sage on ivory/white (>= 4.5:1). The lighter sage and
 * terracotta of the palette are only used for hairlines and large display glyphs.
 *
 * All dates are derived from "today" so a new draft never opens with a past date.
 */

import type { InvitationMetadata, Section, TextStyle } from '@lets-celebrate/shared';
import { text, image, button, divider, metaSkeleton } from '../../_shared/factory';

// ── Palette ─────────────────────────────────────────────────────────────────
const IVORY = '#FBF8F1'; // background
const WHITE = '#FFFFFF'; // alternate section background
const INK = '#1F3328'; // body and display text
const SAGE = '#4E6B51'; // hairlines and the primary colour
const SAGE_DARK = '#3F5A42'; // labels, dates
const MUTED = '#55604F'; // secondary text
const TERRACOTTA = '#A65C45'; // the script "&" (large text)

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
const LEAD_DAYS = 150;

function addDays(base: Date, days: number): Date {
  const d = new Date(base);
  d.setUTCDate(d.getUTCDate() + days);
  return d;
}
const isoDate = (d: Date) => d.toISOString().slice(0, 10);
const longDate = (d: Date) =>
  `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;

// ── Shared text styles ──────────────────────────────────────────────────────
const label = (textAlign: 'left' | 'center'): TextStyle => ({
  fontFamily: 'Inter',
  fontSize: 12,
  fontWeight: 500,
  letterSpacing: 0.2,
  color: SAGE_DARK,
  textAlign,
  textTransform: 'uppercase',
});
const display = (fontSize: number, textAlign: 'left' | 'center'): TextStyle => ({
  fontFamily: 'Instrument Serif',
  fontSize,
  fontWeight: 400,
  lineHeight: 1.05,
  color: INK,
  textAlign,
});
const body = (
  fontSize: number,
  textAlign: 'left' | 'center',
  color = INK,
  lineHeight = 1.6,
): TextStyle => ({
  fontFamily: 'Inter',
  fontSize,
  fontWeight: 400,
  lineHeight,
  color,
  textAlign,
});

const solid = (value: string) => ({ type: 'color' as const, value, overlayOpacity: 0 });
const m = (x: number, y: number, w: number, h: number) => ({ x, y, w, h });

export function createDefaultMetadata(draftId: string): InvitationMetadata {
  const wedding = addDays(new Date(), LEAD_DAYS);
  const weddingLong = longDate(wedding);
  const year = wedding.getUTCFullYear();
  const rsvpBy = addDays(wedding, -21);

  // ── HERO (split 50/50) ────────────────────────────────────────────────────
  // Desktop 1200 × 545: photo left, names right. Mobile 390 × 557: photo on top, then text.
  // Every section stays within one viewport: desktop ratios are >= 2.2 (a 1440 × 760 window
  // fits a 1440 / 2.2 = 655px box), mobile boxes are at most ~560px tall at 390px wide.
  const hero: Section = {
    id: 'w02-hero',
    type: 'hero',
    visible: true,
    locked: true,
    layoutVariant: 'split-50-50',
    aspectRatio: 2,
    mobileAspectRatio: 0.7,
    background: solid(IVORY),
    elements: [
      image('w02-hero-photo', '/samples/wedding/couple-portrait.jpg', [0, 0, 50, 100], {
        slot: 'hero.photo',
        alt: 'Priya and Rohan',
        naturalW: 880,
        naturalH: 1210,
        focalY: 0.3,
        mobile: m(0, 0, 100, 44),
      }),
      text('w02-hero-tag', "We're getting married", [56, 18, 38, 5], label('left'), {
        mobile: m(8, 47, 84, 3.8),
      }),
      text('w02-hero-name1', 'Priya', [56, 25, 38, 17], display(60, 'left'), {
        mobile: m(8, 51, 84, 12),
      }),
      text(
        'w02-hero-and',
        '&',
        [56, 42, 38, 9],
        {
          fontFamily: 'Allura',
          fontSize: 36,
          fontWeight: 400,
          lineHeight: 1,
          color: TERRACOTTA,
          textAlign: 'left',
        },
        { locked: true, mobile: m(8, 63, 84, 7) },
      ),
      text('w02-hero-name2', 'Rohan', [56, 51, 38, 17], display(60, 'left'), {
        mobile: m(8, 70, 84, 12),
      }),
      divider('w02-hero-rule', [56, 70, 38, 4], {
        color: SAGE,
        opacity: 0.8,
        mobile: m(8, 83, 84, 3),
      }),
      text(
        'w02-hero-date',
        weddingLong,
        [56, 77, 38, 6],
        {
          ...body(14, 'left', SAGE_DARK),
          fontWeight: 500,
          letterSpacing: 0.15,
          textTransform: 'uppercase',
        },
        { slot: 'hero.date', key: 'hero.date', mobile: m(8, 87, 84, 4) },
      ),
      text(
        'w02-hero-venue',
        'The Leela Palace, Bengaluru',
        [56, 84, 38, 6],
        body(14, 'left', MUTED),
        { key: 'hero.venueName', mobile: m(8, 92, 84, 4) },
      ),
    ],
  };

  // ── WELCOME NOTE (hostMessage) ────────────────────────────────────────────
  // Desktop 1200 × 462, mobile 390 × 410.
  const welcome: Section = {
    id: 'w02-welcome',
    type: 'hostMessage',
    visible: true,
    locked: false,
    layoutVariant: 'welcome-centred',
    aspectRatio: 2.6,
    mobileAspectRatio: 1.15,
    background: solid(WHITE),
    elements: [
      divider('w02-welcome-rule', [40, 12, 20, 5], {
        color: SAGE,
        opacity: 0.8,
        mobile: m(25, 8, 50, 5),
      }),
      text(
        'w02-welcome-text',
        "We can't wait to celebrate with you.\n\nJoin us for our wedding and the days of festivity around it.",
        [15, 30, 70, 50],
        { ...display(26, 'center'), lineHeight: 1.5 },
        { mobile: m(8, 22, 84, 66) },
      ),
    ],
  };

  // ── OUR STORY (framed gallery wall) ───────────────────────────────────────
  // A compact gallery wall: two tall frames outside, two smaller frames stacked between them.
  // Desktop 1200 × 600, mobile 390 × 542 (a staggered two-by-two). The black frames and white
  // mats are drawn by the decor (it reads each photo's box), so they follow any resize.
  // Frame boxes are [x, y, w, h] in design px; the photo sits inside an 8px mat with a 26px
  // bottom mat that holds the caption.
  const storyItems = [
    { n: 1, src: 'gallery-1.jpg', caption: 'First met', alt: 'Where we first met' },
    { n: 2, src: 'gallery-3.jpg', caption: 'First trip', alt: 'Our first trip together' },
    { n: 3, src: 'gallery-4.jpg', caption: 'The proposal', alt: 'The proposal' },
    { n: 4, src: 'gallery-5.jpg', caption: 'Saying yes', alt: 'Saying yes' },
  ];
  const deskFrames = [
    [296, 193, 210, 294],
    [526, 121, 147, 210],
    [526, 349, 147, 210],
    [693, 193, 210, 294],
  ];
  const mobFrames = [
    [30, 62, 156, 218],
    [204, 80, 156, 218],
    [30, 292, 156, 218],
    [204, 310, 156, 218],
  ];
  const pc = (f: number[], w: number, h: number): [number, number, number, number] => [
    +((f[0] / w) * 100).toFixed(2),
    +((f[1] / h) * 100).toFixed(2),
    +((f[2] / w) * 100).toFixed(2),
    +((f[3] / h) * 100).toFixed(2),
  ];
  const photoBox = (f: number[]) => [f[0] + 8, f[1] + 8, f[2] - 16, f[3] - 34];
  const captionBox = (f: number[]) => [f[0] + 8, f[1] + f[3] - 25, f[2] - 16, 18];
  const story: Section = {
    id: 'w02-story',
    type: 'story',
    visible: true,
    locked: false,
    layoutVariant: 'captioned-grid-4',
    aspectRatio: 2,
    mobileAspectRatio: 0.72,
    background: solid(IVORY),
    elements: [
      text('w02-story-title', 'Our story', [20, 3, 60, 12], display(44, 'center'), {
        mobile: m(8, 3, 84, 8),
      }),
      ...storyItems.flatMap((it, i) => {
        const [dx, dy, dw, dh] = pc(photoBox(deskFrames[i]), 1200, 600);
        const [cx, cy, cw, ch] = pc(captionBox(deskFrames[i]), 1200, 600);
        const [mx, my, mw, mh] = pc(photoBox(mobFrames[i]), 390, 542);
        const [mcx, mcy, mcw, mch] = pc(captionBox(mobFrames[i]), 390, 542);
        return [
          image(`w02-story-p${it.n}`, `/samples/wedding/${it.src}`, [dx, dy, dw, dh], {
            slot: `story.${it.n}`,
            alt: it.alt,
            naturalW: 896,
            naturalH: 1195,
            focalY: 0.35,
            mobile: m(mx, my, mw, mh),
          }),
          text(
            `w02-story-p${it.n}-caption`,
            it.caption,
            [cx, cy, cw, ch],
            { ...label('center'), color: INK, letterSpacing: 0.12 },
            { mobile: m(mcx, mcy, mcw, mch) },
          ),
        ];
      }),
    ],
  };

  // ── DETAILS (three columns on desktop, stacked on mobile) ─────────────────
  // Desktop 1200 × 462, mobile 390 × 520.
  // Ceremony and reception carry a location line (own text element) that the decor turns into a
  // Google Maps link. The location sits at the column edge; on hover the decor slides it right and
  // reveals a pin in the freed space.
  const columns: {
    key: string;
    label: string;
    head: string;
    body: string;
    loc?: string;
    dx: number;
    my: number;
  }[] = [
    {
      key: 'ceremony',
      label: 'Ceremony',
      head: '10:00 AM',
      body: weddingLong,
      loc: 'The Leela Palace\nBengaluru',
      dx: 6,
      my: 12,
    },
    {
      key: 'reception',
      label: 'Reception',
      head: '7:00 PM',
      body: weddingLong,
      loc: 'The Leela Palace\nGrand Ballroom',
      dx: 37,
      my: 41,
    },
    {
      key: 'dress',
      label: 'Dress code',
      head: 'Garden formal',
      body: 'Sage, ivory or terracotta\nWhite is for the bride',
      dx: 68,
      my: 70,
    },
  ];
  const details: Section = {
    id: 'w02-details',
    type: 'eventDetails',
    visible: true,
    locked: false,
    layoutVariant: 'three-columns',
    aspectRatio: 2.6,
    mobileAspectRatio: 0.68,
    background: solid(WHITE),
    elements: [
      text('w02-details-title', 'The details', [20, 6, 60, 12], display(40, 'center'), {
        mobile: m(8, 3, 84, 7),
      }),
      ...columns.flatMap((c) => [
        text(`w02-details-${c.key}-label`, c.label, [c.dx, 26, 26, 5], label('left'), {
          mobile: m(8, c.my + 2, 84, 4),
        }),
        text(
          `w02-details-${c.key}-head`,
          c.head,
          [c.dx, 33, 26, 12],
          display(28, 'left'),
          { mobile: m(8, c.my + 6, 84, 6.5) },
        ),
        text(
          `w02-details-${c.key}-body`,
          c.body,
          c.loc ? [c.dx, 47, 26, 6] : [c.dx, 47, 26, 36],
          body(15, 'left', MUTED, 1.65),
          { mobile: m(8, c.my + 13, 84, c.loc ? 4.5 : 13) },
        ),
        ...(c.loc
          ? [
              text(
                `w02-details-${c.key}-loc`,
                c.loc,
                [c.dx, 53.5, 26, 12],
                body(15, 'left', MUTED, 1.65),
                { mobile: m(8, c.my + 17.5, 84, 9) },
              ),
            ]
          : []),
      ]),
    ],
  };

  // ── SCHEDULE ──────────────────────────────────────────────────────────────
  // Desktop 1200 × 500: a ruled row per event. Mobile 390 × 609: stacked per event.
  const schedule = [
    {
      id: 'ceremony',
      time: '10:00 AM',
      title: 'Wedding ceremony',
      where: 'The Leela Palace',
    },
    { id: 'lunch', time: '12:30 PM', title: 'Wedding lunch', where: 'Garden Pavilion' },
    { id: 'sangeet', time: '4:00 PM', title: 'Sangeet & mehendi', where: 'Poolside' },
    { id: 'reception', time: '7:00 PM', title: 'Reception', where: 'Grand Ballroom' },
  ];
  const scheduleSection: Section = {
    id: 'w02-schedule',
    type: 'schedule',
    visible: true,
    locked: false,
    layoutVariant: 'minimal-list',
    aspectRatio: 2.4,
    mobileAspectRatio: 0.8,
    background: solid(IVORY),
    elements: [
      text('w02-sched-title', 'Schedule', [20, 6, 60, 14], display(40, 'center'), {
        mobile: m(8, 4, 84, 8),
      }),
      ...schedule.flatMap((s, i) => {
        // Desktop: every box is only as tall as its text line and centred on the row's centre
        // line `cy`, so time, title and location sit on one vertical centre inside the hover card.
        const cy = 32.5 + i * 16;
        const my = 18 + i * 20;
        return [
          text(
            `w02-sched-${s.id}-time`,
            s.time,
            [12, cy - 2, 18, 4],
            { ...label('left'), color: SAGE_DARK, fontSize: 14 },
            { mobile: m(8, my, 84, 4.5) },
          ),
          text(
            `w02-sched-${s.id}-title`,
            s.title,
            [32, cy - 2.75, 34, 5.5],
            display(24, 'left'),
            {
              mobile: m(8, my + 4.5, 84, 7),
            },
          ),
          text(
            `w02-sched-${s.id}-where`,
            s.where,
            [70, cy - 2.5, 20, 5],
            body(15, 'left', MUTED),
            { mobile: m(14.67, my + 11.5, 77.33, 4.5) },
          ),
        ];
      }),
    ],
  };

  // ── VENUE ─────────────────────────────────────────────────────────────────
  // Desktop 1200 × 545: text left, photo right. Mobile 390 × 487: photo on top.
  const venue: Section = {
    id: 'w02-venue',
    type: 'venue',
    visible: true,
    locked: false,
    layoutVariant: 'photo-address',
    aspectRatio: 2.2,
    mobileAspectRatio: 0.8,
    background: solid(WHITE),
    elements: [
      image('w02-venue-photo', '/samples/wedding/gallery-2.jpg', [50, 0, 50, 100], {
        slot: 'venue.photo',
        alt: 'The Leela Palace, Bengaluru',
        naturalW: 1195,
        naturalH: 896,
        orientation: 'landscape',
        focalY: 0.5,
        mobile: m(0, 0, 100, 42),
      }),
      text('w02-venue-label', 'Venue', [8, 22, 38, 5], label('left'), {
        mobile: m(8, 46, 84, 4),
      }),
      text('w02-venue-name', 'The Leela Palace', [8, 29, 38, 14], display(40, 'left'), {
        key: 'venue.name',
        mobile: m(8, 51, 84, 10),
      }),
      text(
        'w02-venue-addr',
        '23, Old Airport Road, Bengaluru, Karnataka 560008',
        [8, 46, 38, 16],
        body(16, 'left', MUTED, 1.6),
        { key: 'venue.address', mobile: m(8, 62, 84, 11) },
      ),
      button('w02-venue-map', 'Get directions', 'map', [8, 68, 22, 8], {
        mobile: m(8, 76, 50, 7),
      }),
    ],
  };

  // ── RSVP ──────────────────────────────────────────────────────────────────
  // Desktop 1200 × 400, mobile 390 × 459.
  const rsvp: Section = {
    id: 'w02-rsvp',
    type: 'rsvp',
    visible: true,
    locked: false,
    layoutVariant: 'centred-form',
    aspectRatio: 3.0,
    mobileAspectRatio: 0.85,
    background: solid(IVORY),
    elements: [
      divider('w02-rsvp-rule', [40, 8, 20, 6], {
        color: SAGE,
        opacity: 0.8,
        mobile: m(25, 8, 50, 4),
      }),
      text('w02-rsvp-title', 'Kindly reply', [20, 18, 60, 20], display(44, 'center'), {
        mobile: m(8, 16, 84, 14),
      }),
      text(
        'w02-rsvp-msg',
        `Please respond by ${longDate(rsvpBy)}`,
        [20, 42, 60, 9],
        body(16, 'center', MUTED),
        { key: 'rsvp.deadline', mobile: m(8, 33, 84, 8) },
      ),
      button('w02-rsvp-btn', 'Respond now', 'rsvp', [38, 60, 24, 12], {
        mobile: m(25, 52, 50, 9),
      }),
    ],
  };

  // ── FOOTER ────────────────────────────────────────────────────────────────
  // Desktop 1200 × 267, mobile 390 × 300.
  const footer: Section = {
    id: 'w02-footer',
    type: 'footer',
    visible: true,
    locked: true,
    layoutVariant: 'botanical-footer',
    aspectRatio: 4.5,
    mobileAspectRatio: 1.3,
    background: solid(WHITE),
    elements: [
      divider('w02-footer-rule', [40, 12, 20, 8], {
        color: SAGE,
        opacity: 0.8,
        mobile: m(25, 10, 50, 6),
      }),
      text('w02-footer-names', 'Priya & Rohan', [15, 24, 70, 34], display(44, 'center'), {
        mobile: m(5, 24, 90, 22),
      }),
      text(
        'w02-footer-hashtag',
        `#PriyaAndRohan${year}`,
        [30, 64, 40, 9],
        { ...body(13, 'center', MUTED), letterSpacing: 0.08 },
        { slot: 'footer.hashtag', key: 'footer.hashtag', mobile: m(10, 52, 80, 8) },
      ),
      text(
        'w02-footer-watermark',
        "Made with Let's Celebrate",
        [30, 84, 40, 8],
        { ...body(11, 'center', MUTED), opacity: 0.8 },
        { locked: true, slot: 'footer.watermark', mobile: m(15, 82, 70, 7) },
      ),
    ],
  };

  return {
    schemaVersion: 1,
    meta: metaSkeleton({
      draftId,
      eventType: 'wedding',
      templateId: 'wedding-02',
      templateNo: 2,
      title: 'Priya & Rohan — Wedding Invitation',
      date: isoDate(wedding),
    }),
    theme: {
      palette: {
        primary: SAGE,
        secondary: '#A8B8A0',
        accent: '#C97B63',
        background: IVORY,
        surface: WHITE,
        text: INK,
        mutedText: MUTED,
      },
      fonts: {
        heading: { family: 'Instrument Serif', weight: 400 },
        body: { family: 'Inter', weight: 400 },
        script: { family: 'Allura', weight: 400 },
      },
      baseFontScale: 1,
      radius: 0,
      backgroundPattern: { type: 'botanical', opacity: 0.12 },
    },
    sections: [hero, welcome, story, details, scheduleSection, venue, rsvp, footer],
    eventData: {
      hosts: [
        { name: 'Priya Menon', role: 'Bride' },
        { name: 'Rohan Nair', role: 'Groom' },
      ],
      date: isoDate(wedding),
      time: '10:00',
      timezone: 'Asia/Kolkata',
      venue: {
        name: 'The Leela Palace',
        address: '23, Old Airport Road, Bengaluru, Karnataka 560008',
        lat: 12.9591,
        lng: 77.6495,
        mapUrl: 'https://maps.google.com/?q=The+Leela+Palace+Bengaluru',
      },
      schedule: schedule.map((s) => ({
        id: `w02-sch-${s.id}`,
        title: s.title,
        time: s.time,
        location: s.where,
      })),
      rsvp: {
        enabled: true,
        deadline: isoDate(rsvpBy),
        fields: ['name', 'attending', 'guests', 'message'],
      },
    },
    seo: {
      ogTitle: 'Priya & Rohan — Wedding Invitation',
      ogDescription: `Join us for the wedding of Priya Menon and Rohan Nair on ${weddingLong} at The Leela Palace, Bengaluru.`,
    },
    privacy: {
      noIndex: false,
    },
  };
}
