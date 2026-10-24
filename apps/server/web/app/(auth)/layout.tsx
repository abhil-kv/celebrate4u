import Link from 'next/link';
import type { ReactNode } from 'react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-purple-50 via-white to-pink-50 px-4 py-12 transition-colors dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
      <div className="absolute top-4 end-4 flex items-center gap-2">
        <LanguageSwitcher />
        <ThemeToggle />
      </div>
      <Link
        href="/"
        className="mb-8 text-xl font-bold tracking-tight text-purple-700 transition-colors dark:text-purple-400"
      >
        🎉 Let&apos;s Celebrate
      </Link>
      <div className="w-full max-w-sm rounded-2xl border border-gray-100 bg-white p-8 shadow-sm transition-colors dark:border-gray-800 dark:bg-gray-900 dark:shadow-none">
        {children}
      </div>
    </main>
  );
}
