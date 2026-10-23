/**
 * baby-shower-01 "Cloud Nine" — default metadata factory
 */

import type { InvitationMetadata } from '@lets-celebrate/shared';
import {
  text,
  image,
  button,
  divider,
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
      eventType: 'baby-shower',
      templateId: 'baby-shower-01',
      templateNo: 1,
      title: "Priya's Baby Shower",
      date: '2026-05-10',
    }),
    theme: {
      palette: {
        primary: '#89C4E1',
        secondary: '#D6EEF8',
        accent: '#F7C5D0',
        background: '#F0F8FF',
        surface: '#FFFFFF',
        text: '#2C4A5A',
        mutedText: '#7AACBF',
      },
      fonts: {
        heading: { family: 'Poppins', weight: 700 },
        body: { family: 'Poppins', weight: 400 },
        script: { family: 'Sacramento', weight: 400 },
      },
      baseFontScale: 1,
      radius: 16,
      backgroundPattern: { type: 'none', opacity: 0 },
    },
    sections: [
      // ── HERO ────────────────────────────────────────────────────────────
      {
        id: 'bs01-hero',
        type: 'hero',
        visible: true,
        locked: true,
        layoutVariant: 'centred-cloud',
        aspectRatio: 0.7,
        background: { type: 'color', value: '#F0F8FF', overlayOpacity: 0 },
        elements: [
          image(
            'bs01-hero-bump',
            '/samples/baby-shower/mama-portrait.jpg',
            [28, 8, 44, 52],
            { shape: 'rounded', z: 1 },
          ),
          text(
            'bs01-hero-title',
            'Baby Shower',
            [10, 4, 80, 10],
            {
              fontFamily: 'Sacramento',
              fontSize: 52,
              color: '#89C4E1',
              textAlign: 'center',
            },
            { z: 2 },
          ),
          text(
            'bs01-hero-name',
            'for Priya',
            [15, 64, 70, 8],
            {
              fontFamily: 'Poppins',
              fontSize: 20,
              fontWeight: 700,
              color: '#2C4A5A',
              textAlign: 'center',
            },
            { z: 2 },
          ),
          divider('bs01-hero-div', [25, 74, 50, 1], { color: '#89C4E1' }),
          text(
            'bs01-hero-date',
            'Sunday, 10 May 2026',
            [20, 77, 60, 6],
            {
              fontFamily: 'Poppins',
              fontSize: 14,
              color: '#7AACBF',
              textAlign: 'center',
            },
            { z: 2 },
          ),
          button('bs01-hero-cta', 'RSVP Now', 'rsvp', [33, 86, 34, 8], {
            color: '#89C4E1',
          }),
        ],
      },

      // ── WELCOME ──────────────────────────────────────────────────────────
      {
        id: 'bs01-welcome',
        type: 'hostMessage',
        visible: true,
        locked: false,
        layoutVariant: 'welcome',
        aspectRatio: 0.38,
        background: { type: 'color', value: '#FFFFFF', overlayOpacity: 0 },
        elements: [
          text(
            'bs01-welcome-txt',
            'A little one is on the way!\nJoin us to shower Priya with love, laughter, and all the baby wishes as she prepares to welcome her bundle of joy.',
            [10, 15, 80, 65],
            {
              fontFamily: 'Poppins',
              fontSize: 15,
              lineHeight: 1.9,
              color: '#2C4A5A',
              textAlign: 'center',
            },
          ),
        ],
      },

      // ── COUNTDOWN ────────────────────────────────────────────────────────
      {
        id: 'bs01-countdown',
        type: 'countdown',
        visible: true,
        locked: false,
        layoutVariant: 'pastel-timer',
        aspectRatio: 0.38,
        background: { type: 'color', value: '#D6EEF8', overlayOpacity: 0 },
        elements: [
          text('bs01-cd-label', 'Counting down to the big day…', [15, 5, 70, 10], {
            fontFamily: 'Poppins',
            fontSize: 16,
            color: '#2C4A5A',
            textAlign: 'center',
          }),
          countdown('bs01-cd-timer', [15, 20, 70, 55], { color: '#89C4E1' }),
        ],
      },

      // ── EVENT DETAILS ────────────────────────────────────────────────────
      {
        id: 'bs01-details',
        type: 'eventDetails',
        visible: true,
        locked: false,
        layoutVariant: 'info-block',
        aspectRatio: 0.35,
        background: { type: 'color', value: '#F0F8FF', overlayOpacity: 0 },
        elements: [
          text('bs01-det-title', 'Event Details', [25, 6, 50, 12], {
            fontFamily: 'Sacramento',
            fontSize: 38,
            color: '#89C4E1',
            textAlign: 'center',
          }),
          text(
            'bs01-det-body',
            '📅 Sunday, 10 May 2026\n🕑 2:00 PM – 5:00 PM\n🎁 Registry: babywishlist.com/priya',
            [10, 24, 80, 55],
            {
              fontFamily: 'Poppins',
              fontSize: 14,
              lineHeight: 2.0,
              color: '#2C4A5A',
              textAlign: 'center',
            },
          ),
        ],
      },

      // ── VENUE ────────────────────────────────────────────────────────────
      venueSection(
        'bs01-venue',
        '#FFFFFF',
        'The Garden Room',
        '5, Lavelle Road, Bengaluru 560001',
        'Sacramento',
        '#89C4E1',
        'Poppins',
        '#7AACBF',
        '#89C4E1',
      ),

      // ── RSVP ────────────────────────────────────────────────────────────
      rsvpSection(
        'bs01-rsvp',
        '#F0F8FF',
        "I'll be there! 🍼",
        'Please respond by 30 April 2026',
        '#89C4E1',
        'Sacramento',
        '#89C4E1',
        'Poppins',
        '#7AACBF',
      ),

      // ── FOOTER ──────────────────────────────────────────────────────────
      footerSection(
        'bs01-footer',
        '#D6EEF8',
        'With Love ☁️',
        '#PriyaBabyShower',
        'Sacramento',
        '#89C4E1',
        'Poppins',
        '#7AACBF',
      ),
    ],
    eventData: {
      hosts: [{ name: 'Priya Nair', role: 'Mama-to-be' }],
      date: '2026-05-10',
      time: '14:00',
      timezone: 'Asia/Kolkata',
      venue: {
        name: 'The Garden Room',
        address: '5, Lavelle Road, Bengaluru 560001',
      },
      schedule: [],
      rsvp: {
        enabled: true,
        deadline: '2026-04-30',
        fields: ['name', 'attending', 'guests', 'dietary'],
      },
    },
    seo: {
      ogTitle: "Priya's Baby Shower",
      ogDescription:
        "Join us to celebrate Priya Nair's baby shower on 10 May 2026 at The Garden Room, Bengaluru.",
    },
    privacy: {
      noIndex: false,
    },
  };
}
