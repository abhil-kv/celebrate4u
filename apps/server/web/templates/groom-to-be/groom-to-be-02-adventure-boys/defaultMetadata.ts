/**
 * groom-to-be-02 "Adventure Boys" — default metadata factory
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
      templateId: 'groom-to-be-02',
      templateNo: 2,
      title: "Kabir's Bachelor Adventure",
      date: '2026-04-11',
    }),
    theme: {
      palette: {
        primary: '#5C8A3C',
        secondary: '#3D2B1F',
        accent: '#E8A44A',
        background: '#1E120A',
        surface: '#2A1A0F',
        text: '#F0E8D8',
        mutedText: '#8A7060',
      },
      fonts: {
        heading: { family: 'Oswald', weight: 700 },
        body: { family: 'Inter', weight: 400 },
        script: { family: 'Bebas Neue', weight: 400 },
      },
      baseFontScale: 1,
      radius: 2,
      backgroundPattern: { type: 'none', opacity: 0 },
    },
    sections: [
      // ── HERO (full-bleed outdoor) ────────────────────────────────────────
      {
        id: 'gtb02-hero',
        type: 'hero',
        visible: true,
        locked: true,
        layoutVariant: 'full-bleed-outdoor',
        aspectRatio: 0.6,
        background: { type: 'color', value: '#1E120A', overlayOpacity: 0 },
        elements: [
          image(
            'gtb02-hero-bg',
            '/samples/groom-to-be/adventure-bg.jpg',
            [0, 0, 100, 100],
            { shape: 'rect', z: 0 },
          ),
          text(
            'gtb02-hero-tag',
            'BACHELOR ADVENTURE',
            [10, 12, 80, 10],
            {
              fontFamily: 'Bebas Neue',
              fontSize: 28,
              letterSpacing: 0.25,
              color: '#E8A44A',
              textAlign: 'center',
            },
            { z: 2 },
          ),
          text(
            'gtb02-hero-name',
            'KABIR',
            [10, 24, 80, 18],
            {
              fontFamily: 'Oswald',
              fontSize: 72,
              fontWeight: 700,
              color: '#F0E8D8',
              textAlign: 'center',
            },
            { z: 2 },
          ),
          divider('gtb02-hero-line', [20, 44, 60, 1], { color: '#5C8A3C' }),
          text(
            'gtb02-hero-date',
            'Saturday · 11 April 2026  ·  Coorg, Karnataka',
            [10, 48, 80, 7],
            {
              fontFamily: 'Inter',
              fontSize: 14,
              color: '#8A7060',
              textAlign: 'center',
            },
            { z: 2 },
          ),
          button('gtb02-hero-cta', "Let's Go!", 'rsvp', [33, 76, 34, 9], {
            color: '#5C8A3C',
          }),
        ],
      },

      // ── ACTIVITY GRID (custom) ───────────────────────────────────────────
      {
        id: 'gtb02-activities',
        type: 'custom',
        visible: true,
        locked: false,
        layoutVariant: 'activity-grid',
        aspectRatio: 0.45,
        background: { type: 'color', value: '#2A1A0F', overlayOpacity: 0 },
        elements: [
          text('gtb02-act-title', 'THE LINEUP', [25, 5, 50, 12], {
            fontFamily: 'Bebas Neue',
            fontSize: 38,
            letterSpacing: 0.15,
            color: '#E8A44A',
            textAlign: 'center',
          }),
          text(
            'gtb02-act-body',
            '🏕 Camping  ·  🧗 Rock Climbing  ·  🪵 Bonfire\n🎯 Archery  ·  🍺 Craft Beer Trail  ·  🌄 Sunrise Hike',
            [10, 22, 80, 55],
            {
              fontFamily: 'Inter',
              fontSize: 15,
              lineHeight: 2.2,
              color: '#F0E8D8',
              textAlign: 'center',
            },
          ),
        ],
      },

      // ── SCHEDULE (trail-list) ────────────────────────────────────────────
      {
        id: 'gtb02-schedule',
        type: 'schedule',
        visible: true,
        locked: false,
        layoutVariant: 'trail-list',
        aspectRatio: 0.5,
        background: { type: 'color', value: '#1E120A', overlayOpacity: 0 },
        elements: [
          text('gtb02-sch-title', 'SCHEDULE', [25, 5, 50, 10], {
            fontFamily: 'Bebas Neue',
            fontSize: 36,
            letterSpacing: 0.15,
            color: '#E8A44A',
            textAlign: 'center',
          }),
          text(
            'gtb02-sch-body',
            'Day 1 — 10 April\n3:00 PM  Check-in & setup camp\n6:00 PM  Archery & rock climbing\n8:00 PM  Bonfire, drinks & BBQ\n\nDay 2 — 11 April\n5:30 AM  Sunrise hike\n9:00 AM  Brunch & craft beer trail\n2:00 PM  Head home',
            [15, 20, 70, 72],
            {
              fontFamily: 'Inter',
              fontSize: 13,
              lineHeight: 1.9,
              color: '#F0E8D8',
              textAlign: 'left',
            },
          ),
        ],
      },

      // ── EVENT DETAILS (gear-info) ────────────────────────────────────────
      {
        id: 'gtb02-eventdetails',
        type: 'eventDetails',
        visible: true,
        locked: false,
        layoutVariant: 'gear-info',
        aspectRatio: 0.35,
        background: { type: 'color', value: '#2A1A0F', overlayOpacity: 0 },
        elements: [
          text('gtb02-ed-title', 'PACK YOUR GEAR', [20, 6, 60, 12], {
            fontFamily: 'Bebas Neue',
            fontSize: 30,
            letterSpacing: 0.15,
            color: '#E8A44A',
            textAlign: 'center',
          }),
          text(
            'gtb02-ed-body',
            'Wear: Outdoor / camping attire\nBring: Sleeping bag, torch, water bottle\nRSVP by 1 April 2026  ·  Limited to 20 guests',
            [10, 24, 80, 58],
            {
              fontFamily: 'Inter',
              fontSize: 14,
              lineHeight: 2.0,
              color: '#F0E8D8',
              textAlign: 'center',
            },
          ),
        ],
      },

      // ── VENUE ────────────────────────────────────────────────────────────
      venueSection(
        'gtb02-venue',
        '#1E120A',
        'Wild Coorg Camp',
        'Madikeri, Coorg, Karnataka 571201',
        'Bebas Neue',
        '#5C8A3C',
        'Inter',
        '#8A7060',
        '#5C8A3C',
      ),

      // ── RSVP ────────────────────────────────────────────────────────────
      rsvpSection(
        'gtb02-rsvp',
        '#2A1A0F',
        "I'm in for the adventure!",
        'Please respond by 1 April 2026',
        '#5C8A3C',
        'Bebas Neue',
        '#5C8A3C',
        'Inter',
        '#8A7060',
      ),

      // ── FOOTER ──────────────────────────────────────────────────────────
      footerSection(
        'gtb02-footer',
        '#1E120A',
        'The Crew 🏕',
        '#KabirAdventureParty',
        'Bebas Neue',
        '#E8A44A',
        'Inter',
        '#8A7060',
      ),
    ],
    eventData: {
      hosts: [{ name: 'Kabir Nair', role: 'Groom-to-be' }],
      date: '2026-04-11',
      time: '15:00',
      timezone: 'Asia/Kolkata',
      venue: {
        name: 'Wild Coorg Camp',
        address: 'Madikeri, Coorg, Karnataka 571201',
      },
      schedule: [
        { id: 'gtb02-sch1', title: 'Check-in', time: '3:00 PM (Day 1)' },
        { id: 'gtb02-sch2', title: 'Archery & Climbing', time: '6:00 PM (Day 1)' },
        { id: 'gtb02-sch3', title: 'Bonfire BBQ', time: '8:00 PM (Day 1)' },
        { id: 'gtb02-sch4', title: 'Sunrise Hike', time: '5:30 AM (Day 2)' },
      ],
      rsvp: {
        enabled: true,
        deadline: '2026-04-01',
        fields: ['name', 'attending', 'dietary', 'message'],
      },
    },
    seo: {
      ogTitle: "Kabir's Bachelor Adventure",
      ogDescription:
        'Join Kabir Nair for a two-day outdoor bachelor adventure — camping, hiking and bonfires in Coorg on 10–11 April 2026.',
    },
    privacy: {
      noIndex: false,
    },
  };
}
