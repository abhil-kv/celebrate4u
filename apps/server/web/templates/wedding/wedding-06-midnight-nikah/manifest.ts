/**
 * wedding-06 "Midnight Nikah" — manifest
 * Muslim. Night sky, crescent moon, glowing lanterns, calligraphy name-reveal.
 */

import type { TemplateManifest } from '@lets-celebrate/shared';

export const manifest: TemplateManifest = {
  templateId: 'wedding-06',
  eventType: 'wedding',
  templateNo: 6,
  name: 'Midnight Nikah',
  description:
    'Muslim wedding: a serene night scene with a crescent moon, swaying lanterns, and a glowing calligraphy name reveal. Romantic, cinematic and calm. Photos optional.',
  sections: [
    {
      type: 'hero',
      defaultVisible: true,
      locked: true,
      layoutVariants: ['night-sky-crescent'],
      lockedSlots: ['hero.moon', 'hero.skyline', 'hero.lanterns'],
      maxInstances: 1,
    },
    {
      type: 'hostMessage',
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
      layoutVariants: ['nikah-timeline'],
      lockedSlots: [],
      maxInstances: 1,
    },
    {
      type: 'schedule',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['lantern-timeline'],
      lockedSlots: [],
      maxInstances: 1,
      maxItems: 6,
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
      type: 'familyList',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['dua-notes'],
      lockedSlots: [],
      maxInstances: 1,
    },
    {
      type: 'gallery',
      defaultVisible: false,
      locked: false,
      layoutVariants: ['arch-grid'],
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
  addableSections: ['gifts', 'video', 'dressCode', 'custom'],
  allowedFonts: ['Fraunces', 'Manrope', 'Aref Ruqaa', 'Amiri', 'Noto Nastaliq Urdu'],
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
    'hero.couple': { minW: 15, minH: 15, maxW: 35, maxH: 35 },
    'hero.moon': { minW: 10, minH: 12, maxW: 30, maxH: 34 },
  },
  iconChoices: {
    'hero.motif': ['crescent', 'lantern', 'star', 'none'],
  },
  supportsMobileLayout: true,
};
