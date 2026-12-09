/**
 * wedding-03 "Neon Mandap" — manifest
 * Hindu. Dark indigo + neon saffron-gold; a living generative mandala; glass information cards.
 */

import type { TemplateManifest } from '@lets-celebrate/shared';

export const manifest: TemplateManifest = {
  templateId: 'wedding-03',
  eventType: 'wedding',
  templateNo: 3,
  name: 'Neon Mandap',
  description:
    'Hindu wedding: a futuristic mandap reimagined. Dark midnight-indigo with luminous neon-gold line art, a generative mandala that blooms on load, and glassmorphism info cards.',
  sections: [
    {
      type: 'hero',
      defaultVisible: true,
      locked: true,
      layoutVariants: ['centred-mandala'],
      lockedSlots: ['hero.mandala', 'hero.particles'],
      maxInstances: 1,
    },
    {
      type: 'hostMessage',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['invocation-centred'],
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
      type: 'schedule',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['glowing-timeline'],
      lockedSlots: [],
      maxInstances: 2,
      maxItems: 8,
    },
    {
      type: 'countdown',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['glass-four-blocks'],
      lockedSlots: [],
      maxInstances: 1,
    },
    {
      type: 'gallery',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['bento-grid'],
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
      type: 'familyList',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['glass-two-column'],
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
    'Cinzel',
    'Marcellus',
    'Pinyon Script',
    'Noto Sans Devanagari',
    'Noto Serif Devanagari',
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
    'hero.couple': { minW: 20, minH: 20, maxW: 50, maxH: 60 },
    'hero.mandala': { minW: 40, minH: 40, maxW: 90, maxH: 90 },
  },
  iconChoices: {
    'hero.motif': ['om', 'ganesh', 'lotus', 'kalash', 'none'],
  },
  supportsMobileLayout: true,
};
