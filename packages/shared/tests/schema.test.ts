import { describe, expect, it } from 'vitest';
import {
  EVENT_TYPES,
  EVENT_TYPE_REGISTRY,
  getEventTypeInfo,
  isEventType,
  HexColorSchema,
  TemplateManifestSchema,
  checkAgainstManifest,
  validateMetadata,
  MAX_METADATA_BYTES,
} from '../src';
import { makeManifest, makeMetadata } from './fixtures';

describe('event type registry', () => {
  it('has the 15 required types, each registered exactly once', () => {
    expect(EVENT_TYPES).toHaveLength(15);
    expect(EVENT_TYPE_REGISTRY.map((e) => e.id)).toEqual([...EVENT_TYPES]);
    expect(new Set(EVENT_TYPE_REGISTRY.map((e) => e.id)).size).toBe(15);
  });

  it('has complete, valid info for every type', () => {
    for (const info of EVENT_TYPE_REGISTRY) {
      expect(info.label.length).toBeGreaterThan(0);
      expect(info.icon.length).toBeGreaterThan(0);
      expect(info.description.length).toBeGreaterThan(0);
      expect(HexColorSchema.safeParse(info.accentColor).success).toBe(true);
    }
  });

  it('looks up and guards types', () => {
    expect(getEventTypeInfo('birthday').label).toBe('Birthday');
    expect(isEventType('wedding')).toBe(true);
    expect(isEventType('funeral')).toBe(false);
  });
});

describe('validateMetadata', () => {
  it('accepts a valid document', () => {
    const result = validateMetadata(makeMetadata());
    expect(result.success).toBe(true);
  });

  it('can represent every field the product requires', () => {
    const m = makeMetadata();
    const hero = m.sections[0]!;
    const title = hero.elements[0]!;
    const photo = hero.elements[1]!;
    expect(title.text?.value).toBeDefined(); // text value
    expect(title.style?.fontFamily).toBeDefined(); // font
    expect(title.style?.fontSize).toBeDefined(); // font size
    expect(title.style?.color).toBeDefined(); // colour
    expect(photo.image?.orientation).toBeDefined(); // image orientation
    expect(photo.layout.w).toBeDefined(); // image size
    expect(photo.layout.h).toBeDefined();
    expect(photo.layout.x).toBeDefined(); // position
    expect(photo.layout.y).toBeDefined();
    expect(m.sections.map((s) => s.id)).toEqual(['sec_hero', 'sec_footer']); // section order
  });

  it('rejects unknown keys at every level', () => {
    const root = { ...makeMetadata(), extra: 1 };
    expect(validateMetadata(root).success).toBe(false);

    const nested = makeMetadata();
    (nested.sections[0]!.elements[0]!.layout as Record<string, unknown>).bogus = true;
    expect(validateMetadata(nested).success).toBe(false);
  });

  it('rejects an unsupported schemaVersion and an unknown event type', () => {
    expect(validateMetadata({ ...makeMetadata(), schemaVersion: 2 }).success).toBe(false);
    const m = makeMetadata();
    (m.meta as unknown as Record<string, unknown>).eventType = 'funeral';
    expect(validateMetadata(m).success).toBe(false);
  });

  it('requires templateId to match eventType and templateNo', () => {
    const m = makeMetadata();
    m.meta.templateId = 'birthday-01';
    const result = validateMetadata(m);
    expect(result.success).toBe(false);
    if (!result.success) expect(result.issues[0]!.path).toEqual(['meta', 'templateId']);
  });

  it('requires kind-specific content', () => {
    const m = makeMetadata();
    delete m.sections[0]!.elements[0]!.text;
    const result = validateMetadata(m);
    expect(result.success).toBe(false);
  });

  it('rejects duplicate ids across sections and elements', () => {
    const m = makeMetadata();
    m.sections[1]!.id = 'sec_hero';
    expect(validateMetadata(m).success).toBe(false);

    const m2 = makeMetadata();
    m2.sections[1]!.id = 'el_title';
    expect(validateMetadata(m2).success).toBe(false);
  });

  it('rejects unsafe URLs and malformed values', () => {
    const js = makeMetadata();
    js.sections[0]!.elements[1]!.image!.url = 'javascript:alert(1)';
    expect(validateMetadata(js).success).toBe(false);

    const protoRelative = makeMetadata();
    protoRelative.sections[0]!.elements[1]!.image!.url = '//evil.example/x.png';
    expect(validateMetadata(protoRelative).success).toBe(false);

    const gradient = makeMetadata();
    gradient.sections[1]!.background.value =
      'linear-gradient(red, url(http://evil.example/x))';
    expect(validateMetadata(gradient).success).toBe(false);

    const badColour = makeMetadata();
    badColour.theme.palette.primary = 'red';
    expect(validateMetadata(badColour).success).toBe(false);

    const badDate = makeMetadata();
    badDate.eventData.date = '14/02/2026';
    expect(validateMetadata(badDate).success).toBe(false);
  });

  it('rejects documents above the size cap', () => {
    const m = makeMetadata();
    m.eventData.hosts = [{ name: 'x'.repeat(200) }];
    const huge = { ...m, padding: 'x'.repeat(MAX_METADATA_BYTES) };
    const result = validateMetadata(huge);
    expect(result.success).toBe(false);
    if (!result.success) expect(result.issues[0]!.message).toMatch(/exceeds/);
  });

  it('rejects non-objects without throwing', () => {
    expect(validateMetadata(null).success).toBe(false);
    expect(validateMetadata('hello').success).toBe(false);
    expect(validateMetadata(undefined).success).toBe(false);
  });
});

