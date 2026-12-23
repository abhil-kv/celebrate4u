/**
 * Template engine tests (Steps 4 & 5)
 *
 * For every template (30 total) validates that:
 * 1. createDefaultMetadata() returns a document that passes validateMetadata() (Zod).
 * 2. manifest passes TemplateManifestSchema.
 * 3. manifest.templateId === metadata.meta.templateId.
 * 4. Every section id and element id is unique within the document.
 * 5. Hero section is first and visible; footer section is last and visible.
 * 6. schemaVersion is 1.
 *
 * Registry tests verify getTemplate() / listTemplates() behaviour.
 */

import { describe, it, expect } from 'vitest';
import {
  validateMetadata,
  TemplateManifestSchema,
  checkAgainstManifest,
} from '@lets-celebrate/shared';
import type { InvitationMetadata } from '@lets-celebrate/shared';

// ── Registry ─────────────────────────────────────────────────────────────────
import { getTemplate, listTemplates } from '@/templates/index';

// ── Template imports ──────────────────────────────────────────────────────────
import { manifest as w01Manifest } from '@/templates/wedding/wedding-01-royal-mandap/manifest';
import { createDefaultMetadata as createW01 } from '@/templates/wedding/wedding-01-royal-mandap/defaultMetadata';
import { manifest as w02Manifest } from '@/templates/wedding/wedding-02-minimal-botanical/manifest';
import { createDefaultMetadata as createW02 } from '@/templates/wedding/wedding-02-minimal-botanical/defaultMetadata';

import { manifest as eng01Manifest } from '@/templates/engagement/engagement-01-ring-glow/manifest';
import { createDefaultMetadata as createEng01 } from '@/templates/engagement/engagement-01-ring-glow/defaultMetadata';
import { manifest as eng02Manifest } from '@/templates/engagement/engagement-02-editorial-duo/manifest';
import { createDefaultMetadata as createEng02 } from '@/templates/engagement/engagement-02-editorial-duo/defaultMetadata';

import { manifest as bday01Manifest } from '@/templates/birthday/birthday-01-confetti-pop/manifest';
import { createDefaultMetadata as createBday01 } from '@/templates/birthday/birthday-01-confetti-pop/defaultMetadata';
import { manifest as bday02Manifest } from '@/templates/birthday/birthday-02-elegant-milestone/manifest';
import { createDefaultMetadata as createBday02 } from '@/templates/birthday/birthday-02-elegant-milestone/defaultMetadata';

import { manifest as ann01Manifest } from '@/templates/anniversary/anniversary-01-years-together/manifest';
import { createDefaultMetadata as createAnn01 } from '@/templates/anniversary/anniversary-01-years-together/defaultMetadata';
import { manifest as ann02Manifest } from '@/templates/anniversary/anniversary-02-golden-jubilee/manifest';
import { createDefaultMetadata as createAnn02 } from '@/templates/anniversary/anniversary-02-golden-jubilee/defaultMetadata';

import { manifest as btb01Manifest } from '@/templates/bride-to-be/bride-to-be-01-blush-bachelorette/manifest';
import { createDefaultMetadata as createBtb01 } from '@/templates/bride-to-be/bride-to-be-01-blush-bachelorette/defaultMetadata';
import { manifest as btb02Manifest } from '@/templates/bride-to-be/bride-to-be-02-spa-and-sip/manifest';
import { createDefaultMetadata as createBtb02 } from '@/templates/bride-to-be/bride-to-be-02-spa-and-sip/defaultMetadata';

import { manifest as gtb01Manifest } from '@/templates/groom-to-be/groom-to-be-01-whiskey-lounge/manifest';
import { createDefaultMetadata as createGtb01 } from '@/templates/groom-to-be/groom-to-be-01-whiskey-lounge/defaultMetadata';
import { manifest as gtb02Manifest } from '@/templates/groom-to-be/groom-to-be-02-adventure-boys/manifest';
import { createDefaultMetadata as createGtb02 } from '@/templates/groom-to-be/groom-to-be-02-adventure-boys/defaultMetadata';

