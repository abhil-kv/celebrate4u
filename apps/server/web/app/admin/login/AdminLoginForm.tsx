'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, type LoginInput } from '@lets-celebrate/shared';
import { ApiError } from '@/lib/api';
import { useAdminLogin } from '@/lib/adminAuth';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { GoogleAdminSignIn } from '@/components/auth/GoogleAdminSignIn';

export function AdminLoginForm() {
  const router = useRouter();
  const login = useAdminLogin();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });

  const onSubmit = handleSubmit(async (values) => {
    try {
      await login.mutateAsync(values);
      router.replace('/admin/dashboard');
    } catch (err) {
      setError('root', {
        message: err instanceof ApiError ? err.message : 'Admin login failed',
      });
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <div className="space-y-1">
        <div className="inline-block rounded bg-purple-950/70 px-2 py-0.5 text-xs font-semibold text-purple-300 border border-purple-800/60 mb-2">
          Admin Portal
        </div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Admin Portal Login
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Sign in with your authorized administrator account to manage template defaults
          and pricing.
        </p>
      </div>

      {errors.root && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/50 dark:text-red-400"
        >
          {errors.root.message}
        </p>
      )}

      <Input
        label="Admin Email"
        type="email"
        autoComplete="email"
        error={errors.email?.message}
        {...register('email')}
      />

      <Input
        label="Password"
        type="password"
        autoComplete="current-password"
        error={errors.password?.message}
        {...register('password')}
      />

      <Button type="submit" loading={login.isPending} className="w-full">
        Sign in to Admin Dashboard
      </Button>

      <GoogleAdminSignIn />
    </form>
  );
}
