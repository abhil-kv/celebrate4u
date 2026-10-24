// apps/server/web/lib/upload/uploadStore.ts

import { create } from 'zustand';

export interface UploadItem {
  id: string;
  name: string;
  previewUrl: string;
  progress: number;
  status: 'preparing' | 'uploading' | 'processing' | 'done' | 'error';
  error?: string;
  controller?: AbortController;
}

interface UploadState {
  items: Record<string, UploadItem>;
  byElement: Record<string, string>; // elementId -> upload id
  add: (item: UploadItem, elementId?: string) => void;
  patch: (id: string, patch: Partial<UploadItem>) => void;
  remove: (id: string) => void;
  hasActive: () => boolean;
}

export const useUploadStore = create<UploadState>((set, get) => ({
  items: {},
  byElement: {},
  add: (item, elementId) =>
    set((state) => ({
      items: { ...state.items, [item.id]: item },
      byElement: elementId
        ? { ...state.byElement, [elementId]: item.id }
        : state.byElement,
    })),
  patch: (id, patch) =>
    set((state) =>
      state.items[id]
        ? { items: { ...state.items, [id]: { ...state.items[id], ...patch } } }
        : state,
    ),
  remove: (id) =>
    set((state) => {
      const { [id]: gone, ...remainingItems } = state.items;
      if (gone?.previewUrl && gone.previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(gone.previewUrl);
      }
      const updatedByElement = Object.fromEntries(
        Object.entries(state.byElement).filter(([, v]) => v !== id),
      );
      return { items: remainingItems, byElement: updatedByElement };
    }),
  hasActive: () =>
    Object.values(get().items).some((i) =>
      ['preparing', 'uploading', 'processing'].includes(i.status),
    ),
}));
