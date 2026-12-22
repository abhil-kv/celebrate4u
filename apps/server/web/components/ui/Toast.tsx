'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

type ToastKind = 'success' | 'error' | 'info';
interface ToastItem {
  id: number;
  kind: ToastKind;
  message: string;
  /** Extra content under the message (for example a QR code). Makes the toast dismissible. */
  content?: ReactNode;
}
interface ToastOptions {
  /** Milliseconds before the toast closes. Defaults to 5000. */
  duration?: number;
  content?: ReactNode;
}
interface ToastApi {
  toast: (message: string, kind?: ToastKind, options?: ToastOptions) => void;
}

const ToastContext = createContext<ToastApi | null>(null);

const styles: Record<ToastKind, string> = {
  success: 'bg-green-700 dark:bg-green-600',
  error: 'bg-red-700 dark:bg-red-600',
  info: 'bg-gray-800 dark:bg-gray-700',
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const dismiss = useCallback(
    (id: number) => setItems((prev) => prev.filter((t) => t.id !== id)),
    [],
  );

  const toast = useCallback(
    (message: string, kind: ToastKind = 'info', options: ToastOptions = {}) => {
      const id = Date.now() + Math.random();
      setItems((prev) => [...prev, { id, kind, message, content: options.content }]);
      setTimeout(() => dismiss(id), options.duration ?? 5000);
    },
    [dismiss],
  );

  const value = useMemo(() => ({ toast }), [toast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2"
      >
        {items.map((t) => (
          <div
            key={t.id}
            role={t.kind === 'error' ? 'alert' : 'status'}
            className={`rounded-lg px-4 py-3 text-sm text-white shadow-lg ${styles[t.kind]}`}
          >
            {t.content ? (
              <div className="flex items-start justify-between gap-3">
                <span className="font-semibold">{t.message}</span>
                <button
                  type="button"
                  aria-label="Close"
                  onClick={() => dismiss(t.id)}
                  className="rounded px-1 text-white/90 hover:bg-white/20 focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                >
                  ✕
                </button>
              </div>
            ) : (
              t.message
            )}
            {t.content}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>');
  return ctx;
}
