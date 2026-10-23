'use strict';
// packages/shared/src/eventTypes.ts
// Event-type registry: the 15 celebration types supported by the platform.
Object.defineProperty(exports, '__esModule', { value: true });
exports.EVENT_TYPE_REGISTRY = exports.EventTypeSchema = exports.EVENT_TYPES = void 0;
exports.getEventTypeInfo = getEventTypeInfo;
exports.isEventType = isEventType;
const zod_1 = require('zod');
exports.EVENT_TYPES = [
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
exports.EventTypeSchema = zod_1.z.enum(exports.EVENT_TYPES);
exports.EVENT_TYPE_REGISTRY = [
  {
    id: 'wedding',
    label: 'Wedding',
    icon: 'rings',
    accentColor: '#8B1E3F',
    description: 'Invite everyone to the big day, from mandap to reception.',
  },
  {
    id: 'engagement',
    label: 'Engagement',
    icon: 'ring',
    accentColor: '#E8A0A8',
    description: 'Announce the promise and gather loved ones to celebrate it.',
  },
  {
    id: 'birthday',
    label: 'Birthday',
    icon: 'cake',
    accentColor: '#F59E0B',
    description: 'Another trip around the sun, worth a party.',
  },
  {
    id: 'anniversary',
    label: 'Anniversary',
    icon: 'heart',
    accentColor: '#B7791F',
    description: 'Celebrate years of love, memories and milestones.',
  },
  {
    id: 'bride-to-be',
    label: 'Bride-to-Be',
    icon: 'sparkles',
    accentColor: '#F472B6',
    description: 'A bridal shower or bachelorette for the bride tribe.',
  },
  {
    id: 'groom-to-be',
    label: 'Groom-to-Be',
    icon: 'glass',
    accentColor: '#92400E',
    description: 'One last celebration with the groom and his crew.',
  },
  {
    id: 'baby-shower',
    label: 'Baby Shower',
    icon: 'baby',
    accentColor: '#7DD3FC',
    description: 'Welcome the little one with gifts, games and wishes.',
  },
  {
    id: 'gender-reveal',
    label: 'Gender Reveal',
    icon: 'help-circle',
    accentColor: '#C084FC',
    description: 'Pink or blue? Gather friends and family for the big reveal.',
  },
  {
    id: 'naming-ceremony',
    label: 'Naming Ceremony',
    icon: 'flower',
    accentColor: '#FDBA74',
    description: 'Share the moment your baby receives their name.',
  },
  {
    id: 'housewarming',
    label: 'Housewarming',
    icon: 'home',
    accentColor: '#F97316',
    description: 'Open the doors of your new home for blessings and cheer.',
  },
  {
    id: 'religious-ceremony',
    label: 'Religious Ceremony',
    icon: 'lamp',
    accentColor: '#EA8C00',
    description: 'Invite your community to a pooja, prayer or sacred gathering.',
  },
  {
    id: 'graduation',
    label: 'Graduation',
    icon: 'graduation-cap',
    accentColor: '#1E3A8A',
    description: 'Celebrate a hard-earned degree and what comes next.',
  },
  {
    id: 'retirement',
    label: 'Retirement',
    icon: 'sunset',
    accentColor: '#0D9488',
    description: 'Honour a career and toast the next chapter.',
  },
  {
    id: 'corporate-event',
    label: 'Corporate Event',
    icon: 'briefcase',
    accentColor: '#1D4ED8',
    description: 'Summits, launches and team events with agenda and speakers.',
  },
  {
    id: 'party-get-together',
    label: 'Party & Get-Together',
    icon: 'party-popper',
    accentColor: '#A855F7',
    description: 'Any reason to get everyone together for a good time.',
  },
];
const EVENT_TYPE_BY_ID = new Map(
  exports.EVENT_TYPE_REGISTRY.map((info) => [info.id, info]),
);
function getEventTypeInfo(id) {
  const info = EVENT_TYPE_BY_ID.get(id);
  if (!info) {
    throw new Error(`Unknown event type: ${id}`);
  }
  return info;
}
function isEventType(value) {
  return exports.EventTypeSchema.safeParse(value).success;
}
//# sourceMappingURL=eventTypes.js.map
