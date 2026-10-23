/**
 * birthday-01 "Confetti Pop" — default metadata factory
 *
 * Section order:
 *   Hero > Party details > Countdown > Activities > Gallery (stickers) >
 *   Venue > RSVP > Footer
 *
 * Layout coordinates: (x, y, w × h) = percentages of the section box.
 */

import type { InvitationMetadata } from '@lets-celebrate/shared';
import {
  text,
  image,
  button,
  countdown,
  rsvpSection,
  footerSection,
  venueSection,
  metaSkeleton,
} from '@/templates/_shared/factory';

export function createDefaultMetadata(draftId: string): InvitationMetadata {
  return {
    schemaVersion: 1,
    meta: metaSkeleton({
      draftId,
      eventType: 'birthday',
      templateId: 'birthday-01',
      templateNo: 1,
      title: "Rohan's 7th Birthday Party",
      date: '2026-03-14',
    }),
    theme: {
      palette: {
        primary: '#FF4D6D',
        secondary: '#FFC300',
        accent: '#3A86FF',
        background: '#FFF9E6',
        surface: '#FFFFFF',
        text: '#2B2D42',
        mutedText: '#6B6F85',
      },
      fonts: {
        heading: { family: 'Baloo 2', weight: 800 },
        body: { family: 'Nunito', weight: 600 },
        script: { family: 'Pacifico', weight: 400 },
      },
      baseFontScale: 1,
      radius: 20,
      backgroundPattern: { type: 'confetti', opacity: 0.4 },
    },
    sections: [
      // ── HERO ────────────────────────────────────────────────────────────
      {
        id: 'bday01-hero',
        type: 'hero',
        visible: true,
        locked: true,
        layoutVariant: 'age-number',
        aspectRatio: 1.0,
        background: { type: 'color', value: '#FFF9E6', overlayOpacity: 0 },
        elements: [
          text('bday01-hero-pre', 'Rohan is turning', [20, 6, 60, 6], {
            fontFamily: 'Baloo 2',
            fontSize: 22,
            fontWeight: 800,
            color: '#FF4D6D',
            textAlign: 'center',
          }),
          text(
            'bday01-hero-age',
            '7',
            [34, 10, 32, 50],
            {
              fontFamily: 'Baloo 2',
              fontSize: 120,
              fontWeight: 800,
              color: '#FFC300',
              textAlign: 'center',
            },
            { rotation: -5, z: 1 },
          ),
          image(
            'bday01-hero-badge',
            '/samples/birthday/child-portrait.jpg',
            [58, 40, 26, 34],
            {
              slot: 'hero.badge',
              shape: 'circle',
              z: 2,
              mobile: { x: 35, y: 55, w: 30, h: 36 },
            },
          ),
          text(
            'bday01-hero-title',
            'COME PARTY WITH US!',
            [15, 66, 70, 9],
            {
              fontFamily: 'Baloo 2',
              fontSize: 20,
              fontWeight: 800,
              color: '#2B2D42',
              textAlign: 'center',
            },
            { z: 2 },
          ),
          text(
            'bday01-hero-date',
            'Saturday, 14 March 2026 · 11 AM',
            [15, 77, 70, 6],
            {
              fontFamily: 'Nunito',
              fontSize: 15,
              color: '#6B6F85',
              textAlign: 'center',
            },
            { z: 2 },
          ),
          button('bday01-hero-cta', 'Save the Date', 'calendar', [32, 86, 36, 7], {
            color: '#FF4D6D',
          }),
        ],
      },

      // ── PARTY DETAILS ───────────────────────────────────────────────────
      {
        id: 'bday01-details',
        type: 'eventDetails',
        visible: true,
        locked: false,
        layoutVariant: 'info-block',
        aspectRatio: 0.5,
        background: { type: 'color', value: '#FFFFFF', overlayOpacity: 0 },
        elements: [
          text('bday01-det-title', 'Party Details', [20, 6, 60, 11], {
            fontFamily: 'Baloo 2',
            fontSize: 28,
            fontWeight: 800,
            color: '#FF4D6D',
            textAlign: 'center',
          }),
          text(
            'bday01-det-info',
            '🎂 When: Saturday, 14 March 2026 at 11 AM\n🏠 Where: The Sharma House, Bengaluru\n🎈 Cake, games, bouncy castle & more!',
            [10, 22, 80, 55],
            {
              fontFamily: 'Nunito',
              fontSize: 16,
              lineHeight: 2.0,
              color: '#2B2D42',
              textAlign: 'center',
            },
          ),
        ],
      },

      // ── COUNTDOWN ───────────────────────────────────────────────────────
      {
        id: 'bday01-countdown',
        type: 'countdown',
        visible: true,
        locked: false,
        layoutVariant: 'four-blocks',
        aspectRatio: 0.3,
        background: { type: 'color', value: '#FFF9E6', overlayOpacity: 0 },
        elements: [
          text('bday01-cd-lbl', 'Until the Party!', [20, 5, 60, 20], {
            fontFamily: 'Pacifico',
            fontSize: 28,
            color: '#FF4D6D',
            textAlign: 'center',
          }),
          countdown('bday01-cd-timer', [10, 30, 80, 55], { color: '#2B2D42' }),
        ],
      },

      // ── ACTIVITIES ──────────────────────────────────────────────────────
      {
        id: 'bday01-activities',
        type: 'custom',
        visible: true,
        locked: false,
        layoutVariant: 'activities',
        aspectRatio: 0.55,
        background: { type: 'color', value: '#FFFFFF', overlayOpacity: 0 },
        elements: [
          text('bday01-act-title', "What's On?", [20, 5, 60, 12], {
            fontFamily: 'Baloo 2',
            fontSize: 28,
            fontWeight: 800,
            color: '#FF4D6D',
            textAlign: 'center',
          }),
          text(
            'bday01-act-list',
            '🎪 Bouncy Castle\n🎩 Magic Show\n🎂 Cake Cutting\n🎮 Games Galore\n🎁 Party Bags',
            [15, 20, 70, 70],
            {
              fontFamily: 'Nunito',
              fontSize: 18,
              lineHeight: 2.2,
              color: '#2B2D42',
              textAlign: 'center',
            },
          ),
        ],
      },

      // ── GALLERY (stickers) ──────────────────────────────────────────────
      {
        id: 'bday01-gallery',
        type: 'gallery',
        visible: true,
        locked: false,
        layoutVariant: 'sticker-collage',
        aspectRatio: 0.7,
        background: { type: 'color', value: '#FFF9E6', overlayOpacity: 0 },
        elements: [
          text('bday01-gal-title', 'Memories', [25, 3, 50, 10], {
            fontFamily: 'Pacifico',
            fontSize: 34,
            color: '#FFC300',
            textAlign: 'center',
          }),
          image('bday01-gal-1', '/samples/birthday/pop-gallery-1.jpg', [5, 15, 20, 30], {
            shape: 'rounded',
            rotation: 3,
          }),
          image('bday01-gal-2', '/samples/birthday/pop-gallery-2.jpg', [28, 12, 20, 32], {
            shape: 'rounded',
            rotation: -4,
          }),
          image('bday01-gal-3', '/samples/birthday/pop-gallery-3.jpg', [51, 15, 20, 30], {
            shape: 'rounded',
            rotation: 5,
          }),
          image('bday01-gal-4', '/samples/birthday/pop-gallery-4.jpg', [74, 12, 20, 32], {
            shape: 'rounded',
            rotation: -3,
          }),
        ],
      },

      // ── VENUE ───────────────────────────────────────────────────────────
      venueSection(
        'bday01-venue',
        '#FFFFFF',
        'The Sharma House',
        '12, Jacaranda Lane\nBengaluru 560001',
        'Baloo 2',
        '#FF4D6D',
        'Nunito',
        '#2B2D42',
        '#FF4D6D',
      ),

      // ── RSVP ────────────────────────────────────────────────────────────
      rsvpSection(
        'bday01-rsvp',
        '#FFF9E6',
        'Coming to the party?',
        'Please let us know by 7 March 2026',
        '#FF4D6D',
        'Pacifico',
        '#FF4D6D',
        'Nunito',
        '#6B6F85',
      ),

      // ── FOOTER ──────────────────────────────────────────────────────────
      footerSection(
        'bday01-footer',
        '#FFF9E6',
        'See you there! 🎉',
        '#RohanTurns7',
        'Pacifico',
        '#FF4D6D',
        'Nunito',
        '#6B6F85',
      ),
    ],
    eventData: {
      hosts: [{ name: 'The Sharma Family' }],
      date: '2026-03-14',
      time: '11:00',
      timezone: 'Asia/Kolkata',
      venue: {
        name: 'The Sharma House',
        address: '12, Jacaranda Lane, Bengaluru 560001',
      },
      schedule: [
        { id: 'bday01-sch1', title: 'Arrive & Play', time: '11:00 AM' },
        { id: 'bday01-sch2', title: 'Cake Cutting', time: '12:30 PM' },
        { id: 'bday01-sch3', title: 'Lunch & Games', time: '1:00 PM' },
      ],
      rsvp: {
        enabled: true,
        deadline: '2026-03-07',
        fields: ['name', 'attending', 'guests'],
      },
    },
    seo: {
      ogTitle: "Rohan's 7th Birthday Party",
      ogDescription:
        "Join us for Rohan's 7th birthday party on 14 March 2026 in Bengaluru!",
    },
    privacy: {
      noIndex: false,
    },
  };
}
