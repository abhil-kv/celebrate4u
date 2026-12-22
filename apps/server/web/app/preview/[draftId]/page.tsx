'use client';

// Full-screen preview: the invitation exactly as guests see it (view mode), inside a device frame.

import { use, useState } from 'react';
import Link from 'next/link';
import type { Device } from '@lets-celebrate/shared';
import { TemplatePreviewFrame } from '@/components/create/TemplatePreviewFrame';
import { RequireUser } from '@/components/RequireUser';
import { Skeleton } from '@/components/ui/Skeleton';
import { ApiError } from '@/lib/api';
import { useEditorStrings } from '@/lib/i18n/useEditorStrings';
import { usePublishStrings } from '@/lib/i18n/usePublishStrings';
import { useLatestDraft } from '@/lib/publish';

const DEVICES: Device[] = ['desktop', 'tablet', 'mobile'];

/** Outer size of each device frame. Height is a share of the window so the frame always fits. */
const FRAME: Record<Device, { width: string; radius: string; bezel: string }> = {
  desktop: { width: 'min(100%, 1100px)', radius: 'rounded-xl', bezel: 'p-2 pt-7' },
  tablet: { width: 'min(100%, 640px)', radius: 'rounded-[2rem]', bezel: 'p-3' },
  mobile: { width: 'min(100%, 340px)', radius: 'rounded-[2.5rem]', bezel: 'p-3' },
};

const linkButton =
  'inline-flex items-center justify-center rounded-full px-5 py-2.5 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-600';

export default function PreviewPage({
  params,
}: {
  params: Promise<{ draftId: string }>;
}) {
  const { draftId } = use(params);
  const { s } = useEditorStrings();
  const { p, format } = usePublishStrings();
  const { isLoading, error, draft, metadata } = useLatestDraft(draftId);
  const [device, setDevice] = useState<Device>('desktop');

  const deviceLabels: Record<Device, string> = {
    desktop: s.deviceDesktop,
    tablet: s.deviceTablet,
    mobile: s.deviceMobile,
  };
  const frame = FRAME[device];

  return (
    <RequireUser>
      <div className="flex h-dvh flex-col bg-gray-100 dark:bg-gray-950">
        <header className="flex flex-wrap items-center gap-3 border-b border-gray-200 bg-white px-4 py-2 dark:border-gray-800 dark:bg-gray-900">
          <Link
            href={`/editor/${encodeURIComponent(draftId)}` as never}
            className={`${linkButton} border border-gray-300 bg-white text-gray-800 hover:border-purple-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100`}
          >
            <span aria-hidden="true">← </span>
            {p.backToEditing}
          </Link>

          <h1 className="text-base font-semibold text-gray-900 dark:text-white">
            {p.previewTitle}
          </h1>

          <div
            role="group"
            aria-label={s.deviceGroup}
            className="flex items-center gap-1"
          >
            {DEVICES.map((d) => (
              <button
                key={d}
                type="button"
                aria-pressed={device === d}
                onClick={() => setDevice(d)}
                className={`h-9 rounded-full border px-3 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-600 ${
                  device === d
                    ? 'border-purple-600 bg-purple-600 text-white'
                    : 'border-gray-300 bg-white text-gray-800 hover:border-purple-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100'
                }`}
              >
                {deviceLabels[d]}
              </button>
            ))}
          </div>

          <Link
            href={`/payment/${encodeURIComponent(draftId)}` as never}
            className={`${linkButton} ms-auto bg-purple-600 text-white hover:bg-purple-700`}
          >
            {p.continueToSubmit}
          </Link>
        </header>

        <main className="flex min-h-0 flex-1 flex-col items-center px-4 py-4">
          <p className="mb-3 text-center text-sm text-gray-600 dark:text-gray-400">
            {p.previewHint}
          </p>

          {isLoading ? (
            <div role="status" className="w-full max-w-3xl space-y-4">
              <span className="sr-only">{p.loading}</span>
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-96 w-full" />
            </div>
          ) : error || !draft || !metadata ? (
            <p
              role="alert"
              className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-800 dark:border-red-900/50 dark:bg-red-950/50 dark:text-red-300"
            >
              {error instanceof ApiError && error.status === 404
                ? p.notFound
                : p.loadError}
            </p>
          ) : (
            <div
              data-testid="device-frame"
              data-device={device}
              className={`flex min-h-0 w-full flex-1 flex-col bg-gray-900 shadow-xl ${frame.radius} ${frame.bezel}`}
              style={{ maxWidth: frame.width }}
            >
              {device === 'desktop' && (
                <div aria-hidden="true" className="-mt-5 mb-1 flex gap-1.5 ps-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-green-400" />
                </div>
              )}
              <div
                className={`min-h-0 flex-1 overflow-hidden bg-white ${
                  device === 'desktop' ? 'rounded-md' : 'rounded-[1.5rem]'
                }`}
              >
                <TemplatePreviewFrame
                  metadata={metadata}
                  device={device}
                  label={format(p.previewFrameLabel, { device: deviceLabels[device] })}
                  height="100%"
                />
              </div>
            </div>
          )}
        </main>
      </div>
    </RequireUser>
  );
}
