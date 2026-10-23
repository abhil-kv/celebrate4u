/**
 * religious-ceremony-02 "Serene Prayer" — default metadata factory
 *
 * Section order:
 *   Hero > Welcome (hostMessage) > Programme (schedule) > Venue >
 *   Notes (custom) > RSVP > Footer
 */

import type { InvitationMetadata } from '@lets-celebrate/shared';
import {
  text,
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
      templateId: 'religious-ceremony-02',
      templateNo: 2,
      title: 'Service of Thanksgiving — Thomas Family',
      date: '2026-06-07',
    }),
    theme: {
      palette: {
        primary: '#6C8EBF',
        secondary: '#DCE6F5',
        accent: '#BFA66A',
        background: '#FFFFFF',
        surface: '#F5F8FC',
        text: '#2C3A4E',
        mutedText: '#7E8CA3',
      },
      fonts: {
        heading: { family: 'Marcellus', weight: 400 },
        body: { family: 'Lato', weight: 300 },
        script: { family: 'Cormorant Garamond', weight: 400 },
      },
      baseFontScale: 1,
      radius: 8,
    },
    sections: [
      // ── HERO ────────────────────────────────────────────────────────────
      {
        id: 'rc02-hero',
        type: 'hero',
        visible: true,
        locked: true,
        layoutVariant: 'serene-centred',
        aspectRatio: 0.85,
        background: { type: 'color', value: '#FFFFFF', overlayOpacity: 0 },
        elements: [
          icon('rc02-hero-ornament', 'om', [44, 12, 12, 12], {
            color: '#6C8EBF',
            z: 2,
            opacity: 0.7,
          }),
          text(
            'rc02-hero-title',
            'A Service of Thanksgiving',
            [15, 28, 70, 12],
            {
              fontFamily: 'Marcellus',
              fontSize: 28,
              color: '#2C3A4E',
              textAlign: 'center',
            },
            { z: 3 },
          ),
          text(
            'rc02-hero-verse',
            '"Come as you are, and share a moment of peace."',
            [20, 44, 60, 6],
            {
              fontFamily: 'Cormorant Garamond',
              fontSize: 16,
              fontStyle: 'italic',
              color: '#7E8CA3',
              textAlign: 'center',
            },
            { z: 3 },
          ),
          text(
            'rc02-hero-date',
            'Sunday, 7 June 2026 · 10:00 AM',
            [25, 56, 50, 8],
            {
              fontFamily: 'Lato',
              fontSize: 14,
              color: '#2C3A4E',
              textAlign: 'center',
            },
            { z: 3 },
          ),
          text(
            'rc02-hero-venue',
            'St. Thomas Church, Bengaluru',
            [25, 66, 50, 6],
            {
              fontFamily: 'Lato',
              fontSize: 13,
              color: '#7E8CA3',
              textAlign: 'center',
            },
            { z: 3 },
          ),
          divider('rc02-hero-div', [30, 76, 40, 1], {
            color: '#BFA66A',
            opacity: 0.5,
            z: 2,
          }),
        ],
      },

      // ── WELCOME MESSAGE (hostMessage) ────────────────────────────────────
      {
        id: 'rc02-welcome',
        type: 'hostMessage',
        visible: true,
        locked: false,
        layoutVariant: 'welcome',
        aspectRatio: 0.42,
        background: { type: 'color', value: '#F5F8FC', overlayOpacity: 0 },
        elements: [
          text(
            'rc02-welcome-txt',
            'The Thomas family invites you to a service of thanksgiving and prayer.\n\nCome as you are. All are welcome.',
            [10, 15, 80, 62],
            {
              fontFamily: 'Lato',
              fontSize: 15,
              lineHeight: 1.9,
              color: '#2C3A4E',
              textAlign: 'center',
            },
          ),
        ],
      },

      // ── PROGRAMME (schedule) ─────────────────────────────────────────────
      {
        id: 'rc02-programme',
        type: 'schedule',
        visible: true,
        locked: false,
        layoutVariant: 'programme-list',
        aspectRatio: 0.55,
        background: { type: 'color', value: '#FFFFFF', overlayOpacity: 0 },
        elements: [
          text('rc02-prog-title', 'Programme', [25, 5, 50, 11], {
            fontFamily: 'Marcellus',
            fontSize: 24,
            color: '#6C8EBF',
            textAlign: 'center',
          }),
          text(
            'rc02-prog-list',
            '10:00 AM — Opening Prayer\n10:15 AM — Hymn: How Great Thou Art\n10:30 AM — Scripture Reading\n11:00 AM — Message & Reflection\n11:30 AM — Blessing & Thanksgiving\n12:00 PM — Fellowship Lunch',
            [10, 18, 80, 72],
            {
              fontFamily: 'Lato',
              fontSize: 14,
              lineHeight: 2.1,
              color: '#2C3A4E',
              textAlign: 'center',
            },
          ),
        ],
      },

      // ── VENUE ─────────────────────────────────────────────────────────────
      venueSection(
        'rc02-venue',
        '#F5F8FC',
        'St. Thomas Church',
        '12, Museum Road\nBengaluru 560025',
        'Marcellus',
        '#6C8EBF',
        'Lato',
        '#2C3A4E',
        '#6C8EBF',
      ),

      // ── NOTES (custom) ────────────────────────────────────────────────────
      {
        id: 'rc02-notes',
        type: 'custom',
        visible: true,
        locked: false,
        layoutVariant: 'notes',
        aspectRatio: 0.38,
        background: { type: 'color', value: '#FFFFFF', overlayOpacity: 0 },
        elements: [
          text('rc02-notes-title', 'Please Note', [25, 8, 50, 12], {
            fontFamily: 'Marcellus',
            fontSize: 20,
            color: '#6C8EBF',
            textAlign: 'center',
          }),
          text(
            'rc02-notes-info',
            '👟 Please dress modestly\n🤫 Quiet reflection requested during prayer\n🍽 Fellowship lunch to follow — all are welcome',
            [10, 25, 80, 58],
            {
              fontFamily: 'Lato',
              fontSize: 14,
              lineHeight: 2.0,
              color: '#2C3A4E',
              textAlign: 'center',
            },
          ),
        ],
      },

      // ── RSVP ─────────────────────────────────────────────────────────────
      rsvpSection(
        'rc02-rsvp',
        '#F5F8FC',
        'Will you join us?',
        'Please let us know by 31 May 2026',
        '#6C8EBF',
        'Marcellus',
        '#6C8EBF',
        'Lato',
        '#7E8CA3',
      ),

      // ── FOOTER ───────────────────────────────────────────────────────────
      footerSection(
        'rc02-footer',
        '#FFFFFF',
        'Peace be with you 🕊️',
        '#ThomasThanksgiving',
        'Marcellus',
        '#BFA66A',
        'Lato',
        '#7E8CA3',
      ),
    ],
    eventData: {
      hosts: [
        { name: 'George Thomas', role: 'Host' },
        { name: 'Mary Thomas', role: 'Hostess' },
      ],
      date: '2026-06-07',
      time: '10:00',
      timezone: 'Asia/Kolkata',
      venue: {
        name: 'St. Thomas Church',
        address: '12, Museum Road, Bengaluru 560025',
      },
      schedule: [
        { id: 'rc02-sch1', title: 'Opening Prayer', time: '10:00 AM' },
        { id: 'rc02-sch2', title: 'Message', time: '11:00 AM' },
        { id: 'rc02-sch3', title: 'Fellowship Lunch', time: '12:00 PM' },
      ],
      rsvp: {
        enabled: true,
        deadline: '2026-05-31',
        fields: ['name', 'attending', 'guests'],
      },
    },
    seo: {
      ogTitle: 'Service of Thanksgiving — Thomas Family',
      ogDescription:
        'Join the Thomas family for a service of thanksgiving and prayer on 7 June 2026.',
    },
    privacy: {
      noIndex: false,
    },
  };
}