import { manifest as bs01Manifest } from '@/templates/baby-shower/baby-shower-01-cloud-nine/manifest';
import { createDefaultMetadata as createBs01 } from '@/templates/baby-shower/baby-shower-01-cloud-nine/defaultMetadata';
import { manifest as bs02Manifest } from '@/templates/baby-shower/baby-shower-02-safari-cub/manifest';
import { createDefaultMetadata as createBs02 } from '@/templates/baby-shower/baby-shower-02-safari-cub/defaultMetadata';

import { manifest as gr01Manifest } from '@/templates/gender-reveal/gender-reveal-01-pink-or-blue/manifest';
import { createDefaultMetadata as createGr01 } from '@/templates/gender-reveal/gender-reveal-01-pink-or-blue/defaultMetadata';
import { manifest as gr02Manifest } from '@/templates/gender-reveal/gender-reveal-02-mystery-box/manifest';
import { createDefaultMetadata as createGr02 } from '@/templates/gender-reveal/gender-reveal-02-mystery-box/defaultMetadata';

import { manifest as nc01Manifest } from '@/templates/naming-ceremony/naming-ceremony-01-little-lotus/manifest';
import { createDefaultMetadata as createNc01 } from '@/templates/naming-ceremony/naming-ceremony-01-little-lotus/defaultMetadata';
import { manifest as nc02Manifest } from '@/templates/naming-ceremony/naming-ceremony-02-tiny-moon/manifest';
import { createDefaultMetadata as createNc02 } from '@/templates/naming-ceremony/naming-ceremony-02-tiny-moon/defaultMetadata';

import { manifest as hw01Manifest } from '@/templates/housewarming/housewarming-01-griha-pravesh/manifest';
import { createDefaultMetadata as createHw01 } from '@/templates/housewarming/housewarming-01-griha-pravesh/defaultMetadata';
import { manifest as hw02Manifest } from '@/templates/housewarming/housewarming-02-modern-home/manifest';
import { createDefaultMetadata as createHw02 } from '@/templates/housewarming/housewarming-02-modern-home/defaultMetadata';

import { manifest as rc01Manifest } from '@/templates/religious-ceremony/religious-ceremony-01-sacred-light/manifest';
import { createDefaultMetadata as createRc01 } from '@/templates/religious-ceremony/religious-ceremony-01-sacred-light/defaultMetadata';
import { manifest as rc02Manifest } from '@/templates/religious-ceremony/religious-ceremony-02-serene-prayer/manifest';
import { createDefaultMetadata as createRc02 } from '@/templates/religious-ceremony/religious-ceremony-02-serene-prayer/defaultMetadata';

import { manifest as grad01Manifest } from '@/templates/graduation/graduation-01-cap-and-gown/manifest';
import { createDefaultMetadata as createGrad01 } from '@/templates/graduation/graduation-01-cap-and-gown/defaultMetadata';
import { manifest as grad02Manifest } from '@/templates/graduation/graduation-02-future-bright/manifest';
import { createDefaultMetadata as createGrad02 } from '@/templates/graduation/graduation-02-future-bright/defaultMetadata';

import { manifest as ret01Manifest } from '@/templates/retirement/retirement-01-next-chapter/manifest';
import { createDefaultMetadata as createRet01 } from '@/templates/retirement/retirement-01-next-chapter/defaultMetadata';
import { manifest as ret02Manifest } from '@/templates/retirement/retirement-02-sunset-celebration/manifest';
import { createDefaultMetadata as createRet02 } from '@/templates/retirement/retirement-02-sunset-celebration/defaultMetadata';

import { manifest as corp01Manifest } from '@/templates/corporate-event/corporate-event-01-executive-summit/manifest';
import { createDefaultMetadata as createCorp01 } from '@/templates/corporate-event/corporate-event-01-executive-summit/defaultMetadata';
import { manifest as corp02Manifest } from '@/templates/corporate-event/corporate-event-02-launch-party/manifest';
import { createDefaultMetadata as createCorp02 } from '@/templates/corporate-event/corporate-event-02-launch-party/defaultMetadata';

