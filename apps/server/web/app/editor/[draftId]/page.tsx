'use client';

import { use } from 'react';
import Link from 'next/link';
import { AppHeader } from '@/components/AppHeader';
import { RequireUser } from '@/components/RequireUser';
import { Skeleton } from '@/components/ui/Skeleton';
import { ApiError } from '@/lib/api';
import { useDraft } from '@/lib/create';
import { useTranslation } from '@/lib/i18n';

// Placeholder: the real editor (canvas, panels, autosave) is built in Step 7.
// It already loads the draft so the create flow can be verified end to end.
export default function EditorPage({ params }: { params: Promise<{ draftId: string }> }) {
  const { draftId } = use(params);
  const { data, isLoading, error } = useDraft(draftId);
  const { t, format } = useTranslation();

  return (
    <>
      <AppHeader />
      <RequireUser>
        <main className="mx-auto max-w-6xl px-6 py-10">
          {isLoading ? (
            <Skeleton className="h-8 w-64" />
          ) : error ? (
            <div
              role="alert"
              className="rounded-2xl border border-red-200 bg-red-50 p-6 dark:border-red-900/50 dark:bg-red-950/50"
            >
              <p className="text-sm text-red-800 dark:text-red-300">
                {error instanceof ApiError && error.status === 404
                  ? t.editorNotFound
                  : t.editorLoadError}
              </p>
              <Link
                href="/create"
                className="mt-2 inline-block text-sm text-purple-700 hover:underline dark:text-purple-400"
              >
                {t.editorStartNew}
              </Link>
            </div>
          ) : data ? (
            <>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                {format(t.editorEditing, {
                  title: data.draft.metadata.meta.title || data.draft.templateId,
                })}
              </h1>
              <p
                className="mt-2 text-sm text-gray-500 dark:text-gray-400"
                data-testid="draft-template"
              >
                {format(t.editorPlaceholder, { id: data.draft.templateId })}
              </p>
            </>
          ) : null}
        </main>
      </RequireUser>
    </>
  );
}
