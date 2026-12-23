/**
 * Template registry — maps templateId → { manifest, createDefaultMetadata }
 *
 * Step 4: Wedding pair (wedding-01, wedding-02)
 * Step 5: Remaining 14 events × 2 templates = 28 templates
 *
 * Usage:
 *   import { getTemplate } from '@/templates';
 *   const { manifest, createDefaultMetadata } = getTemplate('wedding-01');
 */

import type { TemplateManifest, InvitationMetadata } from '@lets-celebrate/shared';
import { withActionManifestSections, withEventActionSections } from './_shared/factory';

// ── Wedding ─────────────────────────────────────────────────────────────────
import { manifest as wedding01Manifest } from './wedding/wedding-01-royal-mandap/manifest';
import { createDefaultMetadata as createWedding01 } from './wedding/wedding-01-royal-mandap/defaultMetadata';

import { manifest as wedding02Manifest } from './wedding/wedding-02-minimal-botanical/manifest';
import { createDefaultMetadata as createWedding02 } from './wedding/wedding-02-minimal-botanical/defaultMetadata';

import { manifest as wedding03Manifest } from './wedding/wedding-03-neon-mandap/manifest';
import { createDefaultMetadata as createWedding03 } from './wedding/wedding-03-neon-mandap/defaultMetadata';

import { manifest as wedding04Manifest } from './wedding/wedding-04-cosmic-saptapadi/manifest';
import { createDefaultMetadata as createWedding04 } from './wedding/wedding-04-cosmic-saptapadi/defaultMetadata';

import { manifest as wedding05Manifest } from './wedding/wedding-05-arabesque-aurora/manifest';
import { createDefaultMetadata as createWedding05 } from './wedding/wedding-05-arabesque-aurora/defaultMetadata';

import { manifest as wedding06Manifest } from './wedding/wedding-06-midnight-nikah/manifest';
import { createDefaultMetadata as createWedding06 } from './wedding/wedding-06-midnight-nikah/defaultMetadata';

import { manifest as wedding07Manifest } from './wedding/wedding-07-stained-light/manifest';
import { createDefaultMetadata as createWedding07 } from './wedding/wedding-07-stained-light/defaultMetadata';

import { manifest as wedding08Manifest } from './wedding/wedding-08-celestial-vows/manifest';
import { createDefaultMetadata as createWedding08 } from './wedding/wedding-08-celestial-vows/defaultMetadata';

import { manifest as wedding09Manifest } from './wedding/wedding-09-phulkari-neo/manifest';
import { createDefaultMetadata as createWedding09 } from './wedding/wedding-09-phulkari-neo/defaultMetadata';

import { manifest as wedding10Manifest } from './wedding/wedding-10-anand-karaj-glow/manifest';
import { createDefaultMetadata as createWedding10 } from './wedding/wedding-10-anand-karaj-glow/defaultMetadata';

// ── Engagement ───────────────────────────────────────────────────────────────
import { manifest as engagement01Manifest } from './engagement/engagement-01-ring-glow/manifest';
import { createDefaultMetadata as createEngagement01 } from './engagement/engagement-01-ring-glow/defaultMetadata';

import { manifest as engagement02Manifest } from './engagement/engagement-02-editorial-duo/manifest';
import { createDefaultMetadata as createEngagement02 } from './engagement/engagement-02-editorial-duo/defaultMetadata';

// ── Birthday ─────────────────────────────────────────────────────────────────
import { manifest as birthday01Manifest } from './birthday/birthday-01-confetti-pop/manifest';
import { createDefaultMetadata as createBirthday01 } from './birthday/birthday-01-confetti-pop/defaultMetadata';

import { manifest as birthday02Manifest } from './birthday/birthday-02-elegant-milestone/manifest';
import { createDefaultMetadata as createBirthday02 } from './birthday/birthday-02-elegant-milestone/defaultMetadata';

// ── Anniversary ──────────────────────────────────────────────────────────────
import { manifest as anniversary01Manifest } from './anniversary/anniversary-01-years-together/manifest';
import { createDefaultMetadata as createAnniversary01 } from './anniversary/anniversary-01-years-together/defaultMetadata';

import { manifest as anniversary02Manifest } from './anniversary/anniversary-02-golden-jubilee/manifest';
import { createDefaultMetadata as createAnniversary02 } from './anniversary/anniversary-02-golden-jubilee/defaultMetadata';

