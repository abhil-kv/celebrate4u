'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAdminMe } from '@/lib/adminAuth';

export default function AdminIndexPage() {
  const router = useRouter();
  const { data: admin, isLoading } = useAdminMe();

  useEffect(() => {
    if (!isLoading) {
      if (admin) {
        router.replace('/admin/dashboard');
      } else {
        router.replace('/admin/login');
      }
    }
  }, [admin, isLoading, router]);

  return (
    <div
      className="flex min-h-screen items-center justify-center p-8"
      style={{ background: '#111', color: '#fff' }}
    >
      <p className="text-sm text-gray-400">Redirecting to Admin Portal...</p>
    </div>
  );
}
