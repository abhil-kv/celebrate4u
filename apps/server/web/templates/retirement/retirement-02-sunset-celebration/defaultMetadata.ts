/**
 * retirement-02 "Sunset Celebration" — default metadata factory
 *
 * Section order:
 *   Hero > Quote (hostMessage) > Event Details > Gallery >
 *   Venue > Guest Wishes (gifts) > RSVP > Footer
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
      eventType: 'retirement',
      templateId: 'retirement-02',
      templateNo: 2,
      title: 'Lakshmi Iyer Retires — Sunset Celebration',
      date: '2026-07-19',
    }),
    theme: {
      palette: {
        primary: '#FF9966',
        secondary: '#FF5E62',
        accent: '#FFD9A0',
        background: '#2B1B3D',
        surface: '#3A2652',
        text: '#FFF4E6',
        mutedText: '#D6B8C8',
      },
      fonts: {
        heading: { family: 'Abril Fatface', weight: 400 },
        body: { family: 'Josefin Sans', weight: 300 },
        script: { family: 'Yellowtail', weight: 400 },
      },
      baseFontScale: 1,
      radius: 10,
    },
    sections: [
      // ── HERO ────────────────────────────────────────────────────────────
      {
        id: 'ret02-hero',
        type: 'hero',
        visible: true,
        locked: true,
        layoutVariant: 'full-bleed-portrait',
        aspectRatio: 0.95,
        background: { type: 'color', value: '#2B1B3D', overlayOpacity: 0 },
        elements: [
          image(
            'ret02-hero-portrait',
            '/samples/retirement/sunset-portrait.jpg',
            [0, 0, 100, 100],
            {
              slot: 'hero.portrait',
              shape: 'rect',
              z: 1,
              orientation: 'landscape',
            },
          ),
          text(
            'ret02-hero-quote',
            '"The best is yet to come."',
            [12, 14, 76, 14],
            {
              fontFamily: 'Yellowtail',
              fontSize: 38,
              color: '#FFD9A0',
              textAlign: 'center',
            },
            { z: 3 },
          ),
          text(
            'ret02-hero-name',
            'Mrs. Lakshmi Iyer',
            [15, 34, 70, 12],
            {
              fontFamily: 'Abril Fatface',
              fontSize: 32,
              color: '#FFF4E6',
              textAlign: 'center',
            },
            { z: 3 },
          ),
          text(
            'ret02-hero-tag',
            'Retirement Party',
            [25, 48, 50, 6],
            {
              fontFamily: 'Josefin Sans',
              fontSize: 15,
              letterSpacing: 0.2,
              color: '#D6B8C8',
              textAlign: 'center',
            },
            { z: 3 },
          ),
          text(
            'ret02-hero-date',
            '19 July 2026 · 7:00 PM',
            [25, 58, 50, 8],
            {
              fontFamily: 'Josefin Sans',
              fontSize: 14,
              color: '#FFD9A0',
              textAlign: 'center',
            },
            { z: 3 },
          ),
        ],
      },

      // ── QUOTE (hostMessage) ──────────────────────────────────────────────
      {
        id: 'ret02-quote',
        type: 'hostMessage',
        visible: true,
        locked: false,
        layoutVariant: 'quote',
        aspectRatio: 0.38,
        background: { type: 'color', value: '#3A2652', overlayOpacity: 0 },
        elements: [
          text(
            'ret02-quote-body',
            "Here's to the Next Adventure.\n\nRaise a glass to Mrs. Iyer — 30 years of dedication, wisdom and grace as a teacher. Now it's time to travel, rest and live.",
            [10, 12, 80, 68],
            {
              fontFamily: 'Josefin Sans',
              fontSize: 15,
              lineHeight: 1.9,
              color: '#FFF4E6',
              textAlign: 'center',
            },
          ),
        ],
      },

      // ── EVENT DETAILS ────────────────────────────────────────────────────
      {
        id: 'ret02-details',
        type: 'eventDetails',
        visible: true,
        locked: false,
        layoutVariant: 'dark-band',
        aspectRatio: 0.42,
        background: { type: 'color', value: '#2B1B3D', overlayOpacity: 0 },
        elements: [
          text('ret02-det-title', 'The Evening', [25, 8, 50, 14], {
            fontFamily: 'Yellowtail',
            fontSize: 32,
            color: '#FF9966',
            textAlign: 'center',
          }),
          text(
            'ret02-det-info',
            'Sunday, 19 July 2026 · 7:00 PM\nTaj Coromandel, Chennai\nSemi-Formal',
            [15, 27, 70, 50],
            {
              fontFamily: 'Josefin Sans',
              fontSize: 15,
              lineHeight: 2.0,
              color: '#FFF4E6',
              textAlign: 'center',
            },
          ),
        ],
      },

      // ── GALLERY ──────────────────────────────────────────────────────────
      {
        id: 'ret02-gallery',
        type: 'gallery',
        visible: true,
        locked: false,
        layoutVariant: 'warm-filter',
        aspectRatio: 0.65,
        background: { type: 'color', value: '#3A2652', overlayOpacity: 0 },
        elements: [
          text('ret02-gal-title', 'Memories', [28, 4, 44, 11], {
            fontFamily: 'Yellowtail',
            fontSize: 30,
            color: '#FF9966',
            textAlign: 'center',
          }),
          image(
            'ret02-gal-1',
            '/samples/retirement/sunset-gallery-1.jpg',
            [3, 16, 45, 38],
            { shape: 'rounded' },
          ),
          image(
            'ret02-gal-2',
            '/samples/retirement/sunset-gallery-2.jpg',
            [52, 16, 45, 38],
            { shape: 'rounded' },
          ),
          image(
            'ret02-gal-3',
            '/samples/retirement/sunset-gallery-3.jpg',
            [3, 57, 45, 36],
            { shape: 'rounded' },
          ),
          image(
            'ret02-gal-4',
            '/samples/retirement/sunset-gallery-4.jpg',
            [52, 57, 45, 36],
            { shape: 'rounded' },
          ),
        ],
      },

      // ── VENUE ─────────────────────────────────────────────────────────────
      venueSection(
        'ret02-venue',
        '#3A2652',
        'Taj Coromandel',
        '37, Mahatma Gandhi Road\nChennai 600034',
        'Abril Fatface',
        '#FF9966',
        'Josefin Sans',
        '#FFF4E6',
        '#FF9966',
      ),

      // ── GUEST WISHES (gifts) ──────────────────────────────────────────────
      {
        id: 'ret02-wishes',
        type: 'gifts',
        visible: true,
        locked: false,
        layoutVariant: 'wishes',
        aspectRatio: 0.42,
        background: { type: 'color', value: '#2B1B3D', overlayOpacity: 0 },
        elements: [
          text('ret02-wishes-title', 'Leave a Wish', [25, 6, 50, 14], {
            fontFamily: 'Yellowtail',
            fontSize: 30,
            color: '#FF9966',
            textAlign: 'center',
          }),
          text(
            'ret02-wishes-info',
            "Share your best wishes for Mrs. Iyer's retirement.\n\nWrite a note below — we'll compile them into a memory book for her.",
            [10, 24, 80, 55],
            {
              fontFamily: 'Josefin Sans',
              fontSize: 14,
              lineHeight: 1.9,
              color: '#FFF4E6',
              textAlign: 'center',
            },
          ),
        ],
      },

      // ── RSVP ─────────────────────────────────────────────────────────────
      rsvpSection(
        'ret02-rsvp',
        '#3A2652',
        'Will you be there?',
        'Please respond by 12 July 2026',
        '#FF9966',
        'Yellowtail',
        '#FF9966',
        'Josefin Sans',
        '#D6B8C8',
      ),

      // ── FOOTER ───────────────────────────────────────────────────────────
      footerSection(
        'ret02-footer',
        '#2B1B3D',
        'Bon Voyage, Mrs. Iyer! 🌅',
        '#LakshmiRetires2026',
        'Yellowtail',
        '#FF9966',
        'Josefin Sans',
        '#D6B8C8',
      ),
    ],
    eventData: {
      hosts: [{ name: 'Lakshmi Iyer', role: 'Retiree' }],
      date: '2026-07-19',
      time: '19:00',
      timezone: 'Asia/Kolkata',
      venue: {
        name: 'Taj Coromandel',
        address: '37, Mahatma Gandhi Road, Chennai 600034',
        lat: 13.066,
        lng: 80.249,
        mapUrl: 'https://maps.google.com/?q=Taj+Coromandel+Chennai',
      },
      schedule: [
        { id: 'ret02-sch1', title: 'Cocktail Reception', time: '7:00 PM' },
        { id: 'ret02-sch2', title: 'Dinner', time: '8:00 PM' },
        { id: 'ret02-sch3', title: 'Speeches', time: '9:30 PM' },
      ],
      rsvp: {
        enabled: true,
        deadline: '2026-07-12',
        fields: ['name', 'attending', 'guests', 'message'],
      },
    },
    seo: {
      ogTitle: 'Lakshmi Iyer Retires — Sunset Celebration',
      ogDescription:
        "Raise a glass to Mrs. Lakshmi Iyer's retirement on 19 July 2026 at Taj Coromandel, Chennai.",
    },
    privacy: {
      noIndex: false,
    },
  };
}