import { manifest as pgt01Manifest } from '@/templates/party-get-together/party-get-together-01-neon-night/manifest';
import { createDefaultMetadata as createPgt01 } from '@/templates/party-get-together/party-get-together-01-neon-night/defaultMetadata';
import { manifest as pgt02Manifest } from '@/templates/party-get-together/party-get-together-02-backyard-brunch/manifest';
import { createDefaultMetadata as createPgt02 } from '@/templates/party-get-together/party-get-together-02-backyard-brunch/defaultMetadata';

// ── Constants ─────────────────────────────────────────────────────────────────
const DRAFT_ID = 'test-draft-abc123';

// ── Helper ────────────────────────────────────────────────────────────────────
function collectIds(metadata: InvitationMetadata): string[] {
  const ids = new Set<string>();
  const dups: string[] = [];
  for (const section of metadata.sections) {
    if (ids.has(section.id)) dups.push(`section:${section.id}`);
    ids.add(section.id);
    for (const el of section.elements) {
      if (ids.has(el.id)) dups.push(`element:${el.id}`);
      ids.add(el.id);
    }
  }
  return dups;
}

type ManifestShape = typeof w01Manifest;
type Factory = (draftId: string) => InvitationMetadata;

/** Shared per-template test suite */
function templateSuite(
  label: string,
  manifest: ManifestShape,
  factory: Factory,
  extraChecks?: (metadata: InvitationMetadata, manifest: ManifestShape) => void,
) {
  describe(label, () => {
    it('manifest passes TemplateManifestSchema', () => {
      const result = TemplateManifestSchema.safeParse(manifest);
      if (!result.success) console.error('Manifest issues:', result.error.issues);
      expect(result.success).toBe(true);
    });

    it('createDefaultMetadata passes validateMetadata()', () => {
      const metadata = factory(DRAFT_ID);
      const result = validateMetadata(metadata);
      if (!result.success) console.error('Validation issues:', result.issues);
      expect(result.success).toBe(true);
    });

    it('has no duplicate section or element ids', () => {
      expect(collectIds(factory(DRAFT_ID))).toEqual([]);
    });

    it('manifest.templateId matches metadata.meta.templateId', () => {
      expect(factory(DRAFT_ID).meta.templateId).toBe(manifest.templateId);
    });

    it('hero section is first and visible', () => {
      const metadata = factory(DRAFT_ID);
      expect(metadata.sections[0].type).toBe('hero');
      expect(metadata.sections[0].visible).toBe(true);
    });

    it('footer section is last and visible', () => {
      const metadata = factory(DRAFT_ID);
      const last = metadata.sections[metadata.sections.length - 1];
      expect(last.type).toBe('footer');
      expect(last.visible).toBe(true);
    });

    it('schemaVersion is 1', () => {
      expect(factory(DRAFT_ID).schemaVersion).toBe(1);
    });

    it('all element ids are non-empty strings', () => {
      for (const section of factory(DRAFT_ID).sections) {
        for (const el of section.elements) {
          expect(typeof el.id).toBe('string');
          expect(el.id.length).toBeGreaterThan(0);
        }
      }
    });

    if (extraChecks) {
      it('passes extra template-specific checks', () => {
        extraChecks(factory(DRAFT_ID), manifest);
      });
    }
  });
}

// ── Individual template suites ────────────────────────────────────────────────

