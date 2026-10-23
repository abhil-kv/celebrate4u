import Link from 'next/link';
import type { ReactNode } from 'react';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-purple-50 via-white to-pink-50 px-4 py-12">
      <Link href="/" className="mb-8 text-xl font-bold tracking-tight text-purple-700">
        🎉 Let&apos;s Celebrate
      </Link>
      <div className="w-full max-w-sm rounded-2xl border border-gray-100 bg-white p-8 shadow-sm">
        {children}
      </div>
    </main>
  );
}
