import { type InvitationMetadata } from './metadata';
/**
 * Deterministic JSON: object keys sorted lexicographically at every level, array order preserved,
 * `undefined` object values omitted (as JSON.stringify does). Throws on non-finite numbers, which
 * JSON cannot represent.
 */
export declare function canonicalJson(value: unknown): string;
/**
 * SHA-256 (hex) of the canonical JSON. Used to detect "no changes" and for ETag caching.
 * Uses Web Crypto (Node >= 20 and browsers), so the shared package stays bundler-friendly.
 * Volatile fields (`meta.updatedAt`, `meta.lastSavedLocalAt`) are excluded so a pure re-save does
 * not change the hash.
 */
export declare function contentHash(metadata: InvitationMetadata): Promise<string>;
/** A migration upgrades a document from schemaVersion N to N + 1. */
export type Migration = (doc: Record<string, unknown>) => Record<string, unknown>;
/**
 * Keyed by the version the migration upgrades FROM. Empty while CURRENT_SCHEMA_VERSION is 1.
 * When bumping the schema, add `[oldVersion]: (doc) => ({ ...doc, ... })` here.
 */
export declare const MIGRATIONS: Readonly<Record<number, Migration>>;
export declare class MigrationError extends Error {
  constructor(message: string);
}
/**
 * Upgrades a stored document to CURRENT_SCHEMA_VERSION. Does not validate the result; call
 * validateMetadata() afterwards. Pure: the input is not mutated.
 */
export declare function migrate(
  input: unknown,
  migrations?: Readonly<Record<number, Migration>>,
  targetVersion?: number,
): Record<string, unknown>;
export interface ValidationIssue {
  path: (string | number)[];
  message: string;
}
export type ValidationResult =
  | {
      success: true;
      data: InvitationMetadata;
    }
  | {
      success: false;
      issues: ValidationIssue[];
    };
/**
 * Validates an unknown value as InvitationMetadata (strict: unknown keys are rejected) and enforces
 * the size cap. Used on the client before submit and on the server on every write.
 * Does not migrate; run migrate() first for stored documents.
 */
export declare function validateMetadata(input: unknown): ValidationResult;
/** migrate() + validateMetadata() in one call, for documents loaded from storage. */
export declare function parseStoredMetadata(input: unknown): ValidationResult;
/** Strips server-only fields before sending metadata to anonymous visitors. */
export declare function toPublicMetadata(
  metadata: InvitationMetadata,
): InvitationMetadata;
//# sourceMappingURL=utils.d.ts.map
