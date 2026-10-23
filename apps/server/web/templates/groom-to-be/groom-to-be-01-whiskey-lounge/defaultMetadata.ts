/**
 * groom-to-be-01 "Whiskey Lounge" — default metadata factory
 */

import type { InvitationMetadata } from '@lets-celebrate/shared';
import {
  text,
  image,
  button,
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
      eventType: 'groom-to-be',
      templateId: 'groom-to-be-01',
      templateNo: 1,
      title: "Arjun's Bachelor Night",
      date: '2026-03-14',
    }),
    theme: {
      palette: {
        primary: '#C9A84C',
        secondary: '#2B1A0E',
        accent: '#E8C97A',
        background: '#1A1008',
        surface: '#231509',
        text: '#F5E8CC',
        mutedText: '#9B8060',
      },
      fonts: {
        heading: { family: 'Oswald', weight: 700 },
        body: { family: 'Inter', weight: 400 },
        script: { family: 'Bebas Neue', weight: 400 },
      },
      baseFontScale: 1,
      radius: 4,
      backgroundPattern: { type: 'none', opacity: 0 },
    },
    sections: [
      // ── HERO (split portrait) ────────────────────────────────────────────
      {
        id: 'gtb01-hero',
        type: 'hero',
        visible: true,
        locked: true,
        layoutVariant: 'split-portrait',
        aspectRatio: 0.75,
        background: { type: 'color', value: '#1A1008', overlayOpacity: 0 },
        elements: [
          image(
            'gtb01-hero-groom',
            '/samples/groom-to-be/groom-portrait.jpg',
            [5, 5, 40, 90],
            { slot: 'hero.groom', shape: 'rounded', z: 1 },
          ),
          text(
            'gtb01-hero-label',
            'GROOM',
            [52, 8, 44, 12],
            {
              fontFamily: 'Bebas Neue',
              fontSize: 52,
              letterSpacing: 0.18,
              color: '#C9A84C',
              textAlign: 'left',
            },
            { z: 2 },
          ),
          text(
            'gtb01-hero-tobe',
            'TO BE',
            [52, 20, 44, 10],
            {
              fontFamily: 'Bebas Neue',
              fontSize: 36,
              letterSpacing: 0.22,
              color: '#E8C97A',
              textAlign: 'left',
            },
            { z: 2 },
          ),
          text(
            'gtb01-hero-name',
            'ARJUN',
            [52, 30, 44, 14],
            {
              fontFamily: 'Oswald',
              fontSize: 44,
              fontWeight: 700,
              color: '#F5E8CC',
              textAlign: 'left',
            },
            { z: 2 },
          ),
          divider('gtb01-hero-line', [52, 46, 40, 1], { color: '#C9A84C' }),
          text(
            'gtb01-hero-date',
            'Saturday · 14 March 2026',
            [52, 50, 44, 7],
            {
              fontFamily: 'Inter',
              fontSize: 14,
              color: '#9B8060',
              textAlign: 'left',
            },
            { z: 2 },
          ),
          button('gtb01-hero-cta', "I'm In!", 'rsvp', [52, 82, 35, 9], {
            color: '#C9A84C',
          }),
        ],
      },

      // ── NIGHT HIGHLIGHTS (custom — night-cards) ──────────────────────────
      {
        id: 'gtb01-highlights',
        type: 'custom',
        visible: true,
        locked: false,
        layoutVariant: 'night-cards',
        aspectRatio: 0.45,
        background: { type: 'color', value: '#231509', overlayOpacity: 0 },
        elements: [
          text('gtb01-hl-title', 'THE NIGHT', [25, 5, 50, 12], {
            fontFamily: 'Bebas Neue',
            fontSize: 42,
            letterSpacing: 0.15,
            color: '#C9A84C',
            textAlign: 'center',
          }),
          text(
            'gtb01-hl-body',
            '🥃 Whiskey Tasting  ·  🎱 Billiards  ·  🎸 Live Band\nPrivate Lounge · 50 guests · Black tie optional',
            [10, 22, 80, 55],
            {
              fontFamily: 'Inter',
              fontSize: 15,
              lineHeight: 2.0,
              color: '#F5E8CC',
              textAlign: 'center',
            },
          ),
        ],
      },

      // ── SCHEDULE (ticket-list) ───────────────────────────────────────────
      {
        id: 'gtb01-schedule',
        type: 'schedule',
        visible: true,
        locked: false,
        layoutVariant: 'ticket-list',
        aspectRatio: 0.5,
        background: { type: 'color', value: '#1A1008', overlayOpacity: 0 },
        elements: [
          text('gtb01-sch-title', 'SCHEDULE', [25, 5, 50, 10], {
            fontFamily: 'Bebas Neue',
            fontSize: 36,
            letterSpacing: 0.15,
            color: '#C9A84C',
            textAlign: 'center',
          }),
          text(
            'gtb01-sch-body',
            '7:00 PM — Lounge opens\n8:00 PM — Whiskey masterclass\n9:30 PM — Dinner served\n11:00 PM — Live band & billiards\n2:00 AM — Night ends',
            [15, 20, 70, 70],
            {
              fontFamily: 'Inter',
              fontSize: 14,
              lineHeight: 2.1,
              color: '#F5E8CC',
              textAlign: 'left',
            },
          ),
        ],
      },

      // ── EVENT DETAILS (info-block) ───────────────────────────────────────
      {
        id: 'gtb01-eventdetails',
        type: 'eventDetails',
        visible: true,
        locked: false,
        layoutVariant: 'info-block',
        aspectRatio: 0.35,
        background: { type: 'color', value: '#231509', overlayOpacity: 0 },
        elements: [
          text('gtb01-ed-title', 'DETAILS', [25, 6, 50, 12], {
            fontFamily: 'Bebas Neue',
            fontSize: 32,
            letterSpacing: 0.15,
            color: '#C9A84C',
            textAlign: 'center',
          }),
          text(
            'gtb01-ed-body',
            'Dress Code: Smart Casual / Black Tie Optional\nRSVP by 7 March 2026\nSpeak to Rohan for any queries.',
            [10, 24, 80, 58],
            {
              fontFamily: 'Inter',
              fontSize: 14,
              lineHeight: 2.0,
              color: '#F5E8CC',
              textAlign: 'center',
            },
          ),
        ],
      },

      // ── VENUE ────────────────────────────────────────────────────────────
      venueSection(
        'gtb01-venue',
        '#1A1008',
        'The Whiskey Room',
        '12, Colaba Causeway, Mumbai 400001',
        'Bebas Neue',
        '#C9A84C',
        'Inter',
        '#9B8060',
        '#C9A84C',
      ),

      // ── RSVP ────────────────────────────────────────────────────────────
      rsvpSection(
        'gtb01-rsvp',
        '#231509',
        'Count me in, Arjun!',
        'Please respond by 7 March 2026',
        '#C9A84C',
        'Bebas Neue',
        '#C9A84C',
        'Inter',
        '#9B8060',
      ),

      // ── FOOTER ──────────────────────────────────────────────────────────
      footerSection(
        'gtb01-footer',
        '#1A1008',
        'The Boys 🥃',
        '#ArjunsBachelorNight',
        'Bebas Neue',
        '#C9A84C',
        'Inter',
        '#9B8060',
      ),
    ],
    eventData: {
      hosts: [{ name: 'Arjun Mehta', role: 'Groom-to-be' }],
      date: '2026-03-14',
      time: '19:00',
      timezone: 'Asia/Kolkata',
      venue: {
        name: 'The Whiskey Room',
        address: '12, Colaba Causeway, Mumbai 400001',
      },
      schedule: [
        { id: 'gtb01-sch1', title: 'Lounge Opens', time: '7:00 PM' },
        { id: 'gtb01-sch2', title: 'Whiskey Masterclass', time: '8:00 PM' },
        { id: 'gtb01-sch3', title: 'Dinner', time: '9:30 PM' },
        { id: 'gtb01-sch4', title: 'Live Band', time: '11:00 PM' },
      ],
      rsvp: {
        enabled: true,
        deadline: '2026-03-07',
        fields: ['name', 'attending', 'message'],
      },
    },
    seo: {
      ogTitle: "Arjun's Bachelor Night",
      ogDescription:
        'Join Arjun Mehta for his bachelor night — whiskey, billiards and live music on 14 March 2026.',
    },
    privacy: {
      noIndex: false,
    },
  };
}
