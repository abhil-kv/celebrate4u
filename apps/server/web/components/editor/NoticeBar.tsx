'use client';

// Friendly messages when the template refuses a change (instead of silently ignoring it).

import { useEffect } from 'react';
import { useEditorStrings } from '@/lib/i18n/useEditorStrings';
import { useEditor } from './EditorContext';

const VISIBLE_MS = 5000;

export function NoticeBar() {
  const { s } = useEditorStrings();
  const notice = useEditor((st) => st.notice);
  const dismiss = useEditor((st) => st.dismissNotice);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(dismiss, VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [notice, dismiss]);

  return (
    <div
      aria-live="polite"
      className="pointer-events-none absolute inset-x-0 top-3 z-40 flex justify-center"
    >
      {notice && (
        <div
          role="status"
          data-testid="editor-notice"
          className="pointer-events-auto rounded-lg bg-gray-900 px-4 py-2 text-sm text-white shadow-lg dark:bg-gray-100 dark:text-gray-900"
        >
          {s.notices[notice.code] ?? s.notices.invalid}
        </div>
      )}
    </div>
  );
}
