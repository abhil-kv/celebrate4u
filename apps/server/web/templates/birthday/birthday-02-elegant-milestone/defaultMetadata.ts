/**
 * birthday-02 "Elegant Milestone" — default metadata factory
 *
 * Section order:
 *   Hero (full-bleed portrait) > Message > Details > Gallery > Venue >
 *   Dress code > RSVP > Footer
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
      eventType: 'birthday',
      templateId: 'birthday-02',
      templateNo: 2,
      title: 'Kavya Turns 40 — A Milestone Evening',
      date: '2026-02-12',
    }),
    theme: {
      palette: {
        primary: '#0B1B3A',
        secondary: '#C9A24B',
        accent: '#F1E3B8',
        background: '#0B1B3A',
        surface: '#13264D',
        text: '#F6F1E3',
        mutedText: '#AEB7C9',
      },
      fonts: {
        heading: { family: 'Cormorant Garamond', weight: 600 },
        body: { family: 'Montserrat', weight: 300 },
        script: { family: 'Playfair Display', weight: 700 },
      },
      baseFontScale: 1,
      radius: 4,
      backgroundPattern: { type: 'none', opacity: 0 },
    },
    sections: [
      // ── HERO (full-bleed portrait) ──────────────────────────────────────
      {
        id: 'bday02-hero',
        type: 'hero',
        visible: true,
        locked: true,
        layoutVariant: 'full-bleed-portrait',
        aspectRatio: 0.85,
        background: { type: 'color', value: '#0B1B3A', overlayOpacity: 0 },
        elements: [
          image(
            'bday02-hero-portrait',
            '/samples/birthday/milestone-portrait.jpg',
            [0, 0, 100, 100],
            {
              slot: 'hero.portrait',
              shape: 'rect',
              z: 1,
              focalX: 0.5,
              focalY: 0.25,
            },
          ),
          // Stand-in vignette; the real one is a CSS radial gradient rendered by SectionRenderer's overlay.
          divider('bday02-hero-vignette', [0, 0, 100, 100], {
            color: '#0B1B3A',
            opacity: 0.55,
            z: 2,
          }),
          text(
            'bday02-hero-cel',
            'CELEBRATING',
            [35, 12, 30, 4],
            {
              fontFamily: 'Cormorant Garamond',
              fontSize: 11,
              letterSpacing: 0.3,
              textTransform: 'uppercase',
              color: '#C9A24B',
              textAlign: 'center',
            },
            { z: 3 },
          ),
          text(
            'bday02-hero-num',
            '40',
            [35, 18, 30, 30],
            {
              fontFamily: 'Playfair Display',
              fontSize: 96,
              fontWeight: 700,
              color: '#C9A24B',
              textAlign: 'center',
            },
            { z: 3 },
          ),
          text(
            'bday02-hero-name',
            'KAVYA REDDY',
            [15, 54, 70, 10],
            {
              fontFamily: 'Cormorant Garamond',
              fontSize: 28,
              fontWeight: 600,
              letterSpacing: 0.12,
              color: '#F6F1E3',
              textAlign: 'center',
            },
            { z: 3 },
          ),
          text(
            'bday02-hero-dtv',
            '12 February 2026 · ITC Windsor, Bengaluru',
            [15, 67, 70, 6],
            {
              fontFamily: 'Montserrat',
              fontSize: 13,
              color: '#AEB7C9',
              textAlign: 'center',
            },
            { z: 3 },
          ),
        ],
      },

      // ── MESSAGE ─────────────────────────────────────────────────────────
      {
        id: 'bday02-message',
        type: 'hostMessage',
        visible: true,
        locked: false,
        layoutVariant: 'message-centred',
        aspectRatio: 0.4,
        background: { type: 'color', value: '#13264D', overlayOpacity: 0 },
        elements: [
          text(
            'bday02-msg-text',
            'An evening of fine dining, music and memories.\nJoin us as we celebrate four brilliant decades.',
            [10, 20, 80, 55],
            {
              fontFamily: 'Cormorant Garamond',
              fontSize: 20,
              fontStyle: 'italic',
              lineHeight: 1.8,
              color: '#F6F1E3',
              textAlign: 'center',
            },
          ),
        ],
      },

      // ── DETAILS ─────────────────────────────────────────────────────────
      {
        id: 'bday02-details',
        type: 'eventDetails',
        visible: true,
        locked: false,
        layoutVariant: 'dark-band',
        aspectRatio: 0.45,
        background: { type: 'color', value: '#0B1B3A', overlayOpacity: 0 },
        elements: [
          text('bday02-det-title', 'THE EVENING', [25, 8, 50, 9], {
            fontFamily: 'Cormorant Garamond',
            fontSize: 20,
            fontWeight: 600,
            letterSpacing: 0.15,
            textTransform: 'uppercase',
            color: '#C9A24B',
            textAlign: 'center',
          }),
          text(
            'bday02-det-info',
            '12 February 2026\n7:30 PM\n\nITC Windsor\nSankey Road, Bengaluru',
            [15, 22, 70, 55],
            {
              fontFamily: 'Montserrat',
              fontSize: 15,
              color: '#F6F1E3',
              textAlign: 'center',
              lineHeight: 2.0,
            },
          ),
        ],
      },

      // ── GALLERY ─────────────────────────────────────────────────────────
      {
        id: 'bday02-gallery',
        type: 'gallery',
        visible: true,
        locked: false,
        layoutVariant: 'thin-gold-frame',
        aspectRatio: 0.5,
        background: { type: 'color', value: '#13264D', overlayOpacity: 0 },
        elements: [
          text('bday02-gal-title', '40 Years', [30, 4, 40, 10], {
            fontFamily: 'Cormorant Garamond',
            fontSize: 30,
            fontStyle: 'italic',
            color: '#C9A24B',
            textAlign: 'center',
          }),
          image(
            'bday02-gal-1',
            '/samples/birthday/milestone-gallery-1.jpg',
            [3, 18, 29, 68],
            { shape: 'rounded' },
          ),
          image(
            'bday02-gal-2',
            '/samples/birthday/milestone-gallery-2.jpg',
            [35, 18, 29, 68],
            { shape: 'rounded' },
          ),
          image(
            'bday02-gal-3',
            '/samples/birthday/milestone-gallery-3.jpg',
            [67, 18, 29, 68],
            { shape: 'rounded' },
          ),
        ],
      },

      // ── VENUE ───────────────────────────────────────────────────────────
      venueSection(
        'bday02-venue',
        '#0B1B3A',
        'ITC Windsor',
        '25, Windsor Square, Sankey Road\nBengaluru 560052',
        'Cormorant Garamond',
        '#C9A24B',
        'Montserrat',
        '#AEB7C9',
        '#C9A24B',
      ),

      // ── DRESS CODE ──────────────────────────────────────────────────────
      {
        id: 'bday02-dresscode',
        type: 'dressCode',
        visible: true,
        locked: false,
        layoutVariant: 'swatch-note',
        aspectRatio: 0.35,
        background: { type: 'color', value: '#13264D', overlayOpacity: 0 },
        elements: [
          text('bday02-dress-title', 'DRESS CODE', [25, 8, 50, 10], {
            fontFamily: 'Cormorant Garamond',
            fontSize: 18,
            fontWeight: 600,
            letterSpacing: 0.2,
            textTransform: 'uppercase',
            color: '#C9A24B',
            textAlign: 'center',
          }),
          text(
            'bday02-dress-note',
            'Black Tie Optional\n\nElegant evening attire\npreferred',
            [15, 25, 70, 50],
            {
              fontFamily: 'Montserrat',
              fontSize: 15,
              color: '#F6F1E3',
              textAlign: 'center',
              lineHeight: 1.8,
            },
          ),
        ],
      },

      // ── RSVP ────────────────────────────────────────────────────────────
      rsvpSection(
        'bday02-rsvp',
        '#0B1B3A',
        'Will you join us?',
        'Kindly respond by 1 February 2026',
        '#C9A24B',
        'Cormorant Garamond',
        '#C9A24B',
        'Montserrat',
        '#AEB7C9',
      ),

      // ── FOOTER ──────────────────────────────────────────────────────────
      footerSection(
        'bday02-footer',
        '#13264D',
        'Celebrating Kavya 🥂',
        '#KavyaTurns40',
        'Cormorant Garamond',
        '#C9A24B',
        'Montserrat',
        '#AEB7C9',
      ),
    ],
    eventData: {
      hosts: [{ name: 'The Reddy Family' }],
      date: '2026-02-12',
      time: '19:30',
      timezone: 'Asia/Kolkata',
      venue: {
        name: 'ITC Windsor',
        address: '25, Windsor Square, Sankey Road, Bengaluru 560052',
        lat: 13.003,
        lng: 77.578,
        mapUrl: 'https://maps.google.com/?q=ITC+Windsor+Bengaluru',
      },
      schedule: [
        { id: 'bday02-sch1', title: 'Cocktail Hour', time: '7:30 PM' },
        { id: 'bday02-sch2', title: 'Dinner', time: '8:30 PM' },
        { id: 'bday02-sch3', title: 'Speeches & Music', time: '10:00 PM' },
      ],
      rsvp: {
        enabled: true,
        deadline: '2026-02-01',
        fields: ['name', 'attending', 'guests', 'message'],
      },
    },
    seo: {
      ogTitle: 'Kavya Turns 40 — A Milestone Evening',
      ogDescription:
        'Celebrate 40 beautiful years of Kavya Reddy on 12 February 2026 at ITC Windsor, Bengaluru.',
    },
    privacy: {
      noIndex: false,
    },
  };
}
