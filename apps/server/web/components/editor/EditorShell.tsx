'use client';

// The editor layout: sections (left), canvas (centre), properties (right).
// Loaded with next/dynamic so the templates and editor code stay out of other pages' bundles.

import { useMemo } from 'react';
import type { DraftDto } from '@lets-celebrate/shared';
import { getTemplate } from '@/templates';
import { useTranslation } from '@/lib/i18n';
import { useEditorStrings } from '@/lib/i18n/useEditorStrings';
import { Canvas } from './Canvas';
import { EditorProvider } from './EditorContext';
import { NoticeBar } from './NoticeBar';
import { OnboardingTour } from './OnboardingTour';
import { PropertiesPanel } from './PropertiesPanel';
import { SectionsPanel } from './SectionsPanel';
import { TopBar } from './TopBar';
import { useAutosave } from './useAutosave';
import { useEditorShortcuts } from './useEditorShortcuts';
import type { EditorInit } from '@/lib/editor/store';

function Layout({ draftId }: { draftId: string }) {
  const { s } = useEditorStrings();
  const { saveNow } = useAutosave(draftId);
  useEditorShortcuts();

  return (
    <div className="flex h-dvh flex-col bg-white dark:bg-gray-950">
      <TopBar onRetry={saveNow} />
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
    </div>
  );
}

export default function EditorShell({ draft }: { draft: DraftDto }) {
  const { t } = useTranslation();
  const init = useMemo<EditorInit | null>(() => {
    try {
      const { manifest, createDefaultMetadata } = getTemplate(draft.templateId);
      return {
        metadata: draft.metadata,
        manifest,
        defaults: createDefaultMetadata(draft.id),
      };
    } catch {
      return null;
    }
  }, [draft]);

  if (!init) {
    return (
      <p role="alert" className="p-8 text-center text-sm text-red-700">
        {t.editorLoadError}
      </p>
    );
  }
  return (
    <EditorProvider init={init}>
      <Layout draftId={draft.id} />
    </EditorProvider>
  );
}
