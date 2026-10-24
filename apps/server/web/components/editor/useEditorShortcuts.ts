'use client';

// Keyboard shortcuts: Ctrl/Cmd+Z undo, Ctrl/Cmd+Shift+Z or Ctrl+Y redo, Esc clears selection.
// While a text field has focus the browser's own text undo wins.

import { useEffect } from 'react';
import { useEditorApi } from './EditorContext';

function inTextField(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  const tag = target.tagName;
  if (tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (tag === 'INPUT') {
    const type = (target as HTMLInputElement).type;
    return !['checkbox', 'radio', 'button', 'color', 'range'].includes(type);
  }
  return false;
}

export function useEditorShortcuts(): void {
  const api = useEditorApi();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (inTextField(e.target)) return;
      const mod = e.metaKey || e.ctrlKey;
      const key = e.key.toLowerCase();

      if (mod && key === 'z') {
        e.preventDefault();
        if (e.shiftKey) api.getState().redo();
        else api.getState().undo();
      } else if (mod && key === 'y' && !e.metaKey) {
        e.preventDefault();
        api.getState().redo();
      } else if (e.key === 'Escape' && !document.querySelector('dialog[open]')) {
        api.getState().clearSelection();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [api]);
}
