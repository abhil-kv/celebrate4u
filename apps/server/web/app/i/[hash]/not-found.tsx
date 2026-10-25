// apps/server/web/app/i/[hash]/not-found.tsx
// Friendly 404 shown when the hash doesn't match any invitation.

import Link from 'next/link';

export default function InvitationNotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-gray-50 px-4 dark:bg-gray-950">
      <div className="max-w-sm text-center">
        <span className="text-6xl" aria-hidden="true">
          🎈
        </span>
        <h1 className="mt-4 text-2xl font-bold text-gray-900 dark:text-white">
          Invitation not found
        </h1>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
          This link doesn&apos;t point to a valid invitation. It may have been mistyped,
          deleted, or the link you followed was incomplete.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center justify-center rounded-full bg-purple-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-purple-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-600"
        >
          Go to Let&apos;s Celebrate
        </Link>
      </div>
    </main>
  );
}
