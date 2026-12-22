'use client';

// Top bar: back link, undo/redo, device switch, save status, reset, preview, submit.

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { Device } from '@lets-celebrate/shared';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { resetToDefaults } from '@/lib/editor/commands';
import { syncStatus } from '@/lib/editor/store';
import { useEditorStrings } from '@/lib/i18n/useEditorStrings';
import { useEditor } from './EditorContext';

const DEVICES: Device[] = ['desktop', 'tablet', 'mobile'];

const barButton =
  'inline-flex h-9 items-center justify-center rounded-full border border-gray-300 bg-white px-3 text-sm text-gray-800 hover:border-purple-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-600 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100';

export interface TopBarProps {
  onRetry: () => void;
  onResetToDefaults?: () => void;
  /** Used to open the preview and submit pages for this draft. */
  draftId: string;
  /** Blocking checklist problems left. Submit only goes on to payment when this is 0. */
  mustFixCount?: number;
  /** Called instead of leaving the editor when Submit is pressed with problems left. */
  onMustFix?: () => void;
}

export function TopBar({
  onRetry,
  onResetToDefaults,
  draftId,
  mustFixCount = 0,
  onMustFix,
}: TopBarProps) {
  const { s } = useEditorStrings();
  const router = useRouter();
  const device = useEditor((st) => st.device);
  const setDevice = useEditor((st) => st.setDevice);
  const canUndo = useEditor((st) => st.past.length > 0);
  const canRedo = useEditor((st) => st.future.length > 0);
  const undo = useEditor((st) => st.undo);
  const redo = useEditor((st) => st.redo);
  const dispatch = useEditor((st) => st.dispatch);
  const revision = useEditor((st) => st.revision);
  const savedRevision = useEditor((st) => st.savedRevision);
  const saving = useEditor((st) => st.saving);
  const saveFailed = useEditor((st) => st.saveFailed);
  const savedLocally = useEditor((st) => st.savedLocally);
  const isOffline = useEditor((st) => st.isOffline);
  const status = syncStatus({
    revision,
    savedRevision,
    saving,
    saveFailed,
    savedLocally,
    isOffline,
  });
  const [confirmReset, setConfirmReset] = useState(false);

  // Saves first (browser immediately, server in the background), then leaves the editor. The
  // preview and submit pages pick up whichever copy is newer.
  const leaveTo = (page: 'preview' | 'submit') => {
    if (page === 'submit' && mustFixCount > 0) {
      onMustFix?.();
      return;
    }
    onRetry();
    if (page === 'submit') {
      router.push(`/payment/${encodeURIComponent(draftId)}` as never);
    } else {
      router.push(`/${page}/${encodeURIComponent(draftId)}` as never);
    }
  };

  const deviceLabels: Record<Device, string> = {
    desktop: s.deviceDesktop,
    tablet: s.deviceTablet,
    mobile: s.deviceMobile,
  };
  const statusText = {
    saved: s.statusSaved,
    saved_locally: s.statusSavedLocal,
    offline: s.statusOffline,
    saving: s.statusSaving,
    unsaved: s.statusUnsaved,
    error: s.statusError,
  }[status];

  return (
    <header className="flex flex-wrap items-center gap-2 border-b border-gray-200 bg-white px-3 py-2 dark:border-gray-800 dark:bg-gray-900">
      <Link
        href="/dashboard"
        className="rounded-full px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-600 dark:text-gray-200 dark:hover:bg-gray-800"
      >
        <span aria-hidden="true">← </span>
        {s.backToDashboard}
      </Link>

      <div className="flex items-center gap-1" data-tour="history">
        <button
          type="button"
          className={barButton}
          disabled={!canUndo}
          onClick={undo}
          title={`${s.undo} (Ctrl/⌘+Z)`}
        >
          {s.undo}
        </button>
        <button
          type="button"
          className={barButton}
          disabled={!canRedo}
          onClick={redo}
          title={`${s.redo} (Ctrl/⌘+Shift+Z)`}
        >
          {s.redo}
        </button>
      </div>

      <div role="group" aria-label={s.deviceGroup} className="flex items-center gap-1">
        {DEVICES.map((d) => (
          <button
            key={d}
            type="button"
            aria-pressed={device === d}
            onClick={() => setDevice(d)}
            className={`h-9 rounded-full border px-3 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-600 ${
              device === d
                ? 'border-purple-600 bg-purple-600 text-white'
                : 'border-gray-300 bg-white text-gray-800 hover:border-purple-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100'
            }`}
          >
            {deviceLabels[d]}
          </button>
        ))}
      </div>

      <div className="ms-auto flex flex-wrap items-center gap-2">
        <p
          role="status"
          aria-live="polite"
          data-testid="save-status"
          className={`text-sm ${
            status === 'error'
              ? 'text-red-700 dark:text-red-400'
              : 'text-gray-600 dark:text-gray-400'
          }`}
        >
          {statusText}
        </p>
        {status === 'error' && (
          <button type="button" className={barButton} onClick={onRetry}>
            {s.retry}
          </button>
        )}
        <button type="button" className={barButton} onClick={() => setConfirmReset(true)}>
          {s.resetDefaults}
        </button>
        <Button variant="secondary" onClick={() => leaveTo('preview')}>
          {s.preview}
        </Button>
        <Button onClick={() => leaveTo('submit')}>{s.submit}</Button>
      </div>

      <Modal
        open={confirmReset}
        title={s.resetTitle}
        onClose={() => setConfirmReset(false)}
      >
        <p className="text-sm text-gray-700 dark:text-gray-300">{s.resetBody}</p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setConfirmReset(false)}>
            {s.cancel}
          </Button>
          <Button
            onClick={() => {
              dispatch(resetToDefaults());
              onResetToDefaults?.();
              setConfirmReset(false);
            }}
          >
            {s.resetConfirm}
          </Button>
        </div>
      </Modal>
    </header>
  );
}
