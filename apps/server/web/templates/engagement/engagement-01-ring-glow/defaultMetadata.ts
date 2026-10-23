/**
 * engagement-01 "Ring Glow" — default metadata factory
 *
 * Section order:
 *   Hero > Announcement > Couple > Event details > Countdown > Gallery >
 *   Venue > RSVP > Footer
 *
 * Layout coordinates: (x, y, w × h) = percentages of the section box.
 */

import type { InvitationMetadata } from '@lets-celebrate/shared';
import {
  text,
  image,
  icon,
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
      eventType: 'engagement',
      templateId: 'engagement-01',
      templateNo: 1,
      title: 'Ananya & Vikram — Engagement',
      date: '2026-12-21',
    }),
    theme: {
      palette: {
        primary: '#D98B9B',
        secondary: '#E8C4A0',
        accent: '#FFF1E6',
        background: '#FFE6EC',
        surface: '#FFF6EE',
        text: '#5A2D3A',
        mutedText: '#A07A86',
      },
      fonts: {
        heading: { family: 'Playfair Display', weight: 600 },
        body: { family: 'Lato', weight: 400 },
        script: { family: 'Pinyon Script', weight: 400 },
      },
      baseFontScale: 1,
      radius: 16,
      backgroundPattern: { type: 'none', opacity: 0 },
    },
    sections: [
      // ── HERO ────────────────────────────────────────────────────────────
      {
        id: 'eng01-hero',
        type: 'hero',
        visible: true,
        locked: true,
        layoutVariant: 'centred-circles',
        aspectRatio: 1.1,
        background: {
          type: 'gradient',
          value: 'linear-gradient(160deg, #FFE6EC, #FFF6EE)',
          overlayOpacity: 0,
        },
        elements: [
          image(
            'eng01-hero-partnerA',
            '/samples/engagement/partner-a.jpg',
            [24, 22, 28, 40],
            {
              slot: 'hero.partnerA',
              shape: 'circle',
            },
          ),
          image(
            'eng01-hero-partnerB',
            '/samples/engagement/partner-b.jpg',
            [46, 28, 28, 40],
            {
              slot: 'hero.partnerB',
              shape: 'circle',
            },
          ),
          icon('eng01-hero-ring', 'ring', [40, 44, 14, 14], {
            color: '#E8C4A0',
            locked: true,
            z: 3,
          }),
          text(
            'eng01-hero-title',
            "We're Engaged!",
            [20, 8, 60, 10],
            {
              fontFamily: 'Pinyon Script',
              fontSize: 44,
              color: '#5A2D3A',
              textAlign: 'center',
            },
            { z: 2 },
          ),
          text(
            'eng01-hero-names',
            'Ananya & Vikram',
            [15, 70, 70, 9],
            {
              fontFamily: 'Playfair Display',
              fontSize: 28,
              fontWeight: 600,
              color: '#5A2D3A',
              textAlign: 'center',
            },
            { z: 2, mobile: { x: 10, y: 68, w: 80, h: 9 } },
          ),
          text(
            'eng01-hero-date',
            '21 December 2026',
            [25, 81, 50, 5],
            {
              fontFamily: 'Lato',
              fontSize: 16,
              color: '#A07A86',
              textAlign: 'center',
            },
            { z: 2 },
          ),
        ],
      },

      // ── ANNOUNCEMENT ────────────────────────────────────────────────────
      {
        id: 'eng01-announce',
        type: 'hostMessage',
        visible: true,
        locked: false,
        layoutVariant: 'announcement',
        aspectRatio: 0.4,
        background: { type: 'color', value: '#FFF6EE', overlayOpacity: 0 },
        elements: [
          text(
            'eng01-ann-text',
            'She said yes!\nAnanya and Vikram got engaged on 14 February 2026 in Goa. A romantic proposal, a diamond ring, and a lifetime of love ahead!',
            [10, 15, 80, 60],
            {
              fontFamily: 'Lato',
              fontSize: 16,
              lineHeight: 1.8,
              color: '#5A2D3A',
              textAlign: 'center',
            },
          ),
        ],
      },

      // ── COUPLE ──────────────────────────────────────────────────────────
      {
        id: 'eng01-couple',
        type: 'couple',
        visible: true,
        locked: false,
        layoutVariant: 'side-by-side',
        aspectRatio: 0.65,
        background: { type: 'color', value: '#FFE6EC', overlayOpacity: 0 },
        elements: [
          text('eng01-couple-title', 'The Happy Couple', [20, 5, 60, 10], {
            fontFamily: 'Playfair Display',
            fontSize: 26,
            fontWeight: 600,
            color: '#D98B9B',
            textAlign: 'center',
          }),
          text(
            'eng01-couple-a',
            'Ananya Sharma\nSoftware Engineer\nMumbai',
            [5, 20, 44, 50],
            {
              fontFamily: 'Lato',
              fontSize: 15,
              textAlign: 'center',
              color: '#5A2D3A',
              lineHeight: 1.8,
            },
          ),
          text('eng01-couple-b', 'Vikram Mehta\nArchitect\nPune', [51, 20, 44, 50], {
            fontFamily: 'Lato',
            fontSize: 15,
            textAlign: 'center',
            color: '#5A2D3A',
            lineHeight: 1.8,
          }),
        ],
      },

      // ── EVENT DETAILS ───────────────────────────────────────────────────
      {
        id: 'eng01-details',
        type: 'eventDetails',
        visible: true,
        locked: false,
        layoutVariant: 'two-col',
        aspectRatio: 0.45,
        background: { type: 'color', value: '#FFF6EE', overlayOpacity: 0 },
        elements: [
          text('eng01-det-title', 'Engagement Party', [20, 8, 60, 10], {
            fontFamily: 'Playfair Display',
            fontSize: 26,
            fontWeight: 600,
            color: '#D98B9B',
            textAlign: 'center',
          }),
          text(
            'eng01-det-info',
            '21 December 2026 · 7:00 PM\nITC Grand Central, Mumbai\nBlack Tie Optional',
            [15, 25, 70, 45],
            {
              fontFamily: 'Lato',
              fontSize: 16,
              textAlign: 'center',
              lineHeight: 2.0,
              color: '#5A2D3A',
            },
          ),
        ],
      },

      // ── COUNTDOWN ───────────────────────────────────────────────────────
      {
        id: 'eng01-countdown',
        type: 'countdown',
        visible: true,
        locked: false,
        layoutVariant: 'four-blocks',
        aspectRatio: 0.3,
        background: { type: 'color', value: '#FFE6EC', overlayOpacity: 0 },
        elements: [
          text('eng01-cd-lbl', 'Counting down to forever...', [15, 5, 70, 20], {
            fontFamily: 'Pinyon Script',
            fontSize: 28,
            color: '#D98B9B',
            textAlign: 'center',
          }),
          countdown('eng01-cd-timer', [10, 30, 80, 55], { color: '#5A2D3A' }),
        ],
      },

      // ── GALLERY ─────────────────────────────────────────────────────────
      {
        id: 'eng01-gallery',
        type: 'gallery',
        visible: true,
        locked: false,
        layoutVariant: 'grid-circle',
        aspectRatio: 0.75,
        background: { type: 'color', value: '#FFF6EE', overlayOpacity: 0 },
        elements: [
          text('eng01-gal-title', 'Our Moments', [25, 2, 50, 10], {
            fontFamily: 'Pinyon Script',
            fontSize: 40,
            color: '#D98B9B',
            textAlign: 'center',
          }),
          image('eng01-gal-1', '/samples/engagement/gallery-1.jpg', [3, 14, 29, 36], {
            shape: 'rounded',
          }),
          image('eng01-gal-2', '/samples/engagement/gallery-2.jpg', [35, 14, 29, 36], {
            shape: 'rounded',
          }),
          image('eng01-gal-3', '/samples/engagement/gallery-3.jpg', [67, 14, 29, 36], {
            shape: 'rounded',
          }),
          image('eng01-gal-4', '/samples/engagement/gallery-4.jpg', [3, 54, 29, 36], {
            shape: 'rounded',
          }),
          image('eng01-gal-5', '/samples/engagement/gallery-5.jpg', [35, 54, 29, 36], {
            shape: 'rounded',
          }),
          image('eng01-gal-6', '/samples/engagement/gallery-6.jpg', [67, 54, 29, 36], {
            shape: 'rounded',
          }),
        ],
      },

      // ── VENUE ───────────────────────────────────────────────────────────
      venueSection(
        'eng01-venue',
        '#FFE6EC',
        'ITC Grand Central',
        '287 Dr Babasaheb Ambedkar Road\nMumbai 400012',
        'Playfair Display',
        '#D98B9B',
        'Lato',
        '#5A2D3A',
        '#D98B9B',
      ),

      // ── RSVP ────────────────────────────────────────────────────────────
      rsvpSection(
        'eng01-rsvp',
        '#FFF6EE',
        'Will you celebrate with us?',
        'Please RSVP by 7 December 2026',
        '#D98B9B',
        'Playfair Display',
        '#D98B9B',
        'Lato',
        '#A07A86',
      ),

      // ── FOOTER ──────────────────────────────────────────────────────────
      footerSection(
        'eng01-footer',
        '#FFE6EC',
        'Ananya & Vikram 💍',
        '#AnanyaWedVikram2026',
        'Pinyon Script',
        '#D98B9B',
        'Lato',
        '#A07A86',
      ),
    ],
    eventData: {
      hosts: [
        { name: 'Ananya Sharma', role: 'Bride-to-be' },
        { name: 'Vikram Mehta', role: 'Groom-to-be' },
      ],
      date: '2026-12-21',
      time: '19:00',
      timezone: 'Asia/Kolkata',
      venue: {
        name: 'ITC Grand Central',
        address: '287 Dr Babasaheb Ambedkar Road, Mumbai 400012',
        lat: 19.018,
        lng: 72.855,
        mapUrl: 'https://maps.google.com/?q=ITC+Grand+Central+Mumbai',
      },
      schedule: [
        { id: 'eng01-sch1', title: 'Cocktails', time: '7:00 PM' },
        { id: 'eng01-sch2', title: 'Dinner', time: '8:30 PM' },
      ],
      rsvp: {
        enabled: true,
        deadline: '2026-12-07',
        fields: ['name', 'attending', 'guests'],
      },
    },
    seo: {
      ogTitle: 'Ananya & Vikram — Engagement',
      ogDescription:
        'Join us for the engagement party of Ananya Sharma and Vikram Mehta on 21 December 2026.',
    },
    privacy: {
      noIndex: false,
    },
  };
}
