// apps/server/tests/storageAndSync.test.ts
// Unit tests for Step 10: LocalStorage persistence, autosave, conflict detection, and multi-tab coordination.

import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  saveDraftToStorage,
  loadDraftFromStorage,
  clearDraftFromStorage,
  getDraftStorageKey,
  pruneOldDraftStorageEntries,
  containsBase64Image,
} from '../web/lib/editor/storage';
import { createEditorStore, syncStatus } from '../web/lib/editor/store';
import { getTemplate } from '../web/templates';
import { initTabCoordination, getTabSyncStorageKey } from '../web/lib/editor/tabSync';

class MockStorage implements Storage {
  private store = new Map<string, string>();

  get length() {
    return this.store.size;
  }

  clear(): void {
    this.store.clear();
  }

  getItem(key: string): string | null {
    return this.store.get(key) ?? null;
  }

  key(index: number): string | null {
    return Array.from(this.store.keys())[index] ?? null;
  }

  removeItem(key: string): void {
    this.store.delete(key);
  }

  setItem(key: string, value: string): void {
    this.store.set(key, value);
  }
}

describe('Storage module (Step 10)', () => {
  let mockStorage: MockStorage;
  const userId = 'user123';
  const draftId = '507f1f77bcf86cd799439011';
  const { manifest, createDefaultMetadata } = getTemplate('wedding-01');
  const metadata = createDefaultMetadata(draftId);

  beforeEach(() => {
    mockStorage = new MockStorage();
  });

  it('saves and loads draft metadata to/from storage', () => {
    const key = getDraftStorageKey(userId, draftId);
    expect(key).toBe(`inv:draft:${userId}:${draftId}`);

    const saveRes = saveDraftToStorage(
      mockStorage,
      userId,
      draftId,
      metadata,
      '2025-01-01T00:00:00.000Z',
    );
    expect(saveRes.success).toBe(true);

    const loaded = loadDraftFromStorage(mockStorage, userId, draftId);
    expect(loaded).not.toBeNull();
    expect(loaded?.metadata.meta.draftId).toBe(draftId);
    expect(loaded?.baseVersion).toBe('2025-01-01T00:00:00.000Z');
  });

  it('handles corrupted JSON in storage gracefully', () => {
    const key = getDraftStorageKey(userId, draftId);
    mockStorage.setItem(key, '{ invalid json');

    const loaded = loadDraftFromStorage(mockStorage, userId, draftId);
    expect(loaded).toBeNull();
  });

  it('handles invalid schema in storage gracefully', () => {
    const key = getDraftStorageKey(userId, draftId);
    mockStorage.setItem(key, JSON.stringify({ metadata: { invalid: true } }));

    const loaded = loadDraftFromStorage(mockStorage, userId, draftId);
    expect(loaded).toBeNull();
  });

  it('clears draft from storage', () => {
    saveDraftToStorage(mockStorage, userId, draftId, metadata);
    expect(loadDraftFromStorage(mockStorage, userId, draftId)).not.toBeNull();

    clearDraftFromStorage(mockStorage, userId, draftId);
    expect(loadDraftFromStorage(mockStorage, userId, draftId)).toBeNull();
  });

  it('detects base64 data URIs', () => {
    expect(
      containsBase64Image(
        'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
      ),
    ).toBe(true);
    expect(containsBase64Image('https://cdn.example.com/photo.webp')).toBe(false);
    expect(containsBase64Image({ url: 'data:image/jpeg;base64,/9j/4AAQSkZJRg==' })).toBe(
      true,
    );
  });

  it('handles storage quota errors by pruning old drafts', () => {
    // Fill storage with older drafts
    saveDraftToStorage(mockStorage, userId, 'old-draft-1', metadata);
    saveDraftToStorage(mockStorage, userId, 'old-draft-2', metadata);

    expect(mockStorage.length).toBe(2);

    const currentKey = getDraftStorageKey(userId, draftId);
    pruneOldDraftStorageEntries(mockStorage, currentKey);

    expect(mockStorage.length).toBe(0);
  });
});

describe('Editor store sync status (Step 10)', () => {
  const draftId = '507f1f77bcf86cd799439011';
  const { manifest, createDefaultMetadata } = getTemplate('wedding-01');
  const defaults = createDefaultMetadata(draftId);

  it('computes correct syncStatus based on saving, offline, and revision state', () => {
    const store = createEditorStore({
      metadata: defaults,
      manifest,
      defaults,
    });

    // Initial state
    expect(syncStatus(store.getState())).toBe('saved');

    // After local save flag
    store.getState().markSavedLocally();
    expect(
      syncStatus({
        ...store.getState(),
        revision: 1,
        savedRevision: 0,
        savedLocally: true,
      }),
    ).toBe('saved_locally');

    // Saving in flight
    store.getState().markSaving();
    expect(syncStatus(store.getState())).toBe('saving');

    // Offline state
    store.getState().markSaved(0);
    store.getState().setIsOffline(true);
    expect(syncStatus(store.getState())).toBe('offline');

    // Error state
    store.getState().setIsOffline(false);
    store.getState().markSaveFailed();
    expect(syncStatus(store.getState())).toBe('error');
  });
});

describe('Tab coordination (Step 10)', () => {
  it('generates consistent storage keys for tab sync', () => {
    const key = getTabSyncStorageKey('user-1', 'draft-1');
    expect(key).toBe('inv:tab_sync:user-1:draft-1');
  });
});
