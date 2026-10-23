'use client';

import { AppHeader } from '@/components/AppHeader';
import { RequireUser } from '@/components/RequireUser';

// Placeholder: the event-type selection grid is built in Step 6.
export default function CreatePage() {
  return (
    <>
      <AppHeader />
      <RequireUser>
        <main className="mx-auto max-w-6xl px-6 py-10">
          <h1 className="text-2xl font-bold text-gray-900">Create an invitation</h1>
          <p className="mt-2 text-sm text-gray-500">
            Event type selection arrives in Step 6.
          </p>
        </main>
      </RequireUser>
    </>
  );
}
