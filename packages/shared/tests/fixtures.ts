// Test fixtures: a minimal but complete, valid wedding-01 metadata document.

import type { InvitationMetadata, TemplateManifest } from '../src';

export function makeMetadata(): InvitationMetadata {
  return {
    schemaVersion: 1,
    meta: {
      draftId: 'draft_1',
      eventType: 'wedding',
      templateId: 'wedding-01',
      templateNo: 1,
      title: 'Priya & Rahul',
      language: 'en',
      direction: 'ltr',
      createdAt: '2025-01-01T10:00:00.000Z',
      updatedAt: '2025-01-02T10:00:00.000Z',
    },
    theme: {
      palette: {
        primary: '#7a1f2b',
        secondary: '#c9a24b',
        accent: '#e8c872',
        background: '#fff8ef',
        surface: '#ffffff',
        text: '#2b1b17',
        mutedText: '#6b5a54',
      },
      fonts: {
        heading: { family: 'Playfair Display', weight: 700 },
        body: { family: 'Lato', weight: 400 },
        script: { family: 'Great Vibes', weight: 400 },
      },
      baseFontScale: 1,
      radius: 8,
      backgroundPattern: { type: 'floral', opacity: 0.2 },
    },
    sections: [
      {
        id: 'sec_hero',
        type: 'hero',
        visible: true,
        locked: true,
        layoutVariant: 'arch',
        aspectRatio: 0.75,
        background: { type: 'color', value: '#7a1f2b', overlayOpacity: 0 },
        elements: [
          {
            id: 'el_title',
            kind: 'text',
            slot: 'hero.title',
            text: { value: 'Priya & Rahul', key: 'eventData.hosts' },
            style: {
              fontFamily: 'Playfair Display',
              fontSize: 48,
              color: '#ffffff',
              textAlign: 'center',
            },
            layout: { x: 10, y: 60, w: 80, h: 15, z: 2, rotation: 0 },
            editable: { text: true, move: true, resize: true, delete: false },
          },
          {
            id: 'el_photo',
            kind: 'image',
            slot: 'hero.photo',
            image: {
              assetId: 'asset_1',
              url: '/samples/couple.jpg',
              naturalWidth: 1600,
              naturalHeight: 2000,
              fit: 'cover',
              focalPoint: { x: 0.5, y: 0.3 },
              orientation: 'portrait',
              shape: 'arch',
              alt: 'The couple',
            },
            layout: {
              x: 25,
              y: 10,
              w: 50,
              h: 45,
              z: 1,
              rotation: 0,
              breakpoints: { mobile: { x: 15, w: 70 } },
            },
            editable: { text: false, move: true, resize: true, delete: false },
          },
        ],
      },
      {
        id: 'sec_footer',
        type: 'footer',
        visible: true,
        layoutVariant: 'simple',
        aspectRatio: 3,
        background: {
          type: 'gradient',
          value: 'linear-gradient(180deg, #7a1f2b, #3d0f15)',
          overlayOpacity: 0,
        },
        elements: [],
      },
    ],
    eventData: {
      hosts: [{ name: 'Priya' }, { name: 'Rahul' }],
      date: '2026-02-14',
      time: '18:30',
      timezone: 'Asia/Kolkata',
      venue: {
        name: 'Grand Palace',
        address: '1 MG Road, Bengaluru',
        lat: 12.97,
        lng: 77.59,
      },
      schedule: [{ id: 'sch_1', title: 'Mehendi', time: '2026-02-13 16:00' }],
      rsvp: { enabled: true, fields: ['name', 'attending', 'guests'] },
    },
    seo: { ogTitle: 'Priya & Rahul are getting married' },
    privacy: { noIndex: false },
  };
}

export function makeManifest(): TemplateManifest {
  return {
    templateId: 'wedding-01',
    eventType: 'wedding',
    templateNo: 1,
    name: 'Royal Mandap',
    description: 'Deep maroon and gold with an arch-shaped couple photo.',
    sections: [
      {
        type: 'hero',
        defaultVisible: true,
        locked: true,
        layoutVariants: ['arch'],
        lockedSlots: ['hero.title'],
        maxInstances: 1,
      },
      {
        type: 'footer',
        defaultVisible: true,
        locked: false,
        layoutVariants: ['simple'],
        lockedSlots: [],
        maxInstances: 1,
      },
    ],
    addableSections: ['gallery', 'story'],
    allowedFonts: ['Playfair Display', 'Lato', 'Great Vibes'],
    addableElementKinds: ['text', 'image'],
    sizeLimits: {
      text: { minW: 10, minH: 3, maxW: 100, maxH: 60 },
      image: { minW: 10, minH: 10, maxW: 100, maxH: 100 },
    },
    supportsMobileLayout: true,
  };
}
