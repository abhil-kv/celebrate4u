'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ApiError } from '@/lib/api';
import { useAdminGoogleAuth } from '@/lib/adminAuth';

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

export function GoogleAdminSignIn() {
  const router = useRouter();
  const googleAuth = useAdminGoogleAuth();
  const buttonRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);

  const handleCredential = useRef<(credential?: string) => void>(() => undefined);
  handleCredential.current = (credential) => {
    if (!credential || googleAuth.isPending) return;
    setError(null);
    googleAuth.mutate(
      { credential },
      {
        onSuccess: () => router.replace('/admin/dashboard'),
        onError: (err) =>
          setError(
            err instanceof ApiError
              ? err.message
              : 'Google Sign-In failed. Please try again.',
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
          width: 320,
        });
      })
      .catch(() => {
        if (!cancelled) setError('Failed to load Google Identity Services');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!CLIENT_ID) return null;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3" role="separator">
        <span className="h-px flex-1 bg-gray-200 dark:bg-gray-700" />
        <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
          or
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
