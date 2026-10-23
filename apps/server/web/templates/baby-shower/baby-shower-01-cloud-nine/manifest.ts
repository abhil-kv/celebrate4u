/**
 * baby-shower-01 "Cloud Nine" — manifest
 * Soft sky-blue baby shower theme with cloud motifs, baby reveal countdown, and gift registry.
 */

import type { TemplateManifest } from '@lets-celebrate/shared';

export const manifest: TemplateManifest = {
  templateId: 'baby-shower-01',
  eventType: 'baby-shower',
  templateNo: 1,
  name: 'Cloud Nine',
  description:
    'A dreamy sky-blue baby shower theme with cloud motifs, soft pastel palette, baby countdown, and gift registry link.',
  sections: [
    {
      type: 'hero',
      defaultVisible: true,
      locked: true,
      layoutVariants: ['centred-cloud'],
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
      type: 'countdown',
      defaultVisible: true,
      locked: false,
      layoutVariants: ['pastel-timer'],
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
  addableSections: ['gallery', 'gifts', 'video', 'custom'],
  allowedFonts: ['Poppins', 'Sacramento', 'Noto Sans'],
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
  supportsMobileLayout: true,
};
