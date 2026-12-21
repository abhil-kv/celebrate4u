'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ApiError } from '@/lib/api';
import { safeReturnTo, useGoogleAuth } from '@/lib/auth';
import { useAuthStrings } from '@/lib/i18n';

const GSI_SRC = 'https://accounts.google.com/gsi/client';
const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

interface GoogleIdApi {
  initialize: (config: {
    client_id: string;
    callback: (response: { credential?: string }) => void;
    auto_select?: boolean;
  }) => void;
  renderButton: (element: HTMLElement, options: Record<string, unknown>) => void;
}

declare global {
  interface Window {
    google?: { accounts: { id: GoogleIdApi } };
  }
}

let gsiLoader: Promise<void> | undefined;

/** Loads the Google Identity Services library once per page. */
function loadGsi(): Promise<void> {
  if (window.google?.accounts?.id) return Promise.resolve();
  gsiLoader ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = GSI_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => {
      gsiLoader = undefined;
      reject(new Error('Failed to load Google Identity Services'));
    };
    document.head.appendChild(script);
  });
  return gsiLoader;
}

/**
 * Official Google-rendered "Continue with Google" button, shared by the login and
 * registration pages. The ID token is sent to the backend, which verifies it; the
 * redirect only happens after the backend has created the session.
 */
export function GoogleSignIn({ returnTo }: { returnTo?: string }) {
  const router = useRouter();
  const googleAuth = useGoogleAuth();
  const { a } = useAuthStrings();
  const buttonRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);

  // The callback is registered once with Google, so route it through a ref that always
  // points at the latest props and strings.
  const handleCredential = useRef<(credential?: string) => void>(() => undefined);
  handleCredential.current = (credential) => {
    if (!credential || googleAuth.isPending) return;
    setError(null);
    googleAuth.mutate(
      { credential },
      {
        onSuccess: () => router.replace(safeReturnTo(returnTo) as never),
        onError: (err) =>
          setError(
            err instanceof ApiError
              ? err.status < 500
                ? err.message
                : a.googleErrorServer
              : a.googleErrorNetwork,
          ),
      },
    );
  };

  useEffect(() => {
    if (!CLIENT_ID) return;
    let cancelled = false;
    loadGsi()
      .then(() => {
        const gsi = window.google?.accounts?.id;
        if (cancelled || !gsi || !buttonRef.current) return;
        gsi.initialize({
          client_id: CLIENT_ID,
          callback: (response) => handleCredential.current(response.credential),
          auto_select: false,
        });
        gsi.renderButton(buttonRef.current, {
          theme: 'outline',
          size: 'large',
          text: 'continue_with',
          shape: 'rectangular',
          width: 300,
        });
      })
      .catch(() => {
        if (!cancelled) setError(a.googleErrorNetwork);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!CLIENT_ID) return null;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3" role="separator">
        <span className="h-px flex-1 bg-gray-200 dark:bg-gray-700" />
        <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
          {a.orDivider}
        </span>
        <span className="h-px flex-1 bg-gray-200 dark:bg-gray-700" />
      </div>
      {error && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/50 dark:text-red-400"
        >
          {error}
        </p>
      )}
      <div
        className={`flex min-h-[44px] justify-center ${
          googleAuth.isPending ? 'pointer-events-none opacity-60' : ''
        }`}
        aria-busy={googleAuth.isPending || undefined}
      >
        <div ref={buttonRef} />
      </div>
    </div>
  );
}
