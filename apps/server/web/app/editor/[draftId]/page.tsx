'use client';

import { use } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { RequireUser } from '@/components/RequireUser';
import { Skeleton } from '@/components/ui/Skeleton';
import { ApiError } from '@/lib/api';
import { useMe } from '@/lib/auth';
import { useDraft } from '@/lib/create';
import { useTranslation } from '@/lib/i18n';
import { useEditorStrings } from '@/lib/i18n/useEditorStrings';

// The editor pulls in every template and its decor, so it is loaded only on this page.
const EditorShell = dynamic(() => import('@/components/editor/EditorShell'), {
  ssr: false,
  loading: () => <EditorLoading />,
});

function EditorLoading() {
  const { s } = useEditorStrings();
  return (
    <div role="status" className="space-y-4 p-8">
      <span className="sr-only">{s.loadingEditor}</span>
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-96 w-full" />
    </div>
  );
}

export default function EditorPage({ params }: { params: Promise<{ draftId: string }> }) {
  const { draftId } = use(params);
  const { data: user } = useMe();
  const { data, isLoading, error } = useDraft(draftId);
  const { t } = useTranslation();

  return (
    <RequireUser>
      {isLoading ? (
        <EditorLoading />
      ) : error ? (
        <main className="mx-auto max-w-2xl px-6 py-10">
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
        </main>
      ) : data ? (
        <EditorShell key={data.draft.id} draft={data.draft} userId={user?.id} />
      ) : null}
    </RequireUser>
  );
}
