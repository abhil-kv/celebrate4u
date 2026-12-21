'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { setPasswordFormSchema, type SetPasswordFormInput } from '@lets-celebrate/shared';
import { ApiError } from '@/lib/api';
import { useCompleteRegistration } from '@/lib/auth';
import { getRegistrationToken, setRegistrationToken } from '@/lib/registrationSession';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAuthStrings, useTranslation } from '@/lib/i18n';

export function SetPasswordForm() {
  const router = useRouter();
  const complete = useCompleteRegistration();
  const { t } = useTranslation();
  const { a } = useAuthStrings();
  // `undefined` until mounted, so server and first client render match.
  const [token, setToken] = useState<string | null | undefined>(undefined);
  const {
    register,
    handleSubmit,
    setError,
    trigger,
    formState: { errors, touchedFields },
  } = useForm<SetPasswordFormInput>({
    resolver: zodResolver(setPasswordFormSchema),
    mode: 'onTouched',
  });

  useEffect(() => setToken(getRegistrationToken()), []);

  const onSubmit = handleSubmit(async (values) => {
    if (!token) return;
    try {
      await complete.mutateAsync({ registrationToken: token, ...values });
      setRegistrationToken(null);
      router.replace('/dashboard');
    } catch (err) {
      // A 400 without field issues (or a 409) means the single-use token is spent or expired.
      if (err instanceof ApiError && !err.issues && [400, 409].includes(err.status)) {
        setRegistrationToken(null);
        setToken(null);
        return;
      }
      setError('root', {
        message: err instanceof ApiError ? err.message : a.setPasswordErrorGeneric,
      });
    }
  });

  if (token === undefined) return null;
  if (token === null) {
    return (
      <div className="space-y-4" role="alert">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          {a.setPasswordTitle}
        </h1>
        <p className="text-sm text-gray-600 dark:text-gray-300">
          {a.setPasswordMissingToken}
        </p>
        <Link
          href="/register"
          className="font-medium text-purple-700 hover:underline dark:text-purple-400"
        >
          {a.verifyRestart}
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
        {a.setPasswordTitle}
      </h1>
      <p className="text-sm text-gray-600 dark:text-gray-300">{a.setPasswordIntro}</p>
      {errors.root && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/50 dark:text-red-400"
        >
          {errors.root.message}
        </p>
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
      <Button type="submit" loading={complete.isPending} className="w-full">
        {a.setPasswordSubmit}
      </Button>
    </form>
  );
}
