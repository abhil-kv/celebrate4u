/**
 * birthday-01 "Confetti Pop" — manifest
 * Loud, fun and colourful: a giant age number, circular photo badge, activities list and sticker-style gallery.
 */

import type { TemplateManifest } from '@lets-celebrate/shared';

export const manifest: TemplateManifest = {
  templateId: 'birthday-01',
  eventType: 'birthday',
  templateNo: 1,
  name: 'Confetti Pop',
  description:
    'Loud, fun and colourful: a giant age number, circular photo badge, activities list and sticker-style gallery.',
  sections: [
    {
      type: 'hero',
      defaultVisible: true,
      locked: true,
      layoutVariants: ['age-number'],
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
      type: 'countdown',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['four-blocks'],
      lockedSlots: [],
      maxInstances: 1,
    },
    {
      type: 'custom',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['activities'],
      lockedSlots: [],
      maxInstances: 1,
    },
    {
      type: 'gallery',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['sticker-collage'],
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
  addableSections: ['gallery', 'video', 'custom'],
  allowedFonts: ['Baloo 2', 'Nunito', 'Pacifico', 'Noto Sans'],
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
    'hero.badge': { minW: 15, minH: 15, maxW: 50, maxH: 60 },
  },
  supportsMobileLayout: true,
};
