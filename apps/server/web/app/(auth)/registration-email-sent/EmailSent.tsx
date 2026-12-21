'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ApiError, authApi } from '@/lib/api';
import { readPendingEmail } from '@/lib/registrationSession';
import { Button } from '@/components/ui/Button';
import { useAuthStrings } from '@/lib/i18n';

const EXPIRY_MINUTES = 10;

export function EmailSent() {
  const { a, format } = useAuthStrings();
  const [email, setEmail] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => setEmail(readPendingEmail()), []);

  const resend = async () => {
    if (!email) return;
    setLoading(true);
    setNotice(null);
    try {
      await authApi.resendVerification({ email });
      setNotice({ ok: true, text: a.inboxResent });
    } catch (err) {
      setNotice({
        ok: false,
        text: err instanceof ApiError ? err.message : a.forgotErrorGeneric,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4" aria-live="polite">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{a.inboxTitle}</h1>
      <p className="text-sm text-gray-600 dark:text-gray-300">
        {format(a.inboxBody, { email: email ?? '…' })}
      </p>
      <p className="text-sm text-gray-600 dark:text-gray-300">
        {format(a.inboxExpiry, { minutes: EXPIRY_MINUTES })}
      </p>
      <p className="text-sm text-gray-500 dark:text-gray-400">
        {a.inboxNoEmail} {a.inboxResendPrompt}
      </p>
      {notice && (
        <p
          role={notice.ok ? 'status' : 'alert'}
          className={
            notice.ok
              ? 'rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800 dark:border-green-900/50 dark:bg-green-950/50 dark:text-green-300'
              : 'rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/50 dark:text-red-400'
          }
        >
          {notice.text}
        </p>
      )}
      <Button
        variant="secondary"
        onClick={resend}
        loading={loading}
        disabled={!email}
        className="w-full"
      >
        {a.inboxResendBtn}
      </Button>
      <p className="text-center text-sm">
        <Link
          href="/register"
          className="font-medium text-purple-700 hover:underline dark:text-purple-400"
        >
          {a.inboxStartOver}
        </Link>
      </p>
    </div>
  );
}
