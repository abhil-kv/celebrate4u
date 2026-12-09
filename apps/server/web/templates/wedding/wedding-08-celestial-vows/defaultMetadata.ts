/**
 * wedding-08 "Celestial Vows" — default metadata factory
 *
 * Christian wedding template. Ivory + champagne glass UI, doves, vows scroll.
 *
 * Section order:
 *   Hero > Welcome (hostMessage) > Our Story (story) > Our Vows (familyList) >
 *   Ceremony & Reception (eventDetails) > Gallery > Venue > Wedding Party (couple) >
 *   RSVP > Footer (10 sections)
 */

import type { InvitationMetadata, Section, TextStyle } from '@lets-celebrate/shared';
import { text, image, button, divider, metaSkeleton } from '../../_shared/factory';

// ── Palette ─────────────────────────────────────────────────────────────────
const BG = '#FBF8F3'; // ivory
const SURFACE = '#EEF2FA'; // pale sky
const PRIMARY = '#C7A15A'; // champagne gold
const SECONDARY = '#8FA8D8'; // soft sky blue
const ACCENT = '#E7C9C0'; // blush
const TEXT = '#2B2F3A';
const MUTED = '#7C8296';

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
  fontWeight: 500,
  color: TEXT,
  textAlign: 'center',
};
const bodyStyle: TextStyle = {
  fontFamily: 'Montserrat',
  fontSize: 14,
  fontWeight: 300,
  color: TEXT,
  textAlign: 'center',
  lineHeight: 1.8,
};
const labelStyle: TextStyle = {
  fontFamily: 'Montserrat',
  fontSize: 11,
  fontWeight: 300,
  letterSpacing: 0.18,
  color: MUTED,
  textAlign: 'center',
  textTransform: 'uppercase',
};

