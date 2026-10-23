/**
 * gender-reveal-01 "Pink or Blue" — default metadata factory
 *
 * Section order:
 *   Hero > Reveal Info > Poll > Event Details > Countdown > Venue > RSVP > Footer
 *
 * Layout coordinates: (x, y, w × h) = percentages of the section box.
 */

import type { InvitationMetadata } from '@lets-celebrate/shared';
import {
  text,
  button,
  icon,
  countdown,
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
      eventType: 'gender-reveal',
      templateId: 'gender-reveal-01',
      templateNo: 1,
      title: 'Neha & Rahul — Gender Reveal',
      date: '2026-04-05',
    }),
    theme: {
      palette: {
        primary: '#F7A8C4',
        secondary: '#8EC5FC',
        accent: '#FFD166',
        background: '#FFFFFF',
        surface: '#F9F9FF',
        text: '#3B3B58',
        mutedText: '#8A8AA3',
      },
      fonts: {
        heading: { family: 'Baloo 2', weight: 800 },
        body: { family: 'Nunito', weight: 600 },
        script: { family: 'Pacifico', weight: 400 },
      },
      baseFontScale: 1,
      radius: 12,
      backgroundPattern: { type: 'none', opacity: 0 },
    },
    sections: [
      // ── HERO ────────────────────────────────────────────────────────────
      {
        id: 'gr01-hero',
        type: 'hero',
        visible: true,
        locked: true,
        layoutVariant: 'diagonal-split',
        aspectRatio: 1.0,
        background: {
          type: 'gradient',
          value: 'linear-gradient(20deg, #8EC5FC 50%, #F7A8C4 50%)',
          overlayOpacity: 0,
        },
        elements: [
          text(
            'gr01-hero-q',
            '?',
            [36, 12, 28, 50],
            {
              fontFamily: 'Baloo 2',
              fontSize: 110,
              fontWeight: 800,
              color: '#FFFFFF',
              textAlign: 'center',
              letterSpacing: 0,
            },
            { z: 2 },
          ),
          text(
            'gr01-hero-title',
            'Pink or Blue?',
            [15, 62, 70, 10],
            {
              fontFamily: 'Pacifico',
              fontSize: 32,
              color: '#FFFFFF',
              textAlign: 'center',
            },
            { z: 3 },
          ),
          text(
            'gr01-hero-names',
            'Neha & Rahul',
            [20, 74, 60, 6],
            {
              fontFamily: 'Nunito',
              fontSize: 20,
              fontWeight: 600,
              color: '#3B3B58',
              textAlign: 'center',
            },
            { z: 3 },
          ),
          text(
            'gr01-hero-date',
            '5 April 2026 · 4 PM',
            [25, 82, 50, 6],
            {
              fontFamily: 'Nunito',
              fontSize: 15,
              color: '#3B3B58',
              textAlign: 'center',
            },
            { z: 3 },
          ),
        ],
      },

      // ── REVEAL INFO ─────────────────────────────────────────────────────
      {
        id: 'gr01-reveal',
        type: 'hostMessage',
        visible: true,
        locked: false,
        layoutVariant: 'reveal-info',
        aspectRatio: 0.42,
        background: { type: 'color', value: '#F9F9FF', overlayOpacity: 0 },
        elements: [
          text(
            'gr01-reveal-info',
            "Place your vote and celebrate with us!\n\nWe're cutting the cake at 5 PM — pink inside means girl, blue means boy!\n\nCome find out before we do 😄",
            [10, 10, 80, 75],
            {
              fontFamily: 'Nunito',
              fontSize: 15,
              lineHeight: 1.9,
              color: '#3B3B58',
              textAlign: 'center',
            },
          ),
        ],
      },

      // ── POLL ────────────────────────────────────────────────────────────
      {
        id: 'gr01-poll',
        type: 'custom',
        visible: true,
        locked: false,
        layoutVariant: 'poll-block',
        aspectRatio: 0.45,
        background: { type: 'color', value: '#FFFFFF', overlayOpacity: 0 },
        elements: [
          text('gr01-poll-title', 'Cast Your Vote!', [20, 6, 60, 12], {
            fontFamily: 'Baloo 2',
            fontSize: 28,
            fontWeight: 800,
            color: '#3B3B58',
            textAlign: 'center',
          }),
          button('gr01-poll-girl', '💗 Team Girl', 'rsvp', [5, 28, 42, 18], {
            color: '#F7A8C4',
          }),
          button('gr01-poll-boy', '💙 Team Boy', 'rsvp', [53, 28, 42, 18], {
            color: '#8EC5FC',
          }),
          text(
            'gr01-poll-note',
            'Cast your vote — results revealed at the party!',
            [15, 52, 70, 10],
            {
              fontFamily: 'Nunito',
              fontSize: 12,
              color: '#8A8AA3',
              textAlign: 'center',
            },
          ),
        ],
      },

      // ── EVENT DETAILS ───────────────────────────────────────────────────
      {
        id: 'gr01-details',
        type: 'eventDetails',
        visible: true,
        locked: false,
        layoutVariant: 'info-block',
        aspectRatio: 0.45,
        background: { type: 'color', value: '#F9F9FF', overlayOpacity: 0 },
        elements: [
          text('gr01-det-title', 'The Big Reveal', [20, 8, 60, 12], {
            fontFamily: 'Pacifico',
            fontSize: 28,
            color: '#F7A8C4',
            textAlign: 'center',
          }),
          text(
            'gr01-det-info',
            'Sunday, 5 April 2026 · 4:00 PM\nThe Garden Room, Hyderabad\nDress: Pink or Blue!',
            [15, 25, 70, 50],
            {
              fontFamily: 'Nunito',
              fontSize: 16,
              lineHeight: 2.0,
              color: '#3B3B58',
              textAlign: 'center',
            },
          ),
        ],
      },

      // ── COUNTDOWN ───────────────────────────────────────────────────────
      {
        id: 'gr01-countdown',
        type: 'countdown',
        visible: true,
        locked: false,
        layoutVariant: 'four-blocks',
        aspectRatio: 0.3,
        background: { type: 'color', value: '#FFFFFF', overlayOpacity: 0 },
        elements: [
          text('gr01-cd-lbl', 'Until the Reveal...', [20, 5, 60, 20], {
            fontFamily: 'Pacifico',
            fontSize: 24,
            color: '#3B3B58',
            textAlign: 'center',
          }),
          countdown('gr01-cd-timer', [10, 30, 80, 55], { color: '#3B3B58' }),
        ],
      },

      // ── VENUE ───────────────────────────────────────────────────────────
      venueSection(
        'gr01-venue',
        '#F9F9FF',
        'The Garden Room',
        'Jubilee Hills Road No. 36\nHyderabad 500033',
        'Baloo 2',
        '#F7A8C4',
        'Nunito',
        '#3B3B58',
        '#F7A8C4',
      ),

      // ── RSVP ────────────────────────────────────────────────────────────
      rsvpSection(
        'gr01-rsvp',
        '#FFFFFF',
        'Are you coming?',
        'RSVP by 29 March 2026',
        '#F7A8C4',
        'Pacifico',
        '#F7A8C4',
        'Nunito',
        '#8A8AA3',
      ),

      // ── FOOTER ──────────────────────────────────────────────────────────
      footerSection(
        'gr01-footer',
        '#F9F9FF',
        'Pink or Blue? See you there! 🎉',
        '#NehaRahulReveal',
        'Pacifico',
        '#3B3B58',
        'Nunito',
        '#8A8AA3',
      ),
    ],
    eventData: {
      hosts: [
        { name: 'Neha Sharma', role: 'Mum-to-be' },
        { name: 'Rahul Sharma', role: 'Dad-to-be' },
      ],
      date: '2026-04-05',
      time: '16:00',
      timezone: 'Asia/Kolkata',
      venue: {
        name: 'The Garden Room',
        address: 'Jubilee Hills Road No. 36, Hyderabad 500033',
      },
      schedule: [
        { id: 'gr01-sch1', title: 'Arrive & Vote', time: '4:00 PM' },
        { id: 'gr01-sch2', title: 'Reveal Cake', time: '5:00 PM' },
      ],
      rsvp: {
        enabled: true,
        deadline: '2026-03-29',
        fields: ['name', 'attending', 'guests'],
      },
    },
    seo: {
      ogTitle: 'Neha & Rahul — Gender Reveal',
      ogDescription:
        'Pink or Blue? Find out at the gender reveal party for Neha and Rahul on 5 April 2026.',
    },
    privacy: {
      noIndex: false,
    },
  };
}
