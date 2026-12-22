'use client';

// "Your invitation is live": the link with a copy button, a QR code and share buttons.

import Link from 'next/link';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';
import { usePublishStrings } from '@/lib/i18n/usePublishStrings';
import { copyText, editorHref, shareLinks, useQrDataUrl } from '@/lib/publish';

export interface SubmitSuccessProps {
  draftId: string;
  url: string;
  title: string;
  /** True when an existing invitation was updated (the link did not change). */
  updated: boolean;
  onShowChecklist?: () => void;
}

const shareLink =
  'inline-flex h-10 items-center justify-center rounded-full border border-gray-300 bg-white px-4 text-sm font-medium text-gray-800 hover:border-purple-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100';

export function SubmitSuccess({ draftId, url, title, updated }: SubmitSuccessProps) {
  const { p, format } = usePublishStrings();
  const { toast } = useToast();
  const qr = useQrDataUrl(url);
  const [instagramHint, setInstagramHint] = useState(false);

  const shown = title.trim() || url;
  const links = shareLinks({
    message: format(p.shareMessage, { title: shown, url }),
    emailSubject: format(p.emailSubject, { title: shown }),
  });

  async function copy(): Promise<boolean> {
    const ok = await copyText(url);
    toast(ok ? p.copied : url, ok ? 'success' : 'info');
    return ok;
  }

  return (
    <section
      aria-labelledby="success-title"
      className="mx-auto max-w-2xl rounded-2xl border border-gray-200 bg-white p-6 text-center shadow-sm dark:border-gray-800 dark:bg-gray-900"
    >
      <h1 id="success-title" className="text-2xl font-bold text-gray-900 dark:text-white">
        {updated ? p.successUpdatedTitle : p.successTitle}
      </h1>
      <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
        {updated ? p.successUpdatedBody : p.successBody}
      </p>

      <div className="mt-6 flex flex-col items-stretch gap-2 sm:flex-row">
        <label htmlFor="invitation-link" className="sr-only">
          {p.linkLabel}
        </label>
        <input
          id="invitation-link"
          readOnly
          value={url}
          onFocus={(e) => e.currentTarget.select()}
          className="min-w-0 flex-1 rounded-full border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
        />
        <Button onClick={() => void copy()}>{p.copyLink}</Button>
      </div>

      {qr && (
        // A data: URL generated in the browser, so there is nothing for next/image to optimise.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={qr}
          alt={p.qrAlt}
          width={176}
          height={176}
          className="mx-auto mt-6 h-44 w-44 rounded-lg border border-gray-200 bg-white"
        />
      )}

      <h2 className="mt-6 text-sm font-semibold text-gray-900 dark:text-white">
        {p.shareHeading}
      </h2>
      <div className="mt-2 flex flex-wrap justify-center gap-2">
        <a
          className={shareLink}
          href={links.whatsapp}
          target="_blank"
          rel="noopener noreferrer"
        >
          {p.shareWhatsApp}
        </a>
        <a className={shareLink} href={links.email}>
          {p.shareEmail}
        </a>
        <a
          className={shareLink}
          href={links.instagram}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => {
            // Instagram cannot be given a link to share, so copy it first.
            void copy().then((ok) => setInstagramHint(ok));
          }}
        >
          {p.shareInstagram}
        </a>
      </div>
      {instagramHint && (
        <p role="status" className="mt-2 text-xs text-gray-600 dark:text-gray-400">
          {p.instagramHint}
        </p>
      )}

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3 border-t border-gray-200 pt-6 dark:border-gray-800">
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-purple-600 px-6 py-2.5 text-sm font-semibold text-white shadow-md transition-colors hover:bg-purple-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-600"
        >
          <span>View Live Invitation</span>
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
            />
          </svg>
        </a>
        <Link
          href={editorHref(draftId) as never}
          className="inline-flex items-center justify-center rounded-full border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-800 hover:border-purple-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
        >
          {p.editAgain}
        </Link>
        <Link
          href="/dashboard"
          className="inline-flex items-center justify-center rounded-full border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-800 hover:border-purple-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
        >
          {p.goDashboard}
        </Link>
      </div>
      <p className="mt-2 text-xs text-gray-600 dark:text-gray-400">{p.editAgainHint}</p>
    </section>
  );
}