templateSuite('wedding-01 Royal Mandap', w01Manifest, createW01, (m, manifest) => {
  expect(m.sections.length).toBeGreaterThanOrEqual(6);
  expect(m.sections.length).toBeLessThanOrEqual(10);

  // Section order from templates.md §6.1.
  expect(m.sections.map((s) => s.type)).toEqual([
    'hero',
    'hostMessage',
    'couple',
    'schedule',
    'countdown',
    'gallery',
    'venue',
    'familyList',
    'rsvp',
    'footer',
  ]);

  // The default document must obey its own manifest (sizes, fonts, icon choices, layouts).
  expect(checkAgainstManifest(m, manifest)).toEqual([]);

  // Placeholder dates are in the future, so the countdown is live and the RSVP deadline is open.
  const today = new Date().toISOString().slice(0, 10);
  expect(m.eventData.date! > today).toBe(true);
  expect(m.eventData.rsvp.deadline! > today).toBe(true);
  expect(m.eventData.rsvp.deadline! < m.eventData.date!).toBe(true);

  // No hard-coded past year left in visible copy.
  const allText = m.sections
    .flatMap((s) => s.elements)
    .map((e) => e.text?.value ?? '')
    .join('\n');
  expect(allText).toContain(String(new Date(m.eventData.date!).getUTCFullYear()));

  // One city everywhere (hero, venue, schedule, SEO).
  const city = 'Jaipur';
  expect(allText).not.toMatch(/Mumbai|Indore/);
  expect(m.eventData.venue!.address).toContain(city);
  expect(m.seo!.ogDescription).toContain(city);

  // Hero spec positions (templates.md): motif, arch photo, names, date, CTA.
  const hero = m.sections[0];
  const at = (id: string) => hero.elements.find((e) => e.id === id)!.layout;
  expect(at('w01-hero-motif')).toMatchObject({ x: 42, y: 4, w: 16, h: 12 });
  expect(at('w01-hero-couple')).toMatchObject({ x: 30, y: 20, w: 40, h: 48 });
  expect(at('w01-hero-names')).toMatchObject({ x: 10, y: 70, w: 80, h: 10 });
  expect(at('w01-hero-date')).toMatchObject({ x: 20, y: 83, w: 60, h: 6 });
  expect(at('w01-hero-cta')).toMatchObject({ x: 38, y: 91, w: 24, h: 5 });
  expect(hero.elements.find((e) => e.slot === 'hero.couple')!.image!.shape).toBe('arch');

  // Event timeline: 5 events, each with a node title slot for the TimelineRail decor.
  const timeline = m.sections.find((s) => s.type === 'schedule')!;
  const titleSlots = timeline.elements.filter((e) =>
    e.slot?.startsWith('timeline.title.'),
  );
  expect(titleSlots).toHaveLength(5);
  expect(m.eventData.schedule).toHaveLength(5);
  expect(manifest.sections.find((s) => s.type === 'schedule')!.maxItems).toBe(8);

  // Couple portraits are circles; gallery has 6 rounded tiles.
  const couple = m.sections.find((s) => s.type === 'couple')!;
  for (const slot of ['couple.groom', 'couple.bride']) {
    const el = couple.elements.find((e) => e.slot === slot)!;
    expect(el.image!.shape).toBe('circle');
  }
  const gallery = m.sections.find((s) => s.type === 'gallery')!;
  expect(gallery.elements.filter((e) => e.slot?.startsWith('gallery.'))).toHaveLength(6);

  // Every element, on desktop and on mobile, stays inside its section box.
  for (const s of m.sections) {
    for (const el of s.elements) {
      for (const l of [el.layout, { ...el.layout, ...el.layout.breakpoints?.mobile }]) {
        expect(l.x, `${el.id} x`).toBeGreaterThanOrEqual(0);
        expect(l.y, `${el.id} y`).toBeGreaterThanOrEqual(0);
        expect(l.x + l.w, `${el.id} right edge`).toBeLessThanOrEqual(100.01);
        expect(l.y + l.h, `${el.id} bottom edge`).toBeLessThanOrEqual(100.01);
      }
    }
  }

  // Photos with a circle shape must be round on screen: w% * width == h% * height.
  const sectionW = { desktop: 1200, mobile: 390 };
  for (const slot of ['couple.groom', 'couple.bride']) {
    const el = couple.elements.find((e) => e.slot === slot)!;
    const dh = sectionW.desktop / couple.aspectRatio;
    expect((el.layout.w / 100) * sectionW.desktop).toBeCloseTo(
      (el.layout.h / 100) * dh,
      -1,
    );
    const mob = { ...el.layout, ...el.layout.breakpoints!.mobile };
    const mh = sectionW.mobile / (couple.mobileAspectRatio ?? couple.aspectRatio);
    expect((mob.w / 100) * sectionW.mobile).toBeCloseTo((mob.h / 100) * mh, -1);
  }
});

