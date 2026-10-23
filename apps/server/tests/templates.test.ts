/**
 * Template engine tests (Step 4)
 *
 * Validates that:
 * 1. Both wedding createDefaultMetadata() factories return documents that pass validateMetadata().
 * 2. Both manifests are valid TemplateManifests (Zod parse).
 * 3. The manifest templateId and metadata.meta.templateId match.
 * 4. Every section id and element id in the default metadata is unique.
 * 5. getTemplate() throws for an unknown id.
 * 6. listTemplates() filters by eventType.
 */

import { describe, it, expect } from 'vitest';
import { validateMetadata } from '@lets-celebrate/shared';
import { TemplateManifestSchema } from '@lets-celebrate/shared';

// ── Wedding-01 ────────────────────────────────────────────────────────────────
import { manifest as w01Manifest } from '@/templates/wedding/wedding-01-royal-mandap/manifest';
import { createDefaultMetadata as createW01 } from '@/templates/wedding/wedding-01-royal-mandap/defaultMetadata';

// ── Wedding-02 ────────────────────────────────────────────────────────────────
import { manifest as w02Manifest } from '@/templates/wedding/wedding-02-minimal-botanical/manifest';
import { createDefaultMetadata as createW02 } from '@/templates/wedding/wedding-02-minimal-botanical/defaultMetadata';

// ── Registry ─────────────────────────────────────────────────────────────────
import { getTemplate, listTemplates } from '@/templates/index';

const DRAFT_ID = 'test-draft-abc123';

// ── Helper ────────────────────────────────────────────────────────────────────

function collectIds(metadata: ReturnType<typeof createW01>) {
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

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('wedding-01 Royal Mandap', () => {
  it('manifest passes TemplateManifestSchema', () => {
    const result = TemplateManifestSchema.safeParse(w01Manifest);
    if (!result.success) {
      console.error('Manifest issues:', result.error.issues);
    }
    expect(result.success).toBe(true);
  });

  it('createDefaultMetadata passes validateMetadata()', () => {
    const metadata = createW01(DRAFT_ID);
    const result = validateMetadata(metadata);
    if (!result.success) {
      console.error('Validation issues:', result.issues);
    }
    expect(result.success).toBe(true);
  });

  it('has no duplicate section or element ids', () => {
    const dups = collectIds(createW01(DRAFT_ID));
    expect(dups).toEqual([]);
  });

  it('manifest.templateId matches metadata.meta.templateId', () => {
    const metadata = createW01(DRAFT_ID);
    expect(metadata.meta.templateId).toBe(w01Manifest.templateId);
  });

  it('has 6-10 sections (spec requirement)', () => {
    // The wedding-01 spec lists 10 sections; IDEA.md says 6-9 as a general rule
    // but templates.md overrides this for the Royal Mandap layout.
    const metadata = createW01(DRAFT_ID);
    expect(metadata.sections.length).toBeGreaterThanOrEqual(6);
    expect(metadata.sections.length).toBeLessThanOrEqual(10);
  });

  it('hero section is first and visible', () => {
    const metadata = createW01(DRAFT_ID);
    expect(metadata.sections[0].type).toBe('hero');
    expect(metadata.sections[0].visible).toBe(true);
  });

  it('footer section is last and visible', () => {
    const metadata = createW01(DRAFT_ID);
    const last = metadata.sections[metadata.sections.length - 1];
    expect(last.type).toBe('footer');
    expect(last.visible).toBe(true);
  });

  it('all element ids are non-empty strings', () => {
    const metadata = createW01(DRAFT_ID);
    for (const section of metadata.sections) {
      for (const el of section.elements) {
        expect(typeof el.id).toBe('string');
        expect(el.id.length).toBeGreaterThan(0);
      }
    }
  });

  it('schemaVersion is 1', () => {
    expect(createW01(DRAFT_ID).schemaVersion).toBe(1);
  });
});

describe('wedding-02 Minimal Botanical', () => {
  it('manifest passes TemplateManifestSchema', () => {
    const result = TemplateManifestSchema.safeParse(w02Manifest);
    if (!result.success) {
      console.error('Manifest issues:', result.error.issues);
    }
    expect(result.success).toBe(true);
  });

  it('createDefaultMetadata passes validateMetadata()', () => {
    const metadata = createW02(DRAFT_ID);
    const result = validateMetadata(metadata);
    if (!result.success) {
      console.error('Validation issues:', result.issues);
    }
    expect(result.success).toBe(true);
  });

  it('has no duplicate section or element ids', () => {
    const dups = collectIds(createW02(DRAFT_ID));
    expect(dups).toEqual([]);
  });

  it('manifest.templateId matches metadata.meta.templateId', () => {
    const metadata = createW02(DRAFT_ID);
    expect(metadata.meta.templateId).toBe(w02Manifest.templateId);
  });

  it('has 6-9 sections (spec requirement)', () => {
    const metadata = createW02(DRAFT_ID);
    expect(metadata.sections.length).toBeGreaterThanOrEqual(6);
    expect(metadata.sections.length).toBeLessThanOrEqual(9);
  });

  it('hero section is first and visible', () => {
    const metadata = createW02(DRAFT_ID);
    expect(metadata.sections[0].type).toBe('hero');
    expect(metadata.sections[0].visible).toBe(true);
  });

  it('footer section is last and visible', () => {
    const metadata = createW02(DRAFT_ID);
    const last = metadata.sections[metadata.sections.length - 1];
    expect(last.type).toBe('footer');
    expect(last.visible).toBe(true);
  });

  it('has a story section (spec: polaroid gallery)', () => {
    const metadata = createW02(DRAFT_ID);
    expect(metadata.sections.some((s) => s.type === 'story')).toBe(true);
  });

  it('story section has at least 4 image elements', () => {
    const metadata = createW02(DRAFT_ID);
    const story = metadata.sections.find((s) => s.type === 'story')!;
    const images = story.elements.filter((e) => e.kind === 'image');
    expect(images.length).toBeGreaterThanOrEqual(4);
  });

  it('schemaVersion is 1', () => {
    expect(createW02(DRAFT_ID).schemaVersion).toBe(1);
  });
});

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

  it('getTemplate() throws for unknown id', () => {
    expect(() => getTemplate('unknown-99')).toThrow();
  });

  it('listTemplates() returns all registered templates', () => {
    const all = listTemplates();
    expect(all.length).toBe(2);
  });

  it('listTemplates("wedding") returns 2 wedding templates', () => {
    const wedding = listTemplates('wedding');
    expect(wedding.length).toBe(2);
    expect(wedding.every((e) => e.manifest.eventType === 'wedding')).toBe(true);
  });

  it('listTemplates("engagement") returns empty (not yet built)', () => {
    const engagement = listTemplates('engagement');
    expect(engagement.length).toBe(0);
  });
});
