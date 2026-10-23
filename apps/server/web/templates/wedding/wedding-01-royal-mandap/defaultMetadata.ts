/**
 * wedding-01 "Royal Mandap" — default metadata factory
 *
 * Section order:
 *   Hero > Blessings (hostMessage) > Couple > Event Timeline (schedule) >
 *   Countdown > Gallery > Venue > Family > RSVP > Footer
 *
 * Layout coordinates: (x, y, w × h) = percentages of the section box.
 * Desktop first; mobile overrides on key elements.
 */

import type { InvitationMetadata } from '@lets-celebrate/shared';

const NOW = new Date().toISOString();
/** Future placeholder date — about 6 months from a fixed reference. */
const EVENT_DATE = '2026-02-14';

export function createDefaultMetadata(draftId: string): InvitationMetadata {
  return {
    schemaVersion: 1,
    meta: {
      draftId,
      eventType: 'wedding',
      templateId: 'wedding-01',
      templateNo: 1,
      title: 'Aarav & Meera — Wedding Invitation',
      language: 'en',
      direction: 'ltr',
      createdAt: NOW,
      updatedAt: NOW,
    },
    theme: {
      palette: {
        primary: '#6B0F1A',
        secondary: '#C9A227',
        accent: '#F4E2B8',
        background: '#3B0910',
        surface: '#4E0E17',
        text: '#FBEFD0',
        mutedText: '#D9C089',
      },
      fonts: {
        heading: { family: 'Cinzel', weight: 600 },
        body: { family: 'Cormorant Garamond', weight: 500 },
        script: { family: 'Great Vibes', weight: 400 },
      },
      baseFontScale: 1,
      radius: 0,
      backgroundPattern: { type: 'none', opacity: 0 },
    },
    sections: [
      // ── HERO ────────────────────────────────────────────────────────────────
      {
        id: 'w01-hero',
        type: 'hero',
        visible: true,
        locked: true,
        layoutVariant: 'centred-arch',
        aspectRatio: 1.0, // square-ish, full viewport via min-height CSS
        mobileAspectRatio: 1.2,
        background: { type: 'color', value: '#3B0910', overlayOpacity: 0 },
        elements: [
          // Motif (Om icon) — top centre
          {
            id: 'w01-hero-motif',
            slot: 'hero.motif',
            kind: 'icon',
            icon: { name: 'om' },
            style: { color: '#C9A227', opacity: 0.9 },
            layout: { x: 42, y: 4, w: 16, h: 12, z: 2, rotation: 0 },
            editable: { text: false, move: false, resize: false, delete: false },
            animation: { type: 'fadeIn', delay: 200, duration: 800 },
          },
          // "Together with their families" — small caps above photo
          {
            id: 'w01-hero-subtitle',
            slot: 'hero.subtitle',
            kind: 'text',
            text: { value: 'Together with their families', key: 'hero.subtitle' },
            style: {
              fontFamily: 'Cinzel',
              fontSize: 11,
              fontWeight: 400,
              letterSpacing: 0.2,
              color: '#D9C089',
              textAlign: 'center',
              textTransform: 'uppercase',
            },
            layout: {
              x: 25,
              y: 15,
              w: 50,
              h: 4,
              z: 2,
              rotation: 0,
              breakpoints: { mobile: { x: 15, y: 16, w: 70, h: 4 } },
            },
            editable: { text: true, move: false, resize: false, delete: false },
            animation: { type: 'fadeIn', delay: 400, duration: 800 },
          },
          // Couple arch photo — centred
          {
            id: 'w01-hero-couple',
            slot: 'hero.couple',
            kind: 'image',
            image: {
              assetId: 'sample-wedding-couple',
              url: '/samples/wedding/couple-portrait.jpg',
              thumbUrl: '/samples/wedding/couple-portrait-thumb.jpg',
              naturalWidth: 800,
              naturalHeight: 1100,
              fit: 'cover',
              focalPoint: { x: 0.5, y: 0.35 },
              orientation: 'portrait',
              shape: 'arch',
              alt: 'Aarav and Meera',
            },
            layout: {
              x: 30,
              y: 20,
              w: 40,
              h: 48,
              z: 1,
              rotation: 0,
              breakpoints: { mobile: { x: 15, y: 18, w: 70, h: 44 } },
            },
            editable: { text: false, move: false, resize: true, delete: false },
            animation: { type: 'fadeIn', delay: 300, duration: 1000 },
          },
          // Names in script font
          {
            id: 'w01-hero-names',
            slot: 'hero.names',
            kind: 'text',
            text: { value: 'Aarav weds Meera', key: 'hero.names' },
            style: {
              fontFamily: 'Great Vibes',
              fontSize: 48,
              fontWeight: 400,
              color: '#F4E2B8',
              textAlign: 'center',
            },
            layout: {
              x: 10,
              y: 70,
              w: 80,
              h: 10,
              z: 2,
              rotation: 0,
              breakpoints: { mobile: { x: 5, y: 64, w: 90, h: 10 } },
            },
            editable: { text: true, move: false, resize: false, delete: false },
            animation: { type: 'fadeIn', delay: 500, duration: 800 },
          },
          // Date + City
          {
            id: 'w01-hero-date',
            slot: 'hero.date',
            kind: 'text',
            text: { value: '14 February 2026 · Mumbai', key: 'hero.date' },
            style: {
              fontFamily: 'Cormorant Garamond',
              fontSize: 16,
              fontWeight: 500,
              letterSpacing: 0.12,
              color: '#D9C089',
              textAlign: 'center',
            },
            layout: {
              x: 20,
              y: 83,
              w: 60,
              h: 6,
              z: 2,
              rotation: 0,
              breakpoints: { mobile: { x: 10, y: 76, w: 80, h: 5 } },
            },
            editable: { text: true, move: false, resize: false, delete: false },
            animation: { type: 'fadeIn', delay: 600, duration: 800 },
          },
          // Save the Date button
          {
            id: 'w01-hero-cta',
            slot: 'hero.cta',
            kind: 'button',
            button: { label: 'Save the Date', action: 'calendar' },
            style: { color: '#6B0F1A' },
            layout: {
              x: 38,
              y: 91,
              w: 24,
              h: 5,
              z: 2,
              rotation: 0,
              breakpoints: { mobile: { x: 25, y: 83, w: 50, h: 5 } },
            },
            editable: { text: true, move: false, resize: false, delete: false },
            animation: { type: 'fadeIn', delay: 700, duration: 800 },
          },
        ],
      },

      // ── BLESSINGS (hostMessage) ────────────────────────────────────────────
      {
        id: 'w01-blessings',
        type: 'hostMessage',
        visible: true,
        locked: false,
        layoutVariant: 'shloka-centred',
        aspectRatio: 0.5,
        background: { type: 'color', value: '#4E0E17', overlayOpacity: 0 },
        elements: [
          {
            id: 'w01-blessings-shloka',
            slot: 'blessings.shloka',
            kind: 'text',
            text: {
              value:
                'ॐ नमः शिवाय\nWith the blessings of our elders and the love of our families, we invite you to celebrate our wedding.',
            },
            style: {
              fontFamily: 'Cormorant Garamond',
              fontSize: 20,
              fontWeight: 500,
              fontStyle: 'italic',
              color: '#FBEFD0',
              textAlign: 'center',
              lineHeight: 1.7,
            },
            layout: { x: 10, y: 15, w: 80, h: 60, z: 1, rotation: 0 },
            editable: { text: true, move: false, resize: false, delete: false },
            animation: { type: 'fadeIn', delay: 0, duration: 800 },
          },
        ],
      },

      // ── COUPLE ────────────────────────────────────────────────────────────
      {
        id: 'w01-couple',
        type: 'couple',
        visible: true,
        locked: false,
        layoutVariant: 'side-by-side-circle',
        aspectRatio: 0.65,
        mobileAspectRatio: 0.9,
        background: { type: 'color', value: '#3B0910', overlayOpacity: 0 },
        elements: [
          {
            id: 'w01-couple-groom-photo',
            slot: 'couple.groom',
            kind: 'image',
            image: {
              assetId: 'sample-wedding-groom',
              url: '/samples/wedding/groom-portrait.jpg',
              thumbUrl: '/samples/wedding/groom-portrait-thumb.jpg',
              naturalWidth: 600,
              naturalHeight: 800,
              fit: 'cover',
              focalPoint: { x: 0.5, y: 0.25 },
              orientation: 'portrait',
              shape: 'circle',
              alt: 'Aarav — Groom',
            },
            layout: {
              x: 10,
              y: 10,
              w: 30,
              h: 50,
              z: 1,
              rotation: 0,
              breakpoints: { mobile: { x: 5, y: 5, w: 40, h: 40 } },
            },
            editable: { text: false, move: false, resize: true, delete: false },
            animation: { type: 'fadeIn', delay: 0, duration: 800 },
          },
          {
            id: 'w01-couple-groom-name',
            kind: 'text',
            text: { value: 'Aarav Sharma' },
            style: {
              fontFamily: 'Cinzel',
              fontSize: 20,
              fontWeight: 600,
              color: '#C9A227',
              textAlign: 'center',
            },
            layout: {
              x: 10,
              y: 63,
              w: 30,
              h: 8,
              z: 1,
              rotation: 0,
              breakpoints: { mobile: { x: 5, y: 47, w: 40, h: 6 } },
            },
            editable: { text: true, move: false, resize: false, delete: false },
            animation: { type: 'fadeIn', delay: 100, duration: 800 },
          },
          {
            id: 'w01-couple-bride-photo',
            slot: 'couple.bride',
            kind: 'image',
            image: {
              assetId: 'sample-wedding-bride',
              url: '/samples/wedding/bride-portrait.jpg',
              thumbUrl: '/samples/wedding/bride-portrait-thumb.jpg',
              naturalWidth: 600,
              naturalHeight: 800,
              fit: 'cover',
              focalPoint: { x: 0.5, y: 0.2 },
              orientation: 'portrait',
              shape: 'circle',
              alt: 'Meera — Bride',
            },
            layout: {
              x: 60,
              y: 10,
              w: 30,
              h: 50,
              z: 1,
              rotation: 0,
              breakpoints: { mobile: { x: 55, y: 5, w: 40, h: 40 } },
            },
            editable: { text: false, move: false, resize: true, delete: false },
            animation: { type: 'fadeIn', delay: 0, duration: 800 },
          },
          {
            id: 'w01-couple-bride-name',
            kind: 'text',
            text: { value: 'Meera Patel' },
            style: {
              fontFamily: 'Cinzel',
              fontSize: 20,
              fontWeight: 600,
              color: '#C9A227',
              textAlign: 'center',
            },
            layout: {
              x: 60,
              y: 63,
              w: 30,
              h: 8,
              z: 1,
              rotation: 0,
              breakpoints: { mobile: { x: 55, y: 47, w: 40, h: 6 } },
            },
            editable: { text: true, move: false, resize: false, delete: false },
            animation: { type: 'fadeIn', delay: 100, duration: 800 },
          },
          // Ampersand "&" in the middle
          {
            id: 'w01-couple-and',
            kind: 'text',
            text: { value: '&' },
            style: {
              fontFamily: 'Great Vibes',
              fontSize: 60,
              fontWeight: 400,
              color: '#F4E2B8',
              textAlign: 'center',
            },
            layout: { x: 40, y: 20, w: 20, h: 30, z: 2, rotation: 0 },
            editable: { text: false, move: false, resize: false, delete: false },
            animation: { type: 'fadeIn', delay: 200, duration: 800 },
          },
        ],
      },

      // ── EVENT TIMELINE (schedule) ──────────────────────────────────────────
      {
        id: 'w01-timeline',
        type: 'schedule',
        visible: true,
        locked: false,
        layoutVariant: 'vertical-timeline',
        aspectRatio: 1.4,
        mobileAspectRatio: 2.0,
        background: { type: 'color', value: '#4E0E17', overlayOpacity: 0 },
        elements: [
          {
            id: 'w01-timeline-title',
            kind: 'text',
            text: { value: 'Wedding Celebrations' },
            style: {
              fontFamily: 'Cinzel',
              fontSize: 28,
              fontWeight: 600,
              color: '#C9A227',
              textAlign: 'center',
              letterSpacing: 0.1,
            },
            layout: { x: 15, y: 3, w: 70, h: 8, z: 1, rotation: 0 },
            editable: { text: true, move: false, resize: false, delete: false },
            animation: { type: 'fadeIn', delay: 0, duration: 800 },
          },
          {
            id: 'w01-timeline-mehendi',
            kind: 'text',
            text: {
              value:
                '🌿 Mehendi\n12 Feb · 4:00 PM\nKhajrana Garden, Indore\nDress: Earthy tones',
            },
            style: {
              fontFamily: 'Cormorant Garamond',
              fontSize: 16,
              fontWeight: 500,
              color: '#FBEFD0',
              textAlign: 'left',
              lineHeight: 1.6,
            },
            layout: { x: 25, y: 14, w: 65, h: 14, z: 1, rotation: 0 },
            editable: { text: true, move: false, resize: false, delete: false },
            animation: { type: 'fadeIn', delay: 100, duration: 600 },
          },
          {
            id: 'w01-timeline-haldi',
            kind: 'text',
            text: {
              value:
                '✨ Haldi\n13 Feb · 10:00 AM\nShastri Nagar, Indore\nDress: Yellow / Mustard',
            },
            style: {
              fontFamily: 'Cormorant Garamond',
              fontSize: 16,
              fontWeight: 500,
              color: '#FBEFD0',
              textAlign: 'left',
              lineHeight: 1.6,
            },
            layout: { x: 25, y: 30, w: 65, h: 14, z: 1, rotation: 0 },
            editable: { text: true, move: false, resize: false, delete: false },
            animation: { type: 'fadeIn', delay: 150, duration: 600 },
          },
          {
            id: 'w01-timeline-sangeet',
            kind: 'text',
            text: {
              value: '🎶 Sangeet\n13 Feb · 7:00 PM\nHotel Sayaji, Indore\nDress: Festive',
            },
            style: {
              fontFamily: 'Cormorant Garamond',
              fontSize: 16,
              fontWeight: 500,
              color: '#FBEFD0',
              textAlign: 'left',
              lineHeight: 1.6,
            },
            layout: { x: 25, y: 46, w: 65, h: 14, z: 1, rotation: 0 },
            editable: { text: true, move: false, resize: false, delete: false },
            animation: { type: 'fadeIn', delay: 200, duration: 600 },
          },
          {
            id: 'w01-timeline-wedding',
            kind: 'text',
            text: {
              value:
                '💍 Wedding\n14 Feb · 9:00 AM\nMandap, Hotel Sayaji\nDress: Traditional / Formal',
            },
            style: {
              fontFamily: 'Cormorant Garamond',
              fontSize: 16,
              fontWeight: 500,
              color: '#FBEFD0',
              textAlign: 'left',
              lineHeight: 1.6,
            },
            layout: { x: 25, y: 62, w: 65, h: 14, z: 1, rotation: 0 },
            editable: { text: true, move: false, resize: false, delete: false },
            animation: { type: 'fadeIn', delay: 250, duration: 600 },
          },
          {
            id: 'w01-timeline-reception',
            kind: 'text',
            text: {
              value:
                '🥂 Reception\n14 Feb · 7:30 PM\nGrand Ballroom, Hotel Sayaji\nDress: Formal / Cocktail',
            },
            style: {
              fontFamily: 'Cormorant Garamond',
              fontSize: 16,
              fontWeight: 500,
              color: '#FBEFD0',
              textAlign: 'left',
              lineHeight: 1.6,
            },
            layout: { x: 25, y: 78, w: 65, h: 16, z: 1, rotation: 0 },
            editable: { text: true, move: false, resize: false, delete: false },
            animation: { type: 'fadeIn', delay: 300, duration: 600 },
          },
        ],
      },

      // ── COUNTDOWN ─────────────────────────────────────────────────────────
      {
        id: 'w01-countdown',
        type: 'countdown',
        visible: true,
        locked: false,
        layoutVariant: 'four-blocks',
        aspectRatio: 0.3,
        background: { type: 'color', value: '#3B0910', overlayOpacity: 0 },
        elements: [
          {
            id: 'w01-countdown-label',
            kind: 'text',
            text: { value: 'Counting down to the big day' },
            style: {
              fontFamily: 'Cormorant Garamond',
              fontSize: 18,
              fontStyle: 'italic',
              color: '#D9C089',
              textAlign: 'center',
            },
            layout: { x: 20, y: 5, w: 60, h: 15, z: 1, rotation: 0 },
            editable: { text: true, move: false, resize: false, delete: false },
            animation: { type: 'fadeIn', delay: 0, duration: 600 },
          },
          {
            id: 'w01-countdown-timer',
            kind: 'countdown',
            style: { color: '#F4E2B8', fontSize: 32 },
            layout: { x: 10, y: 30, w: 80, h: 55, z: 1, rotation: 0 },
            editable: { text: false, move: false, resize: false, delete: false },
            animation: { type: 'none', delay: 0, duration: 0 },
          },
        ],
      },

      // ── GALLERY ───────────────────────────────────────────────────────────
      {
        id: 'w01-gallery',
        type: 'gallery',
        visible: true,
        locked: false,
        layoutVariant: 'grid-rounded-gold',
        aspectRatio: 0.85,
        mobileAspectRatio: 1.6,
        background: { type: 'color', value: '#4E0E17', overlayOpacity: 0 },
        elements: [
          {
            id: 'w01-gallery-title',
            kind: 'text',
            text: { value: 'Our Moments' },
            style: {
              fontFamily: 'Great Vibes',
              fontSize: 40,
              color: '#C9A227',
              textAlign: 'center',
            },
            layout: { x: 25, y: 2, w: 50, h: 9, z: 1, rotation: 0 },
            editable: { text: true, move: false, resize: false, delete: false },
            animation: { type: 'fadeIn', delay: 0, duration: 600 },
          },
          ...buildGalleryImages(6),
        ],
      },

      // ── VENUE ─────────────────────────────────────────────────────────────
      {
        id: 'w01-venue',
        type: 'venue',
        visible: true,
        locked: false,
        layoutVariant: 'address-map-button',
        aspectRatio: 0.5,
        background: { type: 'color', value: '#3B0910', overlayOpacity: 0 },
        elements: [
          {
            id: 'w01-venue-title',
            kind: 'text',
            text: { value: 'Venue' },
            style: {
              fontFamily: 'Cinzel',
              fontSize: 24,
              fontWeight: 600,
              color: '#C9A227',
              textAlign: 'center',
              letterSpacing: 0.12,
            },
            layout: { x: 30, y: 5, w: 40, h: 10, z: 1, rotation: 0 },
            editable: { text: true, move: false, resize: false, delete: false },
            animation: { type: 'fadeIn', delay: 0, duration: 600 },
          },
          {
            id: 'w01-venue-name',
            kind: 'text',
            text: { value: 'Hotel Sayaji' },
            style: {
              fontFamily: 'Cormorant Garamond',
              fontSize: 22,
              fontWeight: 600,
              color: '#FBEFD0',
              textAlign: 'center',
            },
            layout: { x: 15, y: 22, w: 70, h: 8, z: 1, rotation: 0 },
            editable: { text: true, move: false, resize: false, delete: false },
            animation: { type: 'fadeIn', delay: 100, duration: 600 },
          },
          {
            id: 'w01-venue-address',
            kind: 'text',
            text: {
              value: 'Near Annapurna Road, Indore,\nMadhya Pradesh 452009',
            },
            style: {
              fontFamily: 'Cormorant Garamond',
              fontSize: 16,
              color: '#D9C089',
              textAlign: 'center',
              lineHeight: 1.6,
            },
            layout: { x: 20, y: 32, w: 60, h: 14, z: 1, rotation: 0 },
            editable: { text: true, move: false, resize: false, delete: false },
            animation: { type: 'fadeIn', delay: 150, duration: 600 },
          },
          {
            id: 'w01-venue-map-btn',
            kind: 'button',
            button: {
              label: 'Open in Maps',
              action: 'map',
            },
            style: { color: '#6B0F1A' },
            layout: { x: 35, y: 52, w: 30, h: 8, z: 1, rotation: 0 },
            editable: { text: true, move: false, resize: false, delete: false },
            animation: { type: 'fadeIn', delay: 200, duration: 600 },
          },
          {
            id: 'w01-venue-divider',
            kind: 'divider',
            style: { color: '#C9A227', opacity: 0.4 },
            layout: { x: 10, y: 15, w: 80, h: 1, z: 1, rotation: 0 },
            editable: { text: false, move: false, resize: false, delete: false },
            animation: { type: 'none', delay: 0, duration: 0 },
          },
        ],
      },

      // ── FAMILY LIST ───────────────────────────────────────────────────────
      {
        id: 'w01-family',
        type: 'familyList',
        visible: true,
        locked: false,
        layoutVariant: 'two-column',
        aspectRatio: 0.7,
        mobileAspectRatio: 1.1,
        background: { type: 'color', value: '#4E0E17', overlayOpacity: 0 },
        elements: [
          {
            id: 'w01-family-title',
            kind: 'text',
            text: { value: 'With Blessings of Our Families' },
            style: {
              fontFamily: 'Cinzel',
              fontSize: 20,
              fontWeight: 600,
              color: '#C9A227',
              textAlign: 'center',
            },
            layout: { x: 10, y: 3, w: 80, h: 9, z: 1, rotation: 0 },
            editable: { text: true, move: false, resize: false, delete: false },
            animation: { type: 'fadeIn', delay: 0, duration: 600 },
          },
          {
            id: 'w01-family-groom-side',
            kind: 'text',
            text: {
              value:
                "Groom's Family\n\nRajesh & Sunita Sharma\n(Parents of Aarav)\n\nKiran & Pradeep Sharma\n(Uncle & Aunt)",
            },
            style: {
              fontFamily: 'Cormorant Garamond',
              fontSize: 16,
              color: '#FBEFD0',
              textAlign: 'center',
              lineHeight: 1.8,
            },
            layout: {
              x: 5,
              y: 17,
              w: 43,
              h: 75,
              z: 1,
              rotation: 0,
              breakpoints: { mobile: { x: 5, y: 17, w: 90, h: 35 } },
            },
            editable: { text: true, move: false, resize: false, delete: false },
            animation: { type: 'fadeIn', delay: 100, duration: 600 },
          },
          {
            id: 'w01-family-bride-side',
            kind: 'text',
            text: {
              value:
                "Bride's Family\n\nVijay & Lakshmi Patel\n(Parents of Meera)\n\nSuresh & Rekha Patel\n(Uncle & Aunt)",
            },
            style: {
              fontFamily: 'Cormorant Garamond',
              fontSize: 16,
              color: '#FBEFD0',
              textAlign: 'center',
              lineHeight: 1.8,
            },
            layout: {
              x: 52,
              y: 17,
              w: 43,
              h: 75,
              z: 1,
              rotation: 0,
              breakpoints: { mobile: { x: 5, y: 54, w: 90, h: 35 } },
            },
            editable: { text: true, move: false, resize: false, delete: false },
            animation: { type: 'fadeIn', delay: 150, duration: 600 },
          },
          {
            id: 'w01-family-divider',
            kind: 'divider',
            style: { color: '#C9A227', opacity: 0.3 },
            layout: { x: 48, y: 17, w: 1, h: 75, z: 1, rotation: 0 },
            editable: { text: false, move: false, resize: false, delete: false },
            animation: { type: 'none', delay: 0, duration: 0 },
          },
        ],
      },

      // ── RSVP ─────────────────────────────────────────────────────────────
      {
        id: 'w01-rsvp',
        type: 'rsvp',
        visible: true,
        locked: false,
        layoutVariant: 'centred-form',
        aspectRatio: 0.45,
        background: { type: 'color', value: '#3B0910', overlayOpacity: 0 },
        elements: [
          {
            id: 'w01-rsvp-title',
            kind: 'text',
            text: { value: 'Will you be joining us?' },
            style: {
              fontFamily: 'Great Vibes',
              fontSize: 42,
              color: '#C9A227',
              textAlign: 'center',
            },
            layout: { x: 15, y: 8, w: 70, h: 14, z: 1, rotation: 0 },
            editable: { text: true, move: false, resize: false, delete: false },
            animation: { type: 'fadeIn', delay: 0, duration: 600 },
          },
          {
            id: 'w01-rsvp-deadline',
            kind: 'text',
            text: { value: 'Please respond by 1 February 2026' },
            style: {
              fontFamily: 'Cormorant Garamond',
              fontSize: 15,
              color: '#D9C089',
              textAlign: 'center',
              fontStyle: 'italic',
            },
            layout: { x: 20, y: 25, w: 60, h: 8, z: 1, rotation: 0 },
            editable: { text: true, move: false, resize: false, delete: false },
            animation: { type: 'fadeIn', delay: 100, duration: 600 },
          },
          {
            id: 'w01-rsvp-btn',
            kind: 'button',
            button: { label: 'RSVP Now', action: 'rsvp' },
            style: { color: '#6B0F1A' },
            layout: { x: 35, y: 55, w: 30, h: 10, z: 1, rotation: 0 },
            editable: { text: true, move: false, resize: false, delete: false },
            animation: { type: 'fadeIn', delay: 200, duration: 600 },
          },
        ],
      },

      // ── FOOTER ────────────────────────────────────────────────────────────
      {
        id: 'w01-footer',
        type: 'footer',
        visible: true,
        locked: true,
        layoutVariant: 'centred-thanks',
        aspectRatio: 0.3,
        background: { type: 'color', value: '#3B0910', overlayOpacity: 0 },
        elements: [
          {
            id: 'w01-footer-message',
            kind: 'text',
            text: { value: 'With love, Aarav & Meera 💕' },
            style: {
              fontFamily: 'Great Vibes',
              fontSize: 36,
              color: '#F4E2B8',
              textAlign: 'center',
            },
            layout: { x: 15, y: 20, w: 70, h: 20, z: 1, rotation: 0 },
            editable: { text: true, move: false, resize: false, delete: false },
            animation: { type: 'fadeIn', delay: 0, duration: 600 },
          },
          {
            id: 'w01-footer-hashtag',
            kind: 'text',
            text: { value: '#AaravWedsMeera2026' },
            style: {
              fontFamily: 'Cormorant Garamond',
              fontSize: 14,
              letterSpacing: 0.08,
              color: '#C9A227',
              textAlign: 'center',
            },
            layout: { x: 25, y: 50, w: 50, h: 8, z: 1, rotation: 0 },
            editable: { text: true, move: false, resize: false, delete: false },
            animation: { type: 'fadeIn', delay: 100, duration: 600 },
          },
          {
            id: 'w01-footer-watermark',
            slot: 'footer.watermark',
            kind: 'text',
            text: { value: "Made with Let's Celebrate" },
            style: {
              fontFamily: 'Cormorant Garamond',
              fontSize: 11,
              color: '#D9C089',
              textAlign: 'center',
              opacity: 0.5,
            },
            layout: { x: 30, y: 75, w: 40, h: 6, z: 1, rotation: 0 },
            editable: { text: false, move: false, resize: false, delete: false },
            animation: { type: 'none', delay: 0, duration: 0 },
          },
        ],
      },
    ],
    eventData: {
      hosts: [
        { name: 'Aarav Sharma', role: 'Groom' },
        { name: 'Meera Patel', role: 'Bride' },
      ],
      date: EVENT_DATE,
      time: '09:00',
      timezone: 'Asia/Kolkata',
      venue: {
        name: 'Hotel Sayaji',
        address: 'Near Annapurna Road, Indore, Madhya Pradesh 452009',
        lat: 22.7196,
        lng: 75.8577,
        mapUrl: 'https://maps.google.com/?q=Hotel+Sayaji+Indore',
      },
      schedule: [
        {
          id: 'w01-sch-mehendi',
          title: 'Mehendi',
          time: '12 Feb, 4:00 PM',
          location: 'Khajrana Garden, Indore',
        },
        {
          id: 'w01-sch-haldi',
          title: 'Haldi',
          time: '13 Feb, 10:00 AM',
          location: 'Shastri Nagar, Indore',
        },
        {
          id: 'w01-sch-sangeet',
          title: 'Sangeet',
          time: '13 Feb, 7:00 PM',
          location: 'Hotel Sayaji, Indore',
        },
        {
          id: 'w01-sch-wedding',
          title: 'Wedding',
          time: '14 Feb, 9:00 AM',
          location: 'Hotel Sayaji — Mandap',
        },
        {
          id: 'w01-sch-reception',
          title: 'Reception',
          time: '14 Feb, 7:30 PM',
          location: 'Hotel Sayaji — Grand Ballroom',
        },
      ],
      rsvp: {
        enabled: true,
        deadline: '2026-02-01',
        fields: ['name', 'attending', 'guests'],
      },
    },
    seo: {
      ogTitle: 'Aarav & Meera — Wedding Invitation',
      ogDescription:
        'Join us for the wedding of Aarav Sharma and Meera Patel on 14 February 2026 in Indore.',
    },
    privacy: {
      noIndex: false,
    },
  };
}

