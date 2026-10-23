/**
 * corporate-event-01 "Executive Summit" — default metadata factory
 *
 * Section order:
 *   Hero > About > Speakers > Agenda > Venue > RSVP > Footer
 *
 * Layout coordinates: (x, y, w × h) = percentages of the section box.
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
      eventType: 'corporate-event',
      templateId: 'corporate-event-01',
      templateNo: 1,
      title: 'Annual Leadership Summit 2026',
      date: '2026-08-22',
    }),
    theme: {
      palette: {
        primary: '#0B2545',
        secondary: '#13315C',
        accent: '#00B4D8',
        background: '#FFFFFF',
        surface: '#F3F6FA',
        text: '#0B2545',
        mutedText: '#5C6F8A',
      },
      fonts: {
        heading: { family: 'Poppins', weight: 700 },
        body: { family: 'Inter', weight: 400 },
        script: { family: 'IBM Plex Mono', weight: 400 },
      },
      baseFontScale: 1,
      radius: 8,
    },
    sections: [
      // ── HERO ────────────────────────────────────────────────────────────
      {
        id: 'ce01-hero',
        type: 'hero',
        visible: true,
        locked: true,
        layoutVariant: 'dark-blue-hero',
        aspectRatio: 0.75,
        background: { type: 'color', value: '#0B2545', overlayOpacity: 0 },
        elements: [
          image(
            'ce01-hero-logo',
            '/samples/corporate-event/company-logo.jpg',
            [5, 4, 14, 8],
            {
              slot: 'brand.logo',
              shape: 'rect',
              z: 2,
              orientation: 'landscape',
            },
          ),
          text(
            'ce01-hero-tag',
            'ANNUAL LEADERSHIP SUMMIT 2026',
            [5, 22, 55, 6],
            {
              fontFamily: 'IBM Plex Mono',
              fontSize: 11,
              letterSpacing: 0.2,
              textTransform: 'uppercase',
              color: '#00B4D8',
              textAlign: 'left',
            },
            { z: 3 },
          ),
          text(
            'ce01-hero-title',
            'Leadership Summit 2026',
            [5, 30, 60, 22],
            {
              fontFamily: 'Poppins',
              fontSize: 34,
              fontWeight: 700,
              color: '#FFFFFF',
              textAlign: 'left',
              lineHeight: 1.2,
            },
            { z: 3 },
          ),
          text(
            'ce01-hero-sub',
            'Two days of insights from industry leaders',
            [5, 54, 55, 8],
            {
              fontFamily: 'Inter',
              fontSize: 15,
              color: '#5C6F8A',
              textAlign: 'left',
            },
            { z: 3 },
          ),
          text(
            'ce01-hero-chips',
            '22–23 Aug 2026 · Bengaluru · ITC Gardenia',
            [5, 66, 55, 8],
            {
              fontFamily: 'IBM Plex Mono',
              fontSize: 12,
              color: '#00B4D8',
              textAlign: 'left',
            },
            { z: 3 },
          ),
          button('ce01-hero-cta', 'Register Now', 'rsvp', [5, 78, 20, 7], {
            color: '#00B4D8',
          }),
          image(
            'ce01-hero-visual',
            '/samples/corporate-event/summit-visual.jpg',
            [64, 10, 32, 78],
            {
              slot: 'hero.visual',
              shape: 'rounded',
              z: 1,
              orientation: 'portrait',
            },
          ),
        ],
      },

      // ── ABOUT ───────────────────────────────────────────────────────────
      {
        id: 'ce01-host',
        type: 'hostMessage',
        visible: true,
        locked: false,
        layoutVariant: 'about',
        aspectRatio: 0.4,
        background: { type: 'color', value: '#F3F6FA', overlayOpacity: 0 },
        elements: [
          text(
            'ce01-about',
            "The Annual Leadership Summit 2026 brings together 500+ executives, innovators and thought leaders for two days of keynotes, workshops and networking.\n\nThis year's theme: Leading Through Uncertainty.",
            [10, 12, 80, 68],
            {
              fontFamily: 'Inter',
              fontSize: 15,
              lineHeight: 1.9,
              color: '#0B2545',
              textAlign: 'center',
            },
          ),
        ],
      },

      // ── SPEAKERS ────────────────────────────────────────────────────────
      {
        id: 'ce01-speakers',
        type: 'custom',
        visible: true,
        locked: false,
        layoutVariant: 'speakers-grid',
        aspectRatio: 0.85,
        background: { type: 'color', value: '#FFFFFF', overlayOpacity: 0 },
        elements: [
          text('ce01-spk-title', 'Featured Speakers', [20, 3, 60, 10], {
            fontFamily: 'Poppins',
            fontSize: 24,
            fontWeight: 700,
            color: '#0B2545',
            textAlign: 'center',
          }),
          image('ce01-spk-1', '/samples/corporate-event/speaker-1.jpg', [5, 15, 20, 28], {
            shape: 'circle',
          }),
          image(
            'ce01-spk-2',
            '/samples/corporate-event/speaker-2.jpg',
            [28, 15, 20, 28],
            {
              shape: 'circle',
            },
          ),
          image(
            'ce01-spk-3',
            '/samples/corporate-event/speaker-3.jpg',
            [52, 15, 20, 28],
            {
              shape: 'circle',
            },
          ),
          image(
            'ce01-spk-4',
            '/samples/corporate-event/speaker-4.jpg',
            [75, 15, 20, 28],
            {
              shape: 'circle',
            },
          ),
          text('ce01-spk-n1', 'Anita Rao\nCEO, TechCo', [5, 44, 20, 14], {
            fontFamily: 'Inter',
            fontSize: 12,
            color: '#0B2545',
            textAlign: 'center',
            lineHeight: 1.6,
          }),
          text('ce01-spk-n2', 'Rajiv Shah\nCTO, InfoSys', [28, 44, 20, 14], {
            fontFamily: 'Inter',
            fontSize: 12,
            color: '#0B2545',
            textAlign: 'center',
            lineHeight: 1.6,
          }),
          text('ce01-spk-n3', 'Priya Gupta\nVP, Google', [52, 44, 20, 14], {
            fontFamily: 'Inter',
            fontSize: 12,
            color: '#0B2545',
            textAlign: 'center',
            lineHeight: 1.6,
          }),
          text('ce01-spk-n4', 'Kiran Dev\nMD, KPMG', [75, 44, 20, 14], {
            fontFamily: 'Inter',
            fontSize: 12,
            color: '#0B2545',
            textAlign: 'center',
            lineHeight: 1.6,
          }),
          text(
            'ce01-spk-more',
            '+16 more speakers — agenda at summit.example.com',
            [15, 62, 70, 8],
            {
              fontFamily: 'IBM Plex Mono',
              fontSize: 11,
              color: '#5C6F8A',
              textAlign: 'center',
            },
          ),
          divider('ce01-spk-div', [10, 72, 80, 1], { color: '#00B4D8', opacity: 0.3 }),
          text(
            'ce01-spk-stats',
            '500+ Attendees · 20 Sessions · 3 Tracks · 2 Days',
            [10, 78, 80, 10],
            {
              fontFamily: 'IBM Plex Mono',
              fontSize: 12,
              color: '#00B4D8',
              textAlign: 'center',
            },
          ),
        ],
      },

      // ── AGENDA ──────────────────────────────────────────────────────────
      {
        id: 'ce01-agenda',
        type: 'schedule',
        visible: true,
        locked: false,
        layoutVariant: 'agenda-days',
        aspectRatio: 0.65,
        background: { type: 'color', value: '#F3F6FA', overlayOpacity: 0 },
        elements: [
          text('ce01-ag-title', 'Agenda Highlights', [20, 4, 60, 10], {
            fontFamily: 'Poppins',
            fontSize: 22,
            fontWeight: 700,
            color: '#0B2545',
            textAlign: 'center',
          }),
          text(
            'ce01-ag-day1',
            'Day 1 — 22 August:\n9:00 AM Opening Keynote · 11:00 AM Panel: Future of AI\n2:00 PM Workshop: Leadership Frameworks · 5:00 PM Networking',
            [5, 18, 88, 25],
            {
              fontFamily: 'Inter',
              fontSize: 14,
              lineHeight: 1.9,
              color: '#0B2545',
              textAlign: 'left',
            },
          ),
          divider('ce01-ag-div', [5, 46, 88, 1], { color: '#00B4D8', opacity: 0.25 }),
          text(
            'ce01-ag-day2',
            'Day 2 — 23 August:\n9:30 AM Keynote: Resilience · 11:30 AM Fireside Chat\n2:30 PM Breakouts · 4:30 PM Closing & Awards',
            [5, 52, 88, 25],
            {
              fontFamily: 'Inter',
              fontSize: 14,
              lineHeight: 1.9,
              color: '#0B2545',
              textAlign: 'left',
            },
          ),
        ],
      },

      // ── VENUE ───────────────────────────────────────────────────────────
      venueSection(
        'ce01-venue',
        '#FFFFFF',
        'ITC Gardenia',
        '1, Residency Road\nBengaluru 560025',
        'Poppins',
        '#0B2545',
        'Inter',
        '#5C6F8A',
        '#0B2545',
      ),

      // ── RSVP ────────────────────────────────────────────────────────────
      rsvpSection(
        'ce01-rsvp',
        '#F3F6FA',
        'Register for the Summit',
        'Registration closes 15 August 2026',
        '#0B2545',
        'Poppins',
        '#0B2545',
        'Inter',
        '#5C6F8A',
      ),

      // ── FOOTER ──────────────────────────────────────────────────────────
      footerSection(
        'ce01-footer',
        '#0B2545',
        'See you at the Summit 🏆',
        '#LeadershipSummit2026',
        'Poppins',
        '#00B4D8',
        'Inter',
        '#5C6F8A',
      ),
    ],
    eventData: {
      hosts: [{ name: 'TechCorp India', role: 'Organiser' }],
      date: '2026-08-22',
      time: '09:00',
      timezone: 'Asia/Kolkata',
      venue: {
        name: 'ITC Gardenia',
        address: '1, Residency Road, Bengaluru 560025',
        lat: 12.974,
        lng: 77.6,
        mapUrl: 'https://maps.google.com/?q=ITC+Gardenia+Bengaluru',
      },
      schedule: [
        { id: 'ce01-sch1', title: 'Day 1 Opening Keynote', time: '9:00 AM' },
        { id: 'ce01-sch2', title: 'Panel: Future of AI', time: '11:00 AM' },
        { id: 'ce01-sch3', title: 'Day 2 Keynote', time: '9:30 AM' },
        { id: 'ce01-sch4', title: 'Closing & Awards', time: '4:30 PM' },
      ],
      rsvp: {
        enabled: true,
        deadline: '2026-08-15',
        fields: ['name', 'email', 'attending'],
      },
    },
    seo: {
      ogTitle: 'Annual Leadership Summit 2026',
      ogDescription:
        'Two days of insights from industry leaders — Annual Leadership Summit 2026 in Bengaluru, 22-23 August.',
    },
    privacy: {
      noIndex: false,
    },
  };
}
