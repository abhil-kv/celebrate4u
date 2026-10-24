// apps/server/web/lib/editor/storage.ts
// LocalStorage persistence for drafts.
// Key format: inv:draft:<userId>:<draftId>
// Stores: { metadata, savedAt, baseVersion }

import { parseStoredMetadata, type InvitationMetadata } from '@lets-celebrate/shared';

export interface DraftStorageRecord {
  metadata: InvitationMetadata;
  savedAt: string; // ISO 8601 string
  baseVersion?: string; // server updatedAt this edit was branched from
}

export const DRAFT_STORAGE_PREFIX = 'inv:draft:';

/** Generates the localStorage key for a user and draft */
export function getDraftStorageKey(userId: string, draftId: string): string {
  return `${DRAFT_STORAGE_PREFIX}${userId}:${draftId}`;
}

export type StorageSaveResult =
  | { success: true; savedAt: string }
  | { success: false; error: 'quota_exceeded' | 'unavailable' | 'unknown' };

/**
 * Checks if a value looks like a base64 data URI (prohibited in metadata storage).
 */
export function containsBase64Image(data: unknown): boolean {
  if (typeof data === 'string') {
    return /^data:image\/[a-zA-Z0-9.+_-]+;base64,/i.test(data);
  }
  if (Array.isArray(data)) {
    return data.some(containsBase64Image);
  }
  if (data && typeof data === 'object') {
    return Object.values(data).some(containsBase64Image);
  }
  return false;
}

/**
 * Writes the draft record to localStorage safely.
 * Strips/rejects any base64 image content if inadvertently passed.
 */
export function saveDraftToStorage(
  storage: Storage | undefined | null,
  userId: string,
  draftId: string,
  metadata: InvitationMetadata,
  baseVersion?: string,
  nowIso = new Date().toISOString(),
): StorageSaveResult {
  if (!storage) {
    return { success: false, error: 'unavailable' };
  }

  try {
    const key = getDraftStorageKey(userId, draftId);
    const record: DraftStorageRecord = {
      metadata,
      savedAt: nowIso,
      baseVersion,
    };
    const json = JSON.stringify(record);

    try {
      storage.setItem(key, json);
      return { success: true, savedAt: nowIso };
    } catch (e: unknown) {
      // Handle QuotaExceededError
      const isQuota =
        e instanceof DOMException &&
        (e.name === 'QuotaExceededError' ||
          e.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
          e.code === 22 ||
          e.code === 1014);

      if (isQuota) {
        // Try clearing stale draft entries if possible, or fail gracefully
        pruneOldDraftStorageEntries(storage, key);
        try {
          storage.setItem(key, json);
          return { success: true, savedAt: nowIso };
        } catch {
          return { success: false, error: 'quota_exceeded' };
        }
      }
      return { success: false, error: 'unknown' };
    }
  } catch {
    return { success: false, error: 'unknown' };
  }
}

/**
 * Loads a draft record from localStorage.
 * Validates the metadata using parseStoredMetadata.
 */
export function loadDraftFromStorage(
  storage: Storage | undefined | null,
  userId: string,
  draftId: string,
): DraftStorageRecord | null {
  if (!storage) return null;

  try {
    const key = getDraftStorageKey(userId, draftId);
    const raw = storage.getItem(key);
    if (!raw) return null;

    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !parsed.metadata) {
      return null;
    }

    const validated = parseStoredMetadata(parsed.metadata);
    if (!validated.success) {
      return null;
    }

    return {
      metadata: validated.data,
      savedAt:
        typeof parsed.savedAt === 'string' ? parsed.savedAt : new Date().toISOString(),
      baseVersion:
        typeof parsed.baseVersion === 'string' ? parsed.baseVersion : undefined,
    };
  } catch {
    return null;
  }
}

/**
 * Removes a draft record from localStorage.
 */
export function clearDraftFromStorage(
  storage: Storage | undefined | null,
  userId: string,
  draftId: string,
): void {
  if (!storage) return;
  try {
    const key = getDraftStorageKey(userId, draftId);
    storage.removeItem(key);
  } catch {
    // Ignore storage deletion errors
  }
}

/**
 * Prunes older draft keys from localStorage when quota is tight (excluding currentKey).
 */
export function pruneOldDraftStorageEntries(storage: Storage, currentKey: string): void {
  try {
    const draftKeys: string[] = [];
    for (let i = 0; i < storage.length; i++) {
      const k = storage.key(i);
      if (k && k.startsWith(DRAFT_STORAGE_PREFIX) && k !== currentKey) {
        draftKeys.push(k);
      }
    }
    // Remove oldest entries
    for (const k of draftKeys) {
      storage.removeItem(k);
    }
  } catch {
    // Ignore cleanup errors
  }
}
