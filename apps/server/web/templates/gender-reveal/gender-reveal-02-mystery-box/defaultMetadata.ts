/**
 * gender-reveal-02 "Mystery Box" — default metadata factory
 *
 * Section order:
 *   Hero > Countdown > Teaser > Event Details > Venue > RSVP > Footer
 *
 * Layout coordinates: (x, y, w × h) = percentages of the section box.
 */

import type { InvitationMetadata } from '@lets-celebrate/shared';
import {
  text,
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
      eventType: 'gender-reveal',
      templateId: 'gender-reveal-02',
      templateNo: 2,
      title: 'Kavita & Sanjay — Mystery Box Reveal',
      date: '2026-04-19',
    }),
    theme: {
      palette: {
        primary: '#D4AF37',
        secondary: '#F5E6B3',
        accent: '#B98B2A',
        background: '#1C1C24',
        surface: '#2A2A35',
        text: '#F7F3E7',
        mutedText: '#A9A596',
      },
      fonts: {
        heading: { family: 'Playfair Display', weight: 700 },
        body: { family: 'Montserrat', weight: 300 },
        script: { family: 'Orbitron', weight: 400 },
      },
      baseFontScale: 1,
      radius: 8,
      backgroundPattern: { type: 'none', opacity: 0 },
    },
    sections: [
      // ── HERO ────────────────────────────────────────────────────────────
      {
        id: 'gr02-hero',
        type: 'hero',
        visible: true,
        locked: true,
        layoutVariant: 'dark-mystery',
        aspectRatio: 0.95,
        background: { type: 'color', value: '#1C1C24', overlayOpacity: 0 },
        elements: [
          text(
            'gr02-hero-pre',
            'What are we having?',
            [15, 6, 70, 8],
            {
              fontFamily: 'Montserrat',
              fontSize: 14,
              letterSpacing: 0.2,
              color: '#A9A596',
              textAlign: 'center',
            },
            { z: 2 },
          ),
          icon('gr02-hero-box', 'kalash', [34, 18, 32, 38], {
            color: '#D4AF37',
            opacity: 0.9,
            z: 2,
          }),
          text(
            'gr02-hero-title',
            'The Big Reveal',
            [20, 58, 60, 8],
            {
              fontFamily: 'Playfair Display',
              fontSize: 32,
              fontWeight: 700,
              color: '#D4AF37',
              textAlign: 'center',
            },
            { z: 3 },
          ),
          text(
            'gr02-hero-names',
            'Kavita & Sanjay',
            [22, 68, 56, 6],
            {
              fontFamily: 'Montserrat',
              fontSize: 16,
              color: '#F7F3E7',
              textAlign: 'center',
            },
            { z: 3 },
          ),
          text(
            'gr02-hero-date',
            '19 April 2026 · 5:00 PM',
            [22, 76, 56, 6],
            {
              fontFamily: 'Orbitron',
              fontSize: 13,
              letterSpacing: 0.12,
              color: '#D4AF37',
              textAlign: 'center',
            },
            { z: 3 },
          ),
        ],
      },

      // ── COUNTDOWN ───────────────────────────────────────────────────────
      {
        id: 'gr02-countdown',
        type: 'countdown',
        visible: true,
        locked: false,
        layoutVariant: 'orbitron-glow',
        aspectRatio: 0.35,
        background: { type: 'color', value: '#2A2A35', overlayOpacity: 0 },
        elements: [
          text('gr02-cd-lbl', 'Until the Reveal', [20, 6, 60, 14], {
            fontFamily: 'Orbitron',
            fontSize: 16,
            letterSpacing: 0.1,
            color: '#D4AF37',
            textAlign: 'center',
          }),
          countdown('gr02-cd-timer', [5, 28, 90, 58], { color: '#D4AF37' }),
        ],
      },

      // ── TEASER ──────────────────────────────────────────────────────────
      {
        id: 'gr02-teaser',
        type: 'hostMessage',
        visible: true,
        locked: false,
        layoutVariant: 'teaser',
        aspectRatio: 0.42,
        background: { type: 'color', value: '#1C1C24', overlayOpacity: 0 },
        elements: [
          text(
            'gr02-teaser-txt',
            "Boy or girl? Be there when we find out.\n\nWe'll be popping the mystery box at 6 PM — everyone gets a front-row seat to the big reveal!",
            [10, 12, 80, 68],
            {
              fontFamily: 'Montserrat',
              fontSize: 15,
              lineHeight: 1.9,
              color: '#F7F3E7',
              textAlign: 'center',
            },
          ),
        ],
      },

      // ── EVENT DETAILS ───────────────────────────────────────────────────
      {
        id: 'gr02-details',
        type: 'eventDetails',
        visible: true,
        locked: false,
        layoutVariant: 'dark-band',
        aspectRatio: 0.42,
        background: { type: 'color', value: '#2A2A35', overlayOpacity: 0 },
        elements: [
          text('gr02-det-title', 'THE REVEAL', [25, 8, 50, 12], {
            fontFamily: 'Orbitron',
            fontSize: 16,
            letterSpacing: 0.2,
            color: '#D4AF37',
            textAlign: 'center',
          }),
          text(
            'gr02-det-info',
            'Sunday, 19 April 2026\n5:00 PM\nThe Royal Orchid, Pune\nDress: Gold & Glam',
            [15, 25, 70, 55],
            {
              fontFamily: 'Montserrat',
              fontSize: 15,
              lineHeight: 2.0,
              color: '#F7F3E7',
              textAlign: 'center',
            },
          ),
        ],
      },

      // ── VENUE ───────────────────────────────────────────────────────────
      venueSection(
        'gr02-venue',
        '#1C1C24',
        'The Royal Orchid',
        'Kharadi Bypass Road, Pune 411014',
        'Playfair Display',
        '#D4AF37',
        'Montserrat',
        '#F7F3E7',
        '#D4AF37',
      ),

      // ── RSVP ────────────────────────────────────────────────────────────
      rsvpSection(
        'gr02-rsvp',
        '#2A2A35',
        'Will you be there?',
        'RSVP by 12 April 2026',
        '#D4AF37',
        'Playfair Display',
        '#D4AF37',
        'Montserrat',
        '#A9A596',
      ),

      // ── FOOTER ──────────────────────────────────────────────────────────
      footerSection(
        'gr02-footer',
        '#1C1C24',
        'The Mystery Awaits... 🎁',
        '#KavitaSanjayReveal',
        'Playfair Display',
        '#D4AF37',
        'Montserrat',
        '#A9A596',
      ),
    ],
    eventData: {
      hosts: [
        { name: 'Kavita Joshi', role: 'Mum-to-be' },
        { name: 'Sanjay Joshi', role: 'Dad-to-be' },
      ],
      date: '2026-04-19',
      time: '17:00',
      timezone: 'Asia/Kolkata',
      venue: {
        name: 'The Royal Orchid',
        address: 'Kharadi Bypass Road, Pune 411014',
      },
      schedule: [
        { id: 'gr02-sch1', title: 'Arrive', time: '5:00 PM' },
        { id: 'gr02-sch2', title: 'Box Reveal', time: '6:00 PM' },
      ],
      rsvp: {
        enabled: true,
        deadline: '2026-04-12',
        fields: ['name', 'attending', 'guests'],
      },
    },
    seo: {
      ogTitle: 'Kavita & Sanjay — Mystery Box Reveal',
      ogDescription:
        'Come find out — the mystery gender reveal for Kavita and Sanjay on 19 April 2026.',
    },
    privacy: {
      noIndex: false,
    },
  };
}
