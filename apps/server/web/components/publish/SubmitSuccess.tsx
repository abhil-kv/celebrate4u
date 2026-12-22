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

// Round, icon-only. The accessible name comes from aria-label (the share option's name).
const shareLink =
  'inline-flex h-11 w-11 items-center justify-center rounded-full border border-gray-300 bg-white text-gray-800 transition-colors hover:border-purple-500 hover:text-purple-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:hover:text-purple-300';

const iconProps = {
  'aria-hidden': true,
  width: 20,
  height: 20,
  viewBox: '0 0 24 24',
} as const;

function WhatsAppIcon() {
  return (
    <svg {...iconProps} fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
    </svg>
  );
}

function EmailIcon() {
  return (
    <svg
      {...iconProps}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
      <polyline points="22,6 12,13 2,6" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg
      {...iconProps}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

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
      <div className="mt-3 flex flex-wrap justify-center gap-3">
        <a
          className={shareLink}
          href={links.whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={p.shareWhatsApp}
          title={p.shareWhatsApp}
        >
          <WhatsAppIcon />
        </a>
        <a
          className={shareLink}
          href={links.email}
          aria-label={p.shareEmail}
          title={p.shareEmail}
        >
          <EmailIcon />
        </a>
        <a
          className={shareLink}
          href={links.instagram}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={p.shareInstagram}
          title={p.shareInstagram}
          onClick={() => {
            // Instagram cannot be given a link to share, so copy it first.
            void copy().then((ok) => setInstagramHint(ok));
          }}
        >
          <InstagramIcon />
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
