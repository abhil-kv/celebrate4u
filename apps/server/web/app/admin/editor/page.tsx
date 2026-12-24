'use client';

import { Suspense } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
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

function AdminEditorInner() {
  const searchParams = useSearchParams();
  const templateId =
    searchParams.get('templateId') || searchParams.get('id') || 'wedding-01';

  const { data, isLoading, error } = useAdminTemplate(templateId);

  let fallbackEntry;
  try {
    fallbackEntry = getTemplate(templateId);
  } catch {
    fallbackEntry = null;
  }

  if (isLoading && !data) {
    return <AdminEditorLoading />;
  }

  if (error && !fallbackEntry) {
    return (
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
    );
  }

  const manifest = data?.manifest ?? fallbackEntry?.manifest;
  const metadata =
    data?.metadata ?? fallbackEntry?.createDefaultMetadata(`admin-default-${templateId}`);
  const price = data?.price ?? 499;

  if (!manifest || !metadata) {
    return <AdminEditorLoading />;
  }

  return (
    <AdminEditorShell
      key={templateId}
      templateId={templateId}
      manifest={manifest}
      initialMetadata={metadata}
      initialPrice={price}
    />
  );
}

export default function AdminEditorPage() {
  return (
    <RequireAdmin>
      <Suspense fallback={<AdminEditorLoading />}>
        <AdminEditorInner />
      </Suspense>
    </RequireAdmin>
  );
}
