/**
 * Template registry — maps templateId → { manifest, createDefaultMetadata }
 *
 * Step 4 ships Wedding (wedding-01 and wedding-02).
 * Remaining 14 events × 2 templates are added in Step 5.
 *
 * Usage:
 *   import { getTemplate } from '@/templates';
 *   const { manifest, createDefaultMetadata } = getTemplate('wedding-01');
 */

import type { TemplateManifest, InvitationMetadata } from '@lets-celebrate/shared';

// ── Wedding ─────────────────────────────────────────────────────────────────
import { manifest as wedding01Manifest } from './wedding/wedding-01-royal-mandap/manifest';
import { createDefaultMetadata as createWedding01 } from './wedding/wedding-01-royal-mandap/defaultMetadata';

import { manifest as wedding02Manifest } from './wedding/wedding-02-minimal-botanical/manifest';
import { createDefaultMetadata as createWedding02 } from './wedding/wedding-02-minimal-botanical/defaultMetadata';

// ── Registry type ────────────────────────────────────────────────────────────

export interface TemplateEntry {
  manifest: TemplateManifest;
  createDefaultMetadata: (draftId: string) => InvitationMetadata;
}

const registry = new Map<string, TemplateEntry>([
  ['wedding-01', { manifest: wedding01Manifest, createDefaultMetadata: createWedding01 }],
  ['wedding-02', { manifest: wedding02Manifest, createDefaultMetadata: createWedding02 }],
]);

/**
 * Returns the template entry for a given templateId.
 * Throws if the templateId is not registered.
 */
export function getTemplate(templateId: string): TemplateEntry {
  const entry = registry.get(templateId);
  if (!entry) {
    throw new Error(`Template "${templateId}" is not registered.`);
  }
  return entry;
}

/**
 * Returns all registered template entries, optionally filtered by eventType.
 */
export function listTemplates(eventType?: string): TemplateEntry[] {
  const all = Array.from(registry.values());
  return eventType ? all.filter((e) => e.manifest.eventType === eventType) : all;
}

export { registry as templateRegistry };
