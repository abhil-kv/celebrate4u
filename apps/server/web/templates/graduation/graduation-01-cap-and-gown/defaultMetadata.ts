/**
 * graduation-01 "Cap & Gown" — default metadata factory
 *
 * Section order:
 *   Hero > About Graduate (custom) > Event Details > Journey Timeline (story) >
 *   Gallery > Venue > RSVP > Footer
 */

import type { InvitationMetadata } from '@lets-celebrate/shared';
import {
  text,
  image,
  icon,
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
      eventType: 'graduation',
      templateId: 'graduation-01',
      templateNo: 1,
      title: 'Aditi Rao — Graduation Celebration',
      date: '2026-06-14',
    }),
    theme: {
      palette: {
        primary: '#0F2A5C',
        secondary: '#C9A24B',
        accent: '#F2E7C8',
        background: '#F7F4EC',
        surface: '#FFFFFF',
        text: '#0F2A5C',
        mutedText: '#6B7A99',
      },
      fonts: {
        heading: { family: 'Playfair Display', weight: 700 },
        body: { family: 'Source Serif 4', weight: 400 },
        script: { family: 'Cinzel', weight: 400 },
      },
      baseFontScale: 1,
      radius: 6,
    },
    sections: [
      // ── HERO ────────────────────────────────────────────────────────────
      {
        id: 'grad01-hero',
        type: 'hero',
        visible: true,
        locked: true,
        layoutVariant: 'portrait-right',
        aspectRatio: 0.85,
        background: { type: 'color', value: '#F7F4EC', overlayOpacity: 0 },
        elements: [
          image(
            'grad01-hero-graduate',
            '/samples/graduation/graduate-portrait.jpg',
            [48, 4, 48, 92],
            {
              slot: 'hero.graduate',
              shape: 'rect',
              z: 1,
              orientation: 'portrait',
              focalX: 0.5,
              focalY: 0.2,
            },
          ),
          text(
            'grad01-hero-class',
            'CLASS OF 2026',
            [5, 14, 42, 10],
            {
              fontFamily: 'Cinzel',
              fontSize: 13,
              fontWeight: 400,
              letterSpacing: 0.3,
              color: '#C9A24B',
              textAlign: 'left',
            },
            { z: 2 },
          ),
          text(
            'grad01-hero-name',
            'Aditi Rao',
            [5, 26, 44, 22],
            {
              fontFamily: 'Playfair Display',
              fontSize: 42,
              fontWeight: 700,
              color: '#0F2A5C',
              textAlign: 'left',
            },
            { z: 2 },
          ),
          text(
            'grad01-hero-degree',
            'B.Tech in Computer Science\nIIT Bombay',
            [5, 52, 42, 8],
            {
              fontFamily: 'Source Serif 4',
              fontSize: 14,
              color: '#6B7A99',
              textAlign: 'left',
              lineHeight: 1.8,
            },
            { z: 2 },
          ),
          text(
            'grad01-hero-invite',
            'You are invited to celebrate',
            [5, 64, 42, 6],
            {
              fontFamily: 'Source Serif 4',
              fontSize: 13,
              color: '#6B7A99',
              textAlign: 'left',
            },
            { z: 2 },
          ),
          text(
            'grad01-hero-date',
            '14 June 2026 · 7 PM',
            [5, 72, 42, 6],
            {
              fontFamily: 'Source Serif 4',
              fontSize: 14,
              color: '#0F2A5C',
              textAlign: 'left',
            },
            { z: 2 },
          ),
          icon('grad01-hero-cap', 'ring', [38, 6, 12, 12], { color: '#C9A24B', z: 3 }),
        ],
      },

      // ── ABOUT GRADUATE (custom) ──────────────────────────────────────────
      {
        id: 'grad01-about',
        type: 'custom',
        visible: true,
        locked: false,
        layoutVariant: 'about-graduate',
        aspectRatio: 0.48,
        background: { type: 'color', value: '#FFFFFF', overlayOpacity: 0 },
        elements: [
          text('grad01-about-title', 'The Graduate', [20, 6, 60, 12], {
            fontFamily: 'Playfair Display',
            fontSize: 26,
            fontWeight: 700,
            color: '#0F2A5C',
            textAlign: 'center',
          }),
          text(
            'grad01-about-info',
            "Aditi Rao has completed her B.Tech in Computer Science from IIT Bombay with First Class Honours.\n\nFull scholarship winner · Dean's List 2023-26 · Placed at Google India.",
            [10, 22, 80, 62],
            {
              fontFamily: 'Source Serif 4',
              fontSize: 15,
              lineHeight: 1.9,
              color: '#0F2A5C',
              textAlign: 'center',
            },
          ),
        ],
      },

      // ── EVENT DETAILS ────────────────────────────────────────────────────
      {
        id: 'grad01-details',
        type: 'eventDetails',
        visible: true,
        locked: false,
        layoutVariant: 'dinner-details',
        aspectRatio: 0.42,
        background: { type: 'color', value: '#F7F4EC', overlayOpacity: 0 },
        elements: [
          text('grad01-det-title', 'Graduation Dinner', [20, 8, 60, 12], {
            fontFamily: 'Playfair Display',
            fontSize: 24,
            fontWeight: 700,
            color: '#0F2A5C',
            textAlign: 'center',
          }),
          text(
            'grad01-det-info',
            '14 June 2026 · 7:00 PM\nThe Grand Hyatt, Mumbai\nDress: Smart Casual',
            [15, 25, 70, 50],
            {
              fontFamily: 'Source Serif 4',
              fontSize: 15,
              lineHeight: 2.0,
              color: '#0F2A5C',
              textAlign: 'center',
            },
          ),
        ],
      },

      // ── JOURNEY TIMELINE (story) ─────────────────────────────────────────
      {
        id: 'grad01-journey',
        type: 'story',
        visible: true,
        locked: false,
        layoutVariant: 'journey-timeline',
        aspectRatio: 0.75,
        background: { type: 'color', value: '#FFFFFF', overlayOpacity: 0 },
        elements: [
          text('grad01-journey-title', 'The Journey', [25, 4, 50, 10], {
            fontFamily: 'Playfair Display',
            fontSize: 24,
            fontWeight: 700,
            color: '#0F2A5C',
            textAlign: 'center',
          }),
          text(
            'grad01-j2022',
            '2022 — Joined IIT Bombay\nFrom Pune to Mumbai — a new chapter begins.',
            [18, 17, 72, 12],
            {
              fontFamily: 'Source Serif 4',
              fontSize: 14,
              lineHeight: 1.8,
              color: '#0F2A5C',
              textAlign: 'left',
            },
          ),
          divider('grad01-jdiv1', [15, 30, 70, 1], { color: '#C9A24B', opacity: 0.3 }),
          text(
            'grad01-j2024',
            '2024 — Internship at Microsoft\nBuilt real products, made lifelong friends.',
            [18, 34, 72, 12],
            {
              fontFamily: 'Source Serif 4',
              fontSize: 14,
              lineHeight: 1.8,
              color: '#0F2A5C',
              textAlign: 'left',
            },
          ),
          divider('grad01-jdiv2', [15, 46, 70, 1], { color: '#C9A24B', opacity: 0.3 }),
          text(
            'grad01-j2025',
            '2025 — Research Paper Published\nMachine learning in healthcare diagnostics.',
            [18, 50, 72, 12],
            {
              fontFamily: 'Source Serif 4',
              fontSize: 14,
              lineHeight: 1.8,
              color: '#0F2A5C',
              textAlign: 'left',
            },
          ),
          divider('grad01-jdiv3', [15, 62, 70, 1], { color: '#C9A24B', opacity: 0.3 }),
          text(
            'grad01-j2026',
            '2026 — Graduated & Placed at Google India\nThe journey continues. Thank you all!',
            [18, 66, 72, 12],
            {
              fontFamily: 'Source Serif 4',
              fontSize: 14,
              lineHeight: 1.8,
              color: '#0F2A5C',
              textAlign: 'left',
            },
          ),
        ],
      },

      // ── GALLERY ──────────────────────────────────────────────────────────
      {
        id: 'grad01-gallery',
        type: 'gallery',
        visible: true,
        locked: false,
        layoutVariant: 'gold-frame',
        aspectRatio: 0.65,
        background: { type: 'color', value: '#F7F4EC', overlayOpacity: 0 },
        elements: [
          text('grad01-gal-title', 'The Memories', [25, 4, 50, 10], {
            fontFamily: 'Playfair Display',
            fontSize: 22,
            fontWeight: 700,
            color: '#0F2A5C',
            textAlign: 'center',
          }),
          image(
            'grad01-gal-1',
            '/samples/graduation/gown-gallery-1.jpg',
            [3, 16, 45, 38],
            { shape: 'rounded' },
          ),
          image(
            'grad01-gal-2',
            '/samples/graduation/gown-gallery-2.jpg',
            [52, 16, 45, 38],
            { shape: 'rounded' },
          ),
          image(
            'grad01-gal-3',
            '/samples/graduation/gown-gallery-3.jpg',
            [3, 57, 45, 36],
            { shape: 'rounded' },
          ),
          image(
            'grad01-gal-4',
            '/samples/graduation/gown-gallery-4.jpg',
            [52, 57, 45, 36],
            { shape: 'rounded' },
          ),
        ],
      },

      // ── VENUE ────────────────────────────────────────────────────────────
      venueSection(
        'grad01-venue',
        '#FFFFFF',
        'The Grand Hyatt',
        'Lobby Level, Kalina\nMumbai 400029',
        'Playfair Display',
        '#0F2A5C',
        'Source Serif 4',
        '#6B7A99',
        '#0F2A5C',
      ),

      // ── RSVP ─────────────────────────────────────────────────────────────
      rsvpSection(
        'grad01-rsvp',
        '#F7F4EC',
        'Will you celebrate with us?',
        'Please respond by 7 June 2026',
        '#0F2A5C',
        'Playfair Display',
        '#0F2A5C',
        'Source Serif 4',
        '#6B7A99',
      ),

      // ── FOOTER ───────────────────────────────────────────────────────────
      footerSection(
        'grad01-footer',
        '#FFFFFF',
        'Congratulations, Aditi! 🎓',
        '#AditiGraduates2026',
        'Playfair Display',
        '#C9A24B',
        'Source Serif 4',
        '#6B7A99',
      ),
    ],
    eventData: {
      hosts: [{ name: 'The Rao Family' }],
      date: '2026-06-14',
      time: '19:00',
      timezone: 'Asia/Kolkata',
      venue: {
        name: 'The Grand Hyatt Mumbai',
        address: 'Lobby Level, Kalina, Mumbai 400029',
        lat: 19.075,
        lng: 72.878,
        mapUrl: 'https://maps.google.com/?q=Grand+Hyatt+Mumbai',
      },
      schedule: [
        { id: 'grad01-sch1', title: 'Cocktail Hour', time: '7:00 PM' },
        { id: 'grad01-sch2', title: 'Dinner', time: '8:00 PM' },
        { id: 'grad01-sch3', title: 'Speeches', time: '9:30 PM' },
      ],
      rsvp: {
        enabled: true,
        deadline: '2026-06-07',
        fields: ['name', 'attending', 'guests', 'message'],
      },
    },
    seo: {
      ogTitle: 'Aditi Rao — Graduation Celebration',
      ogDescription:
        "Celebrate Aditi Rao's graduation from IIT Bombay — dinner on 14 June 2026 at The Grand Hyatt.",
    },
    privacy: {
      noIndex: false,
    },
  };
}
