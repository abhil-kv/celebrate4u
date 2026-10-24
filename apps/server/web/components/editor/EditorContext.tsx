'use client';

// Makes one editor store available to the editor UI. The store is created once per draft.

import { createContext, useContext, useState, type ReactNode } from 'react';
import { useStore } from 'zustand';
import {
  createEditorStore,
  type EditorInit,
  type EditorState,
  type EditorActions,
  type EditorStore,
} from '@/lib/editor/store';

const EditorContext = createContext<EditorStore | null>(null);

export function EditorProvider({
  init,
  children,
}: {
  init: EditorInit;
  children: ReactNode;
}) {
  const [store] = useState(() => createEditorStore(init));
  return <EditorContext.Provider value={store}>{children}</EditorContext.Provider>;
}

/** The raw store (for imperative reads in event handlers and effects). */
export function useEditorApi(): EditorStore {
  const store = useContext(EditorContext);
  if (!store) throw new Error('Editor components must be inside <EditorProvider>');
  return store;
}

/** Subscribes to a slice of the editor state. */
export function useEditor<T>(selector: (state: EditorState & EditorActions) => T): T {
  return useStore(useEditorApi(), selector);
}
