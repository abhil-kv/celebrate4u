/**
 * housewarming-02 "Modern Home" — default metadata factory
 *
 * Section order:
 *   Hero > Venue > Event Details > Gallery > Parking Notes > RSVP > Footer
 *
 * Layout coordinates: (x, y, w × h) = percentages of the section box.
 */

import type { InvitationMetadata } from '@lets-celebrate/shared';
import {
  text,
  image,
  button,
  icon,
  rsvpSection,
  footerSection,
  metaSkeleton,
} from '@/templates/_shared/factory';

export function createDefaultMetadata(draftId: string): InvitationMetadata {
  return {
    schemaVersion: 1,
    meta: metaSkeleton({
      draftId,
      eventType: 'housewarming',
      templateId: 'housewarming-02',
      templateNo: 2,
      title: 'We Moved! — Misra Housewarming',
      date: '2026-05-17',
    }),
    theme: {
      palette: {
        primary: '#1F2937',
        secondary: '#E5E7EB',
        accent: '#F59E0B',
        background: '#FAFAFA',
        surface: '#FFFFFF',
        text: '#111827',
        mutedText: '#6B7280',
      },
      fonts: {
        heading: { family: 'Sora', weight: 700 },
        body: { family: 'Inter', weight: 400 },
        script: { family: 'Space Grotesk', weight: 400 },
      },
      baseFontScale: 1,
      radius: 4,
      backgroundPattern: { type: 'none', opacity: 0 },
    },
    sections: [
      // ── HERO ────────────────────────────────────────────────────────────
      {
        id: 'hw02-hero',
        type: 'hero',
        visible: true,
        locked: true,
        layoutVariant: 'diagonal-split',
        aspectRatio: 0.75,
        background: { type: 'color', value: '#FAFAFA', overlayOpacity: 0 },
        elements: [
          image(
            'hw02-hero-house',
            '/samples/housewarming/modern-house.jpg',
            [0, 0, 62, 100],
            {
              slot: 'hero.house',
              shape: 'rect',
              orientation: 'landscape',
              z: 1,
            },
          ),
          icon('hw02-hero-key', 'ring', [66, 8, 8, 8], {
            color: '#F59E0B',
            opacity: 0.9,
            z: 3,
          }),
          text(
            'hw02-hero-moved',
            'WE MOVED.',
            [66, 20, 30, 15],
            {
              fontFamily: 'Sora',
              fontSize: 40,
              fontWeight: 700,
              textTransform: 'uppercase',
              color: '#111827',
              textAlign: 'left',
              letterSpacing: 0.02,
            },
            { z: 3 },
          ),
          text(
            'hw02-hero-sub',
            'Housewarming',
            [66, 38, 30, 6],
            {
              fontFamily: 'Space Grotesk',
              fontSize: 16,
              color: '#6B7280',
              textAlign: 'left',
            },
            { z: 3 },
          ),
          text(
            'hw02-hero-date',
            '17 May 2026 · 4 PM',
            [66, 48, 30, 5],
            {
              fontFamily: 'Inter',
              fontSize: 14,
              color: '#1F2937',
              textAlign: 'left',
            },
            { z: 3 },
          ),
          text(
            'hw02-hero-addr',
            'HSR Layout, Bengaluru',
            [66, 56, 30, 5],
            {
              fontFamily: 'Inter',
              fontSize: 13,
              color: '#6B7280',
              textAlign: 'left',
            },
            { z: 3 },
          ),
        ],
      },

      // ── VENUE / MAP ──────────────────────────────────────────────────────
      {
        id: 'hw02-venue',
        type: 'venue',
        visible: true,
        locked: false,
        layoutVariant: 'map-first',
        aspectRatio: 0.55,
        background: { type: 'color', value: '#FFFFFF', overlayOpacity: 0 },
        elements: [
          text('hw02-venue-title', 'Find Us', [30, 5, 40, 10], {
            fontFamily: 'Sora',
            fontSize: 22,
            fontWeight: 700,
            color: '#1F2937',
            textAlign: 'center',
          }),
          text(
            'hw02-venue-name',
            '52, 14th Cross, HSR Layout\nBengaluru 560102',
            [15, 20, 70, 16],
            {
              fontFamily: 'Inter',
              fontSize: 15,
              color: '#6B7280',
              textAlign: 'center',
              lineHeight: 1.8,
            },
          ),
          button('hw02-venue-google', 'Google Maps', 'map', [10, 40, 35, 10], {
            color: '#1F2937',
          }),
          button('hw02-venue-apple', 'Apple Maps', 'map', [55, 40, 35, 10], {
            color: '#1F2937',
          }),
        ],
      },

      // ── EVENT DETAILS ───────────────────────────────────────────────────
      {
        id: 'hw02-details',
        type: 'eventDetails',
        visible: true,
        locked: false,
        layoutVariant: 'info-block',
        aspectRatio: 0.42,
        background: { type: 'color', value: '#FAFAFA', overlayOpacity: 0 },
        elements: [
          text('hw02-det-title', 'THE DETAILS', [30, 8, 40, 8], {
            fontFamily: 'Space Grotesk',
            fontSize: 12,
            letterSpacing: 0.25,
            textTransform: 'uppercase',
            color: '#6B7280',
            textAlign: 'center',
          }),
          text(
            'hw02-det-info',
            'Sunday, 17 May 2026\n4:00 PM – 8:00 PM\n\n52, 14th Cross, HSR Layout\nBengaluru 560102',
            [15, 20, 70, 60],
            {
              fontFamily: 'Inter',
              fontSize: 15,
              lineHeight: 2.0,
              color: '#111827',
              textAlign: 'center',
            },
          ),
        ],
      },

      // ── GALLERY ─────────────────────────────────────────────────────────
      {
        id: 'hw02-gallery',
        type: 'gallery',
        visible: true,
        locked: false,
        layoutVariant: 'sharp-grid',
        aspectRatio: 0.7,
        background: { type: 'color', value: '#FFFFFF', overlayOpacity: 0 },
        elements: [
          text('hw02-gal-title', 'Come in, look around', [15, 4, 70, 10], {
            fontFamily: 'Sora',
            fontSize: 22,
            fontWeight: 700,
            color: '#1F2937',
            textAlign: 'center',
          }),
          image(
            'hw02-gal-1',
            '/samples/housewarming/modern-interior-1.jpg',
            [3, 16, 45, 38],
            { shape: 'rect' },
          ),
          image(
            'hw02-gal-2',
            '/samples/housewarming/modern-interior-2.jpg',
            [52, 16, 45, 38],
            { shape: 'rect' },
          ),
          image(
            'hw02-gal-3',
            '/samples/housewarming/modern-interior-3.jpg',
            [3, 57, 45, 36],
            { shape: 'rect' },
          ),
          image(
            'hw02-gal-4',
            '/samples/housewarming/modern-interior-4.jpg',
            [52, 57, 45, 36],
            { shape: 'rect' },
          ),
        ],
      },

      // ── PARKING NOTES ───────────────────────────────────────────────────
      {
        id: 'hw02-notes',
        type: 'custom',
        visible: true,
        locked: false,
        layoutVariant: 'parking-notes',
        aspectRatio: 0.38,
        background: { type: 'color', value: '#FAFAFA', overlayOpacity: 0 },
        elements: [
          text('hw02-notes-title', 'Good to Know', [20, 6, 60, 12], {
            fontFamily: 'Sora',
            fontSize: 20,
            fontWeight: 700,
            color: '#1F2937',
            textAlign: 'center',
          }),
          text(
            'hw02-notes-info',
            '🚗 Parking: The street and the building complex have parking.\n👟 Please remove shoes at the entrance.\n🐾 Pets welcome — we have a dog!',
            [10, 22, 80, 62],
            {
              fontFamily: 'Inter',
              fontSize: 14,
              lineHeight: 2.1,
              color: '#111827',
              textAlign: 'center',
            },
          ),
        ],
      },

      // ── RSVP ────────────────────────────────────────────────────────────
      rsvpSection(
        'hw02-rsvp',
        '#FFFFFF',
        'Come see the new place!',
        'RSVP by 10 May 2026',
        '#1F2937',
        'Sora',
        '#1F2937',
        'Inter',
        '#6B7280',
      ),

      // ── FOOTER ──────────────────────────────────────────────────────────
      footerSection(
        'hw02-footer',
        '#FAFAFA',
        'Home is where the heart is 🏡',
        '#MisraHousewarming',
        'Sora',
        '#F59E0B',
        'Inter',
        '#6B7280',
      ),
    ],
    eventData: {
      hosts: [
        { name: 'Aditya Misra', role: 'Host' },
        { name: 'Pooja Misra', role: 'Hostess' },
      ],
      date: '2026-05-17',
      time: '16:00',
      timezone: 'Asia/Kolkata',
      venue: {
        name: 'Misra Residence',
        address: '52, 14th Cross, HSR Layout, Bengaluru 560102',
        lat: 12.912,
        lng: 77.638,
        mapUrl: 'https://maps.google.com/?q=HSR+Layout+Bengaluru',
      },
      schedule: [
        { id: 'hw02-sch1', title: 'Arrive & Settle In', time: '4:00 PM' },
        { id: 'hw02-sch2', title: 'House Tour', time: '4:30 PM' },
        { id: 'hw02-sch3', title: 'Drinks & Snacks', time: '5:00 PM' },
        { id: 'hw02-sch4', title: 'Dinner', time: '7:00 PM' },
      ],
      rsvp: {
        enabled: true,
        deadline: '2026-05-10',
        fields: ['name', 'attending', 'guests'],
      },
    },
    seo: {
      ogTitle: 'We Moved! — Misra Housewarming',
      ogDescription:
        'Join Aditya and Pooja Misra for their housewarming party on 17 May 2026 in HSR Layout, Bengaluru.',
    },
    privacy: {
      noIndex: false,
    },
  };
}
