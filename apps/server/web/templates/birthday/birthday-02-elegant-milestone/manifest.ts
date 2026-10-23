/**
 * birthday-02 "Elegant Milestone" — manifest
 * Sophisticated adult birthday: full-bleed portrait, milestone numeral, dark navy and gold palette.
 */

import type { TemplateManifest } from '@lets-celebrate/shared';

export const manifest: TemplateManifest = {
  templateId: 'birthday-02',
  eventType: 'birthday',
  templateNo: 2,
  name: 'Elegant Milestone',
  description:
    'Sophisticated adult birthday: full-bleed portrait, milestone numeral, dark navy and gold palette.',
  sections: [
    {
      type: 'hero',
      defaultVisible: true,
      locked: true,
      layoutVariants: ['full-bleed-portrait'],
      lockedSlots: [],
      maxInstances: 1,
    },
    {
      type: 'hostMessage',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['message-centred'],
      lockedSlots: [],
      maxInstances: 1,
    },
    {
      type: 'eventDetails',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['dark-band'],
      lockedSlots: [],
      maxInstances: 1,
    },
    {
      type: 'gallery',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['thin-gold-frame'],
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
      type: 'dressCode',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['swatch-note'],
      lockedSlots: [],
      maxInstances: 1,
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
  addableSections: ['countdown', 'video', 'custom'],
  allowedFonts: ['Cormorant Garamond', 'Montserrat', 'Playfair Display', 'Noto Serif'],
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
    'hero.portrait': { minW: 50, minH: 50, maxW: 100, maxH: 100 },
  },
  supportsMobileLayout: true,
};
