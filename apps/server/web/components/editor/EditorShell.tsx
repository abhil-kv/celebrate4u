'use client';

// The editor layout: sections (left), canvas (centre), properties (right).
// Loaded with next/dynamic so the templates and editor code stay out of other pages' bundles.

import { useMemo, useState } from 'react';
import type { DraftDto } from '@lets-celebrate/shared';
import { getTemplate } from '@/templates';
import { useTranslation } from '@/lib/i18n';
import { useEditorStrings } from '@/lib/i18n/useEditorStrings';
import { Canvas } from './Canvas';
import { ConflictModal } from './ConflictModal';
import { EditorProvider, useEditorApi } from './EditorContext';
import { NoticeBar } from './NoticeBar';
import { OnboardingTour } from './OnboardingTour';
import { PropertiesPanel } from './PropertiesPanel';
import { SectionsPanel } from './SectionsPanel';
import { TopBar } from './TopBar';
import { useAutosave } from './useAutosave';
import { useEditorShortcuts } from './useEditorShortcuts';
import { loadDraftFromStorage } from '@/lib/editor/storage';
import type { EditorInit } from '@/lib/editor/store';

export interface LayoutProps {
  draftId: string;
  userId?: string;
  localSavedAt?: string;
  serverUpdatedAt?: string;
  initialConflict?: boolean;
}

function Layout({
  draftId,
  userId,
  localSavedAt,
  serverUpdatedAt,
  initialConflict,
}: LayoutProps) {
  const { s } = useEditorStrings();
  const [showMultiTabAlert, setShowMultiTabAlert] = useState(false);
  const [showConflictModal, setShowConflictModal] = useState(Boolean(initialConflict));
  const api = useEditorApi();

  const { saveNow, clearLocal } = useAutosave(draftId, {
    userId,
    onMultiTabDetected: () => setShowMultiTabAlert(true),
  });
  useEditorShortcuts();

  const handleKeepLocal = () => {
    setShowConflictModal(false);
    // User chose local draft: trigger sync to save it to cloud
    saveNow();
  };

  const handleKeepServer = () => {
    setShowConflictModal(false);
    // User chose server draft: clear local storage copy
    clearLocal();
  };

  return (
    <div className="flex h-dvh flex-col bg-white dark:bg-gray-950">
      {showMultiTabAlert && (
        <div
          role="alert"
          className="flex items-center justify-between bg-amber-500 px-4 py-1.5 text-xs font-medium text-white shadow-sm"
        >
          <span>{s.multiTabWarning}</span>
          <button
            type="button"
            onClick={() => setShowMultiTabAlert(false)}
            className="rounded px-2 py-0.5 text-white/90 hover:bg-amber-600 focus:outline-none"
          >
            ✕
          </button>
        </div>
      )}
      <TopBar onRetry={saveNow} onResetToDefaults={clearLocal} />
      <div className="relative flex min-h-0 flex-1">
        <aside
          aria-label={s.sectionsTitle}
          className="hidden w-56 shrink-0 overflow-y-auto border-e border-gray-200 bg-white md:block dark:border-gray-800 dark:bg-gray-900"
        >
          <SectionsPanel />
        </aside>
        <main className="relative flex min-w-0 flex-1 flex-col">
          <NoticeBar />
          <Canvas />
        </main>
        <aside
          aria-label={s.tabSelection}
          className="w-80 shrink-0 border-s border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900"
        >
          <PropertiesPanel />
        </aside>
      </div>
      <OnboardingTour />
      <ConflictModal
        open={showConflictModal}
        localSavedAt={localSavedAt}
        serverUpdatedAt={serverUpdatedAt}
        onKeepLocal={handleKeepLocal}
        onKeepServer={handleKeepServer}
      />
    </div>
  );
}

export interface EditorShellProps {
  draft: DraftDto;
  userId?: string;
}

export default function EditorShell({ draft, userId }: EditorShellProps) {
  const { t } = useTranslation();

  // Check for local storage cached draft on load
  const storageCheck = useMemo(() => {
    if (typeof window === 'undefined') {
      return { metadata: draft.metadata, hasConflict: false };
    }
    const local = loadDraftFromStorage(
      window.localStorage,
      userId ?? 'anonymous',
      draft.id,
    );
    if (!local) {
      return { metadata: draft.metadata, hasConflict: false };
    }

    const localTime = new Date(local.savedAt).getTime();
    const serverTime = new Date(draft.updatedAt).getTime();

    // Check if local is newer than server or has different updatedAt timestamp
    const hasDifferentVersion =
      local.metadata.meta.updatedAt !== draft.metadata.meta.updatedAt &&
      localTime > serverTime;

    if (hasDifferentVersion) {
      return {
        metadata: local.metadata,
        hasConflict: true,
        localSavedAt: local.savedAt,
        serverUpdatedAt: draft.updatedAt,
      };
    }

    return { metadata: draft.metadata, hasConflict: false };
  }, [draft, userId]);

  const init = useMemo<EditorInit | null>(() => {
    try {
      const { manifest, createDefaultMetadata } = getTemplate(draft.templateId);
      return {
        metadata: storageCheck.metadata,
        manifest,
        defaults: createDefaultMetadata(draft.id),
      };
    } catch {
      return null;
    }
  }, [draft, storageCheck.metadata]);

  if (!init) {
    return (
      <p role="alert" className="p-8 text-center text-sm text-red-700">
        {t.editorLoadError}
      </p>
    );
  }
  return (
    <EditorProvider init={init}>
      <Layout
        draftId={draft.id}
        userId={userId}
        localSavedAt={storageCheck.localSavedAt}
        serverUpdatedAt={storageCheck.serverUpdatedAt}
        initialConflict={storageCheck.hasConflict}
      />
    </EditorProvider>
  );
}
