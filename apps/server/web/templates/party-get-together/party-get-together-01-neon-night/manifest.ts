/**
 * party-get-together-01 "Neon Night" — manifest
 * Dark club-night look: glowing title, performer lineup cards and night-of notes.
 */

import type { TemplateManifest } from '@lets-celebrate/shared';

export const manifest: TemplateManifest = {
  templateId: 'party-get-together-01',
  eventType: 'party-get-together',
  templateNo: 1,
  name: 'Neon Night',
  description:
    'Dark club-night look: glowing title, performer lineup cards and a night-of notes section.',
  sections: [
    {
      type: 'hero',
      defaultVisible: true,
      locked: true,
      layoutVariants: ['neon-dark'],
      lockedSlots: [],
      maxInstances: 1,
    },
    {
      type: 'hostMessage',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['vibe'],
      lockedSlots: [],
      maxInstances: 1,
    },
    {
      type: 'schedule',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['lineup-cards'],
      lockedSlots: [],
      maxInstances: 1,
    },
    {
      type: 'custom',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['notes'],
      lockedSlots: [],
      maxInstances: 1,
    },
    {
      type: 'venue',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['address-map-button'],
      lockedSlots: [],
      maxInstances: 2,
    },
    {
      type: 'rsvp',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['centred-form'],
      lockedSlots: [],
      maxInstances: 1,
    },
    {
      type: 'footer',
      defaultVisible: true,
      locked: true,
      layoutVariants: ['centred-thanks'],
      lockedSlots: ['footer.watermark'],
      maxInstances: 1,
    },
  ],
  addableSections: ['countdown', 'gallery', 'video', 'custom'],
  allowedFonts: ['Righteous', 'Rubik', 'Orbitron', 'Noto Sans'],
  addableElementKinds: ['text', 'image', 'button', 'divider', 'icon'],
  sizeLimits: {
    text: { minW: 5, minH: 2, maxW: 100, maxH: 60 },
    image: { minW: 10, minH: 10, maxW: 100, maxH: 100 },
    button: { minW: 10, minH: 4, maxW: 60, maxH: 15 },
    divider: { minW: 1, minH: 1, maxW: 100, maxH: 100 },
    icon: { minW: 5, minH: 5, maxW: 40, maxH: 40 },
    map: { minW: 30, minH: 20, maxW: 100, maxH: 60 },
    countdown: { minW: 40, minH: 10, maxW: 100, maxH: 30 },
  },
  slotSizeLimits: {
    'hero.dj': { minW: 15, minH: 15, maxW: 50, maxH: 50 },
  },
  supportsMobileLayout: true,
};
