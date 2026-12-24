'use client';

import { use, useState } from 'react';
import Link from 'next/link';
import { notFound, useRouter } from 'next/navigation';
import { getEventTypeInfo, isEventType } from '@lets-celebrate/shared';
import type { EventType, TemplateListing } from '@lets-celebrate/shared';
import { AppHeader } from '@/components/AppHeader';
import { RequireUser } from '@/components/RequireUser';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { TemplatePreviewFrame } from '@/components/create/TemplatePreviewFrame';
import { useToast } from '@/components/ui/Toast';
import { ApiError } from '@/lib/api';
import { useCreateDraft, useTemplates } from '@/lib/create';
import { useTranslation } from '@/lib/i18n';

type Device = 'desktop' | 'mobile';

function formatPrice(paise: number, currency: string): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: paise % 100 === 0 ? 0 : 2,
  }).format(paise / 100);
}

export default function TemplateGalleryPage({
  params,
}: {
  params: Promise<{ eventType: string }>;
}) {
  const { eventType } = use(params);
  if (!isEventType(eventType)) notFound();
  return <Gallery eventType={eventType} />;
}

function Gallery({ eventType }: { eventType: EventType }) {
  const info = getEventTypeInfo(eventType);
  const router = useRouter();
  const { toast } = useToast();
  const { t, format } = useTranslation();
  const { data, isLoading, isError, refetch } = useTemplates(eventType);
  const createDraft = useCreateDraft();
  const [device, setDevice] = useState<Device>('desktop');
  const [pendingId, setPendingId] = useState<string | null>(null);

  const eventLabel = t.events[eventType]?.label || info.label;

  const chooseTemplate = (listing: TemplateListing) => {
    const { templateId } = listing.manifest;
    setPendingId(templateId);
    createDraft.mutate(
      { eventType, templateId },
      {
        onSuccess: ({ draftId }) => router.push(`/editor/${draftId}`),
        onError: (err) => {
          setPendingId(null);
          toast(err instanceof ApiError ? err.message : t.galleryErrorLoading, 'error');
        },
      },
    );
  };

  return (
    <>
      <AppHeader />
      <RequireUser>
        <main className="mx-auto max-w-6xl px-6 py-10">
          <nav
            aria-label="Breadcrumb"
            className="text-sm text-gray-500 dark:text-gray-400"
          >
            <ol className="flex items-center gap-2">
              <li>
                <Link
                  href="/dashboard"
                  className="hover:text-purple-700 dark:hover:text-purple-400"
                >
                  {t.createBreadcrumbDashboard}
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link
                  href="/create"
                  className="hover:text-purple-700 dark:hover:text-purple-400"
                >
                  {t.createBreadcrumbCreate}
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li
                aria-current="page"
                className="font-medium text-gray-800 dark:text-gray-200"
              >
                {eventLabel}
              </li>
            </ol>
          </nav>

          <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                {format(t.galleryTemplatesTitle, { event: eventLabel })}
              </h1>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                {t.gallerySubtitle}
              </p>
            </div>
            <div
              role="group"
              aria-label="Preview device"
              className="inline-flex rounded-full border border-gray-300 bg-white p-1 transition-colors dark:border-gray-700 dark:bg-gray-900"
            >
              {(['desktop', 'mobile'] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  aria-pressed={device === d}
                  onClick={() => setDevice(d)}
                  className={`rounded-full px-4 py-1.5 text-sm font-medium capitalize transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-600 ${
                    device === d
                      ? 'bg-purple-600 text-white'
                      : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800'
                  }`}
                >
                  {d === 'desktop' ? t.galleryDeviceDesktop : t.galleryDeviceMobile}
                </button>
              ))}
            </div>
          </div>

          {isError ? (
            <div
              role="alert"
              className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-6 dark:border-red-900/50 dark:bg-red-950/50"
            >
              <p className="text-sm text-red-800 dark:text-red-300">
                {t.galleryErrorLoading}
              </p>
              <Button variant="secondary" className="mt-3" onClick={() => refetch()}>
                {t.tryAgain}
              </Button>
            </div>
          ) : (
            <ul className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-2">
              {isLoading || !data
                ? [0, 1].map((i) => (
                    <li key={i} className="space-y-3">
                      <Skeleton className="h-[520px] w-full" />
                      <Skeleton className="h-6 w-1/2" />
                      <Skeleton className="h-4 w-full" />
                    </li>
                  ))
                : data.templates.map((listing) => (
                    <li
                      key={listing.manifest.templateId}
                      data-testid={`template-card-${listing.manifest.templateId}`}
                      className="flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white transition-colors dark:border-gray-800 dark:bg-gray-900"
                    >
                      <div
                        className={`bg-gray-100 transition-colors dark:bg-gray-950 ${device === 'mobile' ? 'px-6 py-4' : ''}`}
                      >
                        <div
                          className={`mx-auto overflow-hidden ${
                            device === 'mobile'
                              ? 'max-w-[300px] rounded-2xl border-4 border-gray-800 dark:border-gray-700'
                              : ''
                          }`}
                        >
                          <TemplatePreviewFrame
                            metadata={listing.metadata}
                            device={device}
                            label={`${listing.manifest.name} preview, ${device}`}
                          />
                        </div>
                      </div>
                      <div className="flex flex-1 flex-col gap-3 p-5">
                        <div>
                          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                            {listing.manifest.name}
                          </h2>
                          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                            {listing.manifest.description}
                          </p>
                        </div>
                        <div className="mt-auto flex items-center gap-3 self-start justify-between w-full">
                          <Button
                            loading={pendingId === listing.manifest.templateId}
                            disabled={pendingId !== null}
                            onClick={() => chooseTemplate(listing)}
                          >
                            {t.galleryUseTemplateBtn}
                          </Button>
                          <span
                            data-testid={`template-price-${listing.manifest.templateId}`}
                            className="inline-flex items-center rounded-full bg-purple-100 px-5 py-3 text-sm font-semibold text-purple-800 dark:bg-purple-900/40 dark:text-purple-200"
                          >
                            {formatPrice(listing.pricePaise, listing.currency)}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
            </ul>
          )}
        </main>
      </RequireUser>
    </>
  );
}
