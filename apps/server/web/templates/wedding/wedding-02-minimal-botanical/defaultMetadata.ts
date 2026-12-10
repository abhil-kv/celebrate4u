/**
 * wedding-02 "Minimal Botanical" — default metadata factory
 *
 * Section order:
 *   Hero (split 50/50) > Welcome note > Our Story (polaroids) > Details >
 *   Schedule > Venue > RSVP > Footer
 *
 * Layout coordinates: (x, y, w × h) = percentages of the section box.
 * Desktop first; mobile overrides on key elements.
 */

import type { InvitationMetadata } from '@lets-celebrate/shared';

const NOW = new Date().toISOString();
const EVENT_DATE = '2026-03-21';

export function createDefaultMetadata(draftId: string): InvitationMetadata {
  return {
    schemaVersion: 1,
    meta: {
      draftId,
      eventType: 'wedding',
      templateId: 'wedding-02',
      templateNo: 2,
      title: 'Priya & Rohan — Wedding Invitation',
      language: 'en',
      direction: 'ltr',
      createdAt: NOW,
      updatedAt: NOW,
    },
    theme: {
      palette: {
        primary: '#5F7A61',
        secondary: '#A8B8A0',
        accent: '#C97B63',
        background: '#FBF8F1',
        surface: '#FFFFFF',
        text: '#2B2F2A',
        mutedText: '#7A8277',
      },
      fonts: {
        heading: { family: 'Instrument Serif', weight: 400 },
        body: { family: 'Inter', weight: 400 },
        script: { family: 'Allura', weight: 400 },
      },
      baseFontScale: 1,
      radius: 0,
      backgroundPattern: { type: 'botanical', opacity: 0.12 },
    },
    sections: [
      // ── HERO (split 50/50) ──────────────────────────────────────────────
      {
        id: 'w02-hero',
        type: 'hero',
        visible: true,
        locked: true,
        layoutVariant: 'split-50-50',
        aspectRatio: 0.85,
        mobileAspectRatio: 1.4,
        background: { type: 'color', value: '#FBF8F1', overlayOpacity: 0 },
        elements: [
          // Left half: full-bleed portrait photo
          {
            id: 'w02-hero-photo',
            slot: 'hero.photo',
            kind: 'image',
            image: {
              assetId: 'sample-w02-couple',
              url: '/samples/wedding/couple-botanical.jpg',
              thumbUrl: '/samples/wedding/couple-botanical-thumb.jpg',
              naturalWidth: 800,
              naturalHeight: 1100,
              fit: 'cover',
              focalPoint: { x: 0.5, y: 0.3 },
              orientation: 'portrait',
              shape: 'rect',
              alt: 'Priya and Rohan',
            },
            layout: {
              x: 0,
              y: 0,
              w: 50,
              h: 100,
              z: 1,
              rotation: 0,
              breakpoints: { mobile: { x: 0, y: 0, w: 100, h: 60 } },
            },
            editable: { text: false, move: false, resize: true, delete: false },
            animation: { type: 'fadeIn', delay: 0, duration: 1000 },
          },

          // Right half: leaf decor top-right (locked decorative element)
          {
            id: 'w02-hero-leaf-tr',
            slot: 'hero.leaf-decor-tr',
            kind: 'icon',
            icon: { name: 'leaf' },
            style: { color: '#A8B8A0', opacity: 0.5 },
            layout: { x: 80, y: 4, w: 16, h: 18, z: 2, rotation: -30 },
            editable: { text: false, move: false, resize: false, delete: false },
            animation: { type: 'fadeIn', delay: 800, duration: 1200 },
          },

          // Right half: "We're getting married" small tag
          {
            id: 'w02-hero-tag',
            kind: 'text',
            text: { value: "We're getting married" },
            style: {
              fontFamily: 'Inter',
              fontSize: 11,
              fontWeight: 300,
              letterSpacing: 0.2,
              color: '#7A8277',
              textAlign: 'left',
              textTransform: 'uppercase',
            },
            layout: {
              x: 56,
              y: 28,
              w: 38,
              h: 4,
              z: 2,
              rotation: 0,
              breakpoints: { mobile: { x: 8, y: 66, w: 84, h: 4 } },
            },
            editable: { text: true, move: false, resize: false, delete: false },
            animation: { type: 'fadeIn', delay: 300, duration: 800 },
          },

          // Names — stacked, large
          {
            id: 'w02-hero-name1',
            kind: 'text',
            text: { value: 'PRIYA' },
            style: {
              fontFamily: 'Instrument Serif',
              fontSize: 52,
              fontWeight: 400,
              letterSpacing: 0.12,
              color: '#2B2F2A',
              textAlign: 'left',
            },
            layout: {
              x: 56,
              y: 34,
              w: 38,
              h: 11,
              z: 2,
              rotation: 0,
              breakpoints: { mobile: { x: 8, y: 72, w: 84, h: 11 } },
            },
            editable: { text: true, move: false, resize: false, delete: false },
            animation: { type: 'fadeIn', delay: 400, duration: 800 },
          },
          // Script "&"
          {
            id: 'w02-hero-and',
            kind: 'text',
            text: { value: '&' },
            style: {
              fontFamily: 'Allura',
              fontSize: 36,
              fontWeight: 400,
              color: '#C97B63',
              textAlign: 'left',
            },
            layout: {
              x: 56,
              y: 46,
              w: 12,
              h: 7,
              z: 2,
              rotation: 0,
              breakpoints: { mobile: { x: 8, y: 84, w: 12, h: 7 } },
            },
            editable: { text: false, move: false, resize: false, delete: false },
            animation: { type: 'fadeIn', delay: 450, duration: 800 },
          },
          {
            id: 'w02-hero-name2',
            kind: 'text',
            text: { value: 'ROHAN' },
            style: {
              fontFamily: 'Instrument Serif',
              fontSize: 52,
              fontWeight: 400,
              letterSpacing: 0.12,
              color: '#2B2F2A',
              textAlign: 'left',
            },
            layout: {
              x: 56,
              y: 53,
              w: 38,
              h: 11,
              z: 2,
              rotation: 0,
              breakpoints: { mobile: { x: 8, y: 91, w: 84, h: 11 } },
            },
            editable: { text: true, move: false, resize: false, delete: false },
            animation: { type: 'fadeIn', delay: 500, duration: 800 },
          },

          // Date
          {
            id: 'w02-hero-date',
            kind: 'text',
            text: { value: '21 March 2026', key: 'hero.date' },
            style: {
              fontFamily: 'Inter',
              fontSize: 14,
              fontWeight: 300,
              letterSpacing: 0.15,
              color: '#5F7A61',
              textAlign: 'left',
              textTransform: 'uppercase',
            },
            layout: {
              x: 56,
              y: 67,
              w: 38,
              h: 4,
              z: 2,
              rotation: 0,
              breakpoints: { mobile: { x: 8, y: 102, w: 84, h: 4 } },
            },
            editable: { text: true, move: false, resize: false, delete: false },
            animation: { type: 'fadeIn', delay: 550, duration: 800 },
          },

          // Venue line
          {
            id: 'w02-hero-venue',
            kind: 'text',
            text: { value: 'The Leela Palace, Bengaluru', key: 'hero.venueName' },
            style: {
              fontFamily: 'Inter',
              fontSize: 12,
              fontWeight: 400,
              color: '#7A8277',
              textAlign: 'left',
            },
            layout: {
              x: 56,
              y: 73,
              w: 38,
              h: 4,
              z: 2,
              rotation: 0,
              breakpoints: { mobile: { x: 8, y: 107, w: 84, h: 4 } },
            },
            editable: { text: true, move: false, resize: false, delete: false },
            animation: { type: 'fadeIn', delay: 600, duration: 800 },
          },

          // Leaf decor bottom-left of right half
          {
            id: 'w02-hero-leaf-bl',
            slot: 'hero.leaf-decor-bl',
            kind: 'icon',
            icon: { name: 'leaf' },
            style: { color: '#A8B8A0', opacity: 0.4 },
            layout: { x: 52, y: 82, w: 12, h: 15, z: 2, rotation: 140 },
            editable: { text: false, move: false, resize: false, delete: false },
            animation: { type: 'fadeIn', delay: 900, duration: 1200 },
          },
        ],
      },

      // ── WELCOME NOTE ───────────────────────────────────────────────────────
      {
        id: 'w02-welcome',
        type: 'hostMessage',
        visible: true,
        locked: false,
        layoutVariant: 'welcome-centred',
        aspectRatio: 0.45,
        background: { type: 'color', value: '#FFFFFF', overlayOpacity: 0 },
        elements: [
          {
            id: 'w02-welcome-decor-top',
            kind: 'divider',
            style: { color: '#A8B8A0', opacity: 0.5 },
            layout: { x: 35, y: 12, w: 30, h: 1, z: 1, rotation: 0 },
            editable: { text: false, move: false, resize: false, delete: false },
            animation: { type: 'none', delay: 0, duration: 0 },
          },
          {
            id: 'w02-welcome-text',
            kind: 'text',
            text: {
              value:
                "We can't wait to celebrate with you.\n\nPlease join us for our wedding and the festivities surrounding the most important day of our lives.",
            },
            style: {
              fontFamily: 'Inter',
              fontSize: 18,
              fontWeight: 300,
              color: '#2B2F2A',
              textAlign: 'center',
              lineHeight: 1.8,
            },
            layout: { x: 10, y: 22, w: 80, h: 56, z: 1, rotation: 0 },
            editable: { text: true, move: false, resize: false, delete: false },
            animation: { type: 'fadeIn', delay: 0, duration: 800 },
          },
          {
            id: 'w02-welcome-decor-bot',
            kind: 'divider',
            style: { color: '#A8B8A0', opacity: 0.5 },
            layout: { x: 35, y: 87, w: 30, h: 1, z: 1, rotation: 0 },
            editable: { text: false, move: false, resize: false, delete: false },
            animation: { type: 'none', delay: 0, duration: 0 },
          },
        ],
      },

      // ── OUR STORY (polaroids) ─────────────────────────────────────────────
      {
        id: 'w02-story',
        type: 'story',
        visible: true,
        locked: false,
        layoutVariant: 'polaroid-4',
        aspectRatio: 0.7,
        mobileAspectRatio: 2.2,
        background: { type: 'color', value: '#FBF8F1', overlayOpacity: 0 },
        elements: [
          {
            id: 'w02-story-title',
            kind: 'text',
            text: { value: 'Our Story' },
            style: {
              fontFamily: 'Allura',
              fontSize: 44,
              fontWeight: 400,
              color: '#5F7A61',
              textAlign: 'center',
            },
            layout: { x: 30, y: 2, w: 40, h: 10, z: 1, rotation: 0 },
            editable: { text: true, move: false, resize: false, delete: false },
            animation: { type: 'fadeIn', delay: 0, duration: 600 },
          },
          // 4 polaroids
          ...buildPolaroids(),
        ],
      },

      // ── DETAILS (three columns: Ceremony, Reception, Dress code) ─────────
      {
        id: 'w02-details',
        type: 'eventDetails',
        visible: true,
        locked: false,
        layoutVariant: 'three-columns',
        aspectRatio: 0.55,
        mobileAspectRatio: 1.3,
        background: { type: 'color', value: '#FFFFFF', overlayOpacity: 0 },
        elements: [
          {
            id: 'w02-details-title',
            kind: 'text',
            text: { value: 'THE DETAILS' },
            style: {
              fontFamily: 'Inter',
              fontSize: 13,
              fontWeight: 300,
              letterSpacing: 0.3,
              color: '#7A8277',
              textAlign: 'center',
              textTransform: 'uppercase',
            },
            layout: { x: 30, y: 5, w: 40, h: 6, z: 1, rotation: 0 },
            editable: { text: true, move: false, resize: false, delete: false },
            animation: { type: 'fadeIn', delay: 0, duration: 600 },
          },
          {
            id: 'w02-details-col1',
            kind: 'text',
            text: {
              value: 'CEREMONY\n\n21 March 2026\n10:00 AM\n\nThe Leela Palace\nBengaluru',
            },
            style: {
              fontFamily: 'Inter',
              fontSize: 14,
              fontWeight: 400,
              color: '#2B2F2A',
              textAlign: 'center',
              lineHeight: 1.8,
            },
            layout: {
              x: 2,
              y: 18,
              w: 30,
              h: 70,
              z: 1,
              rotation: 0,
              breakpoints: { mobile: { x: 5, y: 18, w: 90, h: 22 } },
            },
            editable: { text: true, move: false, resize: false, delete: false },
            animation: { type: 'fadeIn', delay: 100, duration: 600 },
          },
          {
            id: 'w02-details-col2',
            kind: 'text',
            text: {
              value:
                'RECEPTION\n\n21 March 2026\n7:00 PM\n\nThe Leela Palace\nGrand Ballroom',
            },
            style: {
              fontFamily: 'Inter',
              fontSize: 14,
              fontWeight: 400,
              color: '#2B2F2A',
              textAlign: 'center',
              lineHeight: 1.8,
            },
            layout: {
              x: 35,
              y: 18,
              w: 30,
              h: 70,
              z: 1,
              rotation: 0,
              breakpoints: { mobile: { x: 5, y: 42, w: 90, h: 22 } },
            },
            editable: { text: true, move: false, resize: false, delete: false },
            animation: { type: 'fadeIn', delay: 150, duration: 600 },
          },
          {
            id: 'w02-details-col3',
            kind: 'text',
            text: {
              value: 'DRESS CODE\n\nElegant &\nFormal\n\nSage, Ivory,\nor Terracotta',
            },
            style: {
              fontFamily: 'Inter',
              fontSize: 14,
              fontWeight: 400,
              color: '#2B2F2A',
              textAlign: 'center',
              lineHeight: 1.8,
            },
            layout: {
              x: 68,
              y: 18,
              w: 30,
              h: 70,
              z: 1,
              rotation: 0,
              breakpoints: { mobile: { x: 5, y: 66, w: 90, h: 22 } },
            },
            editable: { text: true, move: false, resize: false, delete: false },
            animation: { type: 'fadeIn', delay: 200, duration: 600 },
          },
          // Column dividers
          {
            id: 'w02-details-div1',
            kind: 'divider',
            style: { color: '#A8B8A0', opacity: 0.5 },
            layout: { x: 33, y: 18, w: 1, h: 70, z: 2, rotation: 0 },
            editable: { text: false, move: false, resize: false, delete: false },
            animation: { type: 'none', delay: 0, duration: 0 },
          },
          {
            id: 'w02-details-div2',
            kind: 'divider',
            style: { color: '#A8B8A0', opacity: 0.5 },
            layout: { x: 66, y: 18, w: 1, h: 70, z: 2, rotation: 0 },
            editable: { text: false, move: false, resize: false, delete: false },
            animation: { type: 'none', delay: 0, duration: 0 },
          },
        ],
      },

      // ── SCHEDULE ──────────────────────────────────────────────────────────
      {
        id: 'w02-schedule',
        type: 'schedule',
        visible: true,
        locked: false,
        layoutVariant: 'minimal-list',
        aspectRatio: 0.55,
        background: { type: 'color', value: '#FBF8F1', overlayOpacity: 0 },
        elements: [
          {
            id: 'w02-sched-title',
            kind: 'text',
            text: { value: 'SCHEDULE' },
            style: {
              fontFamily: 'Inter',
              fontSize: 13,
              fontWeight: 300,
              letterSpacing: 0.3,
              color: '#7A8277',
              textAlign: 'center',
              textTransform: 'uppercase',
            },
            layout: { x: 30, y: 6, w: 40, h: 6, z: 1, rotation: 0 },
            editable: { text: true, move: false, resize: false, delete: false },
            animation: { type: 'fadeIn', delay: 0, duration: 600 },
          },
          {
            id: 'w02-sched-items',
            kind: 'text',
            text: {
              value:
                '10:00 AM — Wedding Ceremony · The Leela Palace\n\n12:30 PM — Wedding Lunch · Garden Pavilion\n\n4:00 PM — Sangeet & Mehendi for guests\n\n7:00 PM — Reception · Grand Ballroom',
            },
            style: {
              fontFamily: 'Inter',
              fontSize: 15,
              fontWeight: 400,
              color: '#2B2F2A',
              textAlign: 'center',
              lineHeight: 2.0,
            },
            layout: { x: 10, y: 18, w: 80, h: 72, z: 1, rotation: 0 },
            editable: { text: true, move: false, resize: false, delete: false },
            animation: { type: 'fadeIn', delay: 100, duration: 800 },
          },
        ],
      },

      // ── VENUE ─────────────────────────────────────────────────────────────
      {
        id: 'w02-venue',
        type: 'venue',
        visible: true,
        locked: false,
        layoutVariant: 'photo-address',
        aspectRatio: 0.65,
        mobileAspectRatio: 1.0,
        background: { type: 'color', value: '#FFFFFF', overlayOpacity: 0 },
        elements: [
          {
            id: 'w02-venue-photo',
            slot: 'venue.photo',
            kind: 'image',
            image: {
              assetId: 'sample-w02-venue',
              url: '/samples/wedding/venue-botanical.jpg',
              thumbUrl: '/samples/wedding/venue-botanical-thumb.jpg',
              naturalWidth: 1200,
              naturalHeight: 600,
              fit: 'cover',
              focalPoint: { x: 0.5, y: 0.5 },
              orientation: 'landscape',
              shape: 'rect',
              alt: 'The Leela Palace, Bengaluru',
            },
            layout: {
              x: 5,
              y: 5,
              w: 90,
              h: 45,
              z: 1,
              rotation: 0,
              breakpoints: { mobile: { x: 0, y: 0, w: 100, h: 45 } },
            },
            editable: { text: false, move: false, resize: true, delete: false },
            animation: { type: 'fadeIn', delay: 0, duration: 800 },
          },
          {
            id: 'w02-venue-name',
            kind: 'text',
            text: { value: 'The Leela Palace' },
            style: {
              fontFamily: 'Instrument Serif',
              fontSize: 22,
              fontWeight: 400,
              letterSpacing: 0.1,
              color: '#2B2F2A',
              textAlign: 'center',
            },
            layout: { x: 20, y: 56, w: 60, h: 8, z: 1, rotation: 0 },
            editable: { text: true, move: false, resize: false, delete: false },
            animation: { type: 'fadeIn', delay: 100, duration: 600 },
          },
          {
            id: 'w02-venue-addr',
            kind: 'text',
            text: { value: '23, Old Airport Road, Bengaluru, Karnataka 560008' },
            style: {
              fontFamily: 'Inter',
              fontSize: 13,
              fontWeight: 400,
              color: '#7A8277',
              textAlign: 'center',
            },
            layout: { x: 15, y: 66, w: 70, h: 8, z: 1, rotation: 0 },
            editable: { text: true, move: false, resize: false, delete: false },
            animation: { type: 'fadeIn', delay: 150, duration: 600 },
          },
          {
            id: 'w02-venue-map-btn',
            kind: 'button',
            button: { label: 'Get Directions', action: 'map' },
            style: { color: '#5F7A61' },
            layout: { x: 35, y: 80, w: 30, h: 8, z: 1, rotation: 0 },
            editable: { text: true, move: false, resize: false, delete: false },
            animation: { type: 'fadeIn', delay: 200, duration: 600 },
          },
        ],
      },

      // ── RSVP ─────────────────────────────────────────────────────────────
      {
        id: 'w02-rsvp',
        type: 'rsvp',
        visible: true,
        locked: false,
        layoutVariant: 'centred-form',
        aspectRatio: 0.45,
        background: { type: 'color', value: '#FBF8F1', overlayOpacity: 0 },
        elements: [
          {
            id: 'w02-rsvp-leaf',
            kind: 'icon',
            icon: { name: 'leaf' },
            style: { color: '#A8B8A0', opacity: 0.35 },
            layout: { x: 44, y: 4, w: 12, h: 12, z: 1, rotation: 0 },
            editable: { text: false, move: false, resize: false, delete: false },
            animation: { type: 'fadeIn', delay: 0, duration: 600 },
          },
          {
            id: 'w02-rsvp-title',
            kind: 'text',
            text: { value: 'RSVP' },
            style: {
              fontFamily: 'Inter',
              fontSize: 13,
              fontWeight: 300,
              letterSpacing: 0.3,
              color: '#7A8277',
              textAlign: 'center',
              textTransform: 'uppercase',
            },
            layout: { x: 40, y: 20, w: 20, h: 6, z: 1, rotation: 0 },
            editable: { text: true, move: false, resize: false, delete: false },
            animation: { type: 'fadeIn', delay: 0, duration: 600 },
          },
          {
            id: 'w02-rsvp-msg',
            kind: 'text',
            text: { value: 'Kindly reply by 7 March 2026' },
            style: {
              fontFamily: 'Inter',
              fontSize: 16,
              fontWeight: 300,
              color: '#2B2F2A',
              textAlign: 'center',
            },
            layout: { x: 20, y: 34, w: 60, h: 8, z: 1, rotation: 0 },
            editable: { text: true, move: false, resize: false, delete: false },
            animation: { type: 'fadeIn', delay: 100, duration: 600 },
          },
          {
            id: 'w02-rsvp-btn',
            kind: 'button',
            button: { label: 'Respond Now', action: 'rsvp' },
            style: { color: '#5F7A61' },
            layout: { x: 35, y: 55, w: 30, h: 10, z: 1, rotation: 0 },
            editable: { text: true, move: false, resize: false, delete: false },
            animation: { type: 'fadeIn', delay: 200, duration: 600 },
          },
        ],
      },

      // ── FOOTER ────────────────────────────────────────────────────────────
      {
        id: 'w02-footer',
        type: 'footer',
        visible: true,
        locked: true,
        layoutVariant: 'botanical-footer',
        aspectRatio: 0.28,
        background: { type: 'color', value: '#FFFFFF', overlayOpacity: 0 },
        elements: [
          {
            id: 'w02-footer-divider',
            kind: 'divider',
            style: { color: '#A8B8A0', opacity: 0.4 },
            layout: { x: 10, y: 10, w: 80, h: 1, z: 1, rotation: 0 },
            editable: { text: false, move: false, resize: false, delete: false },
            animation: { type: 'none', delay: 0, duration: 0 },
          },
          {
            id: 'w02-footer-names',
            kind: 'text',
            text: { value: 'Priya & Rohan' },
            style: {
              fontFamily: 'Allura',
              fontSize: 38,
              fontWeight: 400,
              color: '#5F7A61',
              textAlign: 'center',
            },
            layout: { x: 25, y: 22, w: 50, h: 18, z: 1, rotation: 0 },
            editable: { text: true, move: false, resize: false, delete: false },
            animation: { type: 'fadeIn', delay: 0, duration: 600 },
          },
          {
            id: 'w02-footer-hashtag',
            kind: 'text',
            text: { value: '#PriyaAndRohan2026' },
            style: {
              fontFamily: 'Inter',
              fontSize: 12,
              fontWeight: 400,
              letterSpacing: 0.1,
              color: '#7A8277',
              textAlign: 'center',
            },
            layout: { x: 30, y: 52, w: 40, h: 7, z: 1, rotation: 0 },
            editable: { text: true, move: false, resize: false, delete: false },
            animation: { type: 'fadeIn', delay: 100, duration: 600 },
          },
          {
            id: 'w02-footer-watermark',
            slot: 'footer.watermark',
            kind: 'text',
            text: { value: "Made with Let's Celebrate" },
            style: {
              fontFamily: 'Inter',
              fontSize: 10,
              color: '#7A8277',
              textAlign: 'center',
              opacity: 0.5,
            },
            layout: { x: 30, y: 78, w: 40, h: 6, z: 1, rotation: 0 },
            editable: { text: false, move: false, resize: false, delete: false },
            animation: { type: 'none', delay: 0, duration: 0 },
          },
        ],
      },
    ],
    eventData: {
      hosts: [
        { name: 'Priya Menon', role: 'Bride' },
        { name: 'Rohan Nair', role: 'Groom' },
      ],
      date: EVENT_DATE,
      time: '10:00',
      timezone: 'Asia/Kolkata',
      venue: {
        name: 'The Leela Palace',
        address: '23, Old Airport Road, Bengaluru, Karnataka 560008',
        lat: 12.9591,
        lng: 77.6495,
        mapUrl: 'https://maps.google.com/?q=The+Leela+Palace+Bengaluru',
      },
      schedule: [
        {
          id: 'w02-sch-ceremony',
          title: 'Wedding Ceremony',
          time: '10:00 AM',
          location: 'The Leela Palace',
        },
        {
          id: 'w02-sch-lunch',
          title: 'Wedding Lunch',
          time: '12:30 PM',
          location: 'Garden Pavilion',
        },
        {
          id: 'w02-sch-sangeet',
          title: 'Sangeet & Mehendi',
          time: '4:00 PM',
          location: 'Poolside',
        },
        {
          id: 'w02-sch-reception',
          title: 'Reception',
          time: '7:00 PM',
          location: 'Grand Ballroom',
        },
      ],
      rsvp: {
        enabled: true,
        deadline: '2026-03-07',
        fields: ['name', 'attending', 'guests', 'message'],
      },
    },
    seo: {
      ogTitle: 'Priya & Rohan — Wedding Invitation',
      ogDescription:
        'Join us for the wedding of Priya Menon and Rohan Nair on 21 March 2026 at The Leela Palace, Bengaluru.',
    },
    privacy: {
      noIndex: false,
    },
  };
}

