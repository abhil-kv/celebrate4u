'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { EVENT_TYPES } from '@lets-celebrate/shared';
import type { DraftDto, EventType } from '@lets-celebrate/shared';
import { AppHeader } from '@/components/AppHeader';
import { RequireUser } from '@/components/RequireUser';
import { TemplatePreviewFrame } from '@/components/create/TemplatePreviewFrame';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Skeleton } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/Toast';
import { useMe } from '@/lib/auth';
import { useDeleteDraft, useMyDrafts } from '@/lib/create';
import { useTranslation } from '@/lib/i18n';
import { copyText } from '@/lib/publish';

// Pop-up entrance: the buttons scale up from 0 with an overshoot ("spring") curve.
const fabClass =
  'group/fab relative inline-flex h-10 w-10 scale-0 items-center justify-center rounded-full shadow-md transition-[transform,background-color] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-focus-within:scale-100 group-hover:scale-100 motion-reduce:transition-none [@media(hover:none)]:scale-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-600';

// Second pop: the icon grows 0 -> full size shortly after its button has appeared.
const iconClass =
  'h-5 w-5 scale-0 transition-transform delay-150 duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-focus-within:scale-100 group-hover:scale-100 motion-reduce:transition-none [@media(hover:none)]:scale-100';

const tooltipClass =
  'pointer-events-none absolute end-0 top-full mt-2 whitespace-nowrap rounded-md bg-gray-900 px-2 py-1 text-xs font-medium text-white opacity-0 transition-opacity group-hover/fab:opacity-100 group-focus-visible/fab:opacity-100 dark:bg-gray-100 dark:text-gray-900';

