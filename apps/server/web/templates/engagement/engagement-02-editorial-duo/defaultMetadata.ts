/**
 * engagement-02 "Editorial Duo" — default metadata factory
 *
 * Section order:
 *   Hero (magazine cover) > Date feature > Duo > Details > Gallery (mosaic) >
 *   Venue > RSVP > Footer
 *
 * Layout coordinates: (x, y, w × h) = percentages of the section box.
 */

import type { InvitationMetadata } from '@lets-celebrate/shared';
import {
  text,
  image,
  divider,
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
      eventType: 'engagement',
      templateId: 'engagement-02',
      templateNo: 2,
      title: 'Sahil + Isha — Engagement Party',
      date: '2026-12-12',
    }),
    theme: {
      palette: {
        primary: '#111111',
        secondary: '#FFFFFF',
        accent: '#C9A24B',
        background: '#F5F5F2',
        surface: '#FFFFFF',
        text: '#111111',
        mutedText: '#6F6F6F',
      },
      fonts: {
        heading: { family: 'Bodoni Moda', weight: 700 },
        body: { family: 'Inter', weight: 400 },
        script: { family: 'Space Mono', weight: 400 },
      },
      baseFontScale: 1,
      radius: 0,
      backgroundPattern: { type: 'none', opacity: 0 },
    },
    sections: [
      // ── HERO (magazine cover) ───────────────────────────────────────────
      {
        id: 'eng02-hero',
        type: 'hero',
        visible: true,
        locked: true,
        layoutVariant: 'magazine-cover',
        aspectRatio: 1.0,
        background: { type: 'color', value: '#F5F5F2', overlayOpacity: 0 },
        elements: [
          text('eng02-hero-masthead', 'THE ENGAGEMENT', [5, 3, 90, 8], {
            fontFamily: 'Space Mono',
            fontSize: 12,
            letterSpacing: 0.3,
            textTransform: 'uppercase',
            color: '#6F6F6F',
            textAlign: 'center',
          }),
          text(
            'eng02-hero-date',
            '12.12.26',
            [5, 12, 55, 26],
            {
              fontFamily: 'Bodoni Moda',
              fontSize: 80,
              fontWeight: 700,
              color: '#111111',
            },
            { z: 2 },
          ),
          image(
            'eng02-hero-tall',
            '/samples/engagement/editorial-tall.jpg',
            [55, 12, 38, 60],
            {
              slot: 'hero.tall',
              shape: 'rect',
              z: 1,
            },
          ),
          image(
            'eng02-hero-small',
            '/samples/engagement/editorial-small.jpg',
            [35, 52, 32, 26],
            {
              slot: 'hero.small',
              shape: 'rect',
              z: 3,
              rotation: 0,
            },
          ),
          text(
            'eng02-hero-names',
            'SAHIL + ISHA',
            [5, 80, 60, 10],
            {
              fontFamily: 'Bodoni Moda',
              fontSize: 26,
              fontWeight: 700,
              color: '#111111',
            },
            { z: 2 },
          ),
          divider('eng02-hero-rule1', [5, 10, 90, 1], { color: '#C9A24B', opacity: 0.6 }),
          divider('eng02-hero-rule2', [5, 78, 90, 1], { color: '#C9A24B', opacity: 0.6 }),
          text(
            'eng02-hero-tag',
            'Vol. 1 / Forever',
            [70, 90, 25, 4],
            {
              fontFamily: 'Space Mono',
              fontSize: 10,
              color: '#6F6F6F',
            },
            { z: 2 },
          ),
        ],
      },

      // ── DATE FEATURE ────────────────────────────────────────────────────
      {
        id: 'eng02-feature',
        type: 'hostMessage',
        visible: true,
        locked: false,
        layoutVariant: 'date-feature',
        aspectRatio: 0.35,
        background: { type: 'color', value: '#C9A24B', overlayOpacity: 0 },
        elements: [
          text('eng02-feat-date', '12.12.26', [15, 10, 70, 55], {
            fontFamily: 'Bodoni Moda',
            fontSize: 60,
            fontWeight: 700,
            color: '#FFFFFF',
            textAlign: 'center',
          }),
          text('eng02-feat-quote', 'Said yes. And we want you there.', [15, 72, 70, 15], {
            fontFamily: 'Inter',
            fontSize: 16,
            color: '#FFFFFF',
            textAlign: 'center',
          }),
        ],
      },

      // ── DUO ─────────────────────────────────────────────────────────────
      {
        id: 'eng02-duo',
        type: 'couple',
        visible: true,
        locked: false,
        layoutVariant: 'duo-split',
        aspectRatio: 0.55,
        background: { type: 'color', value: '#F5F5F2', overlayOpacity: 0 },
        elements: [
          text('eng02-duo-title', 'SAHIL + ISHA', [20, 5, 60, 12], {
            fontFamily: 'Bodoni Moda',
            fontSize: 30,
            fontWeight: 700,
            color: '#111111',
            textAlign: 'center',
          }),
          text('eng02-duo-a', 'Sahil Kapoor\nFilm Director\nMumbai', [5, 22, 44, 40], {
            fontFamily: 'Inter',
            fontSize: 14,
            textAlign: 'center',
            color: '#111111',
            lineHeight: 2.0,
          }),
          text('eng02-duo-b', 'Isha Grover\nFashion Designer\nDelhi', [51, 22, 44, 40], {
            fontFamily: 'Inter',
            fontSize: 14,
            textAlign: 'center',
            color: '#111111',
            lineHeight: 2.0,
          }),
          divider('eng02-duo-div', [49, 22, 1, 40], { color: '#C9A24B', opacity: 0.4 }),
        ],
      },

      // ── DETAILS ─────────────────────────────────────────────────────────
      {
        id: 'eng02-details',
        type: 'eventDetails',
        visible: true,
        locked: false,
        layoutVariant: 'dark-band',
        aspectRatio: 0.4,
        background: { type: 'color', value: '#111111', overlayOpacity: 0 },
        elements: [
          text('eng02-det-title', 'THE DETAILS', [30, 8, 40, 8], {
            fontFamily: 'Space Mono',
            fontSize: 12,
            letterSpacing: 0.3,
            color: '#C9A24B',
            textAlign: 'center',
            textTransform: 'uppercase',
          }),
          text(
            'eng02-det-info',
            '12 December 2026\n7:00 PM onwards\nHyatt Regency, Delhi',
            [15, 22, 70, 45],
            {
              fontFamily: 'Inter',
              fontSize: 16,
              color: '#FFFFFF',
              textAlign: 'center',
              lineHeight: 2.0,
            },
          ),
        ],
      },

      // ── GALLERY (mosaic) ────────────────────────────────────────────────
      {
        id: 'eng02-gallery',
        type: 'gallery',
        visible: true,
        locked: false,
        layoutVariant: 'mosaic',
        aspectRatio: 0.8,
        background: { type: 'color', value: '#F5F5F2', overlayOpacity: 0 },
        elements: [
          text('eng02-gal-title', 'Together', [30, 3, 40, 9], {
            fontFamily: 'Bodoni Moda',
            fontSize: 38,
            fontWeight: 700,
            color: '#111111',
            textAlign: 'center',
          }),
          image('eng02-gal-1', '/samples/engagement/duo-gallery-1.jpg', [3, 14, 45, 44], {
            shape: 'rect',
          }),
          image(
            'eng02-gal-2',
            '/samples/engagement/duo-gallery-2.jpg',
            [51, 14, 45, 20],
            { shape: 'rect' },
          ),
          image(
            'eng02-gal-3',
            '/samples/engagement/duo-gallery-3.jpg',
            [51, 37, 21, 21],
            { shape: 'rect' },
          ),
          image(
            'eng02-gal-4',
            '/samples/engagement/duo-gallery-4.jpg',
            [75, 37, 21, 21],
            { shape: 'rect' },
          ),
          image('eng02-gal-5', '/samples/engagement/duo-gallery-5.jpg', [3, 61, 93, 22], {
            shape: 'rect',
            orientation: 'landscape',
          }),
        ],
      },

      // ── VENUE ───────────────────────────────────────────────────────────
      venueSection(
        'eng02-venue',
        '#FFFFFF',
        'Hyatt Regency Delhi',
        'Ring Road, Bhikaji Cama Place\nNew Delhi 110066',
        'Bodoni Moda',
        '#111111',
        'Inter',
        '#6F6F6F',
        '#111111',
      ),

      // ── RSVP ────────────────────────────────────────────────────────────
      rsvpSection(
        'eng02-rsvp',
        '#F5F5F2',
        'Join Our Story',
        'RSVP by 28 November 2026',
        '#111111',
        'Bodoni Moda',
        '#111111',
        'Inter',
        '#6F6F6F',
      ),

      // ── FOOTER ──────────────────────────────────────────────────────────
      footerSection(
        'eng02-footer',
        '#111111',
        'Sahil + Isha',
        '#SahilAndIsha1212',
        'Bodoni Moda',
        '#C9A24B',
        'Space Mono',
        '#C9A24B',
      ),
    ],
    eventData: {
      hosts: [{ name: 'Sahil Kapoor' }, { name: 'Isha Grover' }],
      date: '2026-12-12',
      time: '19:00',
      timezone: 'Asia/Kolkata',
      venue: {
        name: 'Hyatt Regency Delhi',
        address: 'Ring Road, Bhikaji Cama Place, New Delhi 110066',
        lat: 28.568,
        lng: 77.185,
        mapUrl: 'https://maps.google.com/?q=Hyatt+Regency+Delhi',
      },
      schedule: [
        { id: 'eng02-sch1', title: 'Cocktail Reception', time: '7:00 PM' },
        { id: 'eng02-sch2', title: 'Dinner & Celebration', time: '8:30 PM' },
      ],
      rsvp: {
        enabled: true,
        deadline: '2026-11-28',
        fields: ['name', 'attending', 'guests', 'message'],
      },
    },
    seo: {
      ogTitle: 'Sahil + Isha — Engagement Party',
      ogDescription:
        'Celebrate the engagement of Sahil Kapoor and Isha Grover on 12 December 2026.',
    },
    privacy: {
      noIndex: false,
    },
  };
}
