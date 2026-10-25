'use client';

// PasscodeGate — rendered when the invitation is password-protected.
// On success the server sets an HTTP-only cookie and the page is reloaded.

import { useState } from 'react';

interface PasscodeGateProps {
  hash: string;
}

export function PasscodeGate({ hash }: PasscodeGateProps) {
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await fetch(`/api/public/invitations/${hash}/verify-passcode`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ passcode }),
      });
      if (res.status === 204) {
        // Cookie is set; reload to re-fetch the metadata.
        window.location.reload();
        return;
      }
      if (res.status === 401) {
        setError('Incorrect passcode. Please try again.');
      } else if (res.status === 410) {
        setError('This invitation has expired.');
      } else {
        setError('Something went wrong. Please try again.');
      }
    } catch {
      setError('Network error. Please check your connection and try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-gray-50 px-4 dark:bg-gray-950">
      <div className="w-full max-w-sm rounded-2xl border border-gray-200 bg-white p-8 shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <div className="mb-6 text-center">
          <span className="text-4xl" aria-hidden="true">
            🔒
          </span>
          <h1 className="mt-3 text-xl font-semibold text-gray-900 dark:text-white">
            This invitation is private
          </h1>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            Enter the passcode shared by the host.
          </p>
        </div>

        <form onSubmit={(e) => void submit(e)} noValidate>
          <label
            htmlFor="passcode-input"
            className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300"
          >
            Passcode
          </label>
          <input
            id="passcode-input"
            type="password"
            autoComplete="current-password"
            autoFocus
            value={passcode}
            onChange={(e) => setPasscode(e.target.value)}
            required
            aria-invalid={!!error}
            aria-describedby={error ? 'passcode-error' : undefined}
            className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-900 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
          />
          {error && (
            <p
              id="passcode-error"
              role="alert"
              className="mt-2 text-sm text-red-600 dark:text-red-400"
            >
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={!passcode || busy}
            className="mt-4 w-full rounded-xl bg-purple-600 py-2.5 text-sm font-semibold text-white hover:bg-purple-700 disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-600"
          >
            {busy ? 'Checking…' : 'View Invitation'}
          </button>
        </form>
      </div>
    </main>
  );
}
