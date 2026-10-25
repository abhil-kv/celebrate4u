'use client';

import { useTranslation } from './context';
import { publishStrings, type PublishStrings } from './publishStrings';

/** Preview / submit / success text for the active language, plus the shared `format` helper. */
export function usePublishStrings(): {
  p: PublishStrings;
  format: (template: string, params: Record<string, string | number>) => string;
} {
  const { language, format } = useTranslation();
  return { p: publishStrings[language] ?? publishStrings.en, format };
}
