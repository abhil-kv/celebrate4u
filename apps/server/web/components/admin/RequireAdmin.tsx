'use client';

import { useEffect, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useAdminMe } from '@/lib/adminAuth';
import { Skeleton } from '@/components/ui/Skeleton';

export function RequireAdmin({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { data: admin, isLoading } = useAdminMe();

  useEffect(() => {
    if (!isLoading && !admin) {
      router.replace('/admin/login');
    }
  }, [admin, isLoading, router]);

  if (isLoading) {
    return (
      <div
        className="flex min-h-screen flex-col items-center justify-center p-8"
        style={{ background: '#111', color: '#fff' }}
      >
        <div className="w-full max-w-md space-y-4">
          <Skeleton className="h-8 w-48 bg-gray-800" />
          <Skeleton className="h-4 w-full bg-gray-800" />
          <Skeleton className="h-32 w-full bg-gray-800" />
        </div>
      </div>
    );
  }

  if (!admin) {
    return null;
  }

  return <>{children}</>;
}
