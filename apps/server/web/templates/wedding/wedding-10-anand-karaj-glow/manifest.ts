/**
 * wedding-10 "Anand Karaj Glow" — manifest
 * Sikh. Calm kesari + white minimal; luminous sacred geometry; reverent motion.
 */

import type { TemplateManifest } from '@lets-celebrate/shared';

export const manifest: TemplateManifest = {
  templateId: 'wedding-10',
  eventType: 'wedding',
  templateNo: 10,
  name: 'Anand Karaj Glow',
  description:
    'Sikh wedding: serene and luminous minimal design. Soft saffron light on warm white, fine-line geometry that draws itself once, and a dedicated Shabad block with no animation. English + Gurmukhi.',
  sections: [
    {
      type: 'hero',
      defaultVisible: true,
      locked: true,
      layoutVariants: ['lotus-geometry'],
      lockedSlots: ['hero.geometry', 'hero.ik-onkar'],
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
      locked: true,
      layoutVariants: ['shabad-block'],
      lockedSlots: ['shabad.text'],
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
      type: 'schedule',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['glass-timeline'],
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
      layoutVariants: ['gurdwara-info'],
      lockedSlots: [],
      maxInstances: 1,
    },
    {
      type: 'gallery',
      defaultVisible: false,
      locked: false,
      layoutVariants: ['tall-rounded'],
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
  addableSections: ['countdown', 'gifts', 'video', 'dressCode', 'custom'],
  allowedFonts: ['Jost', 'Noto Sans Gurmukhi', 'Anek Gurmukhi', 'Libre Caslon Display'],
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
    'hero.couple': { minW: 12, minH: 14, maxW: 30, maxH: 35 },
    'hero.geometry': { minW: 30, minH: 30, maxW: 70, maxH: 70 },
    'hero.ik-onkar': { minW: 4, minH: 4, maxW: 12, maxH: 12 },
  },
  iconChoices: {
    'hero.motif': ['ik-onkar', 'none'],
  },
  supportsMobileLayout: true,
};
