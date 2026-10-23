import { describe, expect, it } from 'vitest';
import {
  MigrationError,
  canonicalJson,
  contentHash,
  migrate,
  parseStoredMetadata,
  toPublicMetadata,
  validateMetadata,
  type Migration,
} from '../src';
import { makeMetadata } from './fixtures';

/** Deep copy with object keys in reverse order, to prove hashing ignores insertion order. */
function reverseKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(reverseKeys);
  if (value !== null && typeof value === 'object') {
    const src = value as Record<string, unknown>;
    return Object.fromEntries(
      Object.keys(src)
        .reverse()
        .map((k) => [k, reverseKeys(src[k])]),
    );
  }
  return value;
}

describe('canonicalJson', () => {
  it('is independent of key insertion order, at every depth', () => {
    const a = { b: 1, a: { d: 2, c: [1, { z: 1, y: 2 }] } };
    const b = { a: { c: [1, { y: 2, z: 1 }], d: 2 }, b: 1 };
    expect(canonicalJson(a)).toBe(canonicalJson(b));
    expect(canonicalJson(a)).toBe('{"a":{"c":[1,{"y":2,"z":1}],"d":2},"b":1}');
  });

  it('preserves array order and omits undefined object values', () => {
    expect(canonicalJson([3, 1, 2])).toBe('[3,1,2]');
    expect(canonicalJson({ a: undefined, b: 1 })).toBe('{"b":1}');
    expect(canonicalJson([undefined])).toBe('[null]');
  });

  it('throws on non-finite numbers', () => {
    expect(() => canonicalJson({ a: Number.NaN })).toThrow();
    expect(() => canonicalJson({ a: Infinity })).toThrow();
  });
});

describe('contentHash', () => {
  it('is a 64-char hex SHA-256 and stable across key order', async () => {
    const m = makeMetadata();
    const reordered = reverseKeys(m) as typeof m;
    const h = await contentHash(m);
    expect(h).toMatch(/^[0-9a-f]{64}$/);
    expect(await contentHash(reordered)).toBe(h);
  });

  it('ignores volatile timestamps but changes when content changes', async () => {
    const m = makeMetadata();
    const base = await contentHash(m);

    const resaved = makeMetadata();
    resaved.meta.updatedAt = '2030-01-01T00:00:00.000Z';
    resaved.meta.lastSavedLocalAt = '2030-01-01T00:00:01.000Z';
    expect(await contentHash(resaved)).toBe(base);

    const edited = makeMetadata();
    edited.sections[0]!.elements[0]!.text!.value = 'Changed';
    expect(await contentHash(edited)).not.toBe(base);

    const reordered = makeMetadata();
    reordered.sections.reverse();
    expect(await contentHash(reordered)).not.toBe(base);
  });
});

describe('migrate', () => {
  it('returns a copy for a current-version document and does not mutate the input', () => {
    const m = makeMetadata();
    const out = migrate(m);
    expect(out).toEqual(m);
    expect(out).not.toBe(m);
  });

  it('applies migrations in order up to the target version', () => {
    const migrations: Record<number, Migration> = {
      1: (doc) => ({ ...doc, addedInV2: true }),
      2: (doc) => ({ ...doc, addedInV3: true }),
    };
    const input = { schemaVersion: 1 };
    const out = migrate(input, migrations, 3);
    expect(out).toEqual({ schemaVersion: 3, addedInV2: true, addedInV3: true });
    expect(input).toEqual({ schemaVersion: 1 });
  });

  it('fails clearly for missing steps, future versions and bad input', () => {
    expect(() => migrate({ schemaVersion: 1 }, {}, 2)).toThrow(MigrationError);
    expect(() => migrate({ schemaVersion: 5 })).toThrow(/newer/);
    expect(() => migrate({})).toThrow(MigrationError);
    expect(() => migrate({ schemaVersion: 0 })).toThrow(MigrationError);
    expect(() => migrate(null)).toThrow(MigrationError);
    expect(() => migrate([])).toThrow(MigrationError);
  });
});

describe('parseStoredMetadata', () => {
  it('migrates then validates', () => {
    expect(parseStoredMetadata(makeMetadata()).success).toBe(true);
  });

  it('reports migration problems as validation issues instead of throwing', () => {
    const result = parseStoredMetadata({ schemaVersion: 99 });
    expect(result.success).toBe(false);
    if (!result.success) expect(result.issues[0]!.path).toEqual(['schemaVersion']);
  });
});

describe('toPublicMetadata', () => {
  it('strips the passcode hash and leaves the rest valid', () => {
    const m = makeMetadata();
    m.privacy.passcodeHash = '$2b$12$secret';
    const pub = toPublicMetadata(m);
    expect('passcodeHash' in pub.privacy).toBe(false);
    expect(pub.privacy.noIndex).toBe(false);
    expect(m.privacy.passcodeHash).toBe('$2b$12$secret');
    expect(validateMetadata(pub).success).toBe(true);
  });
});
