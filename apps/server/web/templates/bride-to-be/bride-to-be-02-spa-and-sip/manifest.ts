/**
 * bride-to-be-02 "Spa & Sip" — manifest
 * Calm botanical spa day theme with activities grid, schedule, and venue details.
 */

import type { TemplateManifest } from '@lets-celebrate/shared';

export const manifest: TemplateManifest = {
  templateId: 'bride-to-be-02',
  eventType: 'bride-to-be',
  templateNo: 2,
  name: 'Spa & Sip',
  description:
    'A serene sage green and soft rose spa bachelorette theme with activities grid, schedule timeline, and soothing aesthetic.',
  sections: [
    {
      type: 'hero',
      defaultVisible: true,
      locked: true,
      layoutVariants: ['card-over-photo'],
      lockedSlots: [],
      maxInstances: 1,
    },
    {
      type: 'hostMessage',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['welcome'],
      lockedSlots: [],
      maxInstances: 1,
    },
    {
      type: 'custom',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['activities-grid'],
      lockedSlots: [],
      maxInstances: 1,
    },
    {
      type: 'schedule',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['time-list'],
      lockedSlots: [],
      maxInstances: 1,
    },
    {
      type: 'dressCode',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['swatch-note'],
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
  addableSections: ['gallery', 'gifts', 'countdown', 'custom'],
  allowedFonts: ['DM Serif Display', 'Quicksand', 'Dancing Script', 'Noto Sans'],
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
    'hero.photo': { minW: 40, minH: 30, maxW: 100, maxH: 80 },
  },
  supportsMobileLayout: true,
};
