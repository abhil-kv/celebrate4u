'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { setPasswordFormSchema, type SetPasswordFormInput } from '@lets-celebrate/shared';
import { ApiError, authApi } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAuthStrings, useTranslation } from '@/lib/i18n';

export function ResetPasswordForm() {
  const router = useRouter();
  const { t } = useTranslation();
  const { a } = useAuthStrings();
  const [token, setToken] = useState<string | null | undefined>(undefined);
  const {
    register,
    handleSubmit,
    setError,
    trigger,
    formState: { errors, isSubmitting, touchedFields },
  } = useForm<SetPasswordFormInput>({
    resolver: zodResolver(setPasswordFormSchema),
    mode: 'onTouched',
  });

  useEffect(() => {
    // Read the token from the fragment, then strip it from the visible URL.
    const value = new URLSearchParams(window.location.hash.substring(1)).get('token');
    window.history.replaceState(null, '', window.location.pathname);
    setToken(value);
  }, []);

  const onSubmit = handleSubmit(async (values) => {
    if (!token) return;
    try {
      await authApi.resetPassword({ token, ...values });
      // Every session was revoked: a fresh login is required.
      router.replace('/login?reset=1');
    } catch (err) {
      setError('root', {
        message: err instanceof ApiError ? err.message : a.resetErrorGeneric,
      });
    }
  });

  if (token === undefined) return null;
  if (token === null) {
    return (
      <div className="space-y-4" role="alert">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          {a.resetTitle}
        </h1>
        <p className="text-sm text-gray-600 dark:text-gray-300">{a.resetMissingToken}</p>
        <Link
          href="/forgot-password"
          className="font-medium text-purple-700 hover:underline dark:text-purple-400"
        >
          {a.resetRequestNew}
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{a.resetTitle}</h1>
      {errors.root && (
        <div role="alert" className="space-y-2">
          <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/50 dark:text-red-400">
            {errors.root.message}
          </p>
          <Link
            href="/forgot-password"
            className="text-sm font-medium text-purple-700 hover:underline dark:text-purple-400"
          >
            {a.resetRequestNew}
          </Link>
        </div>
      )}
      <Input
        label={t.registerPasswordLabel}
        type="password"
        autoComplete="new-password"
        error={errors.password?.message}
        {...register('password', {
          onChange: () => {
            if (touchedFields.confirmPassword) void trigger('confirmPassword');
          },
        })}
      />
      <p className="text-xs text-gray-500 dark:text-gray-400">{t.registerPasswordRule}</p>
      <Input
        label={t.registerConfirmPasswordLabel}
        type="password"
        autoComplete="new-password"
        error={errors.confirmPassword?.message}
        {...register('confirmPassword')}
      />
      <Button type="submit" loading={isSubmitting} className="w-full">
        {a.resetSubmit}
      </Button>
    </form>
  );
}
