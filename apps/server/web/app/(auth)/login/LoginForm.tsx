'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, type LoginInput } from '@lets-celebrate/shared';
import { ApiError } from '@/lib/api';
import { safeReturnTo, useLogin } from '@/lib/auth';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { GoogleSignIn } from '@/components/auth/GoogleSignIn';
import { useAuthStrings, useTranslation } from '@/lib/i18n';

export function LoginForm({
  returnTo,
  passwordReset = false,
}: {
  returnTo?: string;
  passwordReset?: boolean;
}) {
  const router = useRouter();
  const login = useLogin();
  const { t } = useTranslation();
  const { a } = useAuthStrings();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });

  const onSubmit = handleSubmit(async (values) => {
    try {
      await login.mutateAsync(values);
      router.replace(safeReturnTo(returnTo) as never);
    } catch (err) {
      setError('root', {
        message: err instanceof ApiError ? err.message : t.loginErrorGeneric,
      });
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{t.loginTitle}</h1>
      {passwordReset && (
        <p
          role="status"
          className="rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800 dark:border-green-900/50 dark:bg-green-950/50 dark:text-green-300"
        >
          {a.resetDone}
        </p>
      )}
      {errors.root && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/50 dark:text-red-400"
        >
          {errors.root.message}
        </p>
      )}
      <Input
        label={t.loginEmailLabel}
        type="email"
        autoComplete="email"
        error={errors.email?.message}
        {...register('email')}
      />
      <Input
        label={t.loginPasswordLabel}
        type="password"
        autoComplete="current-password"
        error={errors.password?.message}
        {...register('password')}
      />
      <p className="text-end text-sm">
        <Link
          href="/forgot-password"
          className="font-medium text-purple-700 hover:underline dark:text-purple-400"
        >
          {a.forgotLink}
        </Link>
      </p>
      <Button type="submit" loading={login.isPending} className="w-full">
        {t.loginSubmitBtn}
      </Button>
      <GoogleSignIn returnTo={returnTo} />
      <p className="text-center text-sm text-gray-500 dark:text-gray-400">
        {t.loginNewHere}{' '}
        <Link
          href={
            (returnTo
              ? `/register?returnTo=${encodeURIComponent(returnTo)}`
              : '/register') as never
          }
          className="font-medium text-purple-700 hover:underline dark:text-purple-400"
        >
          {t.loginCreateAccountLink}
        </Link>
      </p>
    </form>
  );
}
