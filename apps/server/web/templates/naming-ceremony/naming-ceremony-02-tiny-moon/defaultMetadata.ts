/**
 * naming-ceremony-02 "Tiny Moon" — default metadata factory
 *
 * Section order:
 *   Hero > Name Reveal > Event Details > Gallery > Venue > RSVP > Footer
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
      templateId: 'naming-ceremony-02',
      templateNo: 2,
      title: "Aryan's Name Ceremony",
      date: '2026-05-03',
    }),
    theme: {
      palette: {
        primary: '#1D2B53',
        secondary: '#F3E9C6',
        accent: '#FFD76A',
        background: '#10183A',
        surface: '#1A2550',
        text: '#F7F2E0',
        mutedText: '#9FA8CF',
      },
      fonts: {
        heading: { family: 'Fraunces', weight: 600 },
        body: { family: 'Nunito', weight: 400 },
        script: { family: 'Kalam', weight: 400 },
      },
      baseFontScale: 1,
      radius: 16,
      backgroundPattern: { type: 'none', opacity: 0 },
    },
    sections: [
      // ── HERO ────────────────────────────────────────────────────────────
      {
        id: 'nm02-hero',
        type: 'hero',
        visible: true,
        locked: true,
        layoutVariant: 'starfield-moon',
        aspectRatio: 0.9,
        background: { type: 'color', value: '#10183A', overlayOpacity: 0 },
        elements: [
          text(
            'nm02-hero-star',
            'A little star has arrived',
            [10, 40, 80, 8],
            {
              fontFamily: 'Nunito',
              fontSize: 16,
              fontWeight: 400,
              color: '#9FA8CF',
              textAlign: 'center',
            },
            { z: 3 },
          ),
          icon('nm02-hero-moon', 'lotus', [60, 8, 26, 34], {
            color: '#F3E9C6',
            opacity: 0.85,
            z: 2,
          }),
          image(
            'nm02-hero-baby',
            '/samples/naming-ceremony/moon-baby.jpg',
            [66, 16, 14, 18],
            {
              slot: 'hero.baby',
              shape: 'circle',
              z: 3,
            },
          ),
          text(
            'nm02-hero-title',
            'Name Reveal',
            [20, 50, 60, 6],
            {
              fontFamily: 'Kalam',
              fontSize: 28,
              color: '#FFD76A',
              textAlign: 'center',
            },
            { z: 3 },
          ),
          text(
            'nm02-hero-date',
            '3 May 2026 · 7 PM',
            [25, 60, 50, 6],
            {
              fontFamily: 'Nunito',
              fontSize: 14,
              color: '#9FA8CF',
              textAlign: 'center',
            },
            { z: 3 },
          ),
        ],
      },

      // ── NAME REVEAL ─────────────────────────────────────────────────────
      {
        id: 'nm02-reveal',
        type: 'custom',
        visible: true,
        locked: false,
        layoutVariant: 'name-reveal',
        aspectRatio: 0.55,
        background: { type: 'color', value: '#1A2550', overlayOpacity: 0 },
        elements: [
          text('nm02-reveal-title', 'Our Little Star Has a Name', [10, 6, 80, 12], {
            fontFamily: 'Fraunces',
            fontSize: 24,
            fontWeight: 600,
            color: '#FFD76A',
            textAlign: 'center',
          }),
          text('nm02-reveal-name', 'Aryan', [20, 22, 60, 26], {
            fontFamily: 'Kalam',
            fontSize: 64,
            color: '#F7F2E0',
            textAlign: 'center',
          }),
          text(
            'nm02-reveal-meaning',
            'Meaning: Noble, Honourable\nBorn 14 March 2026 — 3.4 kg',
            [15, 52, 70, 18],
            {
              fontFamily: 'Nunito',
              fontSize: 14,
              color: '#9FA8CF',
              textAlign: 'center',
              lineHeight: 1.8,
            },
          ),
          text(
            'nm02-reveal-quote',
            '"May every star guide your path."',
            [15, 74, 70, 12],
            {
              fontFamily: 'Kalam',
              fontSize: 18,
              fontStyle: 'italic',
              color: '#FFD76A',
              textAlign: 'center',
            },
          ),
        ],
      },

      // ── EVENT DETAILS ───────────────────────────────────────────────────
      {
        id: 'nm02-details',
        type: 'eventDetails',
        visible: true,
        locked: false,
        layoutVariant: 'info-block',
        aspectRatio: 0.42,
        background: { type: 'color', value: '#10183A', overlayOpacity: 0 },
        elements: [
          text('nm02-det-title', 'The Ceremony', [20, 8, 60, 12], {
            fontFamily: 'Fraunces',
            fontSize: 22,
            fontWeight: 600,
            color: '#FFD76A',
            textAlign: 'center',
          }),
          text(
            'nm02-det-info',
            'Sunday, 3 May 2026 · 7:00 PM\nThe Sky Lounge, Chennai\nDress: Pastels & Whites',
            [15, 25, 70, 50],
            {
              fontFamily: 'Nunito',
              fontSize: 15,
              lineHeight: 2.0,
              color: '#F7F2E0',
              textAlign: 'center',
            },
          ),
        ],
      },

      // ── GALLERY ─────────────────────────────────────────────────────────
      {
        id: 'nm02-gallery',
        type: 'gallery',
        visible: true,
        locked: false,
        layoutVariant: 'moon-glow',
        aspectRatio: 0.55,
        background: { type: 'color', value: '#1A2550', overlayOpacity: 0 },
        elements: [
          text('nm02-gal-title', 'Day 1 & Beyond', [25, 4, 50, 11], {
            fontFamily: 'Kalam',
            fontSize: 28,
            color: '#FFD76A',
            textAlign: 'center',
          }),
          image(
            'nm02-gal-1',
            '/samples/naming-ceremony/moon-gallery-1.jpg',
            [3, 18, 44, 38],
            {
              shape: 'rounded',
            },
          ),
          image(
            'nm02-gal-2',
            '/samples/naming-ceremony/moon-gallery-2.jpg',
            [53, 18, 44, 38],
            {
              shape: 'rounded',
            },
          ),
          image(
            'nm02-gal-3',
            '/samples/naming-ceremony/moon-gallery-3.jpg',
            [3, 58, 44, 36],
            {
              shape: 'rounded',
            },
          ),
          image(
            'nm02-gal-4',
            '/samples/naming-ceremony/moon-gallery-4.jpg',
            [53, 58, 44, 36],
            {
              shape: 'rounded',
            },
          ),
        ],
      },

      // ── VENUE ───────────────────────────────────────────────────────────
      venueSection(
        'nm02-venue',
        '#10183A',
        'The Sky Lounge',
        'Marina Beach Road\nChennai 600001',
        'Fraunces',
        '#FFD76A',
        'Nunito',
        '#F7F2E0',
        '#FFD76A',
      ),

      // ── RSVP ────────────────────────────────────────────────────────────
      rsvpSection(
        'nm02-rsvp',
        '#1A2550',
        'Will you join us?',
        'Please respond by 26 April 2026',
        '#FFD76A',
        'Kalam',
        '#FFD76A',
        'Nunito',
        '#9FA8CF',
      ),

      // ── FOOTER ──────────────────────────────────────────────────────────
      footerSection(
        'nm02-footer',
        '#10183A',
        'Welcome, little Aryan 🌙',
        '#AryanNamkaran',
        'Kalam',
        '#FFD76A',
        'Nunito',
        '#9FA8CF',
      ),
    ],
    eventData: {
      hosts: [
        { name: 'Divya Krishnan', role: 'Mother' },
        { name: 'Karthik Krishnan', role: 'Father' },
      ],
      date: '2026-05-03',
      time: '19:00',
      timezone: 'Asia/Kolkata',
      venue: {
        name: 'The Sky Lounge',
        address: 'Marina Beach Road, Chennai 600001',
      },
      schedule: [
        { id: 'nm02-sch1', title: 'Ceremony', time: '7:00 PM' },
        { id: 'nm02-sch2', title: 'Name Reveal', time: '7:30 PM' },
        { id: 'nm02-sch3', title: 'Dinner', time: '8:30 PM' },
      ],
      rsvp: {
        enabled: true,
        deadline: '2026-04-26',
        fields: ['name', 'attending', 'guests', 'message'],
      },
    },
    seo: {
      ogTitle: "Aryan's Name Ceremony",
      ogDescription:
        'Our little star has a name — join the naming ceremony for Baby Aryan on 3 May 2026.',
    },
    privacy: {
      noIndex: false,
    },
  };
}
