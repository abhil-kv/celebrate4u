/**
 * wedding-08 "Celestial Vows" — manifest
 * Christian. Champagne glass UI, floating doves, a scroll-unrolling vows section.
 */

import type { TemplateManifest } from '@lets-celebrate/shared';

export const manifest: TemplateManifest = {
  templateId: 'wedding-08',
  eventType: 'wedding',
  templateNo: 8,
  name: 'Celestial Vows',
  description:
    'Christian wedding: airy ivory and champagne glass UI with floating doves and a vows scroll that unrolls as you read. Minimal, modern and quietly futuristic.',
  sections: [
    {
      type: 'hero',
      defaultVisible: true,
      locked: true,
      layoutVariants: ['interlocking-rings-arch'],
      lockedSlots: ['hero.rings', 'hero.doves'],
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
      layoutVariants: ['chapters-side-photo'],
      lockedSlots: [],
      maxInstances: 1,
    },
    {
      type: 'familyList',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['vows-scroll'],
      lockedSlots: [],
      maxInstances: 1,
    },
    {
      type: 'eventDetails',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['ceremony-reception-glass'],
      lockedSlots: [],
      maxInstances: 1,
    },
    {
      type: 'gallery',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['justified-rows'],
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
      type: 'couple',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['wedding-party-circles'],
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
  allowedFonts: ['Cormorant Garamond', 'Montserrat', 'Great Vibes', 'Playfair Display'],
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
    'hero.couple': { minW: 24, minH: 28, maxW: 50, maxH: 55 },
    'hero.rings': { minW: 15, minH: 10, maxW: 35, maxH: 25 },
  },
  iconChoices: {
    'hero.motif': ['rings', 'dove', 'cross', 'none'],
  },
  supportsMobileLayout: true,
};
