'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useLogout, useMe } from '@/lib/auth';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { ThemeToggle } from '@/components/ThemeToggle';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { UserProfileModal } from '@/components/UserProfileModal';
import { useTranslation } from '@/lib/i18n';

export function AppHeader() {
  const router = useRouter();
  const { data: user, isLoading } = useMe();
  const logout = useLogout();
  const { t } = useTranslation();
  const [profileOpen, setProfileOpen] = useState(false);

  const onLogout = async () => {
    await logout.mutateAsync();
    router.replace('/login');
  };

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((p) => p[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'U';

  return (
    <>
      <header className="border-b border-gray-100 bg-white transition-colors dark:border-gray-800 dark:bg-gray-900">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link
            href="/dashboard"
            className="text-xl font-bold tracking-tight text-purple-700 transition-colors dark:text-purple-400"
          >
            🎉 {t.brandName}
          </Link>
          <div className="flex items-center gap-2.5 sm:gap-3">
            {isLoading ? (
              <Skeleton className="h-8 w-32" />
            ) : user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setProfileOpen((prev) => !prev)}
                  data-testid="user-profile-button"
                  aria-haspopup="dialog"
                  aria-expanded={profileOpen}
                  aria-label={t.profileModalTitle}
                  className={`flex items-center gap-2 rounded-full border bg-white py-1 ps-1.5 pe-3 text-sm font-medium transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-600 dark:bg-gray-800 ${
                    profileOpen
                      ? 'border-purple-500 bg-purple-50/50 text-purple-700 dark:border-purple-400 dark:bg-gray-700 dark:text-purple-300'
                      : 'border-gray-200 text-gray-700 shadow-sm hover:border-purple-400 hover:bg-purple-50/50 hover:text-purple-700 dark:border-gray-700 dark:text-gray-200 dark:hover:border-purple-400 dark:hover:bg-gray-700 dark:hover:text-purple-300'
                  }`}
                >
                  <span
                    className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-tr from-purple-600 to-pink-500 text-xs font-bold text-white shadow-xs"
                    aria-hidden="true"
                  >
                    {initials}
                  </span>
                  <span
                    data-testid="user-name"
                    className="max-w-[120px] truncate sm:max-w-[180px]"
                  >
                    {user.name}
                  </span>
                  <span
                    className={`text-[10px] text-gray-400 transition-transform duration-200 dark:text-gray-500 ${
                      profileOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  >
                    ▼
                  </span>
                </button>

                <UserProfileModal
                  open={profileOpen}
                  onClose={() => setProfileOpen(false)}
                  user={user}
                  onLogout={onLogout}
                  isLoggingOut={logout.isPending}
                />
              </div>
            ) : (
              <>
                <LanguageSwitcher />
                <ThemeToggle />
              </>
            )}
          </div>
        </div>
      </header>
    </>
  );
}
