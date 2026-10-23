'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { useMe } from '@/lib/auth';
import { Skeleton } from '@/components/ui/Skeleton';

/** Client-side authoritative guard (middleware.ts is only an optimistic cookie check). */
export function RequireUser({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: user, isLoading, isError } = useMe();

  useEffect(() => {
    if (!isLoading && !isError && user === null) {
      router.replace(`/login?returnTo=${encodeURIComponent(pathname)}` as never);
    }
  }, [user, isLoading, isError, pathname, router]);

  if (isError) {
    return (
      <p role="alert" className="p-8 text-center text-sm text-red-700">
        Could not load your account. Please refresh the page.
      </p>
    );
  }
  if (isLoading || !user) {
    return (
      <div className="mx-auto max-w-6xl space-y-4 px-6 py-10">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }
  return <>{children}</>;
}
