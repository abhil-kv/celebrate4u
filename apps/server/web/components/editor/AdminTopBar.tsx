'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { Device } from '@lets-celebrate/shared';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { resetToDefaults } from '@/lib/editor/commands';
import { useEditorStrings } from '@/lib/i18n/useEditorStrings';
import { useEditor } from './EditorContext';

const DEVICES: Device[] = ['desktop', 'tablet', 'mobile'];

const barButton =
  'inline-flex h-9 items-center justify-center rounded-full border border-gray-300 bg-white px-3 text-sm text-gray-800 hover:border-purple-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-600 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100';

export interface AdminTopBarProps {
  templateId: string;
  price: number;
  onPriceChange: (price: number) => void;
  onSave: () => void;
  isSaving: boolean;
  saveStatusText?: string;
  onPreview: () => void;
}

export function AdminTopBar({
  templateId,
  price,
  onPriceChange,
  onSave,
  isSaving,
  saveStatusText = 'Saved to cloud',
  onPreview,
}: AdminTopBarProps) {
  const { s } = useEditorStrings();
  const device = useEditor((st) => st.device);
  const setDevice = useEditor((st) => st.setDevice);
  const canUndo = useEditor((st) => st.past.length > 0);
  const canRedo = useEditor((st) => st.future.length > 0);
  const undo = useEditor((st) => st.undo);
  const redo = useEditor((st) => st.redo);
  const dispatch = useEditor((st) => st.dispatch);

  const [confirmReset, setConfirmReset] = useState(false);

  const deviceLabels: Record<Device, string> = {
    desktop: s.deviceDesktop,
    tablet: s.deviceTablet,
    mobile: s.deviceMobile,
  };

  return (
    <header className="flex flex-wrap items-center gap-2 border-b border-gray-200 bg-white px-3 py-2 dark:border-gray-800 dark:bg-gray-900">
      <Link
        href="/admin/dashboard"
        className="rounded-full px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-600 dark:text-gray-200 dark:hover:bg-gray-800 font-medium"
      >
        <span aria-hidden="true">← </span>
        Back to Dashboard
      </Link>

      <div className="flex items-center gap-2 px-2 py-1 rounded-md bg-purple-50 text-xs font-semibold text-purple-700 border border-purple-200 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-800">
        <span>Admin Mode:</span>
        <code className="font-mono">{templateId}</code>
      </div>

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

      <div className="ms-auto flex flex-wrap items-center gap-3">
        {/* Pricing text box on left of 'Saved to cloud' text */}
        <div className="flex items-center gap-1.5 rounded-full border border-gray-300 bg-gray-50 px-3 py-1 dark:border-gray-700 dark:bg-gray-800">
          <label
            htmlFor="admin-price-input"
            className="text-xs font-semibold text-gray-700 dark:text-gray-300"
          >
            Price (₹):
          </label>
          <input
            id="admin-price-input"
            type="number"
            min={1}
            value={price}
            onChange={(e) => onPriceChange(Math.max(1, Number(e.target.value) || 1))}
            className="w-20 rounded border border-gray-300 bg-white px-2 py-0.5 text-sm font-semibold text-gray-900 focus:border-purple-600 focus:outline-none dark:border-gray-600 dark:bg-gray-900 dark:text-white"
          />
        </div>

        <p
          role="status"
          aria-live="polite"
          data-testid="save-status"
          className="text-sm font-medium text-gray-600 dark:text-gray-400"
        >
          {saveStatusText}
        </p>

        <button type="button" className={barButton} onClick={() => setConfirmReset(true)}>
          {s.resetDefaults}
        </button>

        <Button variant="secondary" onClick={onPreview}>
          {s.preview}
        </Button>

        <Button onClick={onSave} loading={isSaving}>
          Save
        </Button>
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
