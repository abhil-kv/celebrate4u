import type { Metadata } from 'next';
import { AuthRedirect } from '@/components/AuthRedirect';
import { LoginForm } from './LoginForm';

export const metadata: Metadata = { title: 'Log in' };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ returnTo?: string; reset?: string }>;
}) {
  const { returnTo, reset } = await searchParams;
  return (
    <AuthRedirect returnTo={returnTo}>
      <LoginForm returnTo={returnTo} passwordReset={reset === '1'} />
    </AuthRedirect>
  );
}
