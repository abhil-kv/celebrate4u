/**
 * baby-shower-02 "Safari Cub" — default metadata factory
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
      eventType: 'baby-shower',
      templateId: 'baby-shower-02',
      templateNo: 2,
      title: "Ananya's Baby Shower",
      date: '2026-06-07',
    }),
    theme: {
      palette: {
        primary: '#5E8C61',
        secondary: '#C9A84C',
        accent: '#E8C97A',
        background: '#F5F0E8',
        surface: '#FFFFFF',
        text: '#3A2C1A',
        mutedText: '#8A7060',
      },
      fonts: {
        heading: { family: 'Oswald', weight: 700 },
        body: { family: 'Poppins', weight: 400 },
        script: { family: 'Poppins', weight: 400 },
      },
      baseFontScale: 1,
      radius: 8,
      backgroundPattern: { type: 'none', opacity: 0 },
    },
    sections: [
      // ── HERO ────────────────────────────────────────────────────────────
      {
        id: 'bs02-hero',
        type: 'hero',
        visible: true,
        locked: true,
        layoutVariant: 'safari-hero',
        aspectRatio: 0.65,
        background: { type: 'color', value: '#F5F0E8', overlayOpacity: 0 },
        elements: [
          image(
            'bs02-hero-img',
            '/samples/baby-shower/safari-hero.jpg',
            [0, 0, 100, 55],
            { shape: 'rect', z: 0, orientation: 'landscape' },
          ),
          text(
            'bs02-hero-label',
            'BABY SHOWER',
            [10, 58, 80, 9],
            {
              fontFamily: 'Oswald',
              fontSize: 38,
              letterSpacing: 0.12,
              color: '#5E8C61',
              textAlign: 'center',
            },
            { z: 2 },
          ),
          text(
            'bs02-hero-name',
            'for Ananya',
            [15, 68, 70, 8],
            {
              fontFamily: 'Poppins',
              fontSize: 20,
              fontWeight: 700,
              color: '#3A2C1A',
              textAlign: 'center',
            },
            { z: 2 },
          ),
          divider('bs02-hero-div', [25, 78, 50, 1], { color: '#C9A84C' }),
          text(
            'bs02-hero-date',
            'Sunday, 7 June 2026',
            [20, 81, 60, 6],
            {
              fontFamily: 'Poppins',
              fontSize: 14,
              color: '#8A7060',
              textAlign: 'center',
            },
            { z: 2 },
          ),
          button('bs02-hero-cta', 'RSVP', 'rsvp', [35, 90, 30, 8], {
            color: '#5E8C61',
          }),
        ],
      },

      // ── WELCOME ──────────────────────────────────────────────────────────
      {
        id: 'bs02-welcome',
        type: 'hostMessage',
        visible: true,
        locked: false,
        layoutVariant: 'welcome',
        aspectRatio: 0.38,
        background: { type: 'color', value: '#FFFFFF', overlayOpacity: 0 },
        elements: [
          text(
            'bs02-welcome-txt',
            'The jungle awaits its newest cub!\nJoin us to celebrate Ananya and welcome her little wild one into the world with love and laughter.',
            [10, 15, 80, 65],
            {
              fontFamily: 'Poppins',
              fontSize: 15,
              lineHeight: 1.9,
              color: '#3A2C1A',
              textAlign: 'center',
            },
          ),
        ],
      },

      // ── EVENT DETAILS ────────────────────────────────────────────────────
      {
        id: 'bs02-details',
        type: 'eventDetails',
        visible: true,
        locked: false,
        layoutVariant: 'info-block',
        aspectRatio: 0.35,
        background: { type: 'color', value: '#F5F0E8', overlayOpacity: 0 },
        elements: [
          text('bs02-det-title', 'DETAILS', [25, 6, 50, 12], {
            fontFamily: 'Oswald',
            fontSize: 32,
            letterSpacing: 0.12,
            color: '#5E8C61',
            textAlign: 'center',
          }),
          text(
            'bs02-det-body',
            '📅 Sunday, 7 June 2026\n🕑 11:00 AM – 2:00 PM\n🌿 Dress Code: Safari Chic',
            [10, 24, 80, 55],
            {
              fontFamily: 'Poppins',
              fontSize: 14,
              lineHeight: 2.0,
              color: '#3A2C1A',
              textAlign: 'center',
            },
          ),
        ],
      },

      // ── VENUE ────────────────────────────────────────────────────────────
      venueSection(
        'bs02-venue',
        '#FFFFFF',
        'Jungle Terrace',
        '18, MG Road, Bengaluru 560001',
        'Oswald',
        '#5E8C61',
        'Poppins',
        '#8A7060',
        '#5E8C61',
      ),

      // ── RSVP ────────────────────────────────────────────────────────────
      rsvpSection(
        'bs02-rsvp',
        '#F5F0E8',
        'Count me in! 🦒',
        'Please respond by 28 May 2026',
        '#5E8C61',
        'Oswald',
        '#5E8C61',
        'Poppins',
        '#8A7060',
      ),

      // ── FOOTER ──────────────────────────────────────────────────────────
      footerSection(
        'bs02-footer',
        '#F5F0E8',
        'Into the Wild ☘️',
        '#AnanyaBabyShower',
        'Oswald',
        '#5E8C61',
        'Poppins',
        '#8A7060',
      ),
    ],
    eventData: {
      hosts: [{ name: 'Ananya Krishnan', role: 'Mama-to-be' }],
      date: '2026-06-07',
      time: '11:00',
      timezone: 'Asia/Kolkata',
      venue: {
        name: 'Jungle Terrace',
        address: '18, MG Road, Bengaluru 560001',
      },
      schedule: [],
      rsvp: {
        enabled: true,
        deadline: '2026-05-28',
        fields: ['name', 'attending', 'guests', 'dietary'],
      },
    },
    seo: {
      ogTitle: "Ananya's Baby Shower — Safari Cub",
      ogDescription:
        "Join us for Ananya Krishnan's jungle-themed baby shower on 7 June 2026 at Jungle Terrace, Bengaluru.",
    },
    privacy: {
      noIndex: false,
    },
  };
}
