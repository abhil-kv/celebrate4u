'use client';

// Pre-submit checklist. Each problem links back into the editor and selects the offending
// element. Submit stays disabled while anything blocking is left.

import { use, useEffect, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import {
  CHECKLIST_GROUPS,
  summarizeChecklist,
  type ChecklistItem,
  type PublishInvitationResponse,
} from '@lets-celebrate/shared';
import { RequireUser } from '@/components/RequireUser';
import { SubmitSuccess } from '@/components/publish/SubmitSuccess';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/Toast';
import { ApiError } from '@/lib/api';
import { useMe } from '@/lib/auth';
import { useEditorStrings } from '@/lib/i18n/useEditorStrings';
import { usePublishStrings } from '@/lib/i18n/usePublishStrings';
import {
  editorHref,
  useLatestDraft,
  usePublishInvitation,
  useSubmitChecklist,
  type SchemaProblem,
} from '@/lib/publish';
import { usePaymentStatus } from '@/lib/payments';

const linkButton =
  'inline-flex items-center justify-center rounded-full px-5 py-2.5 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-600';
const secondaryLink = `${linkButton} border border-gray-300 bg-white text-gray-800 hover:border-purple-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100`;

interface Failure {
  message: string;
  issues: { path: string; message: string }[];
}

export default function SubmitPage({ params }: { params: Promise<{ draftId: string }> }) {
  const { draftId } = use(params);
  const { s } = useEditorStrings();
  const { p, format } = usePublishStrings();
  const {
    isLoading,
    error,
    draft,
    invitation,
    metadata,
    hasUnsyncedEdits,
    syncToServer,
  } = useLatestDraft(draftId);
  const { items, schemaErrors } = useSubmitChecklist(
    metadata,
    draft?.templateId,
    draftId,
  );
  const publish = usePublishInvitation();
  const { data: paymentStatus } = usePaymentStatus(draftId, !invitation);
  const isPaid = Boolean(invitation || draft?.isPaid || paymentStatus?.isPaid);
  const [result, setResult] = useState<PublishInvitationResponse | null>(null);
  const [failure, setFailure] = useState<Failure | null>(null);
  const [showChecklist, setShowChecklist] = useState(false);

  // Arriving straight from payment (`?live=1`): the invitation was just published for the
  // first time, so say "live" rather than "updated". Read after mount to match server output.
  const [justPaid, setJustPaid] = useState(false);
  useEffect(() => {
    setJustPaid(new URLSearchParams(window.location.search).get('live') === '1');
  }, []);

  // The payment step emails the link when it publishes, so tell the user once. Skipped when this
  // page published the invitation itself (`result`): no email was sent in that case.
  const { toast } = useToast();
  const { data: me } = useMe();
  const emailToastShown = useRef(false);
  useEffect(() => {
    if (justPaid && invitation && !result && me?.email && !emailToastShown.current) {
      emailToastShown.current = true;
      toast(`Your invitation link has been sent to ${me.email}`, 'success');
    }
  }, [justPaid, invitation, result, me?.email, toast]);

  const activeUrl = result?.url || invitation?.url;
  const isUpdated = Boolean(!result?.created && invitation && !(justPaid && !result));

  const summary = summarizeChecklist(items);
  const blocking = summary.errors + schemaErrors.length;
  const canSubmit = blocking === 0 && Boolean(metadata) && isPaid && !publish.isPending;

  function messageFor(item: ChecklistItem): string {
    const raw = item.params.sectionType;
    const sectionType = typeof raw === 'string' ? (s.sectionTypes[raw] ?? raw) : '';
    return format(p.items[item.code], { ...item.params, sectionType });
  }

  async function submit() {
    setFailure(null);
    try {
      // Edits made just before leaving the editor may exist only in this browser.
      if (hasUnsyncedEdits) await syncToServer();
      const published = await publish.mutateAsync(draftId);
      setResult(published);
      setShowChecklist(false);
    } catch (err) {
      if (err instanceof ApiError && err.status >= 400 && err.status < 500) {
        setFailure({ message: err.message, issues: err.issues ?? [] });
      } else {
        setFailure({ message: p.submitFailed, issues: [] });
      }
    }
  }

  // When payment is verified and invitation is not yet published, auto-publish to get the sharing link immediately
  useEffect(() => {
    if (isPaid && !activeUrl && canSubmit && !publish.isPending && !failure) {
      void submit();
    }
  }, [isPaid, activeUrl, canSubmit, publish.isPending, failure]);

  return (
    <RequireUser>
      <main className="mx-auto max-w-3xl px-4 py-8">
        {isLoading ? (
          <div role="status" className="space-y-4">
            <span className="sr-only">{p.loading}</span>
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-64 w-full" />
          </div>
        ) : error || !draft || !metadata ? (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-800 dark:border-red-900/50 dark:bg-red-950/50 dark:text-red-300"
          >
            {error instanceof ApiError && error.status === 404 ? p.notFound : p.loadError}
            <div className="mt-3">
              <Link href="/dashboard" className="underline">
                {p.goDashboard}
              </Link>
            </div>
          </div>
        ) : publish.isPending && !activeUrl ? (
          <div className="mx-auto max-w-md rounded-2xl border border-purple-200 bg-white p-8 text-center shadow-sm dark:border-gray-800 dark:bg-gray-900">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-purple-100 dark:bg-purple-950/60">
              <svg
                className="h-7 w-7 animate-spin text-purple-600 dark:text-purple-400"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8v8z"
                />
              </svg>
            </div>
            <h2 className="mt-4 text-xl font-bold text-gray-900 dark:text-white">
              Publishing Your Invitation...
            </h2>
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Payment verified! Creating your permanent shareable link and QR code.
            </p>
          </div>
        ) : activeUrl && !showChecklist ? (
          <div>
            <SubmitSuccess
              draftId={draftId}
              url={activeUrl}
              title={metadata.meta.title}
              updated={isUpdated}
            />
            <div className="mt-6 text-center">
              <button
                type="button"
                onClick={() => setShowChecklist(true)}
                className="text-xs text-gray-500 hover:text-purple-600 underline dark:text-gray-400 dark:hover:text-purple-300"
              >
                Review Quality Checklist & Re-publish
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Link href={editorHref(draftId) as never} className={secondaryLink}>
                <span aria-hidden="true">← </span>
                {p.backToEditing}
              </Link>
              {activeUrl && (
                <Button variant="secondary" onClick={() => setShowChecklist(false)}>
                  View Live Share Link →
                </Button>
              )}
            </div>

            <h1 className="mt-6 text-2xl font-bold text-gray-900 dark:text-white">
              {p.submitTitle}
            </h1>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
              {p.submitIntro}
            </p>
            {invitation ? (
              <p
                role="note"
                className="mt-3 rounded-xl bg-purple-50 px-4 py-3 text-sm text-purple-900 dark:bg-purple-950/40 dark:text-purple-200"
              >
                {p.alreadyLive}
              </p>
            ) : !isPaid ? (
              <div
                role="alert"
                className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-200"
              >
                <div>
                  <p className="font-semibold">Payment required</p>
                  <p className="mt-0.5 text-xs text-amber-800 dark:text-amber-300">
                    Please complete payment before submitting your invitation live.
                  </p>
                </div>
                <Link
                  href={`/payment/${encodeURIComponent(draftId)}`}
                  className="rounded-full bg-purple-600 px-4 py-2 text-xs font-semibold text-white hover:bg-purple-700 shadow-sm"
                >
                  Go to Payment
                </Link>
              </div>
            ) : (
              <p
                role="status"
                className="mt-3 rounded-xl bg-green-50 px-4 py-3 text-sm text-green-900 dark:bg-green-950/40 dark:text-green-200"
              >
                Payment verified. Ready to publish.
              </p>
            )}

            <p
              role="status"
              data-testid="checklist-summary"
              className={`mt-6 rounded-xl border px-4 py-3 text-sm font-medium ${
                blocking > 0
                  ? 'border-red-200 bg-red-50 text-red-900 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200'
                  : 'border-green-200 bg-green-50 text-green-900 dark:border-green-900/50 dark:bg-green-950/40 dark:text-green-200'
              }`}
            >
              {blocking > 0
                ? format(p.summaryBlocking, { count: blocking })
                : p.summaryReady}
              {summary.warnings > 0 && (
                <span className="font-normal">
                  {' · '}
                  {format(p.summaryWarnings, { count: summary.warnings })}
                </span>
              )}
            </p>

            {schemaErrors.length > 0 && (
              <GroupView title={p.schemaGroup}>
                {schemaErrors.map((problem) => (
                  <SchemaRow key={problem.id} draftId={draftId} problem={problem} />
                ))}
              </GroupView>
            )}

            {CHECKLIST_GROUPS.map((group) => {
              const rows = items.filter((i) => i.group === group);
              if (rows.length === 0) return null;
              return (
                <GroupView key={group} title={p.groups[group]}>
                  {rows.map((item) => (
                    <ItemRow
                      key={item.id}
                      draftId={draftId}
                      item={item}
                      message={messageFor(item)}
                    />
                  ))}
                </GroupView>
              );
            })}

            {failure && (
              <div
                role="alert"
                className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200"
              >
                <p>{failure.issues.length > 0 ? p.serverRejected : failure.message}</p>
                {failure.issues.length > 0 && (
                  <ul className="mt-1 list-disc ps-5">
                    {failure.issues.map((i) => (
                      <li key={`${i.path}:${i.message}`}>{i.message}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button
                onClick={() => void submit()}
                disabled={!canSubmit}
                loading={publish.isPending}
                aria-describedby={blocking > 0 ? 'submit-blocked-hint' : undefined}
              >
                {publish.isPending
                  ? p.submitting
                  : invitation
                    ? p.updateBtn
                    : p.submitBtn}
              </Button>
              <Link
                href={`/preview/${encodeURIComponent(draftId)}` as never}
                className={secondaryLink}
              >
                {s.preview}
              </Link>
              {blocking > 0 && (
                <p
                  id="submit-blocked-hint"
                  className="text-sm text-gray-600 dark:text-gray-400"
                >
                  {p.submitBlockedHint}
                </p>
              )}
            </div>
          </>
        )}
      </main>
    </RequireUser>
  );
}

function GroupView({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-6">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-600 dark:text-gray-400">
        {title}
      </h2>
      <ul className="mt-2 space-y-2">{children}</ul>
    </section>
  );
}

const rowBase =
  'flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-white px-4 py-3 text-sm dark:bg-gray-900';
const fixLink =
  'rounded-full px-3 py-1.5 text-sm font-medium text-purple-700 underline hover:bg-purple-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-600 dark:text-purple-300 dark:hover:bg-purple-950/40';

function Badge({ blocking, label }: { blocking: boolean; label: string }) {
  return (
    <span
      className={`me-2 rounded-full px-2 py-0.5 text-xs font-semibold ${
        blocking
          ? 'bg-red-100 text-red-900 dark:bg-red-900/50 dark:text-red-200'
          : 'bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-200'
      }`}
    >
      {label}
    </span>
  );
}

function ItemRow({
  draftId,
  item,
  message,
}: {
  draftId: string;
  item: ChecklistItem;
  message: string;
}) {
  const { p } = usePublishStrings();
  const blocking = item.severity === 'error';
  return (
    <li
      data-severity={item.severity}
      data-code={item.code}
      className={`${rowBase} ${
        blocking
          ? 'border-red-200 dark:border-red-900/50'
          : 'border-gray-200 dark:border-gray-800'
      }`}
    >
      <span className="min-w-0 flex-1 text-gray-900 dark:text-gray-100">
        <Badge blocking={blocking} label={blocking ? p.mustFix : p.suggestion} />
        {message}
      </span>
      <Link href={editorHref(draftId, item.target) as never} className={fixLink}>
        {p.fixIt}
        <span className="sr-only">: {message}</span>
      </Link>
    </li>
  );
}

function SchemaRow({ draftId, problem }: { draftId: string; problem: SchemaProblem }) {
  const { p, format } = usePublishStrings();
  const message = format(p.schemaProblem, {
    message: problem.message,
    path: problem.path || '-',
  });
  return (
    <li
      data-severity="error"
      data-code="schema"
      className={`${rowBase} border-red-200 dark:border-red-900/50`}
    >
      <span className="min-w-0 flex-1 text-gray-900 dark:text-gray-100">
        <Badge blocking label={p.mustFix} />
        {message}
      </span>
      <Link href={editorHref(draftId, problem.target) as never} className={fixLink}>
        {p.fixIt}
        <span className="sr-only">: {message}</span>
      </Link>
    </li>
  );
}
