/**
 * graduation-02 "Future Bright" — default metadata factory
 *
 * Section order:
 *   Hero > Achievements Strip (custom) > Event Details > Gallery >
 *   Venue > RSVP > Footer
 */

import type { InvitationMetadata } from '@lets-celebrate/shared';
import {
  text,
  image,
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
      eventType: 'graduation',
      templateId: 'graduation-02',
      templateNo: 2,
      title: 'Kunal Verma — Graduation Party',
      date: '2026-06-21',
    }),
    theme: {
      palette: {
        primary: '#7F5AF0',
        secondary: '#2CB1BC',
        accent: '#FFD166',
        background: '#0E0B1F',
        surface: '#1A1535',
        text: '#FFFFFF',
        mutedText: '#B7B0D6',
      },
      fonts: {
        heading: { family: 'Syne', weight: 800 },
        body: { family: 'DM Sans', weight: 400 },
        script: { family: 'Space Grotesk', weight: 700 },
      },
      baseFontScale: 1,
      radius: 12,
    },
    sections: [
      // ── HERO ────────────────────────────────────────────────────────────
      {
        id: 'grad02-hero',
        type: 'hero',
        visible: true,
        locked: true,
        layoutVariant: 'dark-gradient',
        aspectRatio: 0.95,
        background: { type: 'color', value: '#0E0B1F', overlayOpacity: 0 },
        elements: [
          text(
            'grad02-hero-class',
            "CLASS OF '26",
            [5, 8, 90, 28],
            {
              fontFamily: 'Syne',
              fontSize: 56,
              fontWeight: 800,
              color: '#7F5AF0',
              textAlign: 'center',
            },
            { z: 2 },
          ),
          image(
            'grad02-hero-photo',
            '/samples/graduation/future-graduate.jpg',
            [58, 38, 34, 46],
            {
              slot: 'hero.graduate',
              shape: 'circle',
              z: 3,
            },
          ),
          text(
            'grad02-hero-name',
            'KUNAL VERMA',
            [5, 42, 50, 14],
            {
              fontFamily: 'Syne',
              fontSize: 28,
              fontWeight: 800,
              color: '#FFFFFF',
              textAlign: 'left',
            },
            { z: 3 },
          ),
          text(
            'grad02-hero-tag',
            'Graduation Party',
            [5, 60, 40, 6],
            {
              fontFamily: 'DM Sans',
              fontSize: 13,
              color: '#B7B0D6',
              textAlign: 'left',
            },
            { z: 3 },
          ),
          text(
            'grad02-hero-date',
            '21 June 2026 · 8 PM',
            [5, 68, 45, 8],
            {
              fontFamily: 'Space Grotesk',
              fontSize: 14,
              color: '#FFD166',
              textAlign: 'left',
              letterSpacing: 0.05,
            },
            { z: 3 },
          ),
        ],
      },

      // ── ACHIEVEMENTS STRIP (custom) ──────────────────────────────────────
      {
        id: 'grad02-achievements',
        type: 'custom',
        visible: true,
        locked: false,
        layoutVariant: 'achievements-strip',
        aspectRatio: 0.4,
        background: { type: 'color', value: '#1A1535', overlayOpacity: 0 },
        elements: [
          text('grad02-ach-title', 'Highlights', [25, 5, 50, 12], {
            fontFamily: 'Syne',
            fontSize: 22,
            fontWeight: 800,
            color: '#FFD166',
            textAlign: 'center',
          }),
          text(
            'grad02-ach-chips',
            "First Class Honours · Dean's List · Hackathon Winner · Internship @ Amazon · Research Grant · Student Council President",
            [5, 22, 90, 65],
            {
              fontFamily: 'DM Sans',
              fontSize: 14,
              lineHeight: 2.2,
              color: '#FFFFFF',
              textAlign: 'center',
            },
          ),
        ],
      },

      // ── EVENT DETAILS ────────────────────────────────────────────────────
      {
        id: 'grad02-details',
        type: 'eventDetails',
        visible: true,
        locked: false,
        layoutVariant: 'dark-band',
        aspectRatio: 0.42,
        background: { type: 'color', value: '#0E0B1F', overlayOpacity: 0 },
        elements: [
          text('grad02-det-title', 'THE PARTY', [30, 8, 40, 12], {
            fontFamily: 'Space Grotesk',
            fontSize: 16,
            letterSpacing: 0.2,
            color: '#7F5AF0',
            textAlign: 'center',
          }),
          text(
            'grad02-det-info',
            '21 June 2026 · 8:00 PM\nThe Loft, Koramangala, Bengaluru\nDress: Party & Glow',
            [15, 25, 70, 50],
            {
              fontFamily: 'DM Sans',
              fontSize: 15,
              lineHeight: 2.0,
              color: '#FFFFFF',
              textAlign: 'center',
            },
          ),
        ],
      },

      // ── GALLERY ──────────────────────────────────────────────────────────
      {
        id: 'grad02-gallery',
        type: 'gallery',
        visible: true,
        locked: false,
        layoutVariant: 'masonry-rounded',
        aspectRatio: 0.65,
        background: { type: 'color', value: '#1A1535', overlayOpacity: 0 },
        elements: [
          text('grad02-gal-title', 'Memories', [30, 4, 40, 10], {
            fontFamily: 'Syne',
            fontSize: 22,
            fontWeight: 800,
            color: '#7F5AF0',
            textAlign: 'center',
          }),
          image(
            'grad02-gal-1',
            '/samples/graduation/future-gallery-1.jpg',
            [3, 16, 45, 38],
            { shape: 'rounded' },
          ),
          image(
            'grad02-gal-2',
            '/samples/graduation/future-gallery-2.jpg',
            [52, 16, 45, 38],
            { shape: 'rounded' },
          ),
          image(
            'grad02-gal-3',
            '/samples/graduation/future-gallery-3.jpg',
            [3, 57, 45, 36],
            { shape: 'rounded' },
          ),
          image(
            'grad02-gal-4',
            '/samples/graduation/future-gallery-4.jpg',
            [52, 57, 45, 36],
            { shape: 'rounded' },
          ),
        ],
      },

      // ── VENUE ─────────────────────────────────────────────────────────────
      venueSection(
        'grad02-venue',
        '#0E0B1F',
        'The Loft, Koramangala',
        '5th Floor, 100 Feet Road\nBengaluru 560034',
        'Syne',
        '#7F5AF0',
        'DM Sans',
        '#B7B0D6',
        '#7F5AF0',
      ),

      // ── RSVP ─────────────────────────────────────────────────────────────
      rsvpSection(
        'grad02-rsvp',
        '#1A1535',
        "Let's party!",
        'RSVP by 14 June 2026',
        '#7F5AF0',
        'Syne',
        '#FFD166',
        'DM Sans',
        '#B7B0D6',
      ),

      // ── FOOTER ───────────────────────────────────────────────────────────
      footerSection(
        'grad02-footer',
        '#0E0B1F',
        'Future is Bright! ✨',
        '#KunalGraduates2026',
        'Syne',
        '#7F5AF0',
        'DM Sans',
        '#B7B0D6',
      ),
    ],
    eventData: {
      hosts: [{ name: 'Kunal Verma' }],
      date: '2026-06-21',
      time: '20:00',
      timezone: 'Asia/Kolkata',
      venue: {
        name: 'The Loft, Koramangala',
        address: '5th Floor, 100 Feet Road, Bengaluru 560034',
      },
      schedule: [
        { id: 'grad02-sch1', title: 'Arrive & Mingle', time: '8:00 PM' },
        { id: 'grad02-sch2', title: 'Dinner & Drinks', time: '9:00 PM' },
        { id: 'grad02-sch3', title: 'Dance Floor', time: '10:30 PM' },
      ],
      rsvp: {
        enabled: true,
        deadline: '2026-06-14',
        fields: ['name', 'attending', 'guests'],
      },
    },
    seo: {
      ogTitle: 'Kunal Verma — Graduation Party',
      ogDescription:
        'Celebrate with Kunal Verma at his graduation party on 21 June 2026 in Bengaluru.',
    },
    privacy: {
      noIndex: false,
    },
  };
}
