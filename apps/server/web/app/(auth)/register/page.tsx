import type { Metadata } from 'next';
import { AuthRedirect } from '@/components/AuthRedirect';
import { RegisterForm } from './RegisterForm';

export const metadata: Metadata = { title: 'Sign up' };

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ returnTo?: string }>;
}) {
  const { returnTo } = await searchParams;
  return (
    <AuthRedirect returnTo={returnTo}>
      <RegisterForm returnTo={returnTo} />
    </AuthRedirect>
  );
}
