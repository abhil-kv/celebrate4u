// packages/shared/src/utils.ts
// Canonical JSON, content hashing, migration and validation for InvitationMetadata.

import type { z } from 'zod';
import {
  CURRENT_SCHEMA_VERSION,
  InvitationMetadataSchema,
  MAX_METADATA_BYTES,
  type InvitationMetadata,
} from './metadata';

// ---------------------------------------------------------------------------
// Canonical JSON
// ---------------------------------------------------------------------------

/**
 * Deterministic JSON: object keys sorted lexicographically at every level, array order preserved,
 * `undefined` object values omitted (as JSON.stringify does). Throws on non-finite numbers, which
 * JSON cannot represent.
 */
export function canonicalJson(value: unknown): string {
  return JSON.stringify(sortKeys(value));
}

function sortKeys(value: unknown): unknown {
  if (Array.isArray(value))
    return value.map((v) => (v === undefined ? null : sortKeys(v)));
  if (value !== null && typeof value === 'object') {
    const src = value as Record<string, unknown>;
    const out: Record<string, unknown> = {};
    for (const key of Object.keys(src).sort()) {
      if (src[key] !== undefined) out[key] = sortKeys(src[key]);
    }
    return out;
  }
  if (typeof value === 'number' && !Number.isFinite(value)) {
    throw new Error('canonicalJson: non-finite number');
  }
  return value;
}

/**
 * SHA-256 (hex) of the canonical JSON. Used to detect "no changes" and for ETag caching.
 * Uses Web Crypto (Node >= 20 and browsers), so the shared package stays bundler-friendly.
 * Volatile fields (`meta.updatedAt`, `meta.lastSavedLocalAt`) are excluded so a pure re-save does
 * not change the hash.
 */
export async function contentHash(metadata: InvitationMetadata): Promise<string> {
  const stableMeta: Record<string, unknown> = { ...metadata.meta };
  delete stableMeta.updatedAt;
  delete stableMeta.lastSavedLocalAt;
  const bytes = new TextEncoder().encode(
    canonicalJson({ ...metadata, meta: stableMeta }),
  );
  const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join(
    '',
  );
}

// ---------------------------------------------------------------------------
// Migration
// ---------------------------------------------------------------------------

/** A migration upgrades a document from schemaVersion N to N + 1. */
export type Migration = (doc: Record<string, unknown>) => Record<string, unknown>;

/**
 * Keyed by the version the migration upgrades FROM. Empty while CURRENT_SCHEMA_VERSION is 1.
 * When bumping the schema, add `[oldVersion]: (doc) => ({ ...doc, ... })` here.
 */
export const MIGRATIONS: Readonly<Record<number, Migration>> = {};

export class MigrationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'MigrationError';
  }
}

/**
 * Upgrades a stored document to CURRENT_SCHEMA_VERSION. Does not validate the result; call
 * validateMetadata() afterwards. Pure: the input is not mutated.
 */
export function migrate(
  input: unknown,
  migrations: Readonly<Record<number, Migration>> = MIGRATIONS,
  targetVersion: number = CURRENT_SCHEMA_VERSION,
): Record<string, unknown> {
  if (input === null || typeof input !== 'object' || Array.isArray(input)) {
    throw new MigrationError('Metadata must be an object');
  }
  let doc = structuredClone(input) as Record<string, unknown>;
  let version = doc.schemaVersion;
  if (typeof version !== 'number' || !Number.isInteger(version) || version < 1) {
    throw new MigrationError('Metadata has no valid schemaVersion');
  }
  if (version > targetVersion) {
    throw new MigrationError(
      `Metadata schemaVersion ${version} is newer than supported ${targetVersion}`,
    );
  }
  while (version < targetVersion) {
    const step = migrations[version];
    if (!step) throw new MigrationError(`No migration from schemaVersion ${version}`);
    doc = { ...step(doc), schemaVersion: version + 1 };
    version += 1;
  }
  return doc;
}

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

export interface ValidationIssue {
  path: (string | number)[];
  message: string;
}

export type ValidationResult =
  | { success: true; data: InvitationMetadata }
  | { success: false; issues: ValidationIssue[] };

function fromZod(error: z.ZodError): ValidationIssue[] {
  return error.issues.map((i) => ({ path: i.path, message: i.message }));
}

/**
 * Validates an unknown value as InvitationMetadata (strict: unknown keys are rejected) and enforces
 * the size cap. Used on the client before submit and on the server on every write.
 * Does not migrate; run migrate() first for stored documents.
 */
export function validateMetadata(input: unknown): ValidationResult {
  let size: number;
  try {
    size = new TextEncoder().encode(JSON.stringify(input) ?? '').length;
  } catch {
    return {
      success: false,
      issues: [{ path: [], message: 'Metadata is not serialisable' }],
    };
  }
  if (size > MAX_METADATA_BYTES) {
    return {
      success: false,
      issues: [{ path: [], message: `Metadata exceeds ${MAX_METADATA_BYTES} bytes` }],
    };
  }
  const parsed = InvitationMetadataSchema.safeParse(input);
  return parsed.success
    ? { success: true, data: parsed.data }
    : { success: false, issues: fromZod(parsed.error) };
}

/** migrate() + validateMetadata() in one call, for documents loaded from storage. */
export function parseStoredMetadata(input: unknown): ValidationResult {
  try {
    return validateMetadata(migrate(input));
  } catch (err) {
    if (err instanceof MigrationError) {
      return {
        success: false,
        issues: [{ path: ['schemaVersion'], message: err.message }],
      };
    }
    throw err;
  }
}

/** Strips server-only fields before sending metadata to anonymous visitors. */
export function toPublicMetadata(metadata: InvitationMetadata): InvitationMetadata {
  const privacy: Record<string, unknown> = { ...metadata.privacy };
  delete privacy.passcodeHash;
  return { ...metadata, privacy: privacy as InvitationMetadata['privacy'] };
}
