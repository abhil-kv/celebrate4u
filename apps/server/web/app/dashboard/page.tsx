'use client';

import Link from 'next/link';
import { AppHeader } from '@/components/AppHeader';
import { RequireUser } from '@/components/RequireUser';
import { useMe } from '@/lib/auth';
import { useTranslation } from '@/lib/i18n';

export default function DashboardPage() {
  const { data: user } = useMe();
  const { t, format } = useTranslation();

  const firstName = user?.name ? user.name.split(' ')[0] : '';
  const greeting = format(t.dashboardGreeting, { name: firstName });

  return (
    <>
      <AppHeader />
      <RequireUser>
        <main className="mx-auto max-w-6xl px-6 py-10">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{greeting}</h1>
          <section
            aria-label="Your invitations"
            className="mt-8 flex flex-col items-center rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center transition-colors dark:border-gray-800 dark:bg-gray-900"
          >
            <p className="text-lg font-semibold text-gray-800 dark:text-gray-100">
              {t.dashboardEmptyTitle}
            </p>
            <p className="mt-1 max-w-md text-sm text-gray-500 dark:text-gray-400">
              {t.dashboardEmptyDesc}
            </p>
            <Link
              href="/create"
              className="mt-6 rounded-full bg-purple-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-purple-700"
            >
              {t.dashboardCreateBtn}
            </Link>
          </section>
        </main>
      </RequireUser>
    </>
  );
}
