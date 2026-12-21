'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { authApi } from '@/lib/api';
import { setRegistrationToken } from '@/lib/registrationSession';
import { useAuthStrings } from '@/lib/i18n';

export function VerifyEmail() {
  const router = useRouter();
  const { a } = useAuthStrings();
  const [failed, setFailed] = useState(false);
  // React strict mode runs effects twice in dev; the token is single-use, so submit once.
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    // The token travels in the URL fragment so it never reaches server logs or referrers.
    const token = new URLSearchParams(window.location.hash.substring(1)).get('token');
    // Remove it from the visible URL (and history) straight away.
    window.history.replaceState(null, '', window.location.pathname);
    if (!token) {
      setFailed(true);
      return;
    }

    authApi
      .verifyEmail({ token })
      .then(({ registrationToken }) => {
        setRegistrationToken(registrationToken);
        router.replace('/set-password');
      })
      .catch(() => setFailed(true));
  }, [router]);

  if (failed) {
    return (
      <div className="space-y-4" role="alert">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          {a.verifyFailedTitle}
        </h1>
        <p className="text-sm text-gray-600 dark:text-gray-300">{a.verifyFailedBody}</p>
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
    <div className="space-y-4" aria-live="polite" aria-busy="true">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
        {a.verifyTitle}
      </h1>
      <p className="text-sm text-gray-600 dark:text-gray-300">{a.verifyLoading}</p>
    </div>
  );
}
