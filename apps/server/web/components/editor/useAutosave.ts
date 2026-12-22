'use client';

// Step 10: LocalStorage persistence, background server sync, offline support,
// and multi-tab coordination.

import { useCallback, useEffect, useRef } from 'react';
import { ApiError } from '@/lib/api';
import { draftsApi } from '@/lib/create';
import { useEditorApi } from './EditorContext';
import { saveDraftToStorage, clearDraftFromStorage } from '@/lib/editor/storage';
import { initTabCoordination, type TabCoordinator } from '@/lib/editor/tabSync';

const LOCAL_STORAGE_DEBOUNCE_MS = 300;
const SERVER_SYNC_DEBOUNCE_MS = 3000;
const RETRY_BASE_MS = 5000;
const RETRY_MAX_MS = 60000;

export interface UseAutosaveOptions {
  userId?: string;
  onMultiTabDetected?: () => void;
}

export function useAutosave(
  draftId: string,
  options?: UseAutosaveOptions,
): { saveNow: () => void; clearLocal: () => void } {
  const api = useEditorApi();
  const userId = options?.userId ?? 'anonymous';
  const tabCoordinatorRef = useRef<TabCoordinator | null>(null);

  // Background server sync function
  const saveToServer = useCallback(async () => {
    const state = api.getState();
    if (state.saving || state.revision === state.savedRevision) return;
    const revision = state.revision;
    state.markSaving();
    try {
      const res = await draftsApi.update(draftId, state.metadata);
      api.getState().markSaved(revision);
      // Update local storage record with the fresh baseVersion from server
      if (typeof window !== 'undefined' && window.localStorage) {
        saveDraftToStorage(
          window.localStorage,
          userId,
          draftId,
          state.metadata,
          res.updatedAt,
        );
      }
    } catch (error) {
      api.getState().markSaveFailed();
      throw error;
    }
  }, [api, draftId, userId]);

  useEffect(() => {
    let localTimer: ReturnType<typeof setTimeout> | undefined;
    let serverTimer: ReturnType<typeof setTimeout> | undefined;
    let failures = 0;
    let disposed = false;

    // Initialize multi-tab safety coordinator
    tabCoordinatorRef.current = initTabCoordination(userId, draftId, (_msg) => {
      if (options?.onMultiTabDetected) {
        options.onMultiTabDetected();
      }
    });

    const scheduleLocalSave = (ms: number) => {
      clearTimeout(localTimer);
      localTimer = setTimeout(() => {
        if (disposed || typeof window === 'undefined') return;
        const currentMeta = api.getState().metadata;
        saveDraftToStorage(window.localStorage, userId, draftId, currentMeta);
        api.getState().markSavedLocally();
        tabCoordinatorRef.current?.notifyEdit();
      }, ms);
    };

    const scheduleServerSync = (ms: number) => {
      clearTimeout(serverTimer);
      serverTimer = setTimeout(runServerSync, ms);
    };

    async function runServerSync() {
      if (disposed) return;
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        api.getState().setIsOffline(true);
        return;
      }

      try {
        await saveToServer();
        failures = 0;
        // If more edits occurred while syncing, schedule next sync
        const s = api.getState();
        if (s.revision !== s.savedRevision) {
          scheduleServerSync(SERVER_SYNC_DEBOUNCE_MS);
        }
      } catch (error) {
        // Client errors (4xx validation) won't succeed on retry; wait for next user edit
        if (error instanceof ApiError && error.status >= 400 && error.status < 500) {
          return;
        }
        failures += 1;
        // Exponential backoff
        const backoff = Math.min(RETRY_MAX_MS, RETRY_BASE_MS * 2 ** (failures - 1));
        scheduleServerSync(backoff);
      }
    }

    // Track online / offline status. Declared after scheduleServerSync, which it calls
    // immediately (calling it earlier throws "Cannot access before initialization").
    const updateOnlineStatus = () => {
      const isOffline = typeof navigator !== 'undefined' && !navigator.onLine;
      api.getState().setIsOffline(isOffline);
      if (!isOffline && api.getState().revision !== api.getState().savedRevision) {
        // Trigger server sync when coming back online
        scheduleServerSync(0);
      }
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('online', updateOnlineStatus);
      window.addEventListener('offline', updateOnlineStatus);
      updateOnlineStatus();
    }

    // Subscribe to editor store revisions
    const unsubscribe = api.subscribe((state, prev) => {
      if (state.revision !== prev.revision) {
        scheduleLocalSave(LOCAL_STORAGE_DEBOUNCE_MS);
        scheduleServerSync(SERVER_SYNC_DEBOUNCE_MS);
      }
    });

    // Flush pending changes on tab hidden
    const flush = () => {
      if (document.visibilityState === 'hidden') {
        clearTimeout(localTimer);
        clearTimeout(serverTimer);
        const currentMeta = api.getState().metadata;
        if (typeof window !== 'undefined') {
          saveDraftToStorage(window.localStorage, userId, draftId, currentMeta);
          api.getState().markSavedLocally();
        }
        void saveToServer().catch(() => undefined);
      }
    };
    document.addEventListener('visibilitychange', flush);

    // Unsaved changes guard on page navigation or tab close
    const guard = (e: BeforeUnloadEvent) => {
      const s = api.getState();
      if (s.revision !== s.savedRevision) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', guard);

    return () => {
      disposed = true;
      clearTimeout(localTimer);
      clearTimeout(serverTimer);
      unsubscribe();
      if (typeof window !== 'undefined') {
        window.removeEventListener('online', updateOnlineStatus);
        window.removeEventListener('offline', updateOnlineStatus);
        window.removeEventListener('beforeunload', guard);
      }
      document.removeEventListener('visibilitychange', flush);
      tabCoordinatorRef.current?.destroy();

      // Leaving editor: perform final flush
      const currentMeta = api.getState().metadata;
      if (typeof window !== 'undefined') {
        saveDraftToStorage(window.localStorage, userId, draftId, currentMeta);
      }
      void saveToServer().catch(() => undefined);
    };
  }, [api, draftId, userId, saveToServer, options]);

  const saveNow = useCallback(() => {
    if (typeof window !== 'undefined') {
      const currentMeta = api.getState().metadata;
      saveDraftToStorage(window.localStorage, userId, draftId, currentMeta);
      api.getState().markSavedLocally();
    }
    void saveToServer().catch(() => undefined);
  }, [api, draftId, userId, saveToServer]);

  const clearLocal = useCallback(() => {
    if (typeof window !== 'undefined') {
      clearDraftFromStorage(window.localStorage, userId, draftId);
    }
  }, [userId, draftId]);

  return { saveNow, clearLocal };
}