// ── helpers ─────────────────────────────────────────────────────────────────

function buildGalleryImages(count: number) {
  const positions = [
    { x: 3, y: 14, w: 29, h: 36 },
    { x: 35, y: 14, w: 29, h: 36 },
    { x: 67, y: 14, w: 29, h: 36 },
    { x: 3, y: 54, w: 29, h: 36 },
    { x: 35, y: 54, w: 29, h: 36 },
    { x: 67, y: 54, w: 29, h: 36 },
  ];
  return positions.slice(0, count).map((pos, i) => ({
    id: `w01-gallery-img-${i + 1}`,
    slot: `gallery.${i + 1}`,
    kind: 'image' as const,
    image: {
      assetId: `sample-wedding-gallery-${i + 1}`,
      url: `/samples/wedding/gallery-${i + 1}.jpg`,
      thumbUrl: `/samples/wedding/gallery-${i + 1}-thumb.jpg`,
      naturalWidth: 600,
      naturalHeight: 800,
      fit: 'cover' as const,
      focalPoint: { x: 0.5, y: 0.35 },
      orientation: 'portrait' as const,
      shape: 'rounded' as const,
      alt: `Wedding photo ${i + 1}`,
    },
    layout: { ...pos, z: 1, rotation: 0 },
    editable: { text: false, move: false, resize: true, delete: false },
    animation: { type: 'fadeIn' as const, delay: i * 80, duration: 600 },
  }));
}