export function createDefaultMetadata(draftId: string): InvitationMetadata {
  const wedding = addDays(new Date(), LEAD_DAYS);
  const day = (offset: number) => addDays(wedding, offset);
  const weddingLong = longDate(wedding);
  const year = wedding.getUTCFullYear();
  const rsvpBy = day(-14);

  // ── HERO ───────────────────────────────────────────────────────────────────
  const hero: Section = {
    id: 'w08-hero',
    type: 'hero',
    visible: true,
    locked: true,
    layoutVariant: 'interlocking-rings-arch',
    aspectRatio: 1.0,
    mobileAspectRatio: 0.6,
    background: solid(BG),
    elements: [
      // Interlocking rings icon — drawn then interlocked, one sparkle at join
      text(
        'w08-hero-tagline',
        'Join us as we exchange vows',
        [20, 5, 60, 5],
        labelStyle,
        { animDelay: 100, mobile: { x: 5, y: 4, w: 90, h: 4.5 } },
      ),
      text(
        'w08-hero-groom-name',
        'Joshua',
        [6, 26, 38, 14],
        {
          fontFamily: 'Cormorant Garamond',
          fontSize: 52,
          fontWeight: 500,
          color: TEXT,
          textAlign: 'right',
        },
        {
          slot: 'hero.groomName',
          key: 'hero.groomName',
          z: 2,
          animDelay: 400,
          mobile: { x: 2, y: 25, w: 44, h: 11 },
        },
      ),
      text(
        'w08-hero-and',
        '&',
        [44, 28, 12, 10],
        {
          fontFamily: 'Great Vibes',
          fontSize: 32,
          fontWeight: 400,
          color: PRIMARY,
          textAlign: 'center',
        },
        { z: 2, animDelay: 500, locked: true, mobile: { x: 42, y: 28, w: 16, h: 9 } },
      ),
      text(
        'w08-hero-bride-name',
        'Maria',
        [56, 26, 38, 14],
        {
          fontFamily: 'Cormorant Garamond',
          fontSize: 52,
          fontWeight: 500,
          color: TEXT,
          textAlign: 'left',
        },
        {
          slot: 'hero.brideName',
          key: 'hero.brideName',
          z: 2,
          animDelay: 400,
          mobile: { x: 54, y: 25, w: 44, h: 11 },
        },
      ),
      text(
        'w08-hero-date',
        `${weddingLong}`,
        [20, 44, 60, 5],
        {
          fontFamily: 'Montserrat',
          fontSize: 14,
          fontWeight: 300,
          letterSpacing: 0.1,
          color: MUTED,
          textAlign: 'center',
        },
        {
          slot: 'hero.date',
          key: 'hero.date',
          z: 2,
          animDelay: 550,
          mobile: { x: 5, y: 40, w: 90, h: 4.5 },
        },
      ),
      // Arch couple photo
      image('w08-hero-couple', '/samples/wedding/couple-portrait.jpg', [32, 54, 36, 36], {
        slot: 'hero.couple',
        alt: 'Joshua and Maria',
        shape: 'arch',
        naturalW: 800,
        naturalH: 1100,
        focalY: 0.3,
        animDelay: 300,
        mobile: { x: 25, y: 50, w: 50, h: 38 },
      }),
    ],
  };

  // ── WELCOME (hostMessage) ───────────────────────────────────────────────────
  const welcome: Section = {
    id: 'w08-welcome',
    type: 'hostMessage',
    visible: true,
    locked: false,
    layoutVariant: 'welcome-centred',
    aspectRatio: 2.2,
    mobileAspectRatio: 0.9,
    background: solid(SURFACE),
    elements: [
      text(
        'w08-welcome-title',
        'Join us as we begin our lives together',
        [10, 10, 80, 14],
        {
          fontFamily: 'Cormorant Garamond',
          fontSize: 30,
          fontWeight: 500,
          fontStyle: 'italic',
          color: TEXT,
          textAlign: 'center',
          lineHeight: 1.6,
        },
        {
          slot: 'welcome.title',
          key: 'welcome.title',
          mobile: { x: 5, y: 8, w: 90, h: 16 },
        },
      ),
      divider('w08-welcome-rule', [40, 28, 20, 1], {
        color: PRIMARY,
        opacity: 0.55,
        mobile: { x: 35, y: 28, w: 30, h: 1 },
      }),
      text(
        'w08-welcome-message',
        'Together with our families, we invite you to celebrate our wedding day.',
        [15, 32, 70, 30],
        {
          fontFamily: 'Montserrat',
          fontSize: 16,
          fontWeight: 300,
          color: MUTED,
          textAlign: 'center',
          lineHeight: 1.8,
        },
        {
          slot: 'welcome.message',
          key: 'welcome.message',
          animDelay: 100,
          mobile: { x: 5, y: 32, w: 90, h: 36 },
        },
      ),
    ],
  };

  // ── OUR STORY ──────────────────────────────────────────────────────────────
  const story: Section = {
    id: 'w08-story',
    type: 'story',
    visible: true,
    locked: false,
    layoutVariant: 'chapters-side-photo',
    aspectRatio: 1.6,
    mobileAspectRatio: 0.5,
    background: solid(BG),
    elements: [
      text(
        'w08-story-title',
        'Our Story',
        [30, 4, 40, 8],
        {
          ...headingStyle,
          fontFamily: 'Great Vibes',
          fontSize: 42,
          color: PRIMARY,
        },
        { mobile: { x: 15, y: 3.5, w: 70, h: 7 } },
      ),
      text('w08-story-ch1-title', 'How We Met', [6, 16, 38, 5], labelStyle, {
        animDelay: 80,
        mobile: { x: 5, y: 15, w: 90, h: 5 },
      }),
      text(
        'w08-story-ch1-text',
        'Two hearts, one story — it started with a smile and grew into something wonderful.',
        [6, 22, 38, 32],
        {
          fontFamily: 'Montserrat',
          fontSize: 15,
          fontWeight: 300,
          color: TEXT,
          textAlign: 'left',
          lineHeight: 1.8,
        },
        {
          slot: 'story.chapter1',
          key: 'story.chapter1',
          animDelay: 120,
          mobile: { x: 5, y: 22, w: 90, h: 32 },
        },
      ),
      image('w08-story-img1', '/samples/wedding/story-1.jpg', [48, 14, 44, 44], {
        slot: 'story.photo1',
        alt: 'Story photo',
        shape: 'rounded',
        naturalW: 800,
        naturalH: 600,
        animDelay: 100,
        mobile: { x: 5, y: 57, w: 90, h: 36 },
      }),
    ],
  };

  // ── OUR VOWS (familyList repurposed) ──────────────────────────────────────
  const vows: Section = {
    id: 'w08-vows',
    type: 'familyList',
    visible: true,
    locked: false,
    layoutVariant: 'vows-scroll',
    aspectRatio: 1.6,
    mobileAspectRatio: 0.5,
    background: solid(SURFACE),
    elements: [
      text(
        'w08-vows-title',
        'Our Vows',
        [30, 4, 40, 8],
        {
          ...headingStyle,
          fontFamily: 'Cormorant Garamond',
          fontSize: 36,
          color: PRIMARY,
          fontStyle: 'italic',
        },
        { mobile: { x: 15, y: 3.5, w: 70, h: 7 } },
      ),
      text('w08-vows-groom-label', 'His Vows', [8, 14, 38, 5], labelStyle, {
        animDelay: 80,
        mobile: { x: 5, y: 14, w: 90, h: 5 },
      }),
      text(
        'w08-vows-groom-text',
        'I, Joshua, take you, Maria, to be my wife. I promise to love you, to cherish you, to stand by your side in all seasons. This is my solemn vow.',
        [8, 20, 38, 44],
        {
          fontFamily: 'Montserrat',
          fontSize: 15,
          fontWeight: 300,
          color: TEXT,
          textAlign: 'left',
          lineHeight: 1.8,
          fontStyle: 'italic',
        },
        {
          slot: 'vows.groom',
          key: 'vows.groom',
          animDelay: 100,
          mobile: { x: 5, y: 21, w: 90, h: 48 },
        },
      ),
      divider('w08-vows-rule', [48, 14, 1, 56], {
        color: MUTED,
        opacity: 0.25,
        mobile: { x: 20, y: 74, w: 60, h: 1 },
      }),
      text('w08-vows-bride-label', 'Her Vows', [54, 14, 38, 5], labelStyle, {
        animDelay: 80,
        mobile: { x: 5, y: 78, w: 90, h: 5 },
      }),
      text(
        'w08-vows-bride-text',
        'I, Maria, take you, Joshua, to be my husband. I promise to be your partner, your confidant and your home, for all the days of my life. This is my solemn vow.',
        [54, 20, 38, 44],
        {
          fontFamily: 'Montserrat',
          fontSize: 15,
          fontWeight: 300,
          color: TEXT,
          textAlign: 'left',
          lineHeight: 1.8,
          fontStyle: 'italic',
        },
        {
          slot: 'vows.bride',
          key: 'vows.bride',
          animDelay: 100,
          mobile: { x: 5, y: 85, w: 90, h: 48 },
        },
      ),
      text(
        'w08-vows-note',
        '(Replace with your personal vows)',
        [20, 78, 60, 5],
        {
          ...labelStyle,
          opacity: 0.6,
        },
        { animDelay: 200, mobile: { x: 5, y: 136, w: 90, h: 5 } },
      ),
    ],
  };

  // ── CEREMONY & RECEPTION (eventDetails) ────────────────────────────────────
  const details: Section = {
    id: 'w08-details',
    type: 'eventDetails',
    visible: true,
    locked: false,
    layoutVariant: 'ceremony-reception-glass',
    aspectRatio: 2.6,
    mobileAspectRatio: 0.9,
    background: solid(BG),
    elements: [
      text('w08-det-title', 'The Day', [33, 4, 34, 9], headingStyle, {
        mobile: { x: 20, y: 4, w: 60, h: 8 },
      }),
      text('w08-det-ceremony-label', 'Ceremony', [8, 14, 35, 6], labelStyle, {
        animDelay: 80,
        mobile: { x: 5, y: 14, w: 90, h: 5.5 },
      }),
      text(
        'w08-det-ceremony-info',
        `${weddingLong}, 3:00 PM\nSt. John's Cathedral\nAshram Road, Ahmedabad`,
        [8, 22, 35, 28],
        bodyStyle,
        {
          slot: 'details.ceremony',
          key: 'details.ceremony',
          animDelay: 100,
          mobile: { x: 5, y: 21, w: 90, h: 28 },
        },
      ),
      divider('w08-det-rule', [46, 14, 1, 48], {
        color: MUTED,
        opacity: 0.3,
        mobile: { x: 20, y: 52, w: 60, h: 1 },
      }),
      text('w08-det-reception-label', 'Reception', [57, 14, 35, 6], labelStyle, {
        animDelay: 80,
        mobile: { x: 5, y: 56, w: 90, h: 5.5 },
      }),
      text(
        'w08-det-reception-info',
        `${weddingLong}, 7:00 PM\nThe Imperial Garden\nSG Road, Ahmedabad`,
        [57, 22, 35, 28],
        bodyStyle,
        {
          slot: 'details.reception',
          key: 'details.reception',
          animDelay: 100,
          mobile: { x: 5, y: 63, w: 90, h: 28 },
        },
      ),
    ],
  };

  // ── GALLERY ────────────────────────────────────────────────────────────────
  const gallery: Section = {
    id: 'w08-gallery',
    type: 'gallery',
    visible: true,
    locked: false,
    layoutVariant: 'justified-rows',
    aspectRatio: 1.1,
    mobileAspectRatio: 0.55,
    background: solid(SURFACE),
    elements: [
      text(
        'w08-gallery-title',
        'Our Memories',
        [25, 3.5, 50, 8],
        {
          fontFamily: 'Great Vibes',
          fontSize: 42,
          color: PRIMARY,
          textAlign: 'center',
        },
        { mobile: { x: 10, y: 3, w: 80, h: 7.5 } },
      ),
      ...Array.from({ length: 6 }, (_, i) => {
        const deskPos: [number, number, number, number][] = [
          [4, 14, 29, 36],
          [35.5, 14, 29, 36],
          [67, 14, 29, 36],
          [4, 55],
          [35.5, 55],
          [67, 55],
        ].map(
          (p) =>
            (p.length === 2 ? [p[0], p[1], 29, 36] : p) as [
              number,
              number,
              number,
              number,
            ],
        );
        const mobPos: [number, number][] = [
          [4, 13],
          [52, 13],
          [4, 42],
          [52, 42],
          [4, 71],
          [52, 71],
        ];
        return image(
          `w08-gallery-img-${i + 1}`,
          `/samples/wedding/gallery-${i + 1}.jpg`,
          deskPos[i],
          {
            slot: `gallery.${i + 1}`,
            alt: `Photo ${i + 1}`,
            shape: 'rounded',
            naturalW: 800,
            naturalH: 600,
            focalY: 0.4,
            animDelay: i * 80,
            mobile: { x: mobPos[i][0], y: mobPos[i][1], w: 44, h: 26 },
          },
        );
      }),
    ],
  };

  // ── VENUE ──────────────────────────────────────────────────────────────────
  const venue: Section = {
    id: 'w08-venue',
    type: 'venue',
    visible: true,
    locked: false,
    layoutVariant: 'address-map-button',
    aspectRatio: 2.4,
    mobileAspectRatio: 1.0,
    background: solid(BG),
    elements: [
      text('w08-venue-title', 'Venue', [30, 8, 40, 11], headingStyle, {
        mobile: { x: 20, y: 8, w: 60, h: 10 },
      }),
      divider('w08-venue-rule', [40, 22, 20, 1], {
        color: PRIMARY,
        opacity: 0.5,
        mobile: { x: 35, y: 21, w: 30, h: 1 },
      }),
      text(
        'w08-venue-name',
        "St. John's Cathedral",
        [15, 26, 70, 10],
        {
          fontFamily: 'Cormorant Garamond',
          fontSize: 24,
          fontWeight: 500,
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
        'w08-venue-address',
        'Ashram Road, Navrangpura,\nAhmedabad, Gujarat 380009',
        [20, 38, 60, 20],
        {
          fontFamily: 'Montserrat',
          fontSize: 14,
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
      button('w08-venue-map-btn', 'Open in Maps', 'map', [39, 66, 22, 14], {
        color: PRIMARY,
        animDelay: 200,
        mobile: { x: 20, y: 63, w: 60, h: 14 },
      }),
    ],
  };

  // ── WEDDING PARTY (couple) ─────────────────────────────────────────────────
  const party: Section = {
    id: 'w08-party',
    type: 'couple',
    visible: true,
    locked: false,
    layoutVariant: 'wedding-party-circles',
    aspectRatio: 2.2,
    mobileAspectRatio: 0.8,
    background: solid(SURFACE),
    elements: [
      text('w08-party-title', 'Wedding Party', [28, 4, 44, 8], headingStyle, {
        mobile: { x: 15, y: 3.5, w: 70, h: 7 },
      }),
      ...['Best Man', 'Maid of Honour', 'Groomsman', 'Bridesmaid']
        .map((role, i) => {
          const x = 8 + i * 22;
          const my = 16 + i * 22;
          return [
            image(
              `w08-party-img-${i + 1}`,
              `/samples/wedding/party-${i + 1}.jpg`,
              [x, 14, 18, 30],
              {
                slot: `party.photo${i + 1}`,
                alt: role,
                shape: 'circle',
                naturalW: 400,
                naturalH: 400,
                animDelay: i * 60,
                mobile: { x: 25, y: my, w: 50, h: 22 },
              },
            ),
            text(`w08-party-role-${i + 1}`, role, [x, 46, 18, 8], labelStyle, {
              animDelay: 60 + i * 60,
              mobile: { x: 20, y: my + 23, w: 60, h: 6 },
            }),
          ];
        })
        .flat(),
    ],
  };

  // ── RSVP ───────────────────────────────────────────────────────────────────
  const rsvp: Section = {
    id: 'w08-rsvp',
    type: 'rsvp',
    visible: true,
    locked: false,
    layoutVariant: 'centred-form',
    aspectRatio: 3.0,
    mobileAspectRatio: 1.2,
    background: solid(BG),
    elements: [
      text(
        'w08-rsvp-title',
        'Will you join us?',
        [15, 12, 70, 20],
        {
          fontFamily: 'Great Vibes',
          fontSize: 44,
          color: PRIMARY,
          textAlign: 'center',
        },
        { mobile: { x: 5, y: 10, w: 90, h: 22 } },
      ),
      text(
        'w08-rsvp-deadline',
        `Please respond by ${longDate(rsvpBy)}`,
        [20, 38, 60, 10],
        {
          fontFamily: 'Montserrat',
          fontSize: 13,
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
      button('w08-rsvp-btn', 'RSVP Now', 'rsvp', [39, 58, 22, 15], {
        color: PRIMARY,
        animDelay: 200,
        mobile: { x: 25, y: 56, w: 50, h: 15 },
      }),
    ],
  };

  // ── FOOTER ─────────────────────────────────────────────────────────────────
  const footer: Section = {
    id: 'w08-footer',
    type: 'footer',
    visible: true,
    locked: true,
    layoutVariant: 'centred-thanks',
    aspectRatio: 4.0,
    mobileAspectRatio: 2.0,
    background: solid(SURFACE),
    elements: [
      text(
        'w08-footer-message',
        'With love, Joshua & Maria',
        [15, 18, 70, 28],
        {
          fontFamily: 'Great Vibes',
          fontSize: 38,
          color: TEXT,
          textAlign: 'center',
        },
        { mobile: { x: 5, y: 14, w: 90, h: 32 } },
      ),
      text(
        'w08-footer-hashtag',
        `#JoshuaAndMaria${year}`,
        [25, 52, 50, 10],
        {
          fontFamily: 'Montserrat',
          fontSize: 12,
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
        'w08-footer-watermark',
        "Made with Let's Celebrate",
        [30, 78, 40, 8],
        {
          fontFamily: 'Montserrat',
          fontSize: 10,
          fontWeight: 300,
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
      templateId: 'wedding-08',
      templateNo: 8,
      title: 'Joshua & Maria — Celestial Vows Wedding',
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
        heading: { family: 'Cormorant Garamond', weight: 500 },
        body: { family: 'Montserrat', weight: 300 },
        script: { family: 'Great Vibes', weight: 400 },
      },
      baseFontScale: 1,
      radius: 20,
      backgroundPattern: { type: 'none', opacity: 0 },
    },
    sections: [hero, welcome, story, vows, details, gallery, venue, party, rsvp, footer],
    eventData: {
      hosts: [
        { name: 'Joshua Fernandez', role: 'Groom' },
        { name: "Maria D'Souza", role: 'Bride' },
      ],
      date: isoDate(wedding),
      time: '15:00',
      timezone: 'Asia/Kolkata',
      venue: {
        name: "St. John's Cathedral",
        address: 'Ashram Road, Navrangpura, Ahmedabad, Gujarat 380009',
        lat: 23.0225,
        lng: 72.5714,
        mapUrl: 'https://maps.google.com/?q=Ashram+Road+Ahmedabad',
      },
      schedule: [],
      rsvp: {
        enabled: true,
        deadline: isoDate(rsvpBy),
        fields: ['name', 'attending', 'guests'],
      },
    },
    seo: {
      ogTitle: 'Joshua & Maria — Wedding Invitation',
      ogDescription: `Join us for the wedding of Joshua Fernandez and Maria D'Souza on ${weddingLong} in Ahmedabad.`,
    },
    privacy: {
      noIndex: false,
    },
  };
}
