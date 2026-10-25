'use client';

// Pre-submit checklist. Each problem links back into the editor and selects the offending
// element. Submit stays disabled while anything blocking is left.

import { use, useState, type ReactNode } from 'react';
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
import { ApiError } from '@/lib/api';
import { useEditorStrings } from '@/lib/i18n/useEditorStrings';
import { usePublishStrings } from '@/lib/i18n/usePublishStrings';
import {
  editorHref,
  useLatestDraft,
  usePublishInvitation,
  useSubmitChecklist,
  type SchemaProblem,
} from '@/lib/publish';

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
  const [result, setResult] = useState<PublishInvitationResponse | null>(null);
  const [failure, setFailure] = useState<Failure | null>(null);

  const summary = summarizeChecklist(items);
  const blocking = summary.errors + schemaErrors.length;
  const canSubmit = blocking === 0 && Boolean(metadata) && !publish.isPending;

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
      setResult(await publish.mutateAsync(draftId));
    } catch (err) {
      if (err instanceof ApiError && err.status >= 400 && err.status < 500) {
        setFailure({ message: err.message, issues: err.issues ?? [] });
      } else {
        setFailure({ message: p.submitFailed, issues: [] });
      }
    }
  }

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
        ) : result ? (
          <SubmitSuccess
            draftId={draftId}
            url={result.url}
            title={metadata.meta.title}
            updated={!result.created}
          />
        ) : (
          <>
            <Link href={editorHref(draftId) as never} className={secondaryLink}>
              <span aria-hidden="true">← </span>
              {p.backToEditing}
            </Link>

            <h1 className="mt-6 text-2xl font-bold text-gray-900 dark:text-white">
              {p.submitTitle}
            </h1>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
              {p.submitIntro}
            </p>
            {invitation && (
              <p
                role="note"
                className="mt-3 rounded-xl bg-purple-50 px-4 py-3 text-sm text-purple-900 dark:bg-purple-950/40 dark:text-purple-200"
              >
                {p.alreadyLive}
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
