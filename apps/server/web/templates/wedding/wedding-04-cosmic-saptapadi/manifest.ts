/**
 * wedding-04 "Cosmic Saptapadi" — manifest
 * Hindu. Seven vows as seven orbiting stars on a deep-space scroll-driven cosmic timeline.
 */

import type { TemplateManifest } from '@lets-celebrate/shared';

export const manifest: TemplateManifest = {
  templateId: 'wedding-04',
  eventType: 'wedding',
  templateNo: 4,
  name: 'Cosmic Saptapadi',
  description:
    'Hindu wedding: the seven Saptapadi vows become seven stars in a deep-space scene. A scroll-driven constellation timeline, two merging orbs hero, and a romantic sci-fi palette.',
  sections: [
    {
      type: 'hero',
      defaultVisible: true,
      locked: true,
      layoutVariants: ['cosmos-orbs'],
      lockedSlots: ['hero.starfield', 'hero.orbs'],
      maxInstances: 1,
    },
    {
      type: 'story',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['three-chapters'],
      lockedSlots: [],
      maxInstances: 1,
    },
    {
      type: 'hostMessage',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['seven-steps'],
      lockedSlots: [],
      maxInstances: 1,
    },
    {
      type: 'schedule',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['planet-carousel'],
      lockedSlots: [],
      maxInstances: 2,
      maxItems: 8,
    },
    {
      type: 'gallery',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['masonry-glass'],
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
  addableSections: ['countdown', 'gifts', 'video', 'dressCode', 'custom'],
  allowedFonts: ['Playfair Display', 'Space Grotesk', 'DM Sans', 'Noto Serif Devanagari'],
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
    'hero.couple': { minW: 15, minH: 15, maxW: 40, maxH: 40 },
  },
  iconChoices: {
    'hero.motif': ['star', 'constellation', 'none'],
  },
  supportsMobileLayout: true,
};
