/**
 * bride-to-be-02 "Spa & Sip" — default metadata factory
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
      eventType: 'bride-to-be',
      templateId: 'bride-to-be-02',
      templateNo: 2,
      title: "Kaveri's Spa & Sip Bride Day",
      date: '2026-03-15',
    }),
    theme: {
      palette: {
        primary: '#B5C4B1',
        secondary: '#E9D8C7',
        accent: '#D9A7A0',
        background: '#FAF5EF',
        surface: '#FFFFFF',
        text: '#3F4A41',
        mutedText: '#8A958B',
      },
      fonts: {
        heading: { family: 'DM Serif Display', weight: 400 },
        body: { family: 'Quicksand', weight: 500 },
        script: { family: 'Dancing Script', weight: 400 },
      },
      baseFontScale: 1,
      radius: 12,
      backgroundPattern: { type: 'none', opacity: 0 },
    },
    sections: [
      // ── HERO ────────────────────────────────────────────────────────────
      {
        id: 'btb02-hero',
        type: 'hero',
        visible: true,
        locked: true,
        layoutVariant: 'card-over-photo',
        aspectRatio: 0.95,
        background: { type: 'color', value: '#FAF5EF', overlayOpacity: 0 },
        elements: [
          image('btb02-hero-photo', '/samples/bride-to-be/spa-hero.jpg', [8, 8, 84, 56], {
            slot: 'hero.photo',
            shape: 'rounded',
            orientation: 'landscape',
            z: 1,
          }),
          text(
            'btb02-hero-card',
            "Spa & Sip\n\nKaveri's Bride Day\n\n15 March 2026 · 11 AM",
            [16, 54, 68, 34],
            {
              fontFamily: 'DM Serif Display',
              fontSize: 18,
              color: '#3F4A41',
              textAlign: 'center',
              lineHeight: 2.0,
            },
            { z: 2 },
          ),
          icon('btb02-hero-leaf', 'leaf', [74, 0, 24, 30], {
            color: '#B5C4B1',
            opacity: 0.6,
            z: 3,
          }),
        ],
      },

      // ── WELCOME (HOST MESSAGE) ──────────────────────────────────────────
      {
        id: 'btb02-welcome-sec',
        type: 'hostMessage',
        visible: true,
        locked: false,
        layoutVariant: 'welcome',
        aspectRatio: 0.4,
        background: { type: 'color', value: '#FFFFFF', overlayOpacity: 0 },
        elements: [
          text(
            'btb02-welcome',
            'A day of calm before the big day.\n\nJoin Kaveri for massages, mimosas, yoga and face masks — the perfect way to celebrate the bride!',
            [10, 12, 80, 68],
            {
              fontFamily: 'Quicksand',
              fontSize: 15,
              lineHeight: 1.9,
              color: '#3F4A41',
              textAlign: 'center',
            },
          ),
        ],
      },

      // ── ACTIVITIES GRID (CUSTOM) ────────────────────────────────────────
      {
        id: 'btb02-activities',
        type: 'custom',
        visible: true,
        locked: false,
        layoutVariant: 'activities-grid',
        aspectRatio: 0.65,
        background: { type: 'color', value: '#FAF5EF', overlayOpacity: 0 },
        elements: [
          text('btb02-act-title', 'The Activities', [20, 3, 60, 11], {
            fontFamily: 'DM Serif Display',
            fontSize: 28,
            color: '#B5C4B1',
            textAlign: 'center',
          }),
          image('btb02-act-1', '/samples/bride-to-be/activity-1.jpg', [5, 18, 40, 34], {
            shape: 'rounded',
          }),
          image('btb02-act-2', '/samples/bride-to-be/activity-2.jpg', [53, 18, 40, 34], {
            shape: 'rounded',
          }),
          image('btb02-act-3', '/samples/bride-to-be/activity-3.jpg', [5, 56, 40, 34], {
            shape: 'rounded',
          }),
          image('btb02-act-4', '/samples/bride-to-be/activity-4.jpg', [53, 56, 40, 34], {
            shape: 'rounded',
          }),
          text('btb02-act-lbl1', 'Massage', [5, 53, 40, 5], {
            fontFamily: 'Quicksand',
            fontSize: 13,
            color: '#3F4A41',
            textAlign: 'center',
          }),
          text('btb02-act-lbl2', 'Mimosas', [53, 53, 40, 5], {
            fontFamily: 'Quicksand',
            fontSize: 13,
            color: '#3F4A41',
            textAlign: 'center',
          }),
          text('btb02-act-lbl3', 'Yoga', [5, 91, 40, 5], {
            fontFamily: 'Quicksand',
            fontSize: 13,
            color: '#3F4A41',
            textAlign: 'center',
          }),
          text('btb02-act-lbl4', 'Face Masks', [53, 91, 40, 5], {
            fontFamily: 'Quicksand',
            fontSize: 13,
            color: '#3F4A41',
            textAlign: 'center',
          }),
        ],
      },

      // ── SCHEDULE ────────────────────────────────────────────────────────
      {
        id: 'btb02-schedule',
        type: 'schedule',
        visible: true,
        locked: false,
        layoutVariant: 'time-list',
        aspectRatio: 0.5,
        background: { type: 'color', value: '#FFFFFF', overlayOpacity: 0 },
        elements: [
          text('btb02-sched-title', 'The Day', [25, 5, 50, 11], {
            fontFamily: 'DM Serif Display',
            fontSize: 26,
            color: '#D9A7A0',
            textAlign: 'center',
          }),
          text(
            'btb02-sched-list',
            '11:00 AM — Arrival & Welcome Drinks\n12:00 PM — Yoga Session\n1:00 PM — Lunch\n2:30 PM — Spa & Massages\n5:00 PM — Facials & Pamper\n7:00 PM — Sunset Mimosas',
            [10, 20, 80, 72],
            {
              fontFamily: 'Quicksand',
              fontSize: 14,
              lineHeight: 2.1,
              color: '#3F4A41',
              textAlign: 'center',
            },
          ),
        ],
      },

      // ── DRESS CODE ──────────────────────────────────────────────────────
      {
        id: 'btb02-dress',
        type: 'dressCode',
        visible: true,
        locked: false,
        layoutVariant: 'swatch-note',
        aspectRatio: 0.32,
        background: { type: 'color', value: '#FAF5EF', overlayOpacity: 0 },
        elements: [
          text('btb02-dress-title', 'Dress Code', [25, 8, 50, 12], {
            fontFamily: 'DM Serif Display',
            fontSize: 22,
            color: '#B5C4B1',
            textAlign: 'center',
          }),
          text(
            'btb02-dress-note',
            'Wear comfy, bring your robe 🌿\nSoft pastels & neutrals encouraged.',
            [15, 28, 70, 52],
            {
              fontFamily: 'Quicksand',
              fontSize: 14,
              lineHeight: 1.8,
              color: '#3F4A41',
              textAlign: 'center',
            },
          ),
        ],
      },

      // ── VENUE ───────────────────────────────────────────────────────────
      venueSection(
        'btb02-venue',
        '#FFFFFF',
        'Ananda Spa & Resort',
        'The Palace Estate, Narendra Nagar\nUttarakhand 249155',
        'DM Serif Display',
        '#B5C4B1',
        'Quicksand',
        '#3F4A41',
        '#B5C4B1',
      ),

      // ── RSVP ────────────────────────────────────────────────────────────
      rsvpSection(
        'btb02-rsvp',
        '#FAF5EF',
        'Will you join us?',
        'Kindly respond by 8 March 2026',
        '#D9A7A0',
        'Dancing Script',
        '#D9A7A0',
        'Quicksand',
        '#8A958B',
      ),

      // ── FOOTER ──────────────────────────────────────────────────────────
      footerSection(
        'btb02-footer',
        '#FFFFFF',
        'Love & Calm 🌿',
        '#KaverisBrideDay',
        'Dancing Script',
        '#B5C4B1',
        'Quicksand',
        '#8A958B',
      ),
    ],
    eventData: {
      hosts: [{ name: 'Kaveri Nair', role: 'Bride-to-be' }],
      date: '2026-03-15',
      time: '11:00',
      timezone: 'Asia/Kolkata',
      venue: {
        name: 'Ananda Spa & Resort',
        address: 'The Palace Estate, Narendra Nagar, Uttarakhand 249155',
      },
      schedule: [
        { id: 'btb02-sch1', title: 'Welcome Drinks', time: '11:00 AM' },
        { id: 'btb02-sch2', title: 'Yoga', time: '12:00 PM' },
        { id: 'btb02-sch3', title: 'Lunch', time: '1:00 PM' },
        { id: 'btb02-sch4', title: 'Spa', time: '2:30 PM' },
      ],
      rsvp: {
        enabled: true,
        deadline: '2026-03-08',
        fields: ['name', 'attending', 'dietary', 'message'],
      },
    },
    seo: {
      ogTitle: "Kaveri's Spa & Sip Bride Day",
      ogDescription:
        'A day of calm for Kaveri Nair before her big day — spa, mimosas and yoga on 15 March 2026.',
    },
    privacy: {
      noIndex: false,
    },
  };
}
