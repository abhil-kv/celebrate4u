/**
 * retirement-01 "Next Chapter" — default metadata factory
 *
 * Section order:
 *   Hero > Tribute (hostMessage) > Career Timeline (story) > Thank You (custom) >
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
      eventType: 'retirement',
      templateId: 'retirement-01',
      templateNo: 1,
      title: 'Mr. Subramaniam Retires — Farewell Party',
      date: '2026-07-05',
    }),
    theme: {
      palette: {
        primary: '#2A7F7F',
        secondary: '#E8DCC4',
        accent: '#D98E4A',
        background: '#F8F3EA',
        surface: '#FFFFFF',
        text: '#23413F',
        mutedText: '#7E9391',
      },
      fonts: {
        heading: { family: 'Fraunces', weight: 600 },
        body: { family: 'Lora', weight: 400 },
        script: { family: 'Caveat', weight: 400 },
      },
      baseFontScale: 1,
      radius: 8,
    },
    sections: [
      // ── HERO ────────────────────────────────────────────────────────────
      {
        id: 'ret01-hero',
        type: 'hero',
        visible: true,
        locked: true,
        layoutVariant: 'portrait-split',
        aspectRatio: 0.8,
        background: { type: 'color', value: '#F8F3EA', overlayOpacity: 0 },
        elements: [
          image(
            'ret01-hero-portrait',
            '/samples/retirement/portrait.jpg',
            [0, 0, 45, 100],
            {
              slot: 'hero.portrait',
              shape: 'rect',
              z: 1,
              orientation: 'portrait',
            },
          ),
          icon('ret01-hero-book', 'leaf', [86, 4, 8, 12], {
            color: '#D98E4A',
            z: 3,
            opacity: 0.8,
          }),
          text(
            'ret01-hero-turning',
            'Turning the page',
            [50, 18, 46, 10],
            {
              fontFamily: 'Fraunces',
              fontSize: 22,
              fontWeight: 600,
              color: '#23413F',
              textAlign: 'left',
            },
            { z: 3 },
          ),
          text(
            'ret01-hero-name',
            'Mr. Subramaniam',
            [50, 30, 46, 12],
            {
              fontFamily: 'Fraunces',
              fontSize: 34,
              fontWeight: 600,
              color: '#2A7F7F',
              textAlign: 'left',
            },
            { z: 3 },
          ),
          text(
            'ret01-hero-retire',
            'Retiring after 35 years\nat Infosys',
            [50, 46, 46, 8],
            {
              fontFamily: 'Lora',
              fontSize: 15,
              color: '#23413F',
              textAlign: 'left',
              lineHeight: 1.7,
            },
            { z: 3 },
          ),
          text(
            'ret01-hero-date',
            '5 July 2026 · 6:30 PM',
            [50, 58, 46, 6],
            {
              fontFamily: 'Lora',
              fontSize: 14,
              color: '#7E9391',
              textAlign: 'left',
            },
            { z: 3 },
          ),
        ],
      },

      // ── TRIBUTE (hostMessage) ────────────────────────────────────────────
      {
        id: 'ret01-tribute',
        type: 'hostMessage',
        visible: true,
        locked: false,
        layoutVariant: 'tribute',
        aspectRatio: 0.4,
        background: { type: 'color', value: '#FFFFFF', overlayOpacity: 0 },
        elements: [
          text(
            'ret01-tribute-txt',
            "A career is not just a job — it's a legacy.\n\nAfter 35 years of dedication, innovation and leadership, Mr. Subramaniam steps into his well-deserved next chapter.",
            [10, 12, 80, 68],
            {
              fontFamily: 'Lora',
              fontSize: 15,
              lineHeight: 1.9,
              color: '#23413F',
              textAlign: 'center',
            },
          ),
        ],
      },

      // ── CAREER TIMELINE (story) ──────────────────────────────────────────
      {
        id: 'ret01-timeline',
        type: 'story',
        visible: true,
        locked: false,
        layoutVariant: 'career-timeline',
        aspectRatio: 0.75,
        background: { type: 'color', value: '#F8F3EA', overlayOpacity: 0 },
        elements: [
          text('ret01-tl-title', 'A Career to Remember', [15, 4, 70, 10], {
            fontFamily: 'Fraunces',
            fontSize: 24,
            fontWeight: 600,
            color: '#2A7F7F',
            textAlign: 'center',
          }),
          text(
            'ret01-tl-1991',
            '1991 — Joined Infosys\nFresh out of BITS Pilani, full of dreams.',
            [18, 17, 72, 12],
            {
              fontFamily: 'Lora',
              fontSize: 14,
              lineHeight: 1.8,
              color: '#23413F',
              textAlign: 'left',
            },
          ),
          divider('ret01-tldiv1', [15, 30, 70, 1], { color: '#D98E4A', opacity: 0.3 }),
          text(
            'ret01-tl-1999',
            '1999 — Promoted to Senior Manager\nLed the first global delivery team.',
            [18, 34, 72, 12],
            {
              fontFamily: 'Lora',
              fontSize: 14,
              lineHeight: 1.8,
              color: '#23413F',
              textAlign: 'left',
            },
          ),
          divider('ret01-tldiv2', [15, 46, 70, 1], { color: '#D98E4A', opacity: 0.3 }),
          text(
            'ret01-tl-2012',
            '2012 — VP, Global Delivery\nExpanded operations to 8 countries.',
            [18, 50, 72, 12],
            {
              fontFamily: 'Lora',
              fontSize: 14,
              lineHeight: 1.8,
              color: '#23413F',
              textAlign: 'left',
            },
          ),
          divider('ret01-tldiv3', [15, 62, 70, 1], { color: '#D98E4A', opacity: 0.3 }),
          text(
            'ret01-tl-2026',
            '2026 — Retirement\nLeaving a legacy that will inspire for decades.',
            [18, 66, 72, 12],
            {
              fontFamily: 'Lora',
              fontSize: 14,
              lineHeight: 1.8,
              color: '#23413F',
              textAlign: 'left',
            },
          ),
        ],
      },

      // ── THANK YOU (custom) ────────────────────────────────────────────────
      {
        id: 'ret01-thankyou',
        type: 'custom',
        visible: true,
        locked: false,
        layoutVariant: 'thank-you',
        aspectRatio: 0.45,
        background: { type: 'color', value: '#FFFFFF', overlayOpacity: 0 },
        elements: [
          text('ret01-ty-title', 'Thank You', [25, 6, 50, 14], {
            fontFamily: 'Caveat',
            fontSize: 38,
            color: '#D98E4A',
            textAlign: 'center',
          }),
          text(
            'ret01-ty-msg',
            '"To every colleague, client and team member who made this journey extraordinary — thank you from the bottom of my heart.\n\n— Subramaniam"',
            [10, 24, 80, 62],
            {
              fontFamily: 'Lora',
              fontSize: 15,
              fontStyle: 'italic',
              lineHeight: 1.9,
              color: '#23413F',
              textAlign: 'center',
            },
          ),
        ],
      },

      // ── EVENT DETAILS ─────────────────────────────────────────────────────
      {
        id: 'ret01-details',
        type: 'eventDetails',
        visible: true,
        locked: false,
        layoutVariant: 'info-block',
        aspectRatio: 0.42,
        background: { type: 'color', value: '#F8F3EA', overlayOpacity: 0 },
        elements: [
          text('ret01-det-title', 'Join the Celebration', [15, 8, 70, 12], {
            fontFamily: 'Fraunces',
            fontSize: 22,
            fontWeight: 600,
            color: '#2A7F7F',
            textAlign: 'center',
          }),
          text(
            'ret01-det-info',
            'Sunday, 5 July 2026 · 6:30 PM\nThe Leela Palace, Chennai\nFormal / Smart Casual',
            [15, 25, 70, 50],
            {
              fontFamily: 'Lora',
              fontSize: 15,
              lineHeight: 2.0,
              color: '#23413F',
              textAlign: 'center',
            },
          ),
        ],
      },

      // ── VENUE ─────────────────────────────────────────────────────────────
      venueSection(
        'ret01-venue',
        '#FFFFFF',
        'The Leela Palace Chennai',
        'MRC Nagar, Raja Annamalai Puram\nChennai 600028',
        'Fraunces',
        '#2A7F7F',
        'Lora',
        '#23413F',
        '#2A7F7F',
      ),

      // ── RSVP ─────────────────────────────────────────────────────────────
      rsvpSection(
        'ret01-rsvp',
        '#F8F3EA',
        'Join the send-off!',
        'Please respond by 28 June 2026',
        '#2A7F7F',
        'Caveat',
        '#2A7F7F',
        'Lora',
        '#7E9391',
      ),

      // ── FOOTER ───────────────────────────────────────────────────────────
      footerSection(
        'ret01-footer',
        '#FFFFFF',
        'Next chapter awaits 📖',
        '#SubramaniamRetires2026',
        'Caveat',
        '#D98E4A',
        'Lora',
        '#7E9391',
      ),
    ],
    eventData: {
      hosts: [{ name: 'Subramaniam Iyer', role: 'Retiree' }],
      date: '2026-07-05',
      time: '18:30',
      timezone: 'Asia/Kolkata',
      venue: {
        name: 'The Leela Palace Chennai',
        address: 'MRC Nagar, Raja Annamalai Puram, Chennai 600028',
        lat: 13.032,
        lng: 80.265,
        mapUrl: 'https://maps.google.com/?q=Leela+Palace+Chennai',
      },
      schedule: [
        { id: 'ret01-sch1', title: 'Cocktail Reception', time: '6:30 PM' },
        { id: 'ret01-sch2', title: 'Dinner', time: '7:30 PM' },
        { id: 'ret01-sch3', title: 'Speeches & Tributes', time: '9:00 PM' },
      ],
      rsvp: {
        enabled: true,
        deadline: '2026-06-28',
        fields: ['name', 'attending', 'guests', 'message'],
      },
    },
    seo: {
      ogTitle: 'Mr. Subramaniam Retires — Farewell Party',
      ogDescription:
        "After 35 years at Infosys, celebrate Mr. Subramaniam's retirement on 5 July 2026 at The Leela Palace, Chennai.",
    },
    privacy: {
      noIndex: false,
    },
  };
}
