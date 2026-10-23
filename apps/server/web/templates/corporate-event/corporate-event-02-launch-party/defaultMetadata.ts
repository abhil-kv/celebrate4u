/**
 * corporate-event-02 "Launch Party" — default metadata factory
 *
 * Section order:
 *   Hero > Countdown > What's launching > Agenda > Venue > RSVP > Footer
 *
 * Layout coordinates: (x, y, w × h) = percentages of the section box.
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
      eventType: 'corporate-event',
      templateId: 'corporate-event-02',
      templateNo: 2,
      title: 'Nova One Launch Party',
      date: '2026-08-30',
    }),
    theme: {
      palette: {
        primary: '#0A0A12',
        secondary: '#1B1B2F',
        accent: '#39FF14',
        background: '#0A0A12',
        surface: '#1B1B2F',
        text: '#F4F4FF',
        mutedText: '#8F8FB3',
      },
      fonts: {
        heading: { family: 'Space Grotesk', weight: 700 },
        body: { family: 'Inter', weight: 400 },
        script: { family: 'Orbitron', weight: 400 },
      },
      baseFontScale: 1,
      radius: 4,
    },
    sections: [
      // ── HERO ────────────────────────────────────────────────────────────
      {
        id: 'ce02-hero',
        type: 'hero',
        visible: true,
        locked: true,
        layoutVariant: 'neon-diagonal',
        aspectRatio: 0.8,
        background: { type: 'color', value: '#0A0A12', overlayOpacity: 0 },
        elements: [
          image(
            'ce02-hero-product',
            '/samples/corporate-event/launch-product.jpg',
            [40, 6, 56, 78],
            {
              slot: 'hero.product',
              shape: 'rect',
              z: 1,
              orientation: 'portrait',
            },
          ),
          text(
            'ce02-hero-intro',
            'INTRODUCING',
            [5, 20, 38, 8],
            {
              fontFamily: 'Space Grotesk',
              fontSize: 18,
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: 0.3,
              color: '#39FF14',
              textAlign: 'left',
            },
            { z: 3 },
          ),
          text(
            'ce02-hero-name',
            'Nova One',
            [5, 30, 38, 28],
            {
              fontFamily: 'Space Grotesk',
              fontSize: 44,
              fontWeight: 700,
              color: '#F4F4FF',
              textAlign: 'left',
              lineHeight: 1.1,
            },
            { z: 3 },
          ),
          text(
            'ce02-hero-tag',
            "Be the first to see what's next.",
            [5, 62, 40, 8],
            {
              fontFamily: 'Inter',
              fontSize: 15,
              color: '#8F8FB3',
              textAlign: 'left',
            },
            { z: 3 },
          ),
          text(
            'ce02-hero-chips',
            '30 Aug 2026 · 7 PM · Bengaluru',
            [5, 72, 40, 7],
            {
              fontFamily: 'Orbitron',
              fontSize: 11,
              letterSpacing: 0.15,
              color: '#39FF14',
              textAlign: 'left',
            },
            { z: 3 },
          ),
          button('ce02-hero-cta', 'Reserve Your Spot', 'rsvp', [5, 82, 30, 8], {
            color: '#39FF14',
            z: 3,
          }),
        ],
      },

      // ── COUNTDOWN ───────────────────────────────────────────────────────
      {
        id: 'ce02-countdown',
        type: 'countdown',
        visible: true,
        locked: false,
        layoutVariant: 'orbitron-glow',
        aspectRatio: 0.32,
        background: { type: 'color', value: '#1B1B2F', overlayOpacity: 0 },
        elements: [
          text('ce02-cd-lbl', 'UNTIL THE LAUNCH', [20, 6, 60, 14], {
            fontFamily: 'Orbitron',
            fontSize: 14,
            letterSpacing: 0.2,
            color: '#39FF14',
            textAlign: 'center',
          }),
          countdown('ce02-cd-timer', [5, 28, 90, 58], { color: '#F4F4FF' }),
        ],
      },

      // ── WHAT'S LAUNCHING ────────────────────────────────────────────────
      {
        id: 'ce02-host',
        type: 'hostMessage',
        visible: true,
        locked: false,
        layoutVariant: 'features',
        aspectRatio: 0.55,
        background: { type: 'color', value: '#0A0A12', overlayOpacity: 0 },
        elements: [
          text('ce02-launch-title', "What's Launching", [20, 4, 60, 11], {
            fontFamily: 'Space Grotesk',
            fontSize: 24,
            fontWeight: 700,
            color: '#F4F4FF',
            textAlign: 'center',
          }),
          text(
            'ce02-feat-1',
            '⚡ Blazing Performance\n3× faster than the previous model with AI-powered processing.',
            [5, 18, 88, 18],
            {
              fontFamily: 'Inter',
              fontSize: 14,
              lineHeight: 1.8,
              color: '#F4F4FF',
              textAlign: 'center',
            },
          ),
          divider('ce02-feat-div1', [20, 38, 60, 1], { color: '#39FF14', opacity: 0.25 }),
          text(
            'ce02-feat-2',
            '🔒 Built-in Security\nZero-trust architecture with end-to-end encryption.',
            [5, 42, 88, 18],
            {
              fontFamily: 'Inter',
              fontSize: 14,
              lineHeight: 1.8,
              color: '#F4F4FF',
              textAlign: 'center',
            },
          ),
          divider('ce02-feat-div2', [20, 62, 60, 1], { color: '#39FF14', opacity: 0.25 }),
          text(
            'ce02-feat-3',
            '🌍 Global Availability\nLaunching in 15 countries from day one.',
            [5, 66, 88, 18],
            {
              fontFamily: 'Inter',
              fontSize: 14,
              lineHeight: 1.8,
              color: '#F4F4FF',
              textAlign: 'center',
            },
          ),
        ],
      },

      // ── AGENDA ──────────────────────────────────────────────────────────
      {
        id: 'ce02-agenda',
        type: 'schedule',
        visible: true,
        locked: false,
        layoutVariant: 'agenda-list',
        aspectRatio: 0.5,
        background: { type: 'color', value: '#1B1B2F', overlayOpacity: 0 },
        elements: [
          text('ce02-ag-title', 'EVENING AGENDA', [25, 5, 50, 12], {
            fontFamily: 'Orbitron',
            fontSize: 14,
            letterSpacing: 0.2,
            color: '#39FF14',
            textAlign: 'center',
          }),
          text(
            'ce02-ag-list',
            '7:00 PM — Doors Open & Registration\n7:30 PM — Product Demo\n8:00 PM — Keynote: The Vision\n9:00 PM — Networking & Launch Party',
            [10, 22, 80, 68],
            {
              fontFamily: 'Inter',
              fontSize: 14,
              lineHeight: 2.1,
              color: '#F4F4FF',
              textAlign: 'center',
            },
          ),
        ],
      },

      // ── VENUE ───────────────────────────────────────────────────────────
      venueSection(
        'ce02-venue',
        '#0A0A12',
        'The Ritz-Carlton Bengaluru',
        '99, Residency Road\nBengaluru 560025',
        'Space Grotesk',
        '#39FF14',
        'Inter',
        '#8F8FB3',
        '#39FF14',
      ),

      // ── RSVP ────────────────────────────────────────────────────────────
      rsvpSection(
        'ce02-rsvp',
        '#1B1B2F',
        'Reserve Your Spot',
        'Registration closes 23 Aug 2026',
        '#39FF14',
        'Space Grotesk',
        '#39FF14',
        'Inter',
        '#8F8FB3',
      ),

      // ── FOOTER ──────────────────────────────────────────────────────────
      footerSection(
        'ce02-footer',
        '#0A0A12',
        'See you at the Launch 🚀',
        '#NovaOneLaunch2026',
        'Space Grotesk',
        '#39FF14',
        'Inter',
        '#8F8FB3',
      ),
    ],
    eventData: {
      hosts: [{ name: 'TechNova India', role: 'Organiser' }],
      date: '2026-08-30',
      time: '19:00',
      timezone: 'Asia/Kolkata',
      venue: {
        name: 'The Ritz-Carlton Bengaluru',
        address: '99, Residency Road, Bengaluru 560025',
        lat: 12.975,
        lng: 77.599,
        mapUrl: 'https://maps.google.com/?q=Ritz+Carlton+Bengaluru',
      },
      schedule: [
        { id: 'ce02-sch1', title: 'Doors Open', time: '7:00 PM' },
        { id: 'ce02-sch2', title: 'Product Demo', time: '7:30 PM' },
        { id: 'ce02-sch3', title: 'Keynote', time: '8:00 PM' },
        { id: 'ce02-sch4', title: 'Launch Party', time: '9:00 PM' },
      ],
      rsvp: {
        enabled: true,
        deadline: '2026-08-23',
        fields: ['name', 'email', 'attending'],
      },
    },
    seo: {
      ogTitle: 'Nova One Launch Party',
      ogDescription:
        "Be the first to see Nova One — TechNova's product launch party on 30 August 2026 in Bengaluru.",
    },
    privacy: {
      noIndex: false,
    },
  };
}
