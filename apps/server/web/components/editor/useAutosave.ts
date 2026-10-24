'use client';

// Debounced autosave to the server. Step 10 adds local persistence and conflict handling;
// this keeps edits safe in the meantime.

import { useCallback, useEffect } from 'react';
import { ApiError } from '@/lib/api';
import { draftsApi } from '@/lib/create';
import { useEditorApi } from './EditorContext';

const DEBOUNCE_MS = 3000;
const RETRY_BASE_MS = 5000;
const RETRY_MAX_MS = 60000;

export function useAutosave(draftId: string): { saveNow: () => void } {
  const api = useEditorApi();

  const save = useCallback(async () => {
    const state = api.getState();
    if (state.saving || state.revision === state.savedRevision) return;
    const revision = state.revision;
    state.markSaving();
    try {
      await draftsApi.update(draftId, state.metadata);
      api.getState().markSaved(revision);
    } catch (error) {
      api.getState().markSaveFailed();
      throw error;
    }
  }, [api, draftId]);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let failures = 0;
    let disposed = false;

    const schedule = (ms: number) => {
      clearTimeout(timer);
      timer = setTimeout(run, ms);
    };

    async function run() {
      if (disposed) return;
      try {
        await save();
        failures = 0;
        // Edits made while the request was in flight still need saving.
        const s = api.getState();
        if (s.revision !== s.savedRevision) schedule(DEBOUNCE_MS);
      } catch (error) {
        // Client errors (validation, identity) will not fix themselves; wait for a new edit.
        if (error instanceof ApiError && error.status >= 400 && error.status < 500)
          return;
        failures += 1;
        schedule(Math.min(RETRY_MAX_MS, RETRY_BASE_MS * 2 ** (failures - 1)));
      }
    }

    const unsubscribe = api.subscribe((state, prev) => {
      if (state.revision !== prev.revision) schedule(DEBOUNCE_MS);
    });

    const flush = () => {
      if (document.visibilityState === 'hidden') {
        clearTimeout(timer);
        void run();
      }
    };
    document.addEventListener('visibilitychange', flush);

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
      clearTimeout(timer);
      unsubscribe();
      document.removeEventListener('visibilitychange', flush);
      window.removeEventListener('beforeunload', guard);
      // Leaving the editor: send what is pending.
      void save().catch(() => undefined);
    };
  }, [api, save]);

  const saveNow = useCallback(() => {
    void save().catch(() => undefined);
  }, [save]);

  return { saveNow };
}