templateSuite('wedding-02 Minimal Botanical', w02Manifest, createW02, (m) => {
  expect(m.sections.some((s) => s.type === 'story')).toBe(true);
  const story = m.sections.find((s) => s.type === 'story')!;
  expect(story.elements.filter((e) => e.kind === 'image').length).toBeGreaterThanOrEqual(
    4,
  );
});

templateSuite('engagement-01 Ring Glow', eng01Manifest, createEng01);
templateSuite('engagement-02 Editorial Duo', eng02Manifest, createEng02);

templateSuite('birthday-01 Confetti Pop', bday01Manifest, createBday01);
templateSuite('birthday-02 Elegant Milestone', bday02Manifest, createBday02);

templateSuite('anniversary-01 Years Together', ann01Manifest, createAnn01);
templateSuite('anniversary-02 Golden Jubilee', ann02Manifest, createAnn02);

templateSuite('bride-to-be-01 Blush Bachelorette', btb01Manifest, createBtb01);
templateSuite('bride-to-be-02 Spa and Sip', btb02Manifest, createBtb02);

templateSuite('groom-to-be-01 Whiskey Lounge', gtb01Manifest, createGtb01);
templateSuite('groom-to-be-02 Adventure Boys', gtb02Manifest, createGtb02);

templateSuite('baby-shower-01 Cloud Nine', bs01Manifest, createBs01);
templateSuite('baby-shower-02 Safari Cub', bs02Manifest, createBs02);

templateSuite('gender-reveal-01 Pink or Blue', gr01Manifest, createGr01);
templateSuite('gender-reveal-02 Mystery Box', gr02Manifest, createGr02);

templateSuite('naming-ceremony-01 Little Lotus', nc01Manifest, createNc01);
templateSuite('naming-ceremony-02 Tiny Moon', nc02Manifest, createNc02);

templateSuite('housewarming-01 Griha Pravesh', hw01Manifest, createHw01);
templateSuite('housewarming-02 Modern Home', hw02Manifest, createHw02);

templateSuite('religious-ceremony-01 Sacred Light', rc01Manifest, createRc01);
templateSuite('religious-ceremony-02 Serene Prayer', rc02Manifest, createRc02);

templateSuite('graduation-01 Cap and Gown', grad01Manifest, createGrad01);
templateSuite('graduation-02 Future Bright', grad02Manifest, createGrad02);

templateSuite('retirement-01 Next Chapter', ret01Manifest, createRet01);
templateSuite('retirement-02 Sunset Celebration', ret02Manifest, createRet02);

templateSuite('corporate-event-01 Executive Summit', corp01Manifest, createCorp01);
templateSuite('corporate-event-02 Launch Party', corp02Manifest, createCorp02);

templateSuite('party-get-together-01 Neon Night', pgt01Manifest, createPgt01);
templateSuite('party-get-together-02 Backyard Brunch', pgt02Manifest, createPgt02);

// ── Template registry ─────────────────────────────────────────────────────────

