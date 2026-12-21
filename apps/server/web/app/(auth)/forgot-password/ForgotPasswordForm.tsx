'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { forgotPasswordSchema, type ForgotPasswordInput } from '@lets-celebrate/shared';
import { ApiError, authApi } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAuthStrings, useTranslation } from '@/lib/i18n';

export function ForgotPasswordForm() {
  const { t } = useTranslation();
  const { a } = useAuthStrings();
  const [sent, setSent] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordInput>({ resolver: zodResolver(forgotPasswordSchema) });

  const onSubmit = handleSubmit(async (values) => {
    try {
      await authApi.forgotPassword(values);
      setSent(true);
    } catch (err) {
      setError('root', {
        message: err instanceof ApiError ? err.message : a.forgotErrorGeneric,
      });
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
        {a.forgotTitle}
      </h1>
      {sent ? (
        <p
          role="status"
          className="rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800 dark:border-green-900/50 dark:bg-green-950/50 dark:text-green-300"
        >
          {a.forgotSent}
        </p>
      ) : (
        <>
          <p className="text-sm text-gray-600 dark:text-gray-300">{a.forgotIntro}</p>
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
          <Button type="submit" loading={isSubmitting} className="w-full">
            {a.forgotSubmit}
          </Button>
        </>
      )}
      <p className="text-center text-sm">
        <Link
          href="/login"
          className="font-medium text-purple-700 hover:underline dark:text-purple-400"
        >
          {a.forgotBackToLogin}
        </Link>
      </p>
    </form>
  );
}
