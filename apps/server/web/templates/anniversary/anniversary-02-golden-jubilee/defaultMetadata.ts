/**
 * anniversary-02 "Golden Jubilee" — default metadata factory
 *
 * Section order:
 *   Hero > Vows > Years in numbers > Gallery > Event details > Venue > RSVP > Footer
 *
 * Layout coordinates: (x, y, w × h) = percentages of the section box.
 */

import type { InvitationMetadata } from '@lets-celebrate/shared';
import {
  text,
  image,
  divider,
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
      eventType: 'anniversary',
      templateId: 'anniversary-02',
      templateNo: 2,
      title: 'Ramesh & Savitri — 50 Golden Years',
      date: '2026-01-15',
    }),
    theme: {
      palette: {
        primary: '#B8860B',
        secondary: '#E6C766',
        accent: '#FFF4CC',
        background: '#FBF6E9',
        surface: '#FFFFFF',
        text: '#3A2F12',
        mutedText: '#8A7A4A',
      },
      fonts: {
        heading: { family: 'Cinzel Decorative', weight: 700 },
        body: { family: 'EB Garamond', weight: 400 },
        script: { family: 'Parisienne', weight: 400 },
      },
      baseFontScale: 1,
      radius: 8,
      backgroundPattern: { type: 'none', opacity: 0 },
    },
    sections: [
      // ── HERO ────────────────────────────────────────────────────────────
      {
        id: 'ann02-hero',
        type: 'hero',
        visible: true,
        locked: true,
        layoutVariant: 'diamond-centred',
        aspectRatio: 1.0,
        background: { type: 'color', value: '#FBF6E9', overlayOpacity: 0 },
        elements: [
          text(
            'ann02-hero-num',
            '50',
            [36, 4, 28, 12],
            {
              fontFamily: 'Cinzel Decorative',
              fontSize: 56,
              fontWeight: 700,
              color: '#B8860B',
              textAlign: 'center',
            },
            { z: 3 },
          ),
          image(
            'ann02-hero-couple',
            '/samples/anniversary/golden-couple.jpg',
            [32, 16, 36, 42],
            {
              slot: 'hero.couple',
              shape: 'rounded',
              z: 2,
              mobile: { x: 20, y: 14, w: 60, h: 42 },
            },
          ),
          {
            ...icon('ann02-hero-fl-l', 'leaf', [2, 30, 18, 14], {
              slot: 'hero.flourish-left',
              color: '#B8860B',
              opacity: 0.5,
              z: 1,
              locked: true,
            }),
            layout: { x: 2, y: 30, w: 18, h: 14, z: 1, rotation: -30 },
          },
          {
            ...icon('ann02-hero-fl-r', 'leaf', [80, 30, 18, 14], {
              slot: 'hero.flourish-right',
              color: '#B8860B',
              opacity: 0.5,
              z: 1,
              locked: true,
            }),
            layout: { x: 80, y: 30, w: 18, h: 14, z: 1, rotation: 30 },
          },
          text(
            'ann02-hero-title',
            'Golden Jubilee',
            [20, 60, 60, 8],
            {
              fontFamily: 'Cinzel Decorative',
              fontSize: 20,
              fontWeight: 700,
              color: '#B8860B',
              textAlign: 'center',
            },
            { z: 3 },
          ),
          text(
            'ann02-hero-names',
            'Ramesh & Savitri',
            [15, 70, 70, 9],
            {
              fontFamily: 'Parisienne',
              fontSize: 34,
              color: '#3A2F12',
              textAlign: 'center',
            },
            { z: 3 },
          ),
          text(
            'ann02-hero-date',
            'Fifty Golden Years · 15 January 2026',
            [18, 81, 64, 5],
            {
              fontFamily: 'EB Garamond',
              fontSize: 14,
              color: '#8A7A4A',
              textAlign: 'center',
            },
            { z: 3 },
          ),
        ],
      },

      // ── VOWS ────────────────────────────────────────────────────────────
      {
        id: 'ann02-vows',
        type: 'hostMessage',
        visible: true,
        locked: false,
        layoutVariant: 'vows-two-col',
        aspectRatio: 0.55,
        background: { type: 'color', value: '#FFFFFF', overlayOpacity: 0 },
        elements: [
          text(
            'ann02-vows-his',
            'His Words\n\n"You are my greatest adventure and my greatest peace. Fifty years with you has been the greatest gift of my life."',
            [3, 8, 45, 82],
            {
              fontFamily: 'EB Garamond',
              fontSize: 15,
              fontStyle: 'italic',
              lineHeight: 1.9,
              color: '#3A2F12',
              textAlign: 'center',
            },
          ),
          text(
            'ann02-vows-her',
            'Her Words\n\n"Every morning I wake up grateful for choosing you. Here\'s to fifty more years of laughter, love and little moments."',
            [52, 8, 45, 82],
            {
              fontFamily: 'EB Garamond',
              fontSize: 15,
              fontStyle: 'italic',
              lineHeight: 1.9,
              color: '#3A2F12',
              textAlign: 'center',
            },
          ),
          divider('ann02-vows-div', [49, 8, 1, 82], { color: '#B8860B', opacity: 0.35 }),
        ],
      },

      // ── YEARS STATS ─────────────────────────────────────────────────────
      {
        id: 'ann02-stats',
        type: 'custom',
        visible: true,
        locked: false,
        layoutVariant: 'stats-cards',
        aspectRatio: 0.35,
        background: { type: 'color', value: '#FBF6E9', overlayOpacity: 0 },
        elements: [
          text('ann02-stats-title', 'Our Years in Numbers', [15, 6, 70, 12], {
            fontFamily: 'Cinzel Decorative',
            fontSize: 18,
            fontWeight: 700,
            color: '#B8860B',
            textAlign: 'center',
          }),
          text('ann02-stats-1', '50\nYears Together', [3, 24, 30, 60], {
            fontFamily: 'EB Garamond',
            fontSize: 16,
            color: '#3A2F12',
            textAlign: 'center',
            lineHeight: 1.7,
          }),
          text('ann02-stats-2', '3\nChildren', [35, 24, 30, 60], {
            fontFamily: 'EB Garamond',
            fontSize: 16,
            color: '#3A2F12',
            textAlign: 'center',
            lineHeight: 1.7,
          }),
          text('ann02-stats-3', '7\nGrandchildren', [67, 24, 30, 60], {
            fontFamily: 'EB Garamond',
            fontSize: 16,
            color: '#3A2F12',
            textAlign: 'center',
            lineHeight: 1.7,
          }),
        ],
      },

      // ── GALLERY ─────────────────────────────────────────────────────────
      {
        id: 'ann02-gallery',
        type: 'gallery',
        visible: true,
        locked: false,
        layoutVariant: 'gold-double-border',
        aspectRatio: 0.65,
        background: { type: 'color', value: '#FFFFFF', overlayOpacity: 0 },
        elements: [
          text('ann02-gal-title', 'Five Decades', [25, 3, 50, 10], {
            fontFamily: 'Parisienne',
            fontSize: 36,
            color: '#B8860B',
            textAlign: 'center',
          }),
          image(
            'ann02-gal-1',
            '/samples/anniversary/golden-gallery-1.jpg',
            [3, 15, 30, 38],
            {
              shape: 'rounded',
              animDelay: 0,
            },
          ),
          image(
            'ann02-gal-2',
            '/samples/anniversary/golden-gallery-2.jpg',
            [36, 15, 30, 38],
            {
              shape: 'rounded',
              animDelay: 80,
            },
          ),
          image(
            'ann02-gal-3',
            '/samples/anniversary/golden-gallery-3.jpg',
            [69, 15, 28, 38],
            {
              shape: 'rounded',
              animDelay: 160,
            },
          ),
          image(
            'ann02-gal-4',
            '/samples/anniversary/golden-gallery-4.jpg',
            [3, 57, 45, 36],
            {
              shape: 'rounded',
              animDelay: 100,
            },
          ),
          image(
            'ann02-gal-5',
            '/samples/anniversary/golden-gallery-5.jpg',
            [51, 57, 45, 36],
            {
              shape: 'rounded',
              animDelay: 150,
            },
          ),
        ],
      },

      // ── EVENT DETAILS ───────────────────────────────────────────────────
      {
        id: 'ann02-details',
        type: 'eventDetails',
        visible: true,
        locked: false,
        layoutVariant: 'info-block',
        aspectRatio: 0.45,
        background: { type: 'color', value: '#FBF6E9', overlayOpacity: 0 },
        elements: [
          text('ann02-det-title', 'The Celebration', [15, 8, 70, 10], {
            fontFamily: 'Cinzel Decorative',
            fontSize: 18,
            fontWeight: 700,
            color: '#B8860B',
            textAlign: 'center',
          }),
          text(
            'ann02-det-info',
            '15 January 2026 · 6:30 PM\nThe Leela Ambience Gurugram\nBlack Tie / Indian Formal',
            [15, 25, 70, 50],
            {
              fontFamily: 'EB Garamond',
              fontSize: 16,
              textAlign: 'center',
              lineHeight: 2.0,
              color: '#3A2F12',
            },
          ),
        ],
      },

      // ── VENUE ───────────────────────────────────────────────────────────
      venueSection(
        'ann02-venue',
        '#FFFFFF',
        'The Leela Ambience Gurugram',
        'Ambience Island, NH 8, Gurugram 122002',
        'Cinzel Decorative',
        '#B8860B',
        'EB Garamond',
        '#3A2F12',
        '#B8860B',
      ),

      // ── RSVP ────────────────────────────────────────────────────────────
      rsvpSection(
        'ann02-rsvp',
        '#FBF6E9',
        'Celebrate with us!',
        'Please respond by 1 January 2026',
        '#B8860B',
        'Parisienne',
        '#B8860B',
        'EB Garamond',
        '#8A7A4A',
      ),

      // ── FOOTER ──────────────────────────────────────────────────────────
      footerSection(
        'ann02-footer',
        '#FFFFFF',
        'Ramesh & Savitri 💛',
        '#50YearsOfGold',
        'Parisienne',
        '#B8860B',
        'EB Garamond',
        '#8A7A4A',
      ),
    ],
    eventData: {
      hosts: [
        { name: 'Ramesh Kapoor', role: 'Husband' },
        { name: 'Savitri Kapoor', role: 'Wife' },
      ],
      date: '2026-01-15',
      time: '18:30',
      timezone: 'Asia/Kolkata',
      venue: {
        name: 'The Leela Ambience Gurugram',
        address: 'Ambience Island, NH 8, Gurugram 122002',
        lat: 28.512,
        lng: 77.093,
        mapUrl: 'https://maps.google.com/?q=Leela+Ambience+Gurugram',
      },
      schedule: [
        { id: 'ann02-sch1', title: 'Cocktail Reception', time: '6:30 PM' },
        { id: 'ann02-sch2', title: 'Dinner', time: '8:00 PM' },
        { id: 'ann02-sch3', title: 'Speeches & Music', time: '9:30 PM' },
      ],
      rsvp: {
        enabled: true,
        deadline: '2026-01-01',
        fields: ['name', 'attending', 'guests', 'message'],
      },
    },
    seo: {
      ogTitle: 'Ramesh & Savitri — 50 Golden Years',
      ogDescription:
        'Join us for the golden anniversary celebration of Ramesh and Savitri Kapoor on 15 January 2026.',
    },
    privacy: {
      noIndex: false,
    },
  };
}
