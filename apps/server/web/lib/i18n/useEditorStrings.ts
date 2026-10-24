'use client';

import { useTranslation } from './context';
import { editorStrings, type EditorStrings } from './editorStrings';

/** Editor UI text for the active language, plus the shared `format` helper. */
export function useEditorStrings(): {
  s: EditorStrings;
  format: (template: string, params: Record<string, string | number>) => string;
} {
  const { language, format } = useTranslation();
  return { s: editorStrings[language] ?? editorStrings.en, format };
}
