/**
 * anniversary-01 "Years Together" — default metadata factory
 *
 * Section order:
 *   Hero > Years counter > Journey > Gallery > Event details > Venue > RSVP > Footer
 *
 * Layout coordinates: (x, y, w × h) = percentages of the section box.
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
      eventType: 'anniversary',
      templateId: 'anniversary-01',
      templateNo: 1,
      title: 'Suresh & Kamala — 25 Years of Love',
      date: '2026-03-08',
    }),
    theme: {
      palette: {
        primary: '#8C5A3C',
        secondary: '#D9B38C',
        accent: '#B8432F',
        background: '#F6EBDD',
        surface: '#FFF8EE',
        text: '#3E2A1D',
        mutedText: '#8B7360',
      },
      fonts: {
        heading: { family: 'Playfair Display', weight: 700 },
        body: { family: 'Lora', weight: 400 },
        script: { family: 'Homemade Apple', weight: 400 },
      },
      baseFontScale: 1,
      radius: 12,
      backgroundPattern: { type: 'none', opacity: 0 },
    },
    sections: [
      // ── HERO ────────────────────────────────────────────────────────────
      {
        id: 'ann01-hero',
        type: 'hero',
        visible: true,
        locked: true,
        layoutVariant: 'heart-centred',
        aspectRatio: 0.95,
        background: { type: 'color', value: '#F6EBDD', overlayOpacity: 0 },
        elements: [
          text(
            'ann01-hero-years',
            '25',
            [25, 8, 50, 60],
            {
              fontFamily: 'Playfair Display',
              fontSize: 110,
              fontWeight: 700,
              color: '#D9B38C',
              textAlign: 'center',
              opacity: 0.15,
            },
            { z: 1 },
          ),
          image(
            'ann01-hero-couple',
            '/samples/anniversary/couple-heart.jpg',
            [30, 14, 40, 46],
            {
              slot: 'hero.couple',
              shape: 'heart',
              z: 2,
              mobile: { x: 15, y: 12, w: 70, h: 45 },
            },
          ),
          text(
            'ann01-hero-yol',
            'Years of Love',
            [20, 62, 60, 8],
            {
              fontFamily: 'Homemade Apple',
              fontSize: 28,
              color: '#B8432F',
              textAlign: 'center',
            },
            { z: 3 },
          ),
          text(
            'ann01-hero-names',
            'Suresh & Kamala',
            [15, 72, 70, 9],
            {
              fontFamily: 'Playfair Display',
              fontSize: 24,
              fontWeight: 700,
              fontStyle: 'italic',
              color: '#3E2A1D',
              textAlign: 'center',
            },
            { z: 3 },
          ),
          text(
            'ann01-hero-date',
            'Celebrating 25 Years · 8 March 2026',
            [20, 83, 60, 5],
            {
              fontFamily: 'Lora',
              fontSize: 14,
              color: '#8B7360',
              textAlign: 'center',
            },
            { z: 3 },
          ),
        ],
      },

      // ── YEARS COUNTER ───────────────────────────────────────────────────
      {
        id: 'ann01-counter',
        type: 'custom',
        visible: true,
        locked: false,
        layoutVariant: 'years-counter',
        aspectRatio: 0.35,
        background: { type: 'color', value: '#FFF8EE', overlayOpacity: 0 },
        elements: [
          text('ann01-counter-title', '25 Years of Us', [15, 8, 70, 16], {
            fontFamily: 'Playfair Display',
            fontSize: 28,
            fontWeight: 700,
            fontStyle: 'italic',
            color: '#8C5A3C',
            textAlign: 'center',
          }),
          text(
            'ann01-counter-body',
            'From 1999 to 2024 — a journey of love, laughter and cherished memories shared together.',
            [10, 30, 80, 50],
            {
              fontFamily: 'Lora',
              fontSize: 16,
              lineHeight: 1.8,
              color: '#3E2A1D',
              textAlign: 'center',
            },
          ),
        ],
      },

      // ── STORY / JOURNEY ─────────────────────────────────────────────────
      {
        id: 'ann01-story',
        type: 'story',
        visible: true,
        locked: false,
        layoutVariant: 'journey-timeline',
        aspectRatio: 1.1,
        background: { type: 'color', value: '#F6EBDD', overlayOpacity: 0 },
        elements: [
          text('ann01-story-title', 'Our Journey', [25, 2, 50, 8], {
            fontFamily: 'Homemade Apple',
            fontSize: 32,
            color: '#B8432F',
            textAlign: 'center',
          }),
          text('ann01-story-1999', '1999 — We met', [20, 14, 65, 8], {
            fontFamily: 'Lora',
            fontSize: 16,
            fontStyle: 'italic',
            color: '#3E2A1D',
            textAlign: 'left',
          }),
          text('ann01-story-2001', "2001 — We said 'I do'", [20, 30, 65, 8], {
            fontFamily: 'Lora',
            fontSize: 16,
            fontStyle: 'italic',
            color: '#3E2A1D',
            textAlign: 'left',
          }),
          text('ann01-story-2008', '2008 — Our first home', [20, 46, 65, 8], {
            fontFamily: 'Lora',
            fontSize: 16,
            fontStyle: 'italic',
            color: '#3E2A1D',
            textAlign: 'left',
          }),
          text('ann01-story-2026', '2026 — Silver Jubilee 🥂', [20, 62, 65, 8], {
            fontFamily: 'Lora',
            fontSize: 16,
            fontStyle: 'italic',
            color: '#8C5A3C',
            textAlign: 'left',
          }),
          image(
            'ann01-story-img1',
            '/samples/anniversary/journey-1.jpg',
            [3, 12, 14, 12],
            {
              shape: 'rounded',
              animDelay: 100,
            },
          ),
          image(
            'ann01-story-img2',
            '/samples/anniversary/journey-2.jpg',
            [3, 28, 14, 12],
            {
              shape: 'rounded',
              animDelay: 150,
            },
          ),
          image(
            'ann01-story-img3',
            '/samples/anniversary/journey-3.jpg',
            [3, 44, 14, 12],
            {
              shape: 'rounded',
              animDelay: 200,
            },
          ),
          image(
            'ann01-story-img4',
            '/samples/anniversary/journey-4.jpg',
            [3, 60, 14, 12],
            {
              shape: 'rounded',
              animDelay: 250,
            },
          ),
        ],
      },

      // ── GALLERY ─────────────────────────────────────────────────────────
      {
        id: 'ann01-gallery',
        type: 'gallery',
        visible: true,
        locked: false,
        layoutVariant: 'film-strip',
        aspectRatio: 0.75,
        background: { type: 'color', value: '#FFF8EE', overlayOpacity: 0 },
        elements: [
          text('ann01-gal-title', 'Memories', [25, 3, 50, 10], {
            fontFamily: 'Homemade Apple',
            fontSize: 32,
            color: '#8C5A3C',
            textAlign: 'center',
          }),
          image('ann01-gal-1', '/samples/anniversary/gallery-1.jpg', [3, 16, 29, 36], {
            shape: 'rounded',
          }),
          image('ann01-gal-2', '/samples/anniversary/gallery-2.jpg', [35, 16, 29, 36], {
            shape: 'rounded',
          }),
          image('ann01-gal-3', '/samples/anniversary/gallery-3.jpg', [67, 16, 29, 36], {
            shape: 'rounded',
          }),
          image('ann01-gal-4', '/samples/anniversary/gallery-4.jpg', [3, 56, 29, 36], {
            shape: 'rounded',
          }),
          image('ann01-gal-5', '/samples/anniversary/gallery-5.jpg', [35, 56, 29, 36], {
            shape: 'rounded',
          }),
          image('ann01-gal-6', '/samples/anniversary/gallery-6.jpg', [67, 56, 29, 36], {
            shape: 'rounded',
          }),
        ],
      },

      // ── EVENT DETAILS ───────────────────────────────────────────────────
      {
        id: 'ann01-details',
        type: 'eventDetails',
        visible: true,
        locked: false,
        layoutVariant: 'info-block',
        aspectRatio: 0.45,
        background: { type: 'color', value: '#F6EBDD', overlayOpacity: 0 },
        elements: [
          text('ann01-det-title', 'Join Our Celebration', [15, 8, 70, 10], {
            fontFamily: 'Playfair Display',
            fontSize: 24,
            fontWeight: 700,
            color: '#8C5A3C',
            textAlign: 'center',
          }),
          text(
            'ann01-det-info',
            '8 March 2026 · 7:00 PM\nThe Taj Palace, New Delhi\nBlack Tie Preferred',
            [15, 25, 70, 45],
            {
              fontFamily: 'Lora',
              fontSize: 16,
              textAlign: 'center',
              lineHeight: 2.0,
              color: '#3E2A1D',
            },
          ),
        ],
      },

      // ── VENUE ───────────────────────────────────────────────────────────
      venueSection(
        'ann01-venue',
        '#FFF8EE',
        'The Taj Palace, New Delhi',
        '2, Sardar Patel Marg, New Delhi 110021',
        'Playfair Display',
        '#8C5A3C',
        'Lora',
        '#3E2A1D',
        '#8C5A3C',
      ),

      // ── RSVP ────────────────────────────────────────────────────────────
      rsvpSection(
        'ann01-rsvp',
        '#F6EBDD',
        'Come celebrate with us!',
        'Please RSVP by 22 February 2026',
        '#8C5A3C',
        'Homemade Apple',
        '#8C5A3C',
        'Lora',
        '#8B7360',
      ),

      // ── FOOTER ──────────────────────────────────────────────────────────
      footerSection(
        'ann01-footer',
        '#FFF8EE',
        'Suresh & Kamala 💛',
        '#25YearsOfUs',
        'Homemade Apple',
        '#8C5A3C',
        'Lora',
        '#8B7360',
      ),
    ],
    eventData: {
      hosts: [
        { name: 'Suresh Iyer', role: 'Husband' },
        { name: 'Kamala Iyer', role: 'Wife' },
      ],
      date: '2026-03-08',
      time: '19:00',
      timezone: 'Asia/Kolkata',
      venue: {
        name: 'The Taj Palace, New Delhi',
        address: '2, Sardar Patel Marg, New Delhi 110021',
        lat: 28.598,
        lng: 77.174,
        mapUrl: 'https://maps.google.com/?q=Taj+Palace+New+Delhi',
      },
      schedule: [
        { id: 'ann01-sch1', title: 'Cocktails', time: '7:00 PM' },
        { id: 'ann01-sch2', title: 'Dinner', time: '8:30 PM' },
        { id: 'ann01-sch3', title: 'Speeches', time: '9:30 PM' },
      ],
      rsvp: {
        enabled: true,
        deadline: '2026-02-22',
        fields: ['name', 'attending', 'guests', 'message'],
      },
    },
    seo: {
      ogTitle: 'Suresh & Kamala — 25 Years of Love',
      ogDescription:
        'Join us for the silver anniversary celebration of Suresh and Kamala Iyer on 8 March 2026.',
    },
    privacy: {
      noIndex: false,
    },
  };
}
