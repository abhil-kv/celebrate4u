'use client';

import { useEffect, useId, useRef, type ReactNode } from 'react';

export interface ModalProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}

/** Accessible modal built on the native <dialog> element (focus trap + Esc handled by the browser). */
export function Modal({ open, title, onClose, children }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      className="w-full max-w-md rounded-2xl border border-gray-100 bg-white p-0 shadow-xl backdrop:bg-black/40 dark:border-gray-800 dark:bg-gray-900"
    >
      <div className="p-6">
        <h2
          id={titleId}
          className="mb-4 text-lg font-semibold text-gray-900 dark:text-white"
        >
          {title}
        </h2>
        {children}
      </div>
    </dialog>
  );
}
