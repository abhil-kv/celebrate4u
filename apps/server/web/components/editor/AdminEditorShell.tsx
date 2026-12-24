'use client';

import { useCallback, useState } from 'react';
import type { InvitationMetadata, TemplateManifest } from '@lets-celebrate/shared';
import { useAdminUpdateTemplate } from '@/lib/adminAuth';
import { useEditorStrings } from '@/lib/i18n/useEditorStrings';
import { Canvas } from './Canvas';
import { EditorProvider, useEditorApi } from './EditorContext';
import { FloatingToolbar } from './FloatingToolbar';
import { NoticeBar } from './NoticeBar';
import { PropertiesPanel } from './PropertiesPanel';
import { SectionsPanel } from './SectionsPanel';
import { AdminTopBar } from './AdminTopBar';

export interface AdminEditorShellProps {
  templateId: string;
  manifest: TemplateManifest;
  initialMetadata: InvitationMetadata;
  initialPrice: number;
}

function AdminLayout({
  templateId,
  initialPrice,
}: {
  templateId: string;
  initialPrice: number;
}) {
  const { s } = useEditorStrings();
  const api = useEditorApi();
  const updateTemplate = useAdminUpdateTemplate();
  const [price, setPrice] = useState<number>(initialPrice || 499);
  const [saveStatusText, setSaveStatusText] = useState<string>('Saved to cloud');

  const handleSave = useCallback(async () => {
    const currentMeta = api.getState().metadata;
    setSaveStatusText('Saving to cloud...');
    try {
      await updateTemplate.mutateAsync({
        templateId,
        price,
        metadata: currentMeta,
      });
      setSaveStatusText('Saved to cloud');
    } catch {
      setSaveStatusText('Failed to save');
    }
  }, [api, price, templateId, updateTemplate]);

  const handlePreview = useCallback(() => {
    window.open(`/dev/template-preview?id=${encodeURIComponent(templateId)}`, '_blank');
  }, [templateId]);

  return (
    <div
      tabIndex={-1}
      className="flex h-screen flex-col overflow-hidden bg-gray-100 outline-none dark:bg-gray-950"
    >
      <AdminTopBar
        templateId={templateId}
        price={price}
        onPriceChange={setPrice}
        onSave={handleSave}
        isSaving={updateTemplate.isPending}
        saveStatusText={saveStatusText}
        onPreview={handlePreview}
      />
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
    </div>
  );
}

export default function AdminEditorShell({
  templateId,
  manifest,
  initialMetadata,
  initialPrice,
}: AdminEditorShellProps) {
  return (
    <EditorProvider
      init={{
        metadata: initialMetadata,
        manifest,
        defaults: initialMetadata,
      }}
    >
      <AdminLayout templateId={templateId} initialPrice={initialPrice} />
    </EditorProvider>
  );
}
