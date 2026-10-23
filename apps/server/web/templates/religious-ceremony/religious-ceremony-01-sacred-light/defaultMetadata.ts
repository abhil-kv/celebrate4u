/**
 * religious-ceremony-01 "Sacred Light" — default metadata factory
 *
 * Section order:
 *   Hero > Blessings (hostMessage) > Mantra (custom) > Schedule >
 *   Event Details > Venue > RSVP > Footer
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
      eventType: 'religious-ceremony',
      templateId: 'religious-ceremony-01',
      templateNo: 1,
      title: 'Satyanarayan Puja — Sharma Family',
      date: '2026-05-31',
    }),
    theme: {
      palette: {
        primary: '#F28C28',
        secondary: '#C9A227',
        accent: '#FFE2A8',
        background: '#2B0F05',
        surface: '#3C1A0B',
        text: '#FFEFD0',
        mutedText: '#D9B98A',
      },
      fonts: {
        heading: { family: 'Cinzel', weight: 600 },
        body: { family: 'Cormorant Garamond', weight: 500 },
        script: { family: 'Great Vibes', weight: 400 },
      },
      baseFontScale: 1,
      radius: 4,
    },
    sections: [
      // ── HERO ────────────────────────────────────────────────────────────
      {
        id: 'rc01-hero',
        type: 'hero',
        visible: true,
        locked: true,
        layoutVariant: 'deity-arch',
        aspectRatio: 0.95,
        background: { type: 'color', value: '#2B0F05', overlayOpacity: 0 },
        elements: [
          text(
            'rc01-hero-inv',
            '|| Shree Ganeshaya Namah ||',
            [20, 4, 60, 5],
            {
              fontFamily: 'Cormorant Garamond',
              fontSize: 14,
              fontStyle: 'italic',
              letterSpacing: 0.1,
              color: '#D9B98A',
              textAlign: 'center',
            },
            { z: 3 },
          ),
          image(
            'rc01-hero-deity',
            '/samples/religious-ceremony/deity-symbol.jpg',
            [30, 12, 40, 46],
            {
              slot: 'hero.deity',
              shape: 'arch',
              z: 2,
            },
          ),
          icon('rc01-hero-diya-l', 'lotus', [8, 52, 12, 14], {
            color: '#F28C28',
            z: 3,
            opacity: 0.8,
          }),
          icon('rc01-hero-diya-r', 'lotus', [80, 52, 12, 14], {
            color: '#F28C28',
            z: 3,
            opacity: 0.8,
          }),
          text(
            'rc01-hero-title',
            'Satyanarayan Puja',
            [15, 62, 70, 10],
            {
              fontFamily: 'Cinzel',
              fontSize: 28,
              fontWeight: 600,
              color: '#F28C28',
              textAlign: 'center',
            },
            { z: 3 },
          ),
          text(
            'rc01-hero-date',
            'Sunday, 31 May 2026 · 10 AM\nSharma Residence, Jaipur',
            [20, 75, 60, 10],
            {
              fontFamily: 'Cormorant Garamond',
              fontSize: 15,
              color: '#D9B98A',
              textAlign: 'center',
              lineHeight: 1.8,
            },
            { z: 3 },
          ),
        ],
      },

      // ── BLESSINGS (hostMessage) ──────────────────────────────────────────
      {
        id: 'rc01-blessings',
        type: 'hostMessage',
        visible: true,
        locked: false,
        layoutVariant: 'blessings',
        aspectRatio: 0.42,
        background: { type: 'color', value: '#3C1A0B', overlayOpacity: 0 },
        elements: [
          text(
            'rc01-bless',
            "Seek blessings with us and join the prasad.\n\nWith devotion and gratitude, the Sharma family invites you to join the Satyanarayan Puja and seek the Lord's blessings.",
            [10, 12, 80, 68],
            {
              fontFamily: 'Cormorant Garamond',
              fontSize: 16,
              lineHeight: 1.9,
              color: '#FFEFD0',
              textAlign: 'center',
            },
          ),
        ],
      },

      // ── MANTRA (custom) ──────────────────────────────────────────────────
      {
        id: 'rc01-mantra',
        type: 'custom',
        visible: true,
        locked: false,
        layoutVariant: 'mantra-block',
        aspectRatio: 0.42,
        background: { type: 'color', value: '#2B0F05', overlayOpacity: 0 },
        elements: [
          text('rc01-mantra-title', 'ॐ नमः शिवाय', [20, 8, 60, 16], {
            fontFamily: 'Cormorant Garamond',
            fontSize: 32,
            fontWeight: 600,
            color: '#C9A227',
            textAlign: 'center',
          }),
          divider('rc01-mantra-div1', [30, 28, 40, 1], {
            color: '#C9A227',
            opacity: 0.5,
          }),
          text(
            'rc01-mantra-text',
            'May this puja bring peace, prosperity and happiness to all who gather in devotion.',
            [10, 35, 80, 42],
            {
              fontFamily: 'Cormorant Garamond',
              fontSize: 16,
              fontStyle: 'italic',
              lineHeight: 1.9,
              color: '#FFEFD0',
              textAlign: 'center',
            },
          ),
          divider('rc01-mantra-div2', [30, 82, 40, 1], {
            color: '#C9A227',
            opacity: 0.5,
          }),
        ],
      },

      // ── SCHEDULE ────────────────────────────────────────────────────────
      {
        id: 'rc01-schedule',
        type: 'schedule',
        visible: true,
        locked: false,
        layoutVariant: 'pooja-list',
        aspectRatio: 0.55,
        background: { type: 'color', value: '#3C1A0B', overlayOpacity: 0 },
        elements: [
          text('rc01-sched-title', 'Programme', [25, 4, 50, 11], {
            fontFamily: 'Cinzel',
            fontSize: 22,
            fontWeight: 600,
            color: '#C9A227',
            textAlign: 'center',
          }),
          text(
            'rc01-sched-list',
            '10:00 AM — Ganesh Vandana\n10:30 AM — Satyanarayan Puja\n12:00 PM — Aarti\n12:30 PM — Prasad Distribution\n1:00 PM — Lunch Blessing',
            [10, 18, 80, 72],
            {
              fontFamily: 'Cormorant Garamond',
              fontSize: 16,
              lineHeight: 2.2,
              color: '#FFEFD0',
              textAlign: 'center',
            },
          ),
        ],
      },

      // ── EVENT DETAILS ────────────────────────────────────────────────────
      {
        id: 'rc01-details',
        type: 'eventDetails',
        visible: true,
        locked: false,
        layoutVariant: 'info-block',
        aspectRatio: 0.42,
        background: { type: 'color', value: '#2B0F05', overlayOpacity: 0 },
        elements: [
          text('rc01-det-title', 'Join Us', [25, 8, 50, 14], {
            fontFamily: 'Great Vibes',
            fontSize: 36,
            color: '#C9A227',
            textAlign: 'center',
          }),
          text(
            'rc01-det-info',
            'Sunday, 31 May 2026\n10:00 AM\nSharma Residence\n12, Shivaji Nagar, Jaipur 302001\nPrasad & Lunch to follow',
            [15, 27, 70, 58],
            {
              fontFamily: 'Cormorant Garamond',
              fontSize: 15,
              lineHeight: 2.0,
              color: '#FFEFD0',
              textAlign: 'center',
            },
          ),
        ],
      },

      // ── VENUE ────────────────────────────────────────────────────────────
      venueSection(
        'rc01-venue',
        '#3C1A0B',
        'Sharma Residence',
        '12, Shivaji Nagar\nJaipur 302001',
        'Cinzel',
        '#C9A227',
        'Cormorant Garamond',
        '#FFEFD0',
        '#C9A227',
      ),

      // ── RSVP ─────────────────────────────────────────────────────────────
      rsvpSection(
        'rc01-rsvp',
        '#2B0F05',
        'Seek blessings with us',
        'Please confirm by 24 May 2026',
        '#F28C28',
        'Great Vibes',
        '#C9A227',
        'Cormorant Garamond',
        '#D9B98A',
      ),

      // ── FOOTER ───────────────────────────────────────────────────────────
      footerSection(
        'rc01-footer',
        '#3C1A0B',
        'Jai Sri Ram 🙏',
        '#SharmaPooja2026',
        'Great Vibes',
        '#C9A227',
        'Cormorant Garamond',
        '#D9B98A',
      ),
    ],
    eventData: {
      hosts: [
        { name: 'Anil Sharma', role: 'Host' },
        { name: 'Sunita Sharma', role: 'Hostess' },
      ],
      date: '2026-05-31',
      time: '10:00',
      timezone: 'Asia/Kolkata',
      venue: {
        name: 'Sharma Residence',
        address: '12, Shivaji Nagar, Jaipur 302001',
      },
      schedule: [
        { id: 'rc01-sch1', title: 'Ganesh Vandana', time: '10:00 AM' },
        { id: 'rc01-sch2', title: 'Satyanarayan Puja', time: '10:30 AM' },
        { id: 'rc01-sch3', title: 'Aarti', time: '12:00 PM' },
        { id: 'rc01-sch4', title: 'Prasad & Lunch', time: '12:30 PM' },
      ],
      rsvp: {
        enabled: true,
        deadline: '2026-05-24',
        fields: ['name', 'attending', 'guests'],
      },
    },
    seo: {
      ogTitle: 'Satyanarayan Puja — Sharma Family',
      ogDescription:
        'Join the Sharma family for a Satyanarayan Puja on 31 May 2026 in Jaipur.',
    },
    privacy: {
      noIndex: false,
    },
  };
}
