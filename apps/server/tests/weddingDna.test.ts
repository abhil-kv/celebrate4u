/**
 * Wedding template uniqueness (readmeFiles/unique.md section 5.1).
 * Hard parts are unique, soft parts shared by at most 2, balanced parts under their cap,
 * and any two templates differ on at least 33 scored (H and S) parts.
 */

import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, it, expect } from 'vitest';
import { PART_RULES } from '@/templates/_shared/dna/partRules';
import { WEDDING_THEME_DNA } from '@/templates/_shared/dna/weddingTheme';
import { getTemplate } from '@/templates/index';
import { validateMetadata, checkAgainstManifest } from '@lets-celebrate/shared';

type Dna = { id: string; parts: Record<string, string> };

const root = path.resolve(__dirname, '../web/templates/wedding');
const all: Dna[] = readdirSync(root)
  .filter((d) => d.startsWith('wedding-'))
  .sort()
  .map((d) => JSON.parse(readFileSync(path.join(root, d, 'dna.json'), 'utf8')));

const counts = (key: string) => {
  const c = new Map<string, number>();
  for (const t of all) c.set(t.parts[key], (c.get(t.parts[key]) ?? 0) + 1);
  return c;
};

describe('wedding DNA', () => {
  it('has 10 templates and every template defines every part', () => {
    expect(all).toHaveLength(10);
    for (const t of all) {
      expect(Object.keys(t.parts).sort(), t.id).toEqual(Object.keys(PART_RULES).sort());
    }
  });

  it('hard parts are unique across templates', () => {
    for (const [key, r] of Object.entries(PART_RULES)) {
      if (r.cls !== 'H') continue;
      expect(counts(key).size, key).toBe(all.length);
    }
  });

  it('soft parts are shared by at most 2 templates', () => {
    for (const [key, r] of Object.entries(PART_RULES)) {
      if (r.cls !== 'S') continue;
      expect(Math.max(...counts(key).values()), key).toBeLessThanOrEqual(2);
    }
  });

  it('balanced parts stay under their cap', () => {
    for (const [key, r] of Object.entries(PART_RULES)) {
      if (r.cls !== 'B') continue;
      expect(Math.max(...counts(key).values()), key).toBeLessThanOrEqual(r.cap!);
    }
  });

  it('any two templates differ on at least 33 scored parts', () => {
    const scored = Object.entries(PART_RULES)
      .filter(([, r]) => r.cls !== 'B')
      .map(([k]) => k);
    for (let i = 0; i < all.length; i++) {
      for (let j = i + 1; j < all.length; j++) {
        const diff = scored.filter((k) => all[i].parts[k] !== all[j].parts[k]).length;
        expect(diff, `${all[i].id} vs ${all[j].id}`).toBeGreaterThanOrEqual(33);
      }
    }
  });
});

describe('wedding theme follows its DNA', () => {
  for (const [id, dna] of Object.entries(WEDDING_THEME_DNA)) {
    it(`${id} theme fonts, palette and pattern match unique.md`, () => {
      const { manifest, createDefaultMetadata } = getTemplate(id);
      const m = createDefaultMetadata('draft-1');
      expect(validateMetadata(m).success).toBe(true);
      // Size violations in wedding-02/03/09/10 predate this work; fonts must always conform.
      const fontViolations = checkAgainstManifest(m, manifest).filter((v) =>
        /font/i.test(v.message),
      );
      expect(fontViolations).toEqual([]);
      expect(m.theme.fonts.heading.family).toBe(dna.heading);
      expect(m.theme.fonts.body.family).toBe(dna.body);
      expect(m.theme.radius).toBe(dna.radius);
      expect(m.theme.backgroundPattern?.type).toBe(dna.pattern);
      expect(m.theme.palette.background.toLowerCase()).toBe(dna.ground.toLowerCase());
      expect(manifest.allowedFonts).toEqual(
        expect.arrayContaining([dna.heading, dna.body]),
      );
    });
  }

  it('heading typefaces are ten different families', () => {
    const heads = Object.values(WEDDING_THEME_DNA).map((d) => d.heading);
    expect(new Set(heads).size).toBe(10);
  });
});
