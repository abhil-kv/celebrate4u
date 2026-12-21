'use client';

import { useTranslation } from './context';
import { authStrings, type AuthStrings } from './authStrings';

/** Verification / password-reset text for the active language, plus the shared `format` helper. */
export function useAuthStrings(): {
  a: AuthStrings;
  format: (template: string, params: Record<string, string | number>) => string;
} {
  const { language, format } = useTranslation();
  return { a: authStrings[language] ?? authStrings.en, format };
}
