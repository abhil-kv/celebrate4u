'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useLogout, useMe } from '@/lib/auth';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { ThemeToggle } from '@/components/ThemeToggle';

export function AppHeader() {
  const router = useRouter();
  const { data: user, isLoading } = useMe();
  const logout = useLogout();

  const onLogout = async () => {
    await logout.mutateAsync();
    router.replace('/login');
  };

  return (
    <header className="border-b border-gray-100 bg-white transition-colors dark:border-gray-800 dark:bg-gray-900">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link
          href="/dashboard"
          className="text-xl font-bold tracking-tight text-purple-700 transition-colors dark:text-purple-400"
        >
          🎉 Let&apos;s Celebrate
        </Link>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          {isLoading ? (
            <Skeleton className="h-8 w-32" />
          ) : user ? (
            <>
              <span
                className="hidden text-sm text-gray-600 dark:text-gray-300 sm:inline"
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
