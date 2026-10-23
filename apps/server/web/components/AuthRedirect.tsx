'use client';

import { useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { safeReturnTo, useMe } from '@/lib/auth';

/** On /login and /register: send already-authenticated users onward. */
export function AuthRedirect({
  returnTo,
  children,
}: {
  returnTo: string | undefined;
  children: ReactNode;
}) {
  const router = useRouter();
  const { data: user } = useMe();
  useEffect(() => {
    if (user) router.replace(safeReturnTo(returnTo) as never);
  }, [user, returnTo, router]);
  return <>{children}</>;
}