// ── helpers ─────────────────────────────────────────────────────────────────

interface PolaroidConfig {
  id: string;
  slot: string;
  imgSrc: string;
  caption: string;
  x: number;
  y: number;
  w: number;
  h: number;
  rotation: number;
  mobileX: number;
  mobileY: number;
}

function buildPolaroids() {
  const configs: PolaroidConfig[] = [
    {
      id: 'w02-story-p1',
      slot: 'story.1',
      imgSrc: '/samples/wedding/story-1.jpg',
      caption: 'First met',
      x: 3,
      y: 14,
      w: 21,
      h: 70,
      rotation: -4,
      mobileX: 5,
      mobileY: 14,
    },
    {
      id: 'w02-story-p2',
      slot: 'story.2',
      imgSrc: '/samples/wedding/story-2.jpg',
      caption: 'First trip',
      x: 26,
      y: 14,
      w: 21,
      h: 70,
      rotation: 2,
      mobileX: 55,
      mobileY: 14,
    },
    {
      id: 'w02-story-p3',
      slot: 'story.3',
      imgSrc: '/samples/wedding/story-3.jpg',
      caption: 'The proposal',
      x: 52,
      y: 14,
      w: 21,
      h: 70,
      rotation: -3,
      mobileX: 5,
      mobileY: 57,
    },
    {
      id: 'w02-story-p4',
      slot: 'story.4',
      imgSrc: '/samples/wedding/story-4.jpg',
      caption: 'Forever',
      x: 76,
      y: 14,
      w: 21,
      h: 70,
      rotation: 5,
      mobileX: 55,
      mobileY: 57,
    },
  ];

  return configs.flatMap((cfg, i) => [
    {
      id: cfg.id,
      slot: cfg.slot,
      kind: 'image' as const,
      image: {
        assetId: `sample-w02-story-${i + 1}`,
        url: cfg.imgSrc,
        thumbUrl: cfg.imgSrc.replace('.jpg', '-thumb.jpg'),
        naturalWidth: 600,
        naturalHeight: 800,
        fit: 'cover' as const,
        focalPoint: { x: 0.5, y: 0.35 },
        orientation: 'portrait' as const,
        shape: 'rect' as const,
        alt: cfg.caption,
      },
      layout: {
        x: cfg.x,
        y: cfg.y,
        w: cfg.w,
        h: cfg.h * 0.85,
        z: 1,
        rotation: cfg.rotation,
        breakpoints: {
          mobile: { x: cfg.mobileX, y: cfg.mobileY, w: 40, h: 36, rotation: 0 },
        },
      },
      editable: { text: false, move: false, resize: true, delete: false },
      animation: { type: 'fadeIn' as const, delay: i * 100, duration: 600 },
    },
    {
      id: `${cfg.id}-caption`,
      kind: 'text' as const,
      text: { value: cfg.caption },
      style: {
        fontFamily: 'Inter',
        fontSize: 12 as number,
        fontWeight: 400 as number,
        color: '#7A8277',
        textAlign: 'center' as const,
        fontStyle: 'italic' as const,
      },
      layout: {
        x: cfg.x,
        y: cfg.y + cfg.h * 0.86,
        w: cfg.w,
        h: 8,
        z: 1,
        rotation: cfg.rotation,
        breakpoints: {
          mobile: { x: cfg.mobileX, y: cfg.mobileY + 37, w: 40, h: 8, rotation: 0 },
        },
      },
      editable: { text: true, move: false, resize: false, delete: false },
      animation: { type: 'fadeIn' as const, delay: i * 100 + 50, duration: 600 },
    },
  ]);
}
