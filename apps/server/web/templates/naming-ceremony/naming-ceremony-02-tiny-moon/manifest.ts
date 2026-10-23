/**
 * naming-ceremony-02 "Tiny Moon" — manifest
 * Dark starfield: navy and gold, crescent moon, baby-in-moon image, and name reveal section.
 */

import type { TemplateManifest } from '@lets-celebrate/shared';

export const manifest: TemplateManifest = {
  templateId: 'naming-ceremony-02',
  eventType: 'naming-ceremony',
  templateNo: 2,
  name: 'Tiny Moon',
  description:
    'Dark starfield: navy and gold, crescent moon, baby-in-moon image, and name reveal section.',
  sections: [
    {
      type: 'hero',
      defaultVisible: true,
      locked: true,
      layoutVariants: ['starfield-moon'],
      lockedSlots: [],
      maxInstances: 1,
    },
    {
      type: 'custom',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['name-reveal'],
      lockedSlots: [],
      maxInstances: 1,
    },
    {
      type: 'eventDetails',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['info-block'],
      lockedSlots: [],
      maxInstances: 1,
    },
    {
      type: 'gallery',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['moon-glow'],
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
  addableSections: ['familyList', 'gifts', 'countdown', 'custom'],
  allowedFonts: ['Fraunces', 'Nunito', 'Kalam', 'Noto Sans'],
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
    'hero.baby': { minW: 10, minH: 10, maxW: 30, maxH: 30 },
  },
  supportsMobileLayout: true,
};
