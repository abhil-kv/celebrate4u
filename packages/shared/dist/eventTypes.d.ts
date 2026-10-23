import { z } from 'zod';
export declare const EVENT_TYPES: readonly [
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
];
export declare const EventTypeSchema: z.ZodEnum<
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
export type EventType = z.infer<typeof EventTypeSchema>;
export interface EventTypeInfo {
  id: EventType;
  label: string;
  /** Icon name (resolved to a concrete icon component by the web app). */
  icon: string;
  /** Mood colour, 6-digit hex. */
  accentColor: string;
  description: string;
}
export declare const EVENT_TYPE_REGISTRY: readonly EventTypeInfo[];
export declare function getEventTypeInfo(id: EventType): EventTypeInfo;
export declare function isEventType(value: unknown): value is EventType;
//# sourceMappingURL=eventTypes.d.ts.map