// ── Bride-to-be ──────────────────────────────────────────────────────────────
import { manifest as brideToBe01Manifest } from './bride-to-be/bride-to-be-01-blush-bachelorette/manifest';
import { createDefaultMetadata as createBrideToBe01 } from './bride-to-be/bride-to-be-01-blush-bachelorette/defaultMetadata';

import { manifest as brideToBe02Manifest } from './bride-to-be/bride-to-be-02-spa-and-sip/manifest';
import { createDefaultMetadata as createBrideToBe02 } from './bride-to-be/bride-to-be-02-spa-and-sip/defaultMetadata';

// ── Groom-to-be ──────────────────────────────────────────────────────────────
import { manifest as groomToBe01Manifest } from './groom-to-be/groom-to-be-01-whiskey-lounge/manifest';
import { createDefaultMetadata as createGroomToBe01 } from './groom-to-be/groom-to-be-01-whiskey-lounge/defaultMetadata';

import { manifest as groomToBe02Manifest } from './groom-to-be/groom-to-be-02-adventure-boys/manifest';
import { createDefaultMetadata as createGroomToBe02 } from './groom-to-be/groom-to-be-02-adventure-boys/defaultMetadata';

// ── Baby Shower ──────────────────────────────────────────────────────────────
import { manifest as babyShower01Manifest } from './baby-shower/baby-shower-01-cloud-nine/manifest';
import { createDefaultMetadata as createBabyShower01 } from './baby-shower/baby-shower-01-cloud-nine/defaultMetadata';

import { manifest as babyShower02Manifest } from './baby-shower/baby-shower-02-safari-cub/manifest';
import { createDefaultMetadata as createBabyShower02 } from './baby-shower/baby-shower-02-safari-cub/defaultMetadata';

// ── Gender Reveal ────────────────────────────────────────────────────────────
import { manifest as genderReveal01Manifest } from './gender-reveal/gender-reveal-01-pink-or-blue/manifest';
import { createDefaultMetadata as createGenderReveal01 } from './gender-reveal/gender-reveal-01-pink-or-blue/defaultMetadata';

import { manifest as genderReveal02Manifest } from './gender-reveal/gender-reveal-02-mystery-box/manifest';
import { createDefaultMetadata as createGenderReveal02 } from './gender-reveal/gender-reveal-02-mystery-box/defaultMetadata';

// ── Naming Ceremony ──────────────────────────────────────────────────────────
import { manifest as namingCeremony01Manifest } from './naming-ceremony/naming-ceremony-01-little-lotus/manifest';
import { createDefaultMetadata as createNamingCeremony01 } from './naming-ceremony/naming-ceremony-01-little-lotus/defaultMetadata';

import { manifest as namingCeremony02Manifest } from './naming-ceremony/naming-ceremony-02-tiny-moon/manifest';
import { createDefaultMetadata as createNamingCeremony02 } from './naming-ceremony/naming-ceremony-02-tiny-moon/defaultMetadata';

// ── Housewarming ─────────────────────────────────────────────────────────────
import { manifest as housewarming01Manifest } from './housewarming/housewarming-01-griha-pravesh/manifest';
import { createDefaultMetadata as createHousewarming01 } from './housewarming/housewarming-01-griha-pravesh/defaultMetadata';

import { manifest as housewarming02Manifest } from './housewarming/housewarming-02-modern-home/manifest';
import { createDefaultMetadata as createHousewarming02 } from './housewarming/housewarming-02-modern-home/defaultMetadata';

// ── Religious Ceremony ───────────────────────────────────────────────────────
import { manifest as religiousCeremony01Manifest } from './religious-ceremony/religious-ceremony-01-sacred-light/manifest';
import { createDefaultMetadata as createReligiousCeremony01 } from './religious-ceremony/religious-ceremony-01-sacred-light/defaultMetadata';

import { manifest as religiousCeremony02Manifest } from './religious-ceremony/religious-ceremony-02-serene-prayer/manifest';
import { createDefaultMetadata as createReligiousCeremony02 } from './religious-ceremony/religious-ceremony-02-serene-prayer/defaultMetadata';

// ── Graduation ───────────────────────────────────────────────────────────────
import { manifest as graduation01Manifest } from './graduation/graduation-01-cap-and-gown/manifest';
import { createDefaultMetadata as createGraduation01 } from './graduation/graduation-01-cap-and-gown/defaultMetadata';

