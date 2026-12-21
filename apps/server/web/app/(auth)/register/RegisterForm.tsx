'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { registerSchema, type RegisterInput } from '@lets-celebrate/shared';
import { ApiError } from '@/lib/api';
import { useRegister } from '@/lib/auth';
import { rememberPendingEmail } from '@/lib/registrationSession';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { GoogleSignIn } from '@/components/auth/GoogleSignIn';
import { useTranslation } from '@/lib/i18n';

export function RegisterForm({ returnTo }: { returnTo?: string }) {
  const router = useRouter();
  const registerUser = useRegister();
  const { t } = useTranslation();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    mode: 'onTouched',
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      await registerUser.mutateAsync(values);
      rememberPendingEmail(values.email);
      router.push('/registration-email-sent');
    } catch (err) {
      setError('root', {
        message: err instanceof ApiError ? err.message : t.registerErrorGeneric,
      });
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
        label={t.registerEmailLabel}
        type="email"
        autoComplete="email"
        error={errors.email?.message}
        {...register('email')}
      />
      <Button type="submit" loading={registerUser.isPending} className="w-full">
        {t.registerSubmitBtn}
      </Button>
      <GoogleSignIn returnTo={returnTo} />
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
