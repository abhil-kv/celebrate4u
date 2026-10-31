'use client';

import Link from 'next/link';
import { EVENT_TYPE_REGISTRY } from '@lets-celebrate/shared';
import { listTemplates } from '@/templates';
import { TemplatePreviewFrame } from '@/components/create/TemplatePreviewFrame';

/**
 * Dev-mode gallery. Everything is computed during render (no memoisation) so Fast Refresh
 * picks up edits to any template file immediately.
 */
export function TemplatesGallery() {
  const all = listTemplates();
  const groups = EVENT_TYPE_REGISTRY.map((info) => ({
    info,
    entries: all
      .filter((e) => e.manifest.eventType === info.id)
      .sort((a, b) => a.manifest.templateNo - b.manifest.templateNo),
  })).filter((g) => g.entries.length > 0);

  return (
    <main className="min-h-screen bg-gray-50 px-6 py-8 dark:bg-gray-950">
      <div className="mx-auto max-w-7xl">
        <div className="mb-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Templates{' '}
            <span className="text-sm font-normal text-gray-500">({all.length})</span>
          </h1>
          <Link href="/" className="text-sm text-purple-600 hover:underline">
            ← Home
          </Link>
        </div>

        <nav aria-label="Event types" className="mb-8 flex flex-wrap gap-2">
          {groups.map(({ info, entries }) => (
            <a
              key={info.id}
              href={`#${info.id}`}
              className="rounded-full border border-gray-300 px-3 py-1 text-xs text-gray-700 hover:border-purple-500 hover:text-purple-600 dark:border-gray-700 dark:text-gray-300"
            >
              {info.label} ({entries.length})
            </a>
          ))}
        </nav>

        {groups.map(({ info, entries }) => (
          <section key={info.id} id={info.id} className="mb-12 scroll-mt-6">
            <h2 className="mb-4 flex items-center gap-2 border-b border-gray-200 pb-2 text-xl font-semibold text-gray-900 dark:border-gray-800 dark:text-gray-100">
              <span
                aria-hidden="true"
                className="inline-block h-3 w-3 rounded-full"
                style={{ background: info.accentColor }}
              />
              {info.label}
              <span className="text-sm font-normal text-gray-500">
                ({entries.length})
              </span>
            </h2>
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {entries.map(({ manifest, createDefaultMetadata }) => (
                <li key={manifest.templateId}>
                  <Link
                    href={`/template/${manifest.templateId}`}
                    data-testid={`template-card-${manifest.templateId}`}
                    className="block overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition-shadow hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-600 dark:border-gray-800 dark:bg-gray-900"
                  >
                    <TemplatePreviewFrame
                      metadata={createDefaultMetadata(`dev-${manifest.templateId}`)}
                      device="desktop"
                      label={`${manifest.name} preview`}
                      height={240}
                    />
                    <div className="p-4">
                      <p className="font-semibold text-gray-900 dark:text-gray-100">
                        {manifest.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        <code>{manifest.templateId}</code>
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </main>
  );
}
