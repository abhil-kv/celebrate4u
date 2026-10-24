'use client';

// Conflict resolution modal between local storage draft and server draft.

import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { useEditorStrings } from '@/lib/i18n/useEditorStrings';

export interface ConflictModalProps {
  open: boolean;
  localSavedAt?: string;
  serverUpdatedAt?: string;
  onKeepLocal: () => void;
  onKeepServer: () => void;
}

export function ConflictModal({
  open,
  localSavedAt,
  serverUpdatedAt,
  onKeepLocal,
  onKeepServer,
}: ConflictModalProps) {
  const { s } = useEditorStrings();

  const formatTime = (iso?: string) => {
    if (!iso) return '';
    try {
      const d = new Date(iso);
      return (
        d.toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        }) +
        ' ' +
        d.toLocaleDateString()
      );
    } catch {
      return iso;
    }
  };

  return (
    <Modal open={open} title={s.conflictTitle} onClose={() => undefined}>
      <div className="space-y-4">
        <p className="text-sm text-gray-700 dark:text-gray-300">{s.conflictBody}</p>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="rounded-lg border border-purple-200 bg-purple-50 p-3 dark:border-purple-900/50 dark:bg-purple-950/40">
            <span className="font-semibold text-purple-900 dark:text-purple-200">
              Browser cache (Local)
            </span>
            <p className="mt-1 text-gray-600 dark:text-gray-400">
              {localSavedAt ? formatTime(localSavedAt) : 'Recently'}
            </p>
          </div>

          <div className="rounded-lg border border-gray-200 bg-gray-50 p-3 dark:border-gray-800 dark:bg-gray-800/40">
            <span className="font-semibold text-gray-900 dark:text-gray-200">
              Cloud version
            </span>
            <p className="mt-1 text-gray-600 dark:text-gray-400">
              {serverUpdatedAt ? formatTime(serverUpdatedAt) : 'Original'}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <Button variant="secondary" onClick={onKeepServer}>
            {s.conflictKeepCloud}
          </Button>
          <Button onClick={onKeepLocal}>{s.conflictKeepLocal}</Button>
        </div>
      </div>
    </Modal>
  );
}