describe('template manifest', () => {
  it('accepts a valid manifest', () => {
    expect(TemplateManifestSchema.safeParse(makeManifest()).success).toBe(true);
  });

  it('rejects an inconsistent templateId or inverted size limits', () => {
    expect(
      TemplateManifestSchema.safeParse({ ...makeManifest(), templateId: 'wedding-02' })
        .success,
    ).toBe(false);
    const bad = makeManifest();
    bad.sizeLimits.text = { minW: 50, minH: 3, maxW: 10, maxH: 60 };
    expect(TemplateManifestSchema.safeParse(bad).success).toBe(false);
  });

  it('reports no violations for compliant metadata', () => {
    expect(checkAgainstManifest(makeMetadata(), makeManifest())).toEqual([]);
  });

  it('flags disallowed fonts, variants, sizes, hidden locked sections and missing required sections', () => {
    const m = makeMetadata();
    m.sections[0]!.elements[0]!.style!.fontFamily = 'Comic Sans MS';
    m.sections[0]!.layoutVariant = 'unknown';
    m.sections[0]!.elements[1]!.layout.w = 5;
    m.sections[0]!.visible = false;
    const messages = checkAgainstManifest(m, makeManifest()).map((v) => v.message);
    expect(messages.some((s) => s.includes('Comic Sans MS'))).toBe(true);
    expect(messages.some((s) => s.includes('Layout "unknown"'))).toBe(true);
    expect(messages.some((s) => s.includes('Size must stay'))).toBe(true);
    expect(messages.some((s) => s.includes('cannot be hidden'))).toBe(true);

    const noHero = makeMetadata();
    noHero.sections = noHero.sections.filter((s) => s.type !== 'hero');
    expect(
      checkAgainstManifest(noHero, makeManifest()).some((v) =>
        v.message.includes('required'),
      ),
    ).toBe(true);
  });

  it('flags section types that are neither default nor addable', () => {
    const m = makeMetadata();
    m.sections[1]!.type = 'video';
    expect(
      checkAgainstManifest(m, makeManifest()).some((v) => v.message.includes('"video"')),
    ).toBe(true);
  });
});
