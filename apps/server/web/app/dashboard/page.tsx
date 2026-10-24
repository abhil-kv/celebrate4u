'use client';

import Link from 'next/link';
import { AppHeader } from '@/components/AppHeader';
import { RequireUser } from '@/components/RequireUser';
import { useMe } from '@/lib/auth';

export default function DashboardPage() {
  const { data: user } = useMe();
  return (
    <>
      <AppHeader />
      <RequireUser>
        <main className="mx-auto max-w-6xl px-6 py-10">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Hi {user?.name.split(' ')[0]}, welcome back
          </h1>
          <section
            aria-label="Your invitations"
            className="mt-8 flex flex-col items-center rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center transition-colors dark:border-gray-800 dark:bg-gray-900"
          >
            <p className="text-lg font-semibold text-gray-800 dark:text-gray-100">
              You have no invitations yet
            </p>
            <p className="mt-1 max-w-md text-sm text-gray-500 dark:text-gray-400">
              Pick a celebration, choose a template and share your invitation in minutes.
            </p>
            <Link
              href="/create"
              className="mt-6 rounded-full bg-purple-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-purple-700"
            >
              Create invitation
            </Link>
          </section>
        </main>
      </RequireUser>
    </>
  );
}
