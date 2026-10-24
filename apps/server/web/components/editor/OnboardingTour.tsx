'use client';

// First-run tour: four short steps, shown once per browser (flag kept in localStorage).

import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { useEditorStrings } from '@/lib/i18n/useEditorStrings';

const STORAGE_KEY = 'lc:editor-tour-done';

function tourSeen(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function markSeen(): void {
  try {
    localStorage.setItem(STORAGE_KEY, '1');
  } catch {
    // Storage may be disabled; the tour then shows again next time.
  }
}

export function OnboardingTour() {
  const { s, format } = useEditorStrings();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const nextRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!tourSeen()) setOpen(true);
  }, []);

  useEffect(() => {
    if (open) nextRef.current?.focus();
  }, [open, step]);

  if (!open || s.tour.length === 0) return null;

  const total = s.tour.length;
  const current = s.tour[step];
  const last = step === total - 1;

  const close = () => {
    markSeen();
    setOpen(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="editor-tour-title"
      aria-describedby="editor-tour-body"
      data-testid="editor-tour"
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.stopPropagation();
          close();
        }
      }}
      className="fixed bottom-6 left-1/2 z-[60] w-[min(92vw,24rem)] -translate-x-1/2 rounded-2xl border border-purple-200 bg-white p-5 shadow-2xl dark:border-purple-800 dark:bg-gray-900"
    >
      <p className="text-xs text-gray-500 dark:text-gray-400">
        {format(s.tourStep, { current: step + 1, total })}
      </p>
      <h2
        id="editor-tour-title"
        className="mt-1 text-base font-semibold text-gray-900 dark:text-white"
      >
        {current.title}
      </h2>
      <p id="editor-tour-body" className="mt-1 text-sm text-gray-700 dark:text-gray-300">
        {current.body}
      </p>
      <div className="mt-4 flex items-center justify-between">
        <button
          type="button"
          onClick={close}
          className="text-sm text-gray-600 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-600 dark:text-gray-400"
        >
          {s.tourSkip}
        </button>
        <Button ref={nextRef} onClick={() => (last ? close() : setStep(step + 1))}>
          {last ? s.tourDone : s.tourNext}
        </Button>
      </div>
    </div>
  );
}
