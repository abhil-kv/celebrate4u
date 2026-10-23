/**
 * naming-ceremony-01 "Little Lotus" — default metadata factory
 *
 * Section order:
 *   Hero > Blessings > About Baby > Ceremony Details > Gallery > Venue > RSVP > Footer
 *
 * Layout coordinates: (x, y, w × h) = percentages of the section box.
 */

import type { InvitationMetadata } from '@lets-celebrate/shared';
import {
  text,
  image,
  icon,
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
      eventType: 'naming-ceremony',
      templateId: 'naming-ceremony-01',
      templateNo: 1,
      title: 'Namkaran of Baby Aarohi',
      date: '2026-04-26',
    }),
    theme: {
      palette: {
        primary: '#F4B6A0',
        secondary: '#B8E0D2',
        accent: '#E58C8A',
        background: '#FFF8F2',
        surface: '#FFFFFF',
        text: '#5A3E36',
        mutedText: '#A68B80',
      },
      fonts: {
        heading: { family: 'Cormorant Garamond', weight: 700 },
        body: { family: 'Nunito', weight: 500 },
        script: { family: 'Satisfy', weight: 400 },
      },
      baseFontScale: 1,
      radius: 12,
      backgroundPattern: { type: 'none', opacity: 0 },
    },
    sections: [
      // ── HERO ────────────────────────────────────────────────────────────
      {
        id: 'nc01-hero',
        type: 'hero',
        visible: true,
        locked: true,
        layoutVariant: 'lotus-centred',
        aspectRatio: 0.9,
        background: { type: 'color', value: '#FFF8F2', overlayOpacity: 0 },
        elements: [
          icon('nc01-hero-lotus', 'lotus', [25, 10, 50, 50], {
            color: '#F4B6A0',
            opacity: 0.35,
            z: 1,
          }),
          image(
            'nc01-hero-baby',
            '/samples/naming-ceremony/baby-lotus.jpg',
            [36, 20, 28, 30],
            {
              slot: 'hero.baby',
              shape: 'circle',
              z: 2,
            },
          ),
          text(
            'nc01-hero-title',
            'Namkaran Sanskar',
            [20, 6, 60, 6],
            {
              fontFamily: 'Cormorant Garamond',
              fontSize: 13,
              fontWeight: 700,
              letterSpacing: 0.2,
              textTransform: 'uppercase',
              color: '#A68B80',
              textAlign: 'center',
            },
            { z: 3 },
          ),
          text(
            'nc01-hero-welcome',
            'Welcome Baby',
            [15, 56, 70, 9],
            {
              fontFamily: 'Satisfy',
              fontSize: 40,
              color: '#E58C8A',
              textAlign: 'center',
            },
            { z: 3 },
          ),
          text(
            'nc01-hero-family',
            'Aarohi — daughter of Priya & Dev',
            [15, 67, 70, 6],
            {
              fontFamily: 'Nunito',
              fontSize: 15,
              color: '#5A3E36',
              textAlign: 'center',
            },
            { z: 3 },
          ),
          text(
            'nc01-hero-date',
            'Sunday, 26 April 2026 · 10 AM',
            [22, 75, 56, 5],
            {
              fontFamily: 'Nunito',
              fontSize: 14,
              color: '#A68B80',
              textAlign: 'center',
            },
            { z: 3 },
          ),
        ],
      },

      // ── BLESSINGS ───────────────────────────────────────────────────────
      {
        id: 'nc01-blessings-section',
        type: 'hostMessage',
        visible: true,
        locked: false,
        layoutVariant: 'blessings',
        aspectRatio: 0.42,
        background: { type: 'color', value: '#FFFFFF', overlayOpacity: 0 },
        elements: [
          text(
            'nc01-blessings',
            "May you be blessed with health, happiness and wisdom.\n\nJoin us as we announce our daughter's name and shower her with your blessings 🌸",
            [10, 12, 80, 68],
            {
              fontFamily: 'Nunito',
              fontSize: 15,
              lineHeight: 1.9,
              color: '#5A3E36',
              textAlign: 'center',
            },
          ),
        ],
      },

      // ── ABOUT BABY ──────────────────────────────────────────────────────
      {
        id: 'nc01-about',
        type: 'custom',
        visible: true,
        locked: false,
        layoutVariant: 'about-baby',
        aspectRatio: 0.42,
        background: { type: 'color', value: '#FFF8F2', overlayOpacity: 0 },
        elements: [
          text('nc01-about-title', 'About Baby Aarohi', [15, 6, 70, 12], {
            fontFamily: 'Cormorant Garamond',
            fontSize: 24,
            fontWeight: 700,
            color: '#F4B6A0',
            textAlign: 'center',
          }),
          text(
            'nc01-about-info',
            'Born: 28 February 2026\nTime: 4:15 AM\nWeight: 3.2 kg\n\n"She arrived like the morning sun — gentle, warm and full of light."',
            [10, 22, 80, 65],
            {
              fontFamily: 'Nunito',
              fontSize: 14,
              lineHeight: 2.0,
              color: '#5A3E36',
              textAlign: 'center',
            },
          ),
        ],
      },

      // ── CEREMONY DETAILS ────────────────────────────────────────────────
      {
        id: 'nc01-details',
        type: 'eventDetails',
        visible: true,
        locked: false,
        layoutVariant: 'ceremony-details',
        aspectRatio: 0.45,
        background: { type: 'color', value: '#FFFFFF', overlayOpacity: 0 },
        elements: [
          text('nc01-det-title', 'Ceremony Details', [15, 8, 70, 10], {
            fontFamily: 'Cormorant Garamond',
            fontSize: 22,
            fontWeight: 700,
            color: '#F4B6A0',
            textAlign: 'center',
          }),
          text(
            'nc01-det-info',
            '26 April 2026 · 10:00 AM\n\nJamatkhana Hall, Juhu, Mumbai\n\nLunch & Blessings to follow',
            [15, 22, 70, 55],
            {
              fontFamily: 'Nunito',
              fontSize: 15,
              lineHeight: 2.0,
              color: '#5A3E36',
              textAlign: 'center',
            },
          ),
        ],
      },

      // ── GALLERY ─────────────────────────────────────────────────────────
      {
        id: 'nc01-gallery',
        type: 'gallery',
        visible: true,
        locked: false,
        layoutVariant: 'rounded-soft',
        aspectRatio: 0.55,
        background: { type: 'color', value: '#FFF8F2', overlayOpacity: 0 },
        elements: [
          text('nc01-gal-title', 'Our Little One', [25, 4, 50, 11], {
            fontFamily: 'Satisfy',
            fontSize: 32,
            color: '#E58C8A',
            textAlign: 'center',
          }),
          image(
            'nc01-gal-1',
            '/samples/naming-ceremony/lotus-gallery-1.jpg',
            [3, 18, 44, 38],
            {
              shape: 'rounded',
            },
          ),
          image(
            'nc01-gal-2',
            '/samples/naming-ceremony/lotus-gallery-2.jpg',
            [53, 18, 44, 38],
            {
              shape: 'rounded',
            },
          ),
          image(
            'nc01-gal-3',
            '/samples/naming-ceremony/lotus-gallery-3.jpg',
            [3, 58, 44, 36],
            {
              shape: 'rounded',
            },
          ),
          image(
            'nc01-gal-4',
            '/samples/naming-ceremony/lotus-gallery-4.jpg',
            [53, 58, 44, 36],
            {
              shape: 'rounded',
            },
          ),
        ],
      },

      // ── VENUE ───────────────────────────────────────────────────────────
      venueSection(
        'nc01-venue',
        '#FFFFFF',
        'Jamatkhana Hall',
        'Juhu Church Road\nMumbai 400049',
        'Cormorant Garamond',
        '#F4B6A0',
        'Nunito',
        '#5A3E36',
        '#F4B6A0',
      ),

      // ── RSVP ────────────────────────────────────────────────────────────
      rsvpSection(
        'nc01-rsvp',
        '#FFF8F2',
        'Will you join us?',
        'Please respond by 19 April 2026',
        '#E58C8A',
        'Satisfy',
        '#E58C8A',
        'Nunito',
        '#A68B80',
      ),

      // ── FOOTER ──────────────────────────────────────────────────────────
      footerSection(
        'nc01-footer',
        '#FFFFFF',
        'Welcome, little Aarohi 🌸',
        '#AarohiNamkaran',
        'Satisfy',
        '#F4B6A0',
        'Nunito',
        '#A68B80',
      ),
    ],
    eventData: {
      hosts: [
        { name: 'Priya Mehta', role: 'Mother' },
        { name: 'Dev Mehta', role: 'Father' },
      ],
      date: '2026-04-26',
      time: '10:00',
      timezone: 'Asia/Kolkata',
      venue: {
        name: 'Jamatkhana Hall',
        address: 'Juhu Church Road, Mumbai 400049',
      },
      schedule: [
        { id: 'nc01-sch1', title: 'Namkaran Ceremony', time: '10:00 AM' },
        { id: 'nc01-sch2', title: 'Blessings', time: '11:00 AM' },
        { id: 'nc01-sch3', title: 'Lunch', time: '12:30 PM' },
      ],
      rsvp: {
        enabled: true,
        deadline: '2026-04-19',
        fields: ['name', 'attending', 'guests', 'message'],
      },
    },
    seo: {
      ogTitle: 'Namkaran of Baby Aarohi',
      ogDescription:
        'Join us for the Namkaran ceremony of Baby Aarohi, daughter of Priya and Dev Mehta, on 26 April 2026.',
    },
    privacy: {
      noIndex: false,
    },
  };
}
