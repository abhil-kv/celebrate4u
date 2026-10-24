'use client';

import Link from 'next/link';
import { AppHeader } from '@/components/AppHeader';
import { RequireUser } from '@/components/RequireUser';
import { Skeleton } from '@/components/ui/Skeleton';
import { Button } from '@/components/ui/Button';
import { useEventTypes } from '@/lib/create';
import { useTranslation } from '@/lib/i18n';

/** Registry icon names -> emoji (decorative; the label carries the meaning). */
const ICONS: Record<string, string> = {
  rings: '💍',
  ring: '💎',
  cake: '🎂',
  heart: '💞',
  sparkles: '✨',
  glass: '🥃',
  baby: '🍼',
  'help-circle': '❓',
  flower: '🪷',
  home: '🏡',
  lamp: '🪔',
  'graduation-cap': '🎓',
  sunset: '🌅',
  briefcase: '💼',
  'party-popper': '🎉',
};

export default function CreatePage() {
  const { data, isLoading, isError, refetch } = useEventTypes();
  const { t } = useTranslation();

  return (
    <>
      <AppHeader />
      <RequireUser>
        <main className="mx-auto max-w-6xl px-6 py-10">
          <nav
            aria-label="Breadcrumb"
            className="text-sm text-gray-500 dark:text-gray-400"
          >
            <ol className="flex items-center gap-2">
              <li>
                <Link
                  href="/dashboard"
                  className="hover:text-purple-700 dark:hover:text-purple-400"
                >
                  {t.createBreadcrumbDashboard}
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li
                aria-current="page"
                className="font-medium text-gray-800 dark:text-gray-200"
              >
                {t.createBreadcrumbCreate}
              </li>
            </ol>
          </nav>

          <h1 className="mt-4 text-2xl font-bold text-gray-900 dark:text-white">
            {t.createHeading}
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            {t.createSubtitle}
          </p>

          {isError ? (
            <div
              role="alert"
              className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-6 dark:border-red-900/50 dark:bg-red-950/50"
            >
              <p className="text-sm text-red-800 dark:text-red-300">
                {t.createErrorLoading}
              </p>
              <Button variant="secondary" className="mt-3" onClick={() => refetch()}>
                {t.tryAgain}
              </Button>
            </div>
          ) : (
            <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {isLoading || !data
                ? Array.from({ length: 6 }, (_, i) => (
                    <li key={i}>
                      <Skeleton className="h-36 w-full" />
                    </li>
                  ))
                : data.eventTypes.map((e) => (
                    <li key={e.id}>
                      <Link
                        href={`/create/${e.id}`}
                        data-testid={`event-card-${e.id}`}
                        style={{ ['--accent' as string]: e.accentColor }}
                        className="group relative block h-full overflow-hidden rounded-2xl border border-gray-200 bg-white p-5 transition duration-200 hover:-translate-y-1 hover:border-[var(--accent)] hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-600 motion-reduce:transition-none motion-reduce:hover:translate-y-0 dark:border-gray-800 dark:bg-gray-900 dark:shadow-none dark:hover:shadow-lg dark:hover:shadow-black/40"
                      >
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-0 top-0 h-1.5 bg-[var(--accent)]"
                        />
                        <span
                          aria-hidden="true"
                          className="flex h-12 w-12 items-center justify-center rounded-xl text-2xl"
                          style={{ backgroundColor: `${e.accentColor}26` }}
                        >
                          {ICONS[e.icon] ?? '🎊'}
                        </span>
                        <span className="mt-4 block text-lg font-semibold text-gray-900 dark:text-white">
                          {t.events[e.id]?.label || e.label}
                        </span>
                        <span className="mt-1 block text-sm text-gray-600 dark:text-gray-400">
                          {t.events[e.id]?.description || e.description}
                        </span>
                      </Link>
                    </li>
                  ))}
            </ul>
          )}
        </main>
      </RequireUser>
    </>
  );
}
