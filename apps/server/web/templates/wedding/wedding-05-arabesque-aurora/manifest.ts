/**
 * wedding-05 "Arabesque Aurora" — manifest
 * Muslim. Emerald + gold; self-drawing Islamic geometry under a soft aurora glow.
 */

import type { TemplateManifest } from '@lets-celebrate/shared';

export const manifest: TemplateManifest = {
  templateId: 'wedding-05',
  eventType: 'wedding',
  templateNo: 5,
  name: 'Arabesque Aurora',
  description:
    'Muslim wedding: elegant Islamic geometry draws itself in emerald and gold beneath a soft aurora glow. Bismillah header, optional Arabic/Urdu bilingual text, photos off by default.',
  sections: [
    {
      type: 'hero',
      defaultVisible: true,
      locked: true,
      layoutVariants: ['geometric-octagon'],
      lockedSlots: ['hero.tiling', 'hero.bismillah'],
      maxInstances: 1,
    },
    {
      type: 'hostMessage',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['verse-centred'],
      lockedSlots: [],
      maxInstances: 1,
    },
    {
      type: 'couple',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['side-by-side-circle'],
      lockedSlots: [],
      maxInstances: 1,
    },
    {
      type: 'eventDetails',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['nikah-glass-card'],
      lockedSlots: [],
      maxInstances: 1,
    },
    {
      type: 'schedule',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['event-trio'],
      lockedSlots: [],
      maxInstances: 1,
      maxItems: 6,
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
      type: 'venue',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['mashrabiya-reveal'],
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
  allowedFonts: [
    'Cormorant Garamond',
    'Jost',
    'Inter',
    'Amiri',
    'Noto Nastaliq Urdu',
    'Noto Naskh Arabic',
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
    'hero.couple': { minW: 20, minH: 20, maxW: 45, maxH: 50 },
    'hero.tiling': { minW: 60, minH: 60, maxW: 100, maxH: 100 },
  },
  iconChoices: {
    'hero.motif': ['crescent', 'star-crescent', 'geometric', 'none'],
  },
  supportsMobileLayout: true,
};
