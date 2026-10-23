/**
 * party-get-together-02 "Backyard Brunch" — manifest
 * Warm, hand-drawn garden brunch: tilted photo, bring-a-dish list and casual details.
 */

import type { TemplateManifest } from '@lets-celebrate/shared';

export const manifest: TemplateManifest = {
  templateId: 'party-get-together-02',
  eventType: 'party-get-together',
  templateNo: 2,
  name: 'Backyard Brunch',
  description:
    'Warm, hand-drawn garden brunch: tilted photo, bring-a-dish list and a relaxed details block.',
  sections: [
    {
      type: 'hero',
      defaultVisible: true,
      locked: true,
      layoutVariants: ['handdrawn'],
      lockedSlots: [],
      maxInstances: 1,
    },
    {
      type: 'hostMessage',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['welcome'],
      lockedSlots: [],
      maxInstances: 1,
    },
    {
      type: 'custom',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['bring-a-dish'],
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
  addableSections: ['gallery', 'countdown', 'video', 'custom'],
  allowedFonts: ['Amatic SC', 'Patrick Hand', 'Caveat', 'Noto Sans'],
  addableElementKinds: ['text', 'image', 'button', 'divider', 'icon'],
  sizeLimits: {
    text: { minW: 5, minH: 2, maxW: 100, maxH: 60 },
    image: { minW: 10, minH: 10, maxW: 100, maxH: 100 },
    button: { minW: 10, minH: 4, maxW: 60, maxH: 15 },
    divider: { minW: 1, minH: 1, maxW: 100, maxH: 100 },
    icon: { minW: 5, minH: 5, maxW: 40, maxH: 40 },
    map: { minW: 30, minH: 20, maxW: 100, maxH: 60 },
    countdown: { minW: 40, minH: 10, maxW: 100, maxH: 30 },
  },
  slotSizeLimits: {
    'hero.photo': { minW: 20, minH: 20, maxW: 60, maxH: 60 },
  },
  supportsMobileLayout: true,
};