describe('Template registry', () => {
  it('getTemplate("wedding-01") returns an entry', () => {
    const entry = getTemplate('wedding-01');
    expect(entry.manifest.templateId).toBe('wedding-01');
    expect(typeof entry.createDefaultMetadata).toBe('function');
  });

  it('getTemplate("wedding-02") returns an entry', () => {
    const entry = getTemplate('wedding-02');
    expect(entry.manifest.templateId).toBe('wedding-02');
  });

  it('getTemplate("groom-to-be-01") returns an entry', () => {
    const entry = getTemplate('groom-to-be-01');
    expect(entry.manifest.templateId).toBe('groom-to-be-01');
  });

  it('getTemplate("groom-to-be-02") returns an entry', () => {
    const entry = getTemplate('groom-to-be-02');
    expect(entry.manifest.templateId).toBe('groom-to-be-02');
  });

  it('getTemplate() throws for unknown id', () => {
    expect(() => getTemplate('unknown-99')).toThrow();
  });

  it('listTemplates() returns all registered templates', () => {
    expect(listTemplates().length).toBe(38);
  });

  it('listTemplates("wedding") returns 10 wedding templates', () => {
    const wedding = listTemplates('wedding');
    expect(wedding.length).toBe(10);
    expect(wedding.every((e) => e.manifest.eventType === 'wedding')).toBe(true);
  });

  it('listTemplates("engagement") returns 2 engagement templates', () => {
    const engagement = listTemplates('engagement');
    expect(engagement.length).toBe(2);
    expect(engagement.every((e) => e.manifest.eventType === 'engagement')).toBe(true);
  });

  it('listTemplates("groom-to-be") returns 2 groom-to-be templates', () => {
    const groom = listTemplates('groom-to-be');
    expect(groom.length).toBe(2);
    expect(groom.every((e) => e.manifest.eventType === 'groom-to-be')).toBe(true);
  });

  it('every registered entry has a matching manifest + factory', () => {
    for (const entry of listTemplates()) {
      expect(entry.manifest).toBeDefined();
      expect(typeof entry.createDefaultMetadata).toBe('function');
    }
  });

  it('all 15 event types have templates registered', () => {
    const eventTypes = [
      { type: 'wedding', count: 10 },
      { type: 'engagement', count: 2 },
      { type: 'birthday', count: 2 },
      { type: 'anniversary', count: 2 },
      { type: 'bride-to-be', count: 2 },
      { type: 'groom-to-be', count: 2 },
      { type: 'baby-shower', count: 2 },
      { type: 'gender-reveal', count: 2 },
      { type: 'naming-ceremony', count: 2 },
      { type: 'housewarming', count: 2 },
      { type: 'religious-ceremony', count: 2 },
      { type: 'graduation', count: 2 },
      { type: 'retirement', count: 2 },
      { type: 'corporate-event', count: 2 },
      { type: 'party-get-together', count: 2 },
    ] as const;
    for (const { type, count } of eventTypes) {
      expect(listTemplates(type).length).toBe(count);
    }
  });

  it('every registered template clubs Save the Date, Share icons, and closing message into the footer section', () => {
    for (const entry of listTemplates()) {
      expect(TemplateManifestSchema.safeParse(entry.manifest).success).toBe(true);
      const m = entry.createDefaultMetadata(DRAFT_ID);
      expect(validateMetadata(m).success).toBe(true);
      expect(collectIds(m)).toEqual([]);

      const types = m.sections.map((s) => s.type);
      expect(types).toContain('countdown');
      expect(types).toContain('venue');
      expect(types).not.toContain('saveTheDate');
      expect(types).not.toContain('share');
      expect(types[types.length - 1]).toBe('footer');

      const footer = m.sections[m.sections.length - 1];
      const actions = footer.elements
        .filter((e) => e.kind === 'button')
        .map((e) => e.button?.action);
      expect(actions).toEqual(
        expect.arrayContaining([
          'calendar',
          'calendarGoogle',
          'shareCopy',
          'shareWhatsapp',
          'shareEmail',
          'shareInstagram',
        ]),
      );

      const violations = checkAgainstManifest(m, entry.manifest);
      const footerViolations = violations.filter((v) => {
        const idx = typeof v.path[1] === 'number' ? v.path[1] : -1;
        return idx === m.sections.length - 1;
      });
      expect(footerViolations).toEqual([]);
    }
  });
});
