/**
 * party-get-together-01 "Neon Night" — default metadata factory
 *
 * Section order:
 *   Hero > The vibe > Lineup > On the night > Venue > RSVP > Footer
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
      eventType: 'party-get-together',
      templateId: 'party-get-together-01',
      templateNo: 1,
      title: 'Neon Night 2026',
      date: '2026-09-05',
    }),
    theme: {
      palette: {
        primary: '#07070D',
        secondary: '#12121F',
        accent: '#FF2E97',
        background: '#07070D',
        surface: '#12121F',
        text: '#F5F5FF',
        mutedText: '#8A8AAE',
      },
      fonts: {
        heading: { family: 'Righteous', weight: 400 },
        body: { family: 'Rubik', weight: 400 },
        script: { family: 'Orbitron', weight: 400 },
      },
      baseFontScale: 1,
      radius: 12,
    },
    sections: [
      // ── HERO ────────────────────────────────────────────────────────────
      {
        id: 'neon01-hero',
        type: 'hero',
        visible: true,
        locked: true,
        layoutVariant: 'neon-dark',
        aspectRatio: 0.9,
        background: { type: 'color', value: '#07070D', overlayOpacity: 0 },
        elements: [
          icon('neon01-hero-dj', 'ring', [38, 4, 24, 18], {
            color: '#FF2E97',
            z: 2,
            opacity: 0.8,
          }),
          text(
            'neon01-hero-title',
            'NEON NIGHT',
            [8, 22, 84, 22],
            {
              fontFamily: 'Righteous',
              fontSize: 56,
              color: '#F5F5FF',
              textAlign: 'center',
            },
            { z: 3 },
          ),
          text(
            'neon01-hero-date',
            'Saturday · 5 September 2026 · 10 PM',
            [25, 50, 50, 10],
            {
              fontFamily: 'Orbitron',
              fontSize: 12,
              letterSpacing: 0.1,
              color: '#FF2E97',
              textAlign: 'center',
            },
            { z: 3 },
          ),
          text(
            'neon01-hero-venue',
            'The Factory, Bandra, Mumbai',
            [25, 62, 50, 6],
            {
              fontFamily: 'Rubik',
              fontSize: 14,
              color: '#8A8AAE',
              textAlign: 'center',
            },
            { z: 3 },
          ),
          image(
            'neon01-hero-dj-photo',
            '/samples/party-get-together/dj-photo.jpg',
            [36, 70, 28, 24],
            {
              slot: 'hero.dj',
              shape: 'circle',
              z: 3,
            },
          ),
        ],
      },

      // ── THE VIBE ────────────────────────────────────────────────────────
      {
        id: 'neon01-host',
        type: 'hostMessage',
        visible: true,
        locked: false,
        layoutVariant: 'vibe',
        aspectRatio: 0.38,
        background: { type: 'color', value: '#12121F', overlayOpacity: 0 },
        elements: [
          text(
            'neon01-vibe',
            "One night. Loud music. Zero rules.\n\nNeon Night is back — Mumbai's biggest party of the season. Techno · House · Bollywood. Come dressed to glow.",
            [10, 12, 80, 68],
            {
              fontFamily: 'Rubik',
              fontSize: 15,
              lineHeight: 1.9,
              color: '#F5F5FF',
              textAlign: 'center',
            },
          ),
        ],
      },

      // ── LINEUP ──────────────────────────────────────────────────────────
      {
        id: 'neon01-lineup',
        type: 'schedule',
        visible: true,
        locked: false,
        layoutVariant: 'lineup-cards',
        aspectRatio: 0.65,
        background: { type: 'color', value: '#07070D', overlayOpacity: 0 },
        elements: [
          text('neon01-lineup-title', 'The Lineup', [25, 4, 50, 11], {
            fontFamily: 'Righteous',
            fontSize: 30,
            color: '#FF2E97',
            textAlign: 'center',
          }),
          image(
            'neon01-perf-1',
            '/samples/party-get-together/performer-1.jpg',
            [5, 16, 20, 36],
            {
              shape: 'rounded',
            },
          ),
          image(
            'neon01-perf-2',
            '/samples/party-get-together/performer-2.jpg',
            [28, 16, 20, 36],
            {
              shape: 'rounded',
            },
          ),
          image(
            'neon01-perf-3',
            '/samples/party-get-together/performer-3.jpg',
            [52, 16, 20, 36],
            {
              shape: 'rounded',
            },
          ),
          image(
            'neon01-perf-4',
            '/samples/party-get-together/performer-4.jpg',
            [74, 16, 20, 36],
            {
              shape: 'rounded',
            },
          ),
          text('neon01-perf-t1', 'DJ Nyx\n10 PM', [5, 54, 20, 12], {
            fontFamily: 'Orbitron',
            fontSize: 10,
            color: '#F5F5FF',
            textAlign: 'center',
            lineHeight: 1.6,
          }),
          text('neon01-perf-t2', 'MC Blaze\n11:30 PM', [28, 54, 20, 12], {
            fontFamily: 'Orbitron',
            fontSize: 10,
            color: '#F5F5FF',
            textAlign: 'center',
            lineHeight: 1.6,
          }),
          text('neon01-perf-t3', 'DJ Luna\n1 AM', [52, 54, 20, 12], {
            fontFamily: 'Orbitron',
            fontSize: 10,
            color: '#F5F5FF',
            textAlign: 'center',
            lineHeight: 1.6,
          }),
          text('neon01-perf-t4', 'DJ Zorro\n3 AM', [74, 54, 20, 12], {
            fontFamily: 'Orbitron',
            fontSize: 10,
            color: '#F5F5FF',
            textAlign: 'center',
            lineHeight: 1.6,
          }),
          text(
            'neon01-dress-note',
            'Dress Code: Glow & Neon 🌈 UV-reactive encouraged',
            [10, 72, 80, 12],
            {
              fontFamily: 'Rubik',
              fontSize: 13,
              color: '#8A8AAE',
              textAlign: 'center',
            },
          ),
        ],
      },

      // ── ON THE NIGHT ────────────────────────────────────────────────────
      {
        id: 'neon01-notes',
        type: 'custom',
        visible: true,
        locked: false,
        layoutVariant: 'notes',
        aspectRatio: 0.38,
        background: { type: 'color', value: '#12121F', overlayOpacity: 0 },
        elements: [
          text('neon01-notes-title', 'On The Night', [25, 6, 50, 12], {
            fontFamily: 'Righteous',
            fontSize: 24,
            color: '#FF2E97',
            textAlign: 'center',
          }),
          text(
            'neon01-notes-list',
            '🎟 Doors: 10 PM\n🔞 18+ with valid ID\n🚗 Valet parking available\n💡 Dress: Glow & Neon\n🎤 No recording devices',
            [15, 22, 70, 68],
            {
              fontFamily: 'Rubik',
              fontSize: 14,
              lineHeight: 2.1,
              color: '#F5F5FF',
              textAlign: 'center',
            },
          ),
        ],
      },

      // ── VENUE ───────────────────────────────────────────────────────────
      venueSection(
        'neon01-venue',
        '#07070D',
        'The Factory',
        '14, Turner Road, Bandra West\nMumbai 400050',
        'Righteous',
        '#FF2E97',
        'Rubik',
        '#F5F5FF',
        '#FF2E97',
      ),

      // ── RSVP ────────────────────────────────────────────────────────────
      rsvpSection(
        'neon01-rsvp',
        '#12121F',
        'Get Your Ticket!',
        'Limited spots — RSVP now!',
        '#FF2E97',
        'Righteous',
        '#FF2E97',
        'Rubik',
        '#8A8AAE',
      ),

      // ── FOOTER ──────────────────────────────────────────────────────────
      footerSection(
        'neon01-footer',
        '#07070D',
        'See You on the Dance Floor 🎶',
        '#NeonNight2026',
        'Righteous',
        '#FF2E97',
        'Rubik',
        '#8A8AAE',
      ),
    ],
    eventData: {
      hosts: [{ name: 'Neon Night Events', role: 'Organiser' }],
      date: '2026-09-05',
      time: '22:00',
      timezone: 'Asia/Kolkata',
      venue: {
        name: 'The Factory',
        address: '14, Turner Road, Bandra West, Mumbai 400050',
      },
      schedule: [
        { id: 'neon01-sch1', title: 'DJ Nyx', time: '10:00 PM' },
        { id: 'neon01-sch2', title: 'MC Blaze', time: '11:30 PM' },
        { id: 'neon01-sch3', title: 'DJ Luna', time: '1:00 AM' },
      ],
      rsvp: {
        enabled: true,
        deadline: '2026-09-04',
        fields: ['name', 'attending', 'guests'],
      },
    },
    seo: {
      ogTitle: 'Neon Night 2026 — Mumbai',
      ogDescription:
        "Mumbai's biggest neon party — Saturday, 5 September 2026 at The Factory, Bandra.",
    },
    privacy: {
      noIndex: false,
    },
  };
}
