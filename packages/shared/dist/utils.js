'use strict';
// packages/shared/src/utils.ts
// Canonical JSON, content hashing, migration and validation for InvitationMetadata.
Object.defineProperty(exports, '__esModule', { value: true });
exports.MigrationError = exports.MIGRATIONS = void 0;
exports.canonicalJson = canonicalJson;
exports.contentHash = contentHash;
exports.migrate = migrate;
exports.validateMetadata = validateMetadata;
exports.parseStoredMetadata = parseStoredMetadata;
exports.toPublicMetadata = toPublicMetadata;
const metadata_1 = require('./metadata');
// ---------------------------------------------------------------------------
// Canonical JSON
// ---------------------------------------------------------------------------
/**
 * Deterministic JSON: object keys sorted lexicographically at every level, array order preserved,
 * `undefined` object values omitted (as JSON.stringify does). Throws on non-finite numbers, which
 * JSON cannot represent.
 */
function canonicalJson(value) {
  return JSON.stringify(sortKeys(value));
}
function sortKeys(value) {
  if (Array.isArray(value))
    return value.map((v) => (v === undefined ? null : sortKeys(v)));
  if (value !== null && typeof value === 'object') {
    const src = value;
    const out = {};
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
async function contentHash(metadata) {
  const stableMeta = { ...metadata.meta };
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
/**
 * Keyed by the version the migration upgrades FROM. Empty while CURRENT_SCHEMA_VERSION is 1.
 * When bumping the schema, add `[oldVersion]: (doc) => ({ ...doc, ... })` here.
 */
exports.MIGRATIONS = {};
class MigrationError extends Error {
  constructor(message) {
    super(message);
    this.name = 'MigrationError';
  }
}
exports.MigrationError = MigrationError;
/**
 * Upgrades a stored document to CURRENT_SCHEMA_VERSION. Does not validate the result; call
 * validateMetadata() afterwards. Pure: the input is not mutated.
 */
function migrate(
  input,
  migrations = exports.MIGRATIONS,
  targetVersion = metadata_1.CURRENT_SCHEMA_VERSION,
) {
  if (input === null || typeof input !== 'object' || Array.isArray(input)) {
    throw new MigrationError('Metadata must be an object');
  }
  let doc = structuredClone(input);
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
function fromZod(error) {
  return error.issues.map((i) => ({ path: i.path, message: i.message }));
}
/**
 * Validates an unknown value as InvitationMetadata (strict: unknown keys are rejected) and enforces
 * the size cap. Used on the client before submit and on the server on every write.
 * Does not migrate; run migrate() first for stored documents.
 */
function validateMetadata(input) {
  let size;
  try {
    size = new TextEncoder().encode(JSON.stringify(input) ?? '').length;
  } catch {
    return {
      success: false,
      issues: [{ path: [], message: 'Metadata is not serialisable' }],
    };
  }
  if (size > metadata_1.MAX_METADATA_BYTES) {
    return {
      success: false,
      issues: [
        { path: [], message: `Metadata exceeds ${metadata_1.MAX_METADATA_BYTES} bytes` },
      ],
    };
  }
  const parsed = metadata_1.InvitationMetadataSchema.safeParse(input);
  return parsed.success
    ? { success: true, data: parsed.data }
    : { success: false, issues: fromZod(parsed.error) };
}
/** migrate() + validateMetadata() in one call, for documents loaded from storage. */
function parseStoredMetadata(input) {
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
function toPublicMetadata(metadata) {
  const privacy = { ...metadata.privacy };
  delete privacy.passcodeHash;
  return { ...metadata, privacy: privacy };
}
//# sourceMappingURL=utils.js.map
