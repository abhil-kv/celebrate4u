/**
 * engagement-01 "Ring Glow" — manifest
 * Romantic and glowing: blush and rose-gold, overlapping circular couple portraits, a ring SVG, and a shimmer sweep.
 */

import type { TemplateManifest } from '@lets-celebrate/shared';

export const manifest: TemplateManifest = {
  templateId: 'engagement-01',
  eventType: 'engagement',
  templateNo: 1,
  name: 'Ring Glow',
  description:
    'Romantic and glowing: blush and rose-gold, overlapping circular couple portraits, a ring SVG, and a shimmer sweep.',
  sections: [
    {
      type: 'hero',
      defaultVisible: true,
      locked: true,
      layoutVariants: ['centred-circles'],
      lockedSlots: [],
      maxInstances: 1,
    },
    {
      type: 'hostMessage',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['announcement'],
      lockedSlots: [],
      maxInstances: 1,
    },
    {
      type: 'couple',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['side-by-side'],
      lockedSlots: [],
      maxInstances: 1,
    },
    {
      type: 'eventDetails',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['two-col'],
      lockedSlots: [],
      maxInstances: 1,
    },
    {
      type: 'countdown',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['four-blocks'],
      lockedSlots: [],
      maxInstances: 1,
    },
    {
      type: 'gallery',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['grid-circle'],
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
  addableSections: ['gifts', 'video', 'dressCode', 'custom'],
  allowedFonts: ['Playfair Display', 'Lato', 'Pinyon Script', 'Noto Serif'],
  addableElementKinds: ['text', 'image', 'button', 'divider', 'icon'],
  sizeLimits: {
    text: { minW: 5, minH: 2, maxW: 100, maxH: 50 },
    image: { minW: 10, minH: 10, maxW: 100, maxH: 100 },
    button: { minW: 10, minH: 4, maxW: 60, maxH: 15 },
    divider: { minW: 1, minH: 1, maxW: 100, maxH: 100 },
    icon: { minW: 5, minH: 5, maxW: 40, maxH: 40 },
    map: { minW: 30, minH: 20, maxW: 100, maxH: 60 },
    countdown: { minW: 40, minH: 10, maxW: 100, maxH: 30 },
  },
  slotSizeLimits: {
    'hero.partnerA': { minW: 20, minH: 20, maxW: 50, maxH: 60 },
    'hero.partnerB': { minW: 20, minH: 20, maxW: 50, maxH: 60 },
  },
  supportsMobileLayout: true,
};
