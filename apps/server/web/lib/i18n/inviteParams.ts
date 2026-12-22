// Resolves the `?lang=` and `?theme=` query params of a public invitation URL.
// Pure and server-safe (no 'use client'), so the page, metadata and tests share one rule:
// anything missing or unsupported falls back to English / light.

import { SUPPORTED_LANGUAGES, type SupportedLanguage } from './types';

export type InviteTheme = 'light' | 'dark';

export const DEFAULT_INVITE_LANGUAGE: SupportedLanguage = 'en';
export const DEFAULT_INVITE_THEME: InviteTheme = 'light';

type RawParam = string | string[] | undefined;

function first(raw: RawParam): string | undefined {
  return Array.isArray(raw) ? raw[0] : raw;
}

export function resolveInviteLanguage(raw: RawParam): SupportedLanguage {
  const value = first(raw)?.trim().toLowerCase();
  const match = SUPPORTED_LANGUAGES.find((l) => l.code === value);
  return match ? match.code : DEFAULT_INVITE_LANGUAGE;
}

export function resolveInviteTheme(raw: RawParam): InviteTheme {
  const value = first(raw)?.trim().toLowerCase();
  return value === 'dark' ? 'dark' : DEFAULT_INVITE_THEME;
}
