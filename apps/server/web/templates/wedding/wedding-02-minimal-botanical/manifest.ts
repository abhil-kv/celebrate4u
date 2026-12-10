/**
 * wedding-02 "Minimal Botanical" — manifest
 * Ivory with sage line-art, split hero, polaroid story gallery, modern sans + script accent.
 */

import type { TemplateManifest } from '@lets-celebrate/shared';

export const manifest: TemplateManifest = {
  templateId: 'wedding-02',
  eventType: 'wedding',
  templateNo: 2,
  name: 'Minimal Botanical',
  description:
    'Modern and airy: ivory with sage line-art, a split hero (photo left, names right), polaroid-style story gallery, and a clean sans heading with a script accent.',
  sections: [
    {
      type: 'hero',
      defaultVisible: true,
      locked: true,
      layoutVariants: ['split-50-50'],
      lockedSlots: ['hero.leaf-decor-tr', 'hero.leaf-decor-bl'],
      maxInstances: 1,
    },
    {
      type: 'hostMessage',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['welcome-centred'],
      lockedSlots: [],
      maxInstances: 1,
    },
    {
      type: 'story',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['polaroid-4'],
      lockedSlots: [],
      maxInstances: 1,
    },
    {
      type: 'eventDetails',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['three-columns'],
      lockedSlots: [],
      maxInstances: 1,
    },
    {
      type: 'schedule',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['minimal-list'],
      lockedSlots: [],
      maxInstances: 1,
    },
    {
      type: 'venue',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['photo-address'],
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
      layoutVariants: ['botanical-footer'],
      lockedSlots: ['footer.watermark'],
      maxInstances: 1,
    },
  ],
  addableSections: ['countdown', 'gallery', 'gifts', 'dressCode', 'video', 'custom'],
  allowedFonts: [
    'Allura',
    'Noto Sans',
    'Noto Sans Devanagari',
    'Instrument Serif',
    'Inter',
  ],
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
    'hero.photo': { minW: 30, minH: 50, maxW: 55, maxH: 100 },
  },
  supportsMobileLayout: true,
};
