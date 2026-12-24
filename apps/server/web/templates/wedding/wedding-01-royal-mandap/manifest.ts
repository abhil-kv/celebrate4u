/**
 * wedding-01 "Royal Mandap" — manifest
 * Deep maroon and gold, ornate border, arch couple photo, vertical event timeline.
 */

import type { TemplateManifest } from '@lets-celebrate/shared';

export const manifest: TemplateManifest = {
  templateId: 'wedding-01',
  eventType: 'wedding',
  templateNo: 1,
  name: 'Royal Mandap',
  description:
    'A traditional Indian royal wedding feel: deep maroon and antique gold, ornate border frames, an arch couple photo, and a vertical multi-day event timeline.',
  sections: [
    {
      type: 'hero',
      defaultVisible: true,
      locked: true,
      layoutVariants: ['centred-arch'],
      lockedSlots: ['hero.border-frame', 'hero.motif'],
      maxInstances: 1,
    },
    {
      type: 'hostMessage',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['shloka-centred'],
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
      layoutVariants: ['vertical-timeline'],
      lockedSlots: [],
      maxInstances: 2,
      maxItems: 8,
    },
    {
      type: 'countdown',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['four-blocks'],
      lockedSlots: [],
      maxInstances: 1,
    },
    {
      type: 'gallery',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['grid-rounded-gold'],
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
      layoutVariants: ['two-column'],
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
    'Great Vibes',
    'Noto Serif Devanagari',
    'Cinzel Decorative',
    'EB Garamond',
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
    'hero.couple': { minW: 20, minH: 20, maxW: 60, maxH: 80 },
    'hero.motif': { minW: 8, minH: 8, maxW: 30, maxH: 30 },
    // Compact action buttons on each timeline card (one set per event, up to maxItems).
    ...Object.fromEntries(
      Array.from({ length: 8 }, (_, i) => i + 1).flatMap((n) => [
        [`timeline.cal.${n}`, { minW: 5, minH: 2, maxW: 40, maxH: 8 }],
        [`timeline.map.${n}`, { minW: 5, minH: 2, maxW: 40, maxH: 8 }],
      ]),
    ),
  },
  iconChoices: {
    'hero.motif': ['ganesh', 'om', 'kalash', 'lotus', 'cross', 'crescent', 'none'],
  },
  supportsMobileLayout: true,
};
