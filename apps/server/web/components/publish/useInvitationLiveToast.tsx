'use client';

// The "Your invitation is live" toast with the invitation's QR code. The toast host lives in the
// root layout, so it stays on screen while the page navigates (for example to the dashboard).

import { useCallback } from 'react';
import { useToast } from '@/components/ui/Toast';
import { usePublishStrings } from '@/lib/i18n/usePublishStrings';
import { qrDataUrl } from '@/lib/publish';

const VISIBLE_MS = 15_000;

export function useInvitationLiveToast(): (url: string) => void {
  const { toast } = useToast();
  const { p } = usePublishStrings();

  return useCallback(
    (url: string) => {
      toast(p.successTitle, 'success', {
        duration: VISIBLE_MS,
        content: (
          <div className="mt-3 flex flex-col items-center gap-2">
            {/* A data: URL generated in the browser, so there is nothing for next/image to optimise. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={qrDataUrl(url)}
              alt={p.qrAlt}
              width={144}
              height={144}
              className="h-36 w-36 rounded-md bg-white"
            />
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="break-all text-xs underline"
            >
              {url}
            </a>
          </div>
        ),
      });
    },
    [toast, p],
  );
}