import { manifest as graduation02Manifest } from './graduation/graduation-02-future-bright/manifest';
import { createDefaultMetadata as createGraduation02 } from './graduation/graduation-02-future-bright/defaultMetadata';

// ── Retirement ───────────────────────────────────────────────────────────────
import { manifest as retirement01Manifest } from './retirement/retirement-01-next-chapter/manifest';
import { createDefaultMetadata as createRetirement01 } from './retirement/retirement-01-next-chapter/defaultMetadata';

import { manifest as retirement02Manifest } from './retirement/retirement-02-sunset-celebration/manifest';
import { createDefaultMetadata as createRetirement02 } from './retirement/retirement-02-sunset-celebration/defaultMetadata';

// ── Corporate Event ──────────────────────────────────────────────────────────
import { manifest as corporateEvent01Manifest } from './corporate-event/corporate-event-01-executive-summit/manifest';
import { createDefaultMetadata as createCorporateEvent01 } from './corporate-event/corporate-event-01-executive-summit/defaultMetadata';

import { manifest as corporateEvent02Manifest } from './corporate-event/corporate-event-02-launch-party/manifest';
import { createDefaultMetadata as createCorporateEvent02 } from './corporate-event/corporate-event-02-launch-party/defaultMetadata';

// ── Party / Get-together ─────────────────────────────────────────────────────
import { manifest as partyGetTogether01Manifest } from './party-get-together/party-get-together-01-neon-night/manifest';
import { createDefaultMetadata as createPartyGetTogether01 } from './party-get-together/party-get-together-01-neon-night/defaultMetadata';

import { manifest as partyGetTogether02Manifest } from './party-get-together/party-get-together-02-backyard-brunch/manifest';
import { createDefaultMetadata as createPartyGetTogether02 } from './party-get-together/party-get-together-02-backyard-brunch/defaultMetadata';

// ── Registry type ────────────────────────────────────────────────────────────

export interface TemplateEntry {
  manifest: TemplateManifest;
  createDefaultMetadata: (draftId: string) => InvitationMetadata;
}

