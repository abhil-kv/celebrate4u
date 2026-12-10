/**
 * wedding-07 "Stained Light" — manifest
 * Christian. Animated stained-glass rose window with light beams sweeping through.
 */

import type { TemplateManifest } from '@lets-celebrate/shared';

export const manifest: TemplateManifest = {
  templateId: 'wedding-07',
  eventType: 'wedding',
  templateNo: 7,
  name: 'Stained Light',
  description:
    'Christian wedding: a modern animated take on stained glass — jewel-toned geometric panes light up ring by ring and light beams sweep through. Cathedral grandeur, clean and digital.',
  sections: [
    {
      type: 'hero',
      defaultVisible: true,
      locked: true,
      layoutVariants: ['rose-window'],
      lockedSlots: ['hero.rose-window', 'hero.light-beams'],
      maxInstances: 1,
    },
    {
      type: 'hostMessage',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['welcome-verse'],
      lockedSlots: [],
      maxInstances: 1,
    },
    {
      type: 'couple',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['arch-side-by-side'],
      lockedSlots: [],
      maxInstances: 1,
    },
    {
      type: 'schedule',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['order-of-service'],
      lockedSlots: [],
      maxInstances: 1,
      maxItems: 10,
    },
    {
      type: 'eventDetails',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['church-reception-cards'],
      lockedSlots: [],
      maxInstances: 1,
    },
    {
      type: 'gallery',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['nave-arch-grid'],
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
  allowedFonts: [
    'Cinzel',
    'Lora',
    'Pinyon Script',
    'Cormorant Garamond',
    'Libre Baskerville',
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
    'hero.couple': { minW: 15, minH: 15, maxW: 40, maxH: 40 },
    'hero.rose-window': { minW: 40, minH: 40, maxW: 80, maxH: 80 },
  },
  iconChoices: {
    'hero.motif': ['cross', 'dove', 'rings', 'none'],
  },
  supportsMobileLayout: true,
};