export default function DashboardPage() {
  const { data: user } = useMe();
  const { t, format } = useTranslation();
  const { toast } = useToast();
  const { data, isLoading, isError, refetch } = useMyDrafts();
  const deleteDraft = useDeleteDraft();
  const [toDelete, setToDelete] = useState<DraftDto | null>(null);

  const firstName = user?.name ? user.name.split(' ')[0] : '';
  const greeting = format(t.dashboardGreeting, { name: firstName });

  const groups = useMemo(() => {
    const byType = new Map<EventType, DraftDto[]>();
    for (const draft of data?.drafts ?? []) {
      byType.set(draft.eventType, [...(byType.get(draft.eventType) ?? []), draft]);
    }
    return EVENT_TYPES.filter((type) => byType.has(type)).map((type) => ({
      type,
      drafts: byType.get(type) ?? [],
    }));
  }, [data]);

  const titleOf = (draft: DraftDto) => draft.metadata.meta.title || t.dashboardUntitled;

  const copyInviteUrl = async (url: string) => {
    const ok = await copyText(url);
    toast(ok ? t.dashboardCopied : t.dashboardCopyError, ok ? 'success' : 'error');
  };

  const confirmDelete = () => {
    if (!toDelete) return;
    deleteDraft.mutate(toDelete.id, {
      onSuccess: () => setToDelete(null),
      onError: () => {
        setToDelete(null);
        toast(t.dashboardDeleteError, 'error');
      },
    });
  };

  const isEmpty = !isLoading && !isError && groups.length === 0;

  return (
    <>
      <AppHeader />
      <RequireUser>
        <main className="mx-auto max-w-6xl px-6 py-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              {greeting}
            </h1>
            {!isEmpty && (
              <Link
                href="/create"
                className="rounded-full bg-purple-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-purple-700"
              >
                {t.dashboardCreateBtn}
              </Link>
            )}
          </div>

          {isError ? (
            <div
              role="alert"
              className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-6 dark:border-red-900/50 dark:bg-red-950/50"
            >
              <p className="text-sm text-red-800 dark:text-red-300">
                {t.dashboardLoadError}
              </p>
              <Button variant="secondary" className="mt-3" onClick={() => refetch()}>
                {t.tryAgain}
              </Button>
            </div>
          ) : isLoading ? (
            <ul className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <li key={i}>
                  <Skeleton className="h-[320px] w-full" />
                </li>
              ))}
            </ul>
          ) : isEmpty ? (
            <section
              aria-label="Your invitations"
              className="mt-8 flex flex-col items-center rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center transition-colors dark:border-gray-800 dark:bg-gray-900"
            >
              <p className="text-lg font-semibold text-gray-800 dark:text-gray-100">
                {t.dashboardEmptyTitle}
              </p>
              <p className="mt-1 max-w-md text-sm text-gray-500 dark:text-gray-400">
                {t.dashboardEmptyDesc}
              </p>
              <Link
                href="/create"
                className="mt-6 rounded-full bg-purple-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-purple-700"
              >
                {t.dashboardCreateBtn}
              </Link>
            </section>
          ) : (
            groups.map(({ type, drafts }) => {
              const headingId = `group-${type}`;
              return (
                <section key={type} aria-labelledby={headingId} className="mt-10">
                  <h2
                    id={headingId}
                    className="text-lg font-semibold text-gray-900 dark:text-white"
                  >
                    {t.events[type]?.label ?? type}
                    <span className="ms-2 text-sm font-normal text-gray-500 dark:text-gray-400">
                      ({drafts.length})
                    </span>
                  </h2>
                  <ul className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {drafts.map((draft) => (
                      <li
                        key={draft.id}
                        data-testid={`draft-card-${draft.id}`}
                        className="group relative flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white transition-colors dark:border-gray-800 dark:bg-gray-900"
                      >
                        {/* Layer: 20% dark, blurred, sweeps over the card left to right while an action button is hovered/focused. */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 z-[5] origin-left scale-x-0 bg-black/20 backdrop-blur-sm transition-transform duration-500 ease-out group-has-[[data-fab]:focus-visible]:scale-x-100 group-has-[[data-fab]:hover]:scale-x-100 motion-reduce:transition-none"
                        />
                        {/* Floating actions: revealed on hover / keyboard focus (always shown on touch). */}
                        <div className="absolute end-3 top-3 z-10 flex gap-2 opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100">
                          {draft.isPaid && draft.inviteUrl && (
                            <button
                              type="button"
                              data-fab
                              aria-label={t.dashboardCopyBtn}
                              onClick={() => void copyInviteUrl(draft.inviteUrl ?? '')}
                              className={`${fabClass} bg-white text-purple-700 hover:bg-purple-50 dark:bg-gray-800 dark:text-purple-300 dark:hover:bg-gray-700`}
                            >
                              <svg
                                aria-hidden="true"
                                viewBox="0 0 24 24"
                                className={iconClass}
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <rect x="9" y="9" width="13" height="13" rx="2" />
                                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                              </svg>
                              <span role="tooltip" className={tooltipClass}>
                                {t.dashboardCopyBtn}
                              </span>
                            </button>
                          )}
                          <Link
                            href={`/editor/${draft.id}`}
                            data-fab
                            aria-label={t.dashboardEditBtn}
                            className={`${fabClass} bg-purple-600 text-white hover:bg-purple-700`}
                          >
                            <svg
                              aria-hidden="true"
                              viewBox="0 0 24 24"
                              className={iconClass}
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M12 20h9" />
                              <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
                            </svg>
                            <span role="tooltip" className={tooltipClass}>
                              {t.dashboardEditBtn}
                            </span>
                          </Link>
                          <button
                            type="button"
                            data-fab
                            aria-label={t.dashboardDeleteBtn}
                            onClick={() => setToDelete(draft)}
                            className={`${fabClass} delay-75 bg-white text-red-600 hover:bg-red-50 dark:bg-gray-800 dark:text-red-400 dark:hover:bg-gray-700`}
                          >
                            <svg
                              aria-hidden="true"
                              viewBox="0 0 24 24"
                              className={iconClass}
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M3 6h18" />
                              <path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" />
                              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                              <path d="M10 11v6M14 11v6" />
                            </svg>
                            <span role="tooltip" className={tooltipClass}>
                              {t.dashboardDeleteBtn}
                            </span>
                          </button>
                        </div>
                        <TemplatePreviewFrame
                          metadata={draft.metadata}
                          device="desktop"
                          height={220}
                          label={`${titleOf(draft)} preview`}
                        />
                        <div className="p-4">
                          <h3 className="truncate text-base font-semibold text-gray-900 dark:text-white">
                            {titleOf(draft)}
                          </h3>
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })
          )}
        </main>

        <Modal
          open={toDelete !== null}
          title={t.dashboardDeleteTitle}
          onClose={() => setToDelete(null)}
        >
          <p className="text-sm text-gray-600 dark:text-gray-300">
            {toDelete
              ? format(t.dashboardDeleteConfirm, { title: titleOf(toDelete) })
              : ''}
          </p>
          <div className="mt-6 flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setToDelete(null)}>
              {t.dashboardCancelBtn}
            </Button>
            <Button loading={deleteDraft.isPending} onClick={confirmDelete}>
              {t.dashboardDeleteBtn}
            </Button>
          </div>
        </Modal>
      </RequireUser>
    </>
  );
}