const registry = new Map<string, TemplateEntry>([
  // Wedding
  ['wedding-01', { manifest: wedding01Manifest, createDefaultMetadata: createWedding01 }],
  ['wedding-02', { manifest: wedding02Manifest, createDefaultMetadata: createWedding02 }],
  ['wedding-03', { manifest: wedding03Manifest, createDefaultMetadata: createWedding03 }],
  ['wedding-04', { manifest: wedding04Manifest, createDefaultMetadata: createWedding04 }],
  ['wedding-05', { manifest: wedding05Manifest, createDefaultMetadata: createWedding05 }],
  ['wedding-06', { manifest: wedding06Manifest, createDefaultMetadata: createWedding06 }],
  ['wedding-07', { manifest: wedding07Manifest, createDefaultMetadata: createWedding07 }],
  ['wedding-08', { manifest: wedding08Manifest, createDefaultMetadata: createWedding08 }],
  ['wedding-09', { manifest: wedding09Manifest, createDefaultMetadata: createWedding09 }],
  ['wedding-10', { manifest: wedding10Manifest, createDefaultMetadata: createWedding10 }],
  // Engagement
  [
    'engagement-01',
    { manifest: engagement01Manifest, createDefaultMetadata: createEngagement01 },
  ],
  [
    'engagement-02',
    { manifest: engagement02Manifest, createDefaultMetadata: createEngagement02 },
  ],
  // Birthday
  [
    'birthday-01',
    { manifest: birthday01Manifest, createDefaultMetadata: createBirthday01 },
  ],
  [
    'birthday-02',
    { manifest: birthday02Manifest, createDefaultMetadata: createBirthday02 },
  ],
  // Anniversary
  [
    'anniversary-01',
    { manifest: anniversary01Manifest, createDefaultMetadata: createAnniversary01 },
  ],
  [
    'anniversary-02',
    { manifest: anniversary02Manifest, createDefaultMetadata: createAnniversary02 },
  ],
  // Bride-to-be
  [
    'bride-to-be-01',
    { manifest: brideToBe01Manifest, createDefaultMetadata: createBrideToBe01 },
  ],
  [
    'bride-to-be-02',
    { manifest: brideToBe02Manifest, createDefaultMetadata: createBrideToBe02 },
  ],
  // Groom-to-be
  [
    'groom-to-be-01',
    { manifest: groomToBe01Manifest, createDefaultMetadata: createGroomToBe01 },
  ],
  [
    'groom-to-be-02',
    { manifest: groomToBe02Manifest, createDefaultMetadata: createGroomToBe02 },
  ],
  // Baby Shower
  [
    'baby-shower-01',
    { manifest: babyShower01Manifest, createDefaultMetadata: createBabyShower01 },
  ],
  [
    'baby-shower-02',
    { manifest: babyShower02Manifest, createDefaultMetadata: createBabyShower02 },
  ],
  // Gender Reveal
  [
    'gender-reveal-01',
    { manifest: genderReveal01Manifest, createDefaultMetadata: createGenderReveal01 },
  ],
  [
    'gender-reveal-02',
    { manifest: genderReveal02Manifest, createDefaultMetadata: createGenderReveal02 },
  ],
  // Naming Ceremony
  [
    'naming-ceremony-01',
    { manifest: namingCeremony01Manifest, createDefaultMetadata: createNamingCeremony01 },
  ],
  [
    'naming-ceremony-02',
    { manifest: namingCeremony02Manifest, createDefaultMetadata: createNamingCeremony02 },
  ],
  // Housewarming
  [
    'housewarming-01',
    { manifest: housewarming01Manifest, createDefaultMetadata: createHousewarming01 },
  ],
  [
    'housewarming-02',
    { manifest: housewarming02Manifest, createDefaultMetadata: createHousewarming02 },
  ],
  // Religious Ceremony
  [
    'religious-ceremony-01',
    {
      manifest: religiousCeremony01Manifest,
      createDefaultMetadata: createReligiousCeremony01,
    },
  ],
  [
    'religious-ceremony-02',
    {
      manifest: religiousCeremony02Manifest,
      createDefaultMetadata: createReligiousCeremony02,
    },
  ],
  // Graduation
  [
    'graduation-01',
    { manifest: graduation01Manifest, createDefaultMetadata: createGraduation01 },
  ],
  [
    'graduation-02',
    { manifest: graduation02Manifest, createDefaultMetadata: createGraduation02 },
  ],
  // Retirement
  [
    'retirement-01',
    { manifest: retirement01Manifest, createDefaultMetadata: createRetirement01 },
  ],
  [
    'retirement-02',
    { manifest: retirement02Manifest, createDefaultMetadata: createRetirement02 },
  ],
  // Corporate Event
  [
    'corporate-event-01',
    { manifest: corporateEvent01Manifest, createDefaultMetadata: createCorporateEvent01 },
  ],
  [
    'corporate-event-02',
    { manifest: corporateEvent02Manifest, createDefaultMetadata: createCorporateEvent02 },
  ],
  // Party / Get-together
  [
    'party-get-together-01',
    {
      manifest: partyGetTogether01Manifest,
      createDefaultMetadata: createPartyGetTogether01,
    },
  ],
  [
    'party-get-together-02',
    {
      manifest: partyGetTogether02Manifest,
      createDefaultMetadata: createPartyGetTogether02,
    },
  ],
]);

function withActionSections(entry: TemplateEntry): TemplateEntry {
  return {
    manifest: withActionManifestSections(entry.manifest),
    createDefaultMetadata: (draftId: string) =>
      withEventActionSections(entry.createDefaultMetadata(draftId)),
  };
}

const wrappedRegistry = new Map<string, TemplateEntry>(
  Array.from(registry.entries(), ([id, entry]) => [id, withActionSections(entry)]),
);

/**
 * Returns the template entry for a given templateId.
 * Throws if the templateId is not registered.
 */
export function getTemplate(templateId: string): TemplateEntry {
  const entry = wrappedRegistry.get(templateId);
  if (!entry) {
    throw new Error(`Template "${templateId}" is not registered.`);
  }
  return entry;
}

/**
 * Returns all registered template entries, optionally filtered by eventType.
 */
export function listTemplates(eventType?: string): TemplateEntry[] {
  const all = Array.from(wrappedRegistry.values());
  return eventType ? all.filter((e) => e.manifest.eventType === eventType) : all;
}

export { wrappedRegistry as templateRegistry };
