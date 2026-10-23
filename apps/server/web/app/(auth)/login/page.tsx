import type { Metadata } from 'next';
import { AuthRedirect } from '@/components/AuthRedirect';
import { LoginForm } from './LoginForm';

export const metadata: Metadata = { title: 'Log in' };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ returnTo?: string }>;
}) {
  const { returnTo } = await searchParams;
  return (
    <AuthRedirect returnTo={returnTo}>
      <LoginForm returnTo={returnTo} />
    </AuthRedirect>
  );
}
