'use client';

import { use } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { RequireAdmin } from '@/components/admin/RequireAdmin';
import { Skeleton } from '@/components/ui/Skeleton';
import { useAdminTemplate } from '@/lib/adminAuth';
import { getTemplate } from '@/templates';

const AdminEditorShell = dynamic(() => import('@/components/editor/AdminEditorShell'), {
  ssr: false,
  loading: () => <AdminEditorLoading />,
});

function AdminEditorLoading() {
  return (
    <div role="status" className="space-y-4 p-8">
      <span className="sr-only">Loading Admin Template Editor...</span>
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-96 w-full" />
    </div>
  );
}

export default function AdminEditorByParamPage({
  params,
}: {
  params: Promise<{ templateId: string }>;
}) {
  const { templateId } = use(params);
  const { data, isLoading, error } = useAdminTemplate(templateId);

  let fallbackEntry;
  try {
    fallbackEntry = getTemplate(templateId);
  } catch {
    fallbackEntry = null;
  }

  return (
    <RequireAdmin>
      {isLoading && !data ? (
        <AdminEditorLoading />
      ) : error && !fallbackEntry ? (
        <main className="mx-auto max-w-2xl px-6 py-10">
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 p-6 dark:border-red-900/50 dark:bg-red-950/50"
          >
            <p className="text-sm text-red-800 dark:text-red-300">
              Template &quot;{templateId}&quot; could not be loaded.
            </p>
            <Link
              href="/admin/dashboard"
              className="mt-2 inline-block text-sm text-purple-700 hover:underline dark:text-purple-400"
            >
              ← Back to Admin Dashboard
            </Link>
          </div>
        </main>
      ) : (
        <AdminEditorShell
          key={templateId}
          templateId={templateId}
          manifest={(data?.manifest ?? fallbackEntry?.manifest)!}
          initialMetadata={
            (data?.metadata ??
              fallbackEntry?.createDefaultMetadata(`admin-default-${templateId}`))!
          }
          initialPrice={data?.price ?? 499}
        />
      )}
    </RequireAdmin>
  );
}
