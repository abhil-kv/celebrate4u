/**
 * bride-to-be-01 "Blush Bachelorette" — default metadata factory
 */

import type { InvitationMetadata } from '@lets-celebrate/shared';
import {
  text,
  image,
  button,
  rsvpSection,
  footerSection,
  metaSkeleton,
} from '@/templates/_shared/factory';

export function createDefaultMetadata(draftId: string): InvitationMetadata {
  return {
    schemaVersion: 1,
    meta: metaSkeleton({
      draftId,
      eventType: 'bride-to-be',
      templateId: 'bride-to-be-01',
      templateNo: 1,
      title: "Meera's Bachelorette Party",
      date: '2026-03-08',
    }),
    theme: {
      palette: {
        primary: '#F28CA6',
        secondary: '#F7E1C8',
        accent: '#E8B4B8',
        background: '#FFF1F4',
        surface: '#FFFFFF',
        text: '#4A2A35',
        mutedText: '#A27C88',
      },
      fonts: {
        heading: { family: 'Poppins', weight: 700 },
        body: { family: 'Poppins', weight: 400 },
        script: { family: 'Sacramento', weight: 400 },
      },
      baseFontScale: 1,
      radius: 12,
      backgroundPattern: { type: 'none', opacity: 0 },
    },
    sections: [
      // ── HERO ────────────────────────────────────────────────────────────
      {
        id: 'btb01-hero',
        type: 'hero',
        visible: true,
        locked: true,
        layoutVariant: 'centred-portrait',
        aspectRatio: 1.0,
        background: { type: 'color', value: '#FFF1F4', overlayOpacity: 0 },
        elements: [
          image(
            'btb01-hero-bride',
            '/samples/bride-to-be/bride-portrait.jpg',
            [32, 14, 36, 46],
            { slot: 'hero.bride', shape: 'rounded', z: 1 },
          ),
          text(
            'btb01-hero-bride-txt',
            'Bride',
            [10, 4, 80, 14],
            {
              fontFamily: 'Sacramento',
              fontSize: 70,
              color: '#F28CA6',
              textAlign: 'center',
            },
            { z: 2 },
          ),
          text(
            'btb01-hero-tobe',
            'to Be',
            [30, 58, 40, 10],
            {
              fontFamily: 'Sacramento',
              fontSize: 40,
              color: '#E8B4B8',
              textAlign: 'center',
            },
            { z: 2 },
          ),
          text(
            'btb01-hero-name',
            "Meera's Bachelorette!",
            [15, 71, 70, 8],
            {
              fontFamily: 'Poppins',
              fontSize: 18,
              fontWeight: 700,
              color: '#4A2A35',
              textAlign: 'center',
            },
            { z: 2 },
          ),
          text(
            'btb01-hero-date',
            'Saturday, 8 March 2026',
            [25, 81, 50, 6],
            {
              fontFamily: 'Poppins',
              fontSize: 14,
              color: '#A27C88',
              textAlign: 'center',
            },
            { z: 2 },
          ),
          button('btb01-hero-cta', 'RSVP Now', 'rsvp', [35, 89, 30, 7], {
            color: '#F28CA6',
          }),
        ],
      },

      // ── WELCOME (HOST MESSAGE) ──────────────────────────────────────────
      {
        id: 'btb01-welcome-sec',
        type: 'hostMessage',
        visible: true,
        locked: false,
        layoutVariant: 'welcome',
        aspectRatio: 0.4,
        background: { type: 'color', value: '#FFF1F4', overlayOpacity: 0 },
        elements: [
          text(
            'btb01-welcome',
            "She's tying the knot!\nMeera's last fling before the ring — a day of fun, pampering and unforgettable memories with her favourite people.",
            [10, 15, 80, 65],
            {
              fontFamily: 'Poppins',
              fontSize: 15,
              lineHeight: 1.9,
              color: '#4A2A35',
              textAlign: 'center',
            },
          ),
        ],
      },

      // ── BRIDE TRIBE PHOTO STRIP (GALLERY) ───────────────────────────────
      {
        id: 'btb01-tribe',
        type: 'gallery',
        visible: true,
        locked: false,
        layoutVariant: 'tribe-strip',
        aspectRatio: 0.6,
        background: { type: 'color', value: '#FFFFFF', overlayOpacity: 0 },
        elements: [
          text('btb01-tribe-title', 'The Bride Tribe', [25, 3, 50, 12], {
            fontFamily: 'Sacramento',
            fontSize: 42,
            color: '#F28CA6',
            textAlign: 'center',
          }),
          image('btb01-tribe-1', '/samples/bride-to-be/tribe-1.jpg', [5, 18, 14, 28], {
            shape: 'circle',
            animDelay: 0,
          }),
          image('btb01-tribe-2', '/samples/bride-to-be/tribe-2.jpg', [21, 18, 14, 28], {
            shape: 'circle',
            animDelay: 80,
          }),
          image('btb01-tribe-3', '/samples/bride-to-be/tribe-3.jpg', [37, 18, 14, 28], {
            shape: 'circle',
            animDelay: 160,
          }),
          image('btb01-tribe-4', '/samples/bride-to-be/tribe-4.jpg', [53, 18, 14, 28], {
            shape: 'circle',
            animDelay: 240,
          }),
          image('btb01-tribe-5', '/samples/bride-to-be/tribe-5.jpg', [69, 18, 14, 28], {
            shape: 'circle',
            animDelay: 320,
          }),
          image('btb01-tribe-6', '/samples/bride-to-be/tribe-6.jpg', [83, 18, 14, 28], {
            shape: 'circle',
            animDelay: 400,
          }),
          text('btb01-tribe-name-1', 'Maid of Honour', [5, 48, 14, 6], {
            fontFamily: 'Poppins',
            fontSize: 10,
            color: '#A27C88',
            textAlign: 'center',
          }),
          text('btb01-tribe-name-2', 'Bridesmaid', [21, 48, 14, 6], {
            fontFamily: 'Poppins',
            fontSize: 10,
            color: '#A27C88',
            textAlign: 'center',
          }),
          text('btb01-tribe-name-3', 'Bridesmaid', [37, 48, 14, 6], {
            fontFamily: 'Poppins',
            fontSize: 10,
            color: '#A27C88',
            textAlign: 'center',
          }),
          text('btb01-tribe-name-4', 'Bridesmaid', [53, 48, 14, 6], {
            fontFamily: 'Poppins',
            fontSize: 10,
            color: '#A27C88',
            textAlign: 'center',
          }),
          text('btb01-tribe-name-5', 'Bridesmaid', [69, 48, 14, 6], {
            fontFamily: 'Poppins',
            fontSize: 10,
            color: '#A27C88',
            textAlign: 'center',
          }),
          text('btb01-tribe-name-6', 'Best Friend', [83, 48, 14, 6], {
            fontFamily: 'Poppins',
            fontSize: 10,
            color: '#A27C88',
            textAlign: 'center',
          }),
        ],
      },

      // ── PARTY DETAILS (EVENT DETAILS) ───────────────────────────────────
      {
        id: 'btb01-details',
        type: 'eventDetails',
        visible: true,
        locked: false,
        layoutVariant: 'plan-steps',
        aspectRatio: 0.5,
        background: { type: 'color', value: '#FFF1F4', overlayOpacity: 0 },
        elements: [
          text('btb01-det-title', 'The Plan', [25, 5, 50, 12], {
            fontFamily: 'Sacramento',
            fontSize: 40,
            color: '#F28CA6',
            textAlign: 'center',
          }),
          text(
            'btb01-det-plan',
            '🍳 Brunch at 10 AM — Café Toscano\n💆 Spa & Pamper at 1 PM — Ananda Spa\n🥂 Night Out at 8 PM — Tao Lounge',
            [10, 22, 80, 60],
            {
              fontFamily: 'Poppins',
              fontSize: 15,
              lineHeight: 2.2,
              color: '#4A2A35',
              textAlign: 'center',
            },
          ),
        ],
      },

      // ── DRESS CODE ──────────────────────────────────────────────────────
      {
        id: 'btb01-dress',
        type: 'dressCode',
        visible: true,
        locked: false,
        layoutVariant: 'swatch-note',
        aspectRatio: 0.35,
        background: { type: 'color', value: '#FFFFFF', overlayOpacity: 0 },
        elements: [
          text('btb01-dress-title', 'Dress Code', [25, 8, 50, 12], {
            fontFamily: 'Poppins',
            fontSize: 18,
            fontWeight: 700,
            color: '#F28CA6',
            textAlign: 'center',
          }),
          text(
            'btb01-dress-note',
            'All Pink Everything! 💕\nBlush, rose, hot pink — wear your most fabulous pink outfit.',
            [10, 25, 80, 52],
            {
              fontFamily: 'Poppins',
              fontSize: 15,
              lineHeight: 1.8,
              color: '#4A2A35',
              textAlign: 'center',
            },
          ),
        ],
      },

      // ── RSVP ────────────────────────────────────────────────────────────
      rsvpSection(
        'btb01-rsvp',
        '#FFF1F4',
        'Are you in, babe?',
        'Please respond by 28 February 2026',
        '#F28CA6',
        'Sacramento',
        '#F28CA6',
        'Poppins',
        '#A27C88',
      ),

      // ── FOOTER ──────────────────────────────────────────────────────────
      footerSection(
        'btb01-footer',
        '#FFF1F4',
        "Meera's Squad 💕",
        '#MeerasBachelorette',
        'Sacramento',
        '#F28CA6',
        'Poppins',
        '#A27C88',
      ),
    ],
    eventData: {
      hosts: [{ name: 'Meera Sharma', role: 'Bride-to-be' }],
      date: '2026-03-08',
      time: '10:00',
      timezone: 'Asia/Kolkata',
      venue: {
        name: 'Café Toscano',
        address: '23, Linking Road, Mumbai 400050',
      },
      schedule: [
        { id: 'btb01-sch1', title: 'Brunch', time: '10:00 AM' },
        { id: 'btb01-sch2', title: 'Spa', time: '1:00 PM' },
        { id: 'btb01-sch3', title: 'Night Out', time: '8:00 PM' },
      ],
      rsvp: {
        enabled: true,
        deadline: '2026-02-28',
        fields: ['name', 'attending', 'message'],
      },
    },
    seo: {
      ogTitle: "Meera's Bachelorette Party",
      ogDescription:
        'Join Meera Sharma for her bachelorette day — brunch, spa and night out on 8 March 2026.',
    },
    privacy: {
      noIndex: false,
    },
  };
}
