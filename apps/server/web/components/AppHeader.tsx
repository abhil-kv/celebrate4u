'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useLogout, useMe } from '@/lib/auth';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';

export function AppHeader() {
  const router = useRouter();
  const { data: user, isLoading } = useMe();
  const logout = useLogout();

  const onLogout = async () => {
    await logout.mutateAsync();
    router.replace('/login');
  };

  return (
    <header className="border-b border-gray-100 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link
          href="/dashboard"
          className="text-xl font-bold tracking-tight text-purple-700"
        >
          🎉 Let&apos;s Celebrate
        </Link>
        <div className="flex items-center gap-3">
          {isLoading ? (
            <Skeleton className="h-8 w-32" />
          ) : user ? (
            <>
              <span
                className="hidden text-sm text-gray-600 sm:inline"
                data-testid="user-name"
              >
                {user.name}
              </span>
              <Button variant="secondary" loading={logout.isPending} onClick={onLogout}>
                Log out
              </Button>
            </>
          ) : null}
        </div>
      </div>
    </header>
  );
}
