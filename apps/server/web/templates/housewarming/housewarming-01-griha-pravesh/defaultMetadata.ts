/**
 * housewarming-01 "Griha Pravesh" — default metadata factory
 *
 * Section order:
 *   Hero > Welcome > Pooja Schedule > New Home > Gallery > Venue > RSVP > Footer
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
      eventType: 'housewarming',
      templateId: 'housewarming-01',
      templateNo: 1,
      title: 'Griha Pravesh — The Gupta Family',
      date: '2026-05-10',
    }),
    theme: {
      palette: {
        primary: '#E8700A',
        secondary: '#B3261E',
        accent: '#FFD166',
        background: '#FFF6E0',
        surface: '#FFFFFF',
        text: '#4A1F0F',
        mutedText: '#9A6B4F',
      },
      fonts: {
        heading: { family: 'Yatra One', weight: 400 },
        body: { family: 'Poppins', weight: 400 },
        script: { family: 'Kalam', weight: 400 },
      },
      baseFontScale: 1,
      radius: 10,
      backgroundPattern: { type: 'none', opacity: 0 },
    },
    sections: [
      // ── HERO ────────────────────────────────────────────────────────────
      {
        id: 'hw01-hero',
        type: 'hero',
        visible: true,
        locked: true,
        layoutVariant: 'kalash-centred',
        aspectRatio: 0.95,
        background: { type: 'color', value: '#FFF6E0', overlayOpacity: 0 },
        elements: [
          icon('hw01-hero-kalash', 'kalash', [40, 12, 20, 26], {
            color: '#E8700A',
            opacity: 0.9,
            z: 2,
          }),
          text(
            'hw01-hero-title',
            'Griha Pravesh',
            [15, 40, 70, 12],
            {
              fontFamily: 'Yatra One',
              fontSize: 38,
              color: '#B3261E',
              textAlign: 'center',
            },
            { z: 3 },
          ),
          text(
            'hw01-hero-sub',
            'Join us as we step into our new home',
            [10, 54, 80, 6],
            {
              fontFamily: 'Kalam',
              fontSize: 18,
              color: '#4A1F0F',
              textAlign: 'center',
              lineHeight: 1.7,
            },
            { z: 3 },
          ),
          text(
            'hw01-hero-family',
            'The Gupta Family · 10 May 2026',
            [20, 63, 60, 6],
            {
              fontFamily: 'Poppins',
              fontSize: 15,
              color: '#9A6B4F',
              textAlign: 'center',
            },
            { z: 3 },
          ),
          image(
            'hw01-hero-house',
            '/samples/housewarming/house-arch.jpg',
            [34, 74, 32, 20],
            {
              slot: 'hero.house',
              shape: 'arch',
              z: 2,
            },
          ),
          icon('hw01-corner-tl', 'lotus', [0, 0, 18, 18], {
            color: '#E8700A',
            opacity: 0.5,
            z: 1,
          }),
          icon('hw01-corner-tr', 'lotus', [82, 0, 18, 18], {
            color: '#E8700A',
            opacity: 0.5,
            z: 1,
          }),
        ],
      },

      // ── WELCOME ─────────────────────────────────────────────────────────
      {
        id: 'hw01-welcome-section',
        type: 'hostMessage',
        visible: true,
        locked: false,
        layoutVariant: 'welcome',
        aspectRatio: 0.38,
        background: { type: 'color', value: '#FFFFFF', overlayOpacity: 0 },
        elements: [
          text(
            'hw01-welcome',
            "With Lord's blessings, we welcome you to our new home.\n\nPlease join us for the Griha Pravesh ceremony and bless our home with your presence 🏠",
            [10, 12, 80, 68],
            {
              fontFamily: 'Poppins',
              fontSize: 15,
              lineHeight: 1.9,
              color: '#4A1F0F',
              textAlign: 'center',
            },
          ),
        ],
      },

      // ── POOJA SCHEDULE ──────────────────────────────────────────────────
      {
        id: 'hw01-schedule',
        type: 'schedule',
        visible: true,
        locked: false,
        layoutVariant: 'pooja-timeline',
        aspectRatio: 0.65,
        background: { type: 'color', value: '#FFF6E0', overlayOpacity: 0 },
        elements: [
          text('hw01-sched-title', 'Pooja Schedule', [20, 4, 60, 11], {
            fontFamily: 'Yatra One',
            fontSize: 28,
            color: '#B3261E',
            textAlign: 'center',
          }),
          text(
            'hw01-sched-list',
            '9:00 AM — Ganesh Pooja\n10:00 AM — Vastu Shanti\n11:30 AM — Havan\n1:00 PM — Griha Pravesh\n2:00 PM — Lunch & Blessings',
            [10, 18, 80, 72],
            {
              fontFamily: 'Kalam',
              fontSize: 16,
              lineHeight: 2.2,
              color: '#4A1F0F',
              textAlign: 'center',
            },
          ),
        ],
      },

      // ── NEW HOME ────────────────────────────────────────────────────────
      {
        id: 'hw01-newhome',
        type: 'custom',
        visible: true,
        locked: false,
        layoutVariant: 'new-home',
        aspectRatio: 0.5,
        background: { type: 'color', value: '#FFFFFF', overlayOpacity: 0 },
        elements: [
          text('hw01-newhome-title', 'Our New Home', [20, 6, 60, 12], {
            fontFamily: 'Yatra One',
            fontSize: 26,
            color: '#E8700A',
            textAlign: 'center',
          }),
          image(
            'hw01-newhome-photo',
            '/samples/housewarming/house-exterior.jpg',
            [10, 22, 80, 55],
            {
              slot: 'newhome.1',
              shape: 'rounded',
            },
          ),
        ],
      },

      // ── GALLERY ─────────────────────────────────────────────────────────
      {
        id: 'hw01-gallery',
        type: 'gallery',
        visible: true,
        locked: false,
        layoutVariant: 'marigold-border',
        aspectRatio: 0.65,
        background: { type: 'color', value: '#FFF6E0', overlayOpacity: 0 },
        elements: [
          text('hw01-gal-title', 'Our Home', [28, 3, 44, 11], {
            fontFamily: 'Kalam',
            fontSize: 30,
            color: '#E8700A',
            textAlign: 'center',
          }),
          image('hw01-gal-1', '/samples/housewarming/gallery-1.jpg', [3, 16, 45, 38], {
            shape: 'rounded',
          }),
          image('hw01-gal-2', '/samples/housewarming/gallery-2.jpg', [52, 16, 45, 38], {
            shape: 'rounded',
          }),
          image('hw01-gal-3', '/samples/housewarming/gallery-3.jpg', [3, 57, 45, 36], {
            shape: 'rounded',
          }),
          image('hw01-gal-4', '/samples/housewarming/gallery-4.jpg', [52, 57, 45, 36], {
            shape: 'rounded',
          }),
        ],
      },

      // ── VENUE ───────────────────────────────────────────────────────────
      venueSection(
        'hw01-venue',
        '#FFFFFF',
        'The Gupta Residence',
        'Plot 42, Sector 18\nNoida, UP 201301',
        'Yatra One',
        '#E8700A',
        'Poppins',
        '#4A1F0F',
        '#E8700A',
      ),

      // ── RSVP ────────────────────────────────────────────────────────────
      rsvpSection(
        'hw01-rsvp',
        '#FFF6E0',
        'Join our housewarming!',
        'Please respond by 3 May 2026',
        '#E8700A',
        'Kalam',
        '#E8700A',
        'Poppins',
        '#9A6B4F',
      ),

      // ── FOOTER ──────────────────────────────────────────────────────────
      footerSection(
        'hw01-footer',
        '#FFFFFF',
        'Home Sweet Home 🏠',
        '#GuptaGrihaPravesh',
        'Kalam',
        '#E8700A',
        'Poppins',
        '#9A6B4F',
      ),
    ],
    eventData: {
      hosts: [
        { name: 'Rajan Gupta', role: 'Host' },
        { name: 'Priya Gupta', role: 'Hostess' },
      ],
      date: '2026-05-10',
      time: '09:00',
      timezone: 'Asia/Kolkata',
      venue: {
        name: 'The Gupta Residence',
        address: 'Plot 42, Sector 18, Noida, UP 201301',
      },
      schedule: [
        { id: 'hw01-sch1', title: 'Ganesh Pooja', time: '9:00 AM' },
        { id: 'hw01-sch2', title: 'Vastu Shanti', time: '10:00 AM' },
        { id: 'hw01-sch3', title: 'Havan', time: '11:30 AM' },
        { id: 'hw01-sch4', title: 'Griha Pravesh', time: '1:00 PM' },
      ],
      rsvp: {
        enabled: true,
        deadline: '2026-05-03',
        fields: ['name', 'attending', 'guests'],
      },
    },
    seo: {
      ogTitle: 'Griha Pravesh — The Gupta Family',
      ogDescription:
        'Join the Gupta family for their Griha Pravesh on 10 May 2026 in Noida.',
    },
    privacy: {
      noIndex: false,
    },
  };
}
