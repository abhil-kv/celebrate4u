'use client';

// "Must fix" items from the Review and submit checklist, shown on the editor as a stack of
// toasts: one at a time (top right on desktop, bottom centre on mobile). Fixing the current item
// reveals the next; when none are left the stack closes.

import { useEffect, useMemo } from 'react';
import type { ChecklistItem } from '@lets-celebrate/shared';
import { useEditorStrings } from '@/lib/i18n/useEditorStrings';
import { usePublishStrings } from '@/lib/i18n/usePublishStrings';
import { useSubmitChecklist, type EditorFocus } from '@/lib/publish';
import { useEditor } from './EditorContext';

export interface MustFixItem {
  id: string;
  message: string;
  target?: EditorFocus;
}

/** The blocking checklist problems of the document being edited, live as it changes. */
export function useMustFixItems(draftId: string): MustFixItem[] {
  const { s } = useEditorStrings();
  const { p, format } = usePublishStrings();
  const metadata = useEditor((st) => st.metadata);
  const { items, schemaErrors } = useSubmitChecklist(
    metadata,
    metadata.meta.templateId,
    draftId,
  );

  return useMemo(() => {
    const messageFor = (item: ChecklistItem): string => {
      const raw = item.params.sectionType;
      const sectionType = typeof raw === 'string' ? (s.sectionTypes[raw] ?? raw) : '';
      return format(p.items[item.code], { ...item.params, sectionType });
    };
    return [
      ...schemaErrors.map((problem) => ({
        id: problem.id,
        message: format(p.schemaProblem, {
          message: problem.message,
          path: problem.path || '-',
        }),
        target: problem.target,
      })),
      ...items
        .filter((item) => item.severity === 'error')
        .map((item) => ({ id: item.id, message: messageFor(item), target: item.target })),
    ];
  }, [items, schemaErrors, s, p, format]);
}

export interface MustFixToastsProps {
  items: MustFixItem[];
  open: boolean;
  onGoTo: (target: EditorFocus) => void;
  onClose: () => void;
}

export function MustFixToasts({ items, open, onGoTo, onClose }: MustFixToastsProps) {
  const { p } = usePublishStrings();

  // Everything fixed: the stack has nothing left to show.
  useEffect(() => {
    if (open && items.length === 0) onClose();
  }, [open, items.length, onClose]);

  if (!open || items.length === 0) return null;
  const current = items[0];
  const extra = Math.min(items.length - 1, 2);

  return (
    <div
      aria-live="assertive"
      className="pointer-events-none fixed inset-x-4 bottom-4 z-[100] flex justify-center sm:inset-x-auto sm:bottom-auto sm:right-4 sm:top-16 sm:justify-end"
    >
      <div className="pointer-events-auto relative w-full max-w-sm">
        {/* Cards waiting behind the current one. */}
        {Array.from({ length: extra }, (_, i) => (
          <div
            key={i}
            aria-hidden="true"
            className="absolute inset-x-0 h-full rounded-lg bg-red-800 shadow-md dark:bg-red-700"
            style={{
              transform: `translateY(${(i + 1) * 6}px) scale(${1 - (i + 1) * 0.04})`,
              zIndex: -(i + 1),
              opacity: 1 - (i + 1) * 0.25,
            }}
          />
        ))}
        <div
          role="alert"
          data-testid="must-fix-toast"
          className="relative rounded-lg bg-red-700 px-4 py-3 text-sm text-white shadow-lg dark:bg-red-600"
        >
          <div className="flex items-start justify-between gap-3">
            <span className="rounded-full bg-white/20 px-2 py-0.5 text-xs font-semibold">
              {p.mustFix} · 1/{items.length}
            </span>
            <button
              type="button"
              aria-label="Dismiss"
              onClick={onClose}
              className="rounded px-1 text-white/90 hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
            >
              ✕
            </button>
          </div>
          <p className="mt-2">{current.message}</p>
          {current.target && (
            <button
              type="button"
              onClick={() => current.target && onGoTo(current.target)}
              className="mt-2 rounded-full bg-white px-3 py-1 text-xs font-semibold text-red-800 hover:bg-red-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {p.fixIt}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
