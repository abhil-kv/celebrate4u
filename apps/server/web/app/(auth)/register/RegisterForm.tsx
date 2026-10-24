'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { registerSchema, type RegisterInput } from '@lets-celebrate/shared';
import { ApiError } from '@/lib/api';
import { safeReturnTo, useRegister } from '@/lib/auth';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useTranslation } from '@/lib/i18n';

export function RegisterForm({ returnTo }: { returnTo?: string }) {
  const router = useRouter();
  const registerUser = useRegister();
  const { t } = useTranslation();
  const {
    register,
    handleSubmit,
    setError,
    trigger,
    formState: { errors, touchedFields },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    // Validate a field when the user leaves it, then on every change.
    mode: 'onTouched',
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      await registerUser.mutateAsync(values);
      router.replace(safeReturnTo(returnTo) as never);
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setError('email', { message: err.message });
      } else {
        setError('root', {
          message: err instanceof ApiError ? err.message : t.registerErrorGeneric,
        });
      }
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
        {t.registerTitle}
      </h1>
      {errors.root && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/50 dark:text-red-400"
        >
          {errors.root.message}
        </p>
      )}
      <Input
        label={t.registerNameLabel}
        autoComplete="name"
        error={errors.name?.message}
        {...register('name')}
      />
      <Input
        label={t.registerEmailLabel}
        type="email"
        autoComplete="email"
        error={errors.email?.message}
        {...register('email')}
      />
      <Input
        label={t.registerPasswordLabel}
        type="password"
        autoComplete="new-password"
        error={errors.password?.message}
        {...register('password', {
          // Keep the confirm field in sync when the password changes.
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
      <Button type="submit" loading={registerUser.isPending} className="w-full">
        {t.registerSubmitBtn}
      </Button>
      <p className="text-center text-sm text-gray-500 dark:text-gray-400">
        {t.registerAlreadyAccount}{' '}
        <Link
          href={
            (returnTo
              ? `/login?returnTo=${encodeURIComponent(returnTo)}`
              : '/login') as never
          }
          className="font-medium text-purple-700 hover:underline dark:text-purple-400"
        >
          {t.registerLoginLink}
        </Link>
      </p>
    </form>
  );
}
