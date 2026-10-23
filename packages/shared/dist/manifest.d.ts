import { z } from 'zod';
import type { InvitationMetadata } from './metadata';
declare const SizeLimitSchema: z.ZodEffects<
  z.ZodObject<
    {
      minW: z.ZodNumber;
      minH: z.ZodNumber;
      maxW: z.ZodNumber;
      maxH: z.ZodNumber;
    },
    'strict',
    z.ZodTypeAny,
    {
      minW: number;
      minH: number;
      maxW: number;
      maxH: number;
    },
    {
      minW: number;
      minH: number;
      maxW: number;
      maxH: number;
    }
  >,
  {
    minW: number;
    minH: number;
    maxW: number;
    maxH: number;
  },
  {
    minW: number;
    minH: number;
    maxW: number;
    maxH: number;
  }
>;
export type SizeLimit = z.infer<typeof SizeLimitSchema>;
export declare const ManifestSectionSchema: z.ZodObject<
  {
    type: z.ZodEnum<
      [
        'hero',
        'couple',
        'story',
        'eventDetails',
        'countdown',
        'schedule',
        'gallery',
        'venue',
        'familyList',
        'hostMessage',
        'rsvp',
        'gifts',
        'video',
        'dressCode',
        'footer',
        'custom',
      ]
    >;
    /** Present in the default metadata. */
    defaultVisible: z.ZodBoolean;
    /** Locked sections cannot be deleted or hidden (e.g. hero). */
    locked: z.ZodBoolean;
    /** Allowed layoutVariant values; the first is the default. */
    layoutVariants: z.ZodArray<z.ZodString, 'many'>;
    /** Element slots the user cannot move, resize or delete (their text stays editable). */
    lockedSlots: z.ZodArray<z.ZodString, 'many'>;
    /** How many instances of this section type the user may have. */
    maxInstances: z.ZodNumber;
  },
  'strict',
  z.ZodTypeAny,
  {
    type:
      | 'hero'
      | 'couple'
      | 'story'
      | 'eventDetails'
      | 'countdown'
      | 'schedule'
      | 'gallery'
      | 'venue'
      | 'familyList'
      | 'hostMessage'
      | 'rsvp'
      | 'gifts'
      | 'video'
      | 'dressCode'
      | 'footer'
      | 'custom';
    locked: boolean;
    defaultVisible: boolean;
    layoutVariants: string[];
    lockedSlots: string[];
    maxInstances: number;
  },
  {
    type:
      | 'hero'
      | 'couple'
      | 'story'
      | 'eventDetails'
      | 'countdown'
      | 'schedule'
      | 'gallery'
      | 'venue'
      | 'familyList'
      | 'hostMessage'
      | 'rsvp'
      | 'gifts'
      | 'video'
      | 'dressCode'
      | 'footer'
      | 'custom';
    locked: boolean;
    defaultVisible: boolean;
    layoutVariants: string[];
    lockedSlots: string[];
    maxInstances: number;
  }
