/**
 * party-get-together-02 "Backyard Brunch" — default metadata factory
 *
 * Section order:
 *   Hero > Welcome > Bring a dish > Event details > Venue > RSVP > Footer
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
      templateId: 'party-get-together-02',
      templateNo: 2,
      title: "Sunita's Backyard Brunch",
      date: '2026-09-13',
    }),
    theme: {
      palette: {
        primary: '#F2994A',
        secondary: '#6FCF97',
        accent: '#F2C94C',
        background: '#FFFAF0',
        surface: '#FFFFFF',
        text: '#3B2F2F',
        mutedText: '#8C7B6B',
      },
      fonts: {
        heading: { family: 'Amatic SC', weight: 700 },
        body: { family: 'Patrick Hand', weight: 400 },
        script: { family: 'Caveat', weight: 400 },
      },
      baseFontScale: 1,
      radius: 16,
    },
    sections: [
      // ── HERO ────────────────────────────────────────────────────────────
      {
        id: 'bb02-hero',
        type: 'hero',
        visible: true,
        locked: true,
        layoutVariant: 'handdrawn',
        aspectRatio: 0.95,
        background: { type: 'color', value: '#FFFAF0', overlayOpacity: 0 },
        elements: [
          text(
            'bb02-hero-title',
            'Backyard Brunch',
            [10, 10, 80, 18],
            {
              fontFamily: 'Amatic SC',
              fontSize: 62,
              fontWeight: 700,
              color: '#F2994A',
              textAlign: 'center',
            },
            { z: 3 },
          ),
          image(
            'bb02-hero-photo',
            '/samples/party-get-together/brunch-garden.jpg',
            [55, 30, 36, 40],
            {
              slot: 'hero.photo',
              shape: 'rounded',
              z: 2,
              rotation: -3,
              orientation: 'landscape',
            },
          ),
          text(
            'bb02-hero-arrows',
            '☛ Sun, 13 Sept / 11 AM',
            [10, 34, 42, 8],
            {
              fontFamily: 'Caveat',
              fontSize: 24,
              color: '#3B2F2F',
              textAlign: 'left',
            },
            { z: 3 },
          ),
          icon('bb02-hero-coffee', 'ring', [12, 54, 10, 12], {
            color: '#F2994A',
            z: 2,
            opacity: 0.7,
          }),
          text(
            'bb02-hero-doodles',
            '☕ 🥐 🍋 🍉',
            [5, 68, 40, 10],
            {
              fontFamily: 'Patrick Hand',
              fontSize: 28,
              color: '#F2994A',
              textAlign: 'center',
            },
            { z: 3 },
          ),
          text(
            'bb02-hero-loc',
            "Sunita's Garden, Koramangala\nBengaluru",
            [10, 82, 50, 10],
            {
              fontFamily: 'Caveat',
              fontSize: 18,
              color: '#8C7B6B',
              textAlign: 'left',
              lineHeight: 1.6,
            },
            { z: 3 },
          ),
        ],
      },

      // ── WELCOME ─────────────────────────────────────────────────────────
      {
        id: 'bb02-host',
        type: 'hostMessage',
        visible: true,
        locked: false,
        layoutVariant: 'welcome',
        aspectRatio: 0.38,
        background: { type: 'color', value: '#FFFFFF', overlayOpacity: 0 },
        elements: [
          text(
            'bb02-welcome',
            'Bring a dish, bring a smile, bring your friends!\n\nSunday brunch in the garden — good food, good people, all very casual. Come as you are.',
            [10, 12, 80, 68],
            {
              fontFamily: 'Patrick Hand',
              fontSize: 15,
              lineHeight: 1.9,
              color: '#3B2F2F',
              textAlign: 'center',
            },
          ),
        ],
      },

      // ── BRING A DISH ────────────────────────────────────────────────────
      {
        id: 'bb02-dish',
        type: 'custom',
        visible: true,
        locked: false,
        layoutVariant: 'bring-a-dish',
        aspectRatio: 0.55,
        background: { type: 'color', value: '#FFFAF0', overlayOpacity: 0 },
        elements: [
          text('bb02-dish-title', 'Bring a Dish!', [20, 4, 60, 13], {
            fontFamily: 'Amatic SC',
            fontSize: 42,
            fontWeight: 700,
            color: '#F2994A',
            textAlign: 'center',
          }),
          text(
            'bb02-dish-list',
            '🍛 Mains: Biryani, Pasta, Salad\n🥗 Sides: Dips, Breads, Chips\n🍰 Desserts: Cakes, Brownies, Fruit\n🍹 Drinks: Lemonade, Wine, Mocktails\n\nAlternatively, bring a bottle of something nice 🍾',
            [10, 20, 80, 72],
            {
              fontFamily: 'Patrick Hand',
              fontSize: 14,
              lineHeight: 2.1,
              color: '#3B2F2F',
              textAlign: 'center',
            },
          ),
        ],
      },

      // ── EVENT DETAILS ───────────────────────────────────────────────────
      {
        id: 'bb02-details',
        type: 'eventDetails',
        visible: true,
        locked: false,
        layoutVariant: 'info-block',
        aspectRatio: 0.45,
        background: { type: 'color', value: '#FFFFFF', overlayOpacity: 0 },
        elements: [
          text('bb02-det-title', 'The Details', [25, 6, 50, 13], {
            fontFamily: 'Amatic SC',
            fontSize: 36,
            fontWeight: 700,
            color: '#F2994A',
            textAlign: 'center',
          }),
          text(
            'bb02-det-info',
            "Sunday, 13 September 2026\n11:00 AM – 4:00 PM\n\nSunita's Garden\n22, 5th Cross, Koramangala\nBengaluru\n\nLawn games · Photo booth · Great vibes",
            [10, 24, 80, 68],
            {
              fontFamily: 'Patrick Hand',
              fontSize: 14,
              lineHeight: 2.1,
              color: '#3B2F2F',
              textAlign: 'center',
            },
          ),
        ],
      },

      // ── VENUE ───────────────────────────────────────────────────────────
      venueSection(
        'bb02-venue',
        '#FFFAF0',
        "Sunita's Garden",
        '22, 5th Cross, Koramangala\nBengaluru 560034',
        'Amatic SC',
        '#F2994A',
        'Patrick Hand',
        '#3B2F2F',
        '#F2994A',
      ),

      // ── RSVP ────────────────────────────────────────────────────────────
      rsvpSection(
        'bb02-rsvp',
        '#FFFFFF',
        'Are you coming?',
        'Let us know by 10 September 2026',
        '#F2994A',
        'Amatic SC',
        '#F2994A',
        'Patrick Hand',
        '#8C7B6B',
      ),

      // ── FOOTER ──────────────────────────────────────────────────────────
      footerSection(
        'bb02-footer',
        '#FFFAF0',
        'See you at brunch! 🌻',
        '#SunitasBrunch2026',
        'Caveat',
        '#F2994A',
        'Patrick Hand',
        '#8C7B6B',
      ),
    ],
    eventData: {
      hosts: [{ name: 'Sunita Rao', role: 'Host' }],
      date: '2026-09-13',
      time: '11:00',
      timezone: 'Asia/Kolkata',
      venue: {
        name: "Sunita's Garden",
        address: '22, 5th Cross, Koramangala, Bengaluru 560034',
      },
      schedule: [
        { id: 'bb02-sch1', title: 'Arrive & Mingle', time: '11:00 AM' },
        { id: 'bb02-sch2', title: 'Brunch Spread', time: '12:00 PM' },
        { id: 'bb02-sch3', title: 'Lawn Games', time: '2:00 PM' },
        { id: 'bb02-sch4', title: 'Wind Down', time: '3:30 PM' },
      ],
      rsvp: {
        enabled: true,
        deadline: '2026-09-10',
        fields: ['name', 'attending', 'guests', 'dietary'],
      },
    },
    seo: {
      ogTitle: "Sunita's Backyard Brunch",
      ogDescription:
        'A casual Sunday brunch in the garden — join Sunita Rao on 13 September 2026 in Koramangala.',
    },
    privacy: {
      noIndex: false,
    },
  };
}