>;
export type ManifestSection = z.infer<typeof ManifestSectionSchema>;
export declare const TemplateManifestSchema: z.ZodEffects<
  z.ZodObject<
    {
      templateId: z.ZodString;
      eventType: z.ZodEnum<
        [
          'wedding',
          'engagement',
          'birthday',
          'anniversary',
          'bride-to-be',
          'groom-to-be',
          'baby-shower',
          'gender-reveal',
          'naming-ceremony',
          'housewarming',
          'religious-ceremony',
          'graduation',
          'retirement',
          'corporate-event',
          'party-get-together',
        ]
      >;
      templateNo: z.ZodUnion<[z.ZodLiteral<1>, z.ZodLiteral<2>]>;
      name: z.ZodString;
      description: z.ZodString;
      /** Sections in default display order. */
      sections: z.ZodArray<
        z.ZodObject<
          {
            type: z.ZodEnum<
              [
                'hero',
                'couple',
                'story',
                'eventDetails',
                'countdown',
                'schedule',
                'gallery',
                'venue',
                'familyList',
                'hostMessage',
                'rsvp',
                'gifts',
                'video',
                'dressCode',
                'footer',
                'custom',
              ]
            >;
            /** Present in the default metadata. */
            defaultVisible: z.ZodBoolean;
            /** Locked sections cannot be deleted or hidden (e.g. hero). */
            locked: z.ZodBoolean;
            /** Allowed layoutVariant values; the first is the default. */
            layoutVariants: z.ZodArray<z.ZodString, 'many'>;
            /** Element slots the user cannot move, resize or delete (their text stays editable). */
            lockedSlots: z.ZodArray<z.ZodString, 'many'>;
            /** How many instances of this section type the user may have. */
            maxInstances: z.ZodNumber;
          },
          'strict',
          z.ZodTypeAny,
          {
            type:
              | 'hero'
              | 'couple'
              | 'story'
              | 'eventDetails'
              | 'countdown'
              | 'schedule'
              | 'gallery'
              | 'venue'
              | 'familyList'
              | 'hostMessage'
              | 'rsvp'
              | 'gifts'
              | 'video'
              | 'dressCode'
              | 'footer'
              | 'custom';
            locked: boolean;
            defaultVisible: boolean;
            layoutVariants: string[];
            lockedSlots: string[];
            maxInstances: number;
          },
          {
            type:
              | 'hero'
              | 'couple'
              | 'story'
              | 'eventDetails'
              | 'countdown'
              | 'schedule'
              | 'gallery'
              | 'venue'
              | 'familyList'
              | 'hostMessage'
              | 'rsvp'
              | 'gifts'
              | 'video'
              | 'dressCode'
              | 'footer'
              | 'custom';
            locked: boolean;
            defaultVisible: boolean;
            layoutVariants: string[];
            lockedSlots: string[];
            maxInstances: number;
          }
        >,
        'many'
      >;
      /** Section types the user may add beyond the defaults. */
      addableSections: z.ZodArray<
        z.ZodEnum<
          [
            'hero',
            'couple',
            'story',
            'eventDetails',
            'countdown',
            'schedule',
            'gallery',
            'venue',
            'familyList',
            'hostMessage',
            'rsvp',
            'gifts',
            'video',
            'dressCode',
            'footer',
            'custom',
          ]
        >,
        'many'
      >;
      /** Font families the editor offers for this template. */
      allowedFonts: z.ZodArray<z.ZodString, 'many'>;
      /** Element kinds the user may add inside a section. */
      addableElementKinds: z.ZodArray<
        z.ZodEnum<['text', 'image', 'button', 'divider', 'icon', 'map', 'countdown']>,
        'many'
      >;
      /** Default size limits per element kind, in percent of the section box. */
      sizeLimits: z.ZodRecord<
        z.ZodEnum<['text', 'image', 'button', 'divider', 'icon', 'map', 'countdown']>,
        z.ZodEffects<
          z.ZodObject<
            {
              minW: z.ZodNumber;
              minH: z.ZodNumber;
              maxW: z.ZodNumber;
              maxH: z.ZodNumber;
            },
            'strict',
            z.ZodTypeAny,
            {
              minW: number;
              minH: number;
              maxW: number;
              maxH: number;
            },
            {
              minW: number;
              minH: number;
              maxW: number;
              maxH: number;
            }
          >,
          {
            minW: number;
            minH: number;
            maxW: number;
            maxH: number;
          },
          {
            minW: number;
            minH: number;
            maxW: number;
            maxH: number;
          }
        >
      >;
      /** Per-slot overrides of sizeLimits, keyed by element slot. */
      slotSizeLimits: z.ZodOptional<
        z.ZodRecord<
          z.ZodString,
          z.ZodEffects<
            z.ZodObject<
              {
                minW: z.ZodNumber;
                minH: z.ZodNumber;
                maxW: z.ZodNumber;
                maxH: z.ZodNumber;
              },
              'strict',
              z.ZodTypeAny,
              {
                minW: number;
                minH: number;
                maxW: number;
                maxH: number;
              },
              {
                minW: number;
                minH: number;
                maxW: number;
                maxH: number;
              }
            >,
            {
              minW: number;
              minH: number;
              maxW: number;
              maxH: number;
            },
            {
              minW: number;
              minH: number;
              maxW: number;
              maxH: number;
            }
          >
        >
      >;
      supportsMobileLayout: z.ZodBoolean;
    },
    'strict',
    z.ZodTypeAny,
    {
      name: string;
      description: string;
      eventType:
        | 'wedding'
        | 'engagement'
        | 'birthday'
        | 'anniversary'
        | 'bride-to-be'
        | 'groom-to-be'
        | 'baby-shower'
        | 'gender-reveal'
        | 'naming-ceremony'
        | 'housewarming'
        | 'religious-ceremony'
        | 'graduation'
        | 'retirement'
        | 'corporate-event'
        | 'party-get-together';
      templateId: string;
      templateNo: 1 | 2;
      sections: {
        type:
          | 'hero'
          | 'couple'
          | 'story'
          | 'eventDetails'
          | 'countdown'
          | 'schedule'
          | 'gallery'
          | 'venue'
          | 'familyList'
          | 'hostMessage'
          | 'rsvp'
          | 'gifts'
          | 'video'
          | 'dressCode'
          | 'footer'
          | 'custom';
        locked: boolean;
        defaultVisible: boolean;
        layoutVariants: string[];
        lockedSlots: string[];
        maxInstances: number;
      }[];
      addableSections: (
        | 'hero'
        | 'couple'
        | 'story'
        | 'eventDetails'
        | 'countdown'
        | 'schedule'
        | 'gallery'
        | 'venue'
        | 'familyList'
        | 'hostMessage'
        | 'rsvp'
        | 'gifts'
        | 'video'
        | 'dressCode'
        | 'footer'
        | 'custom'
      )[];
      allowedFonts: string[];
      addableElementKinds: (
        'map' | 'countdown' | 'text' | 'image' | 'button' | 'divider' | 'icon'
      )[];
      sizeLimits: Partial<
        Record<
          'map' | 'countdown' | 'text' | 'image' | 'button' | 'divider' | 'icon',
          {
            minW: number;
            minH: number;
            maxW: number;
            maxH: number;
          }
        >
      >;
      supportsMobileLayout: boolean;
      slotSizeLimits?:
        | Record<
            string,
            {
              minW: number;
              minH: number;
              maxW: number;
              maxH: number;
            }
          >
        | undefined;
    },
    {
      name: string;
      description: string;
      eventType:
        | 'wedding'
        | 'engagement'
        | 'birthday'
        | 'anniversary'
        | 'bride-to-be'
        | 'groom-to-be'
        | 'baby-shower'
        | 'gender-reveal'
        | 'naming-ceremony'
        | 'housewarming'
        | 'religious-ceremony'
        | 'graduation'
        | 'retirement'
        | 'corporate-event'
        | 'party-get-together';
      templateId: string;
      templateNo: 1 | 2;
      sections: {
        type:
          | 'hero'
          | 'couple'
          | 'story'
          | 'eventDetails'
          | 'countdown'
          | 'schedule'
          | 'gallery'
          | 'venue'
          | 'familyList'
          | 'hostMessage'
          | 'rsvp'
          | 'gifts'
          | 'video'
          | 'dressCode'
          | 'footer'
          | 'custom';
        locked: boolean;
        defaultVisible: boolean;
        layoutVariants: string[];
        lockedSlots: string[];
        maxInstances: number;
      }[];
      addableSections: (
        | 'hero'
        | 'couple'
        | 'story'
        | 'eventDetails'
        | 'countdown'
        | 'schedule'
        | 'gallery'
        | 'venue'
        | 'familyList'
        | 'hostMessage'
        | 'rsvp'
        | 'gifts'
        | 'video'
        | 'dressCode'
        | 'footer'
        | 'custom'
      )[];
      allowedFonts: string[];
      addableElementKinds: (
        'map' | 'countdown' | 'text' | 'image' | 'button' | 'divider' | 'icon'
      )[];
      sizeLimits: Partial<
        Record<
          'map' | 'countdown' | 'text' | 'image' | 'button' | 'divider' | 'icon',
          {
            minW: number;
            minH: number;
            maxW: number;
            maxH: number;
          }
        >
      >;
      supportsMobileLayout: boolean;
      slotSizeLimits?:
        | Record<
            string,
            {
              minW: number;
              minH: number;
              maxW: number;
              maxH: number;
            }
          >
        | undefined;
    }
  >,
  {
    name: string;
    description: string;
    eventType:
      | 'wedding'
      | 'engagement'
      | 'birthday'
      | 'anniversary'
      | 'bride-to-be'
      | 'groom-to-be'
      | 'baby-shower'
      | 'gender-reveal'
      | 'naming-ceremony'
      | 'housewarming'
      | 'religious-ceremony'
      | 'graduation'
      | 'retirement'
      | 'corporate-event'
      | 'party-get-together';
    templateId: string;
    templateNo: 1 | 2;
    sections: {
      type:
        | 'hero'
        | 'couple'
        | 'story'
        | 'eventDetails'
        | 'countdown'
        | 'schedule'
        | 'gallery'
        | 'venue'
        | 'familyList'
        | 'hostMessage'
        | 'rsvp'
        | 'gifts'
        | 'video'
        | 'dressCode'
        | 'footer'
        | 'custom';
      locked: boolean;
      defaultVisible: boolean;
      layoutVariants: string[];
      lockedSlots: string[];
      maxInstances: number;
    }[];
    addableSections: (
      | 'hero'
      | 'couple'
      | 'story'
      | 'eventDetails'
      | 'countdown'
      | 'schedule'
      | 'gallery'
      | 'venue'
      | 'familyList'
      | 'hostMessage'
      | 'rsvp'
      | 'gifts'
      | 'video'
      | 'dressCode'
      | 'footer'
      | 'custom'
    )[];
    allowedFonts: string[];
    addableElementKinds: (
      'map' | 'countdown' | 'text' | 'image' | 'button' | 'divider' | 'icon'
    )[];
    sizeLimits: Partial<
      Record<
        'map' | 'countdown' | 'text' | 'image' | 'button' | 'divider' | 'icon',
        {
          minW: number;
          minH: number;
          maxW: number;
          maxH: number;
        }
      >
    >;
    supportsMobileLayout: boolean;
    slotSizeLimits?:
      | Record<
          string,
          {
            minW: number;
            minH: number;
            maxW: number;
            maxH: number;
          }
        >
      | undefined;
  },
  {
    name: string;
    description: string;
    eventType:
      | 'wedding'
      | 'engagement'
      | 'birthday'
      | 'anniversary'
      | 'bride-to-be'
      | 'groom-to-be'
      | 'baby-shower'
      | 'gender-reveal'
      | 'naming-ceremony'
      | 'housewarming'
      | 'religious-ceremony'
      | 'graduation'
      | 'retirement'
      | 'corporate-event'
      | 'party-get-together';
    templateId: string;
    templateNo: 1 | 2;
    sections: {
      type:
        | 'hero'
        | 'couple'
        | 'story'
        | 'eventDetails'
        | 'countdown'
        | 'schedule'
        | 'gallery'
        | 'venue'
        | 'familyList'
        | 'hostMessage'
        | 'rsvp'
        | 'gifts'
        | 'video'
        | 'dressCode'
        | 'footer'
        | 'custom';
      locked: boolean;
      defaultVisible: boolean;
      layoutVariants: string[];
      lockedSlots: string[];
      maxInstances: number;
    }[];
    addableSections: (
      | 'hero'
      | 'couple'
      | 'story'
      | 'eventDetails'
      | 'countdown'
      | 'schedule'
      | 'gallery'
      | 'venue'
      | 'familyList'
      | 'hostMessage'
      | 'rsvp'
      | 'gifts'
      | 'video'
      | 'dressCode'
      | 'footer'
      | 'custom'
    )[];
    allowedFonts: string[];
    addableElementKinds: (
      'map' | 'countdown' | 'text' | 'image' | 'button' | 'divider' | 'icon'
    )[];
    sizeLimits: Partial<
      Record<
        'map' | 'countdown' | 'text' | 'image' | 'button' | 'divider' | 'icon',
        {
          minW: number;
          minH: number;
          maxW: number;
          maxH: number;
        }
      >
    >;
    supportsMobileLayout: boolean;
    slotSizeLimits?:
      | Record<
          string,
          {
            minW: number;
            minH: number;
            maxW: number;
            maxH: number;
          }
        >
      | undefined;
  }
>;
export type TemplateManifest = z.infer<typeof TemplateManifestSchema>;
export interface ManifestViolation {
  path: (string | number)[];
  message: string;
}
/**
 * Checks a metadata document against its template manifest. Returns an empty array when compliant.
 * Used by the editor (friendly messages) and by the server on submit.
 */
export declare function checkAgainstManifest(
  metadata: InvitationMetadata,
  manifest: TemplateManifest,
): ManifestViolation[];
export {};
//# sourceMappingURL=manifest.d.ts.map
