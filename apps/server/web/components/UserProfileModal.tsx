'use client';

import React, { useEffect, useRef } from 'react';
import { Button } from '@/components/ui/Button';
import { useAppTheme } from '@/lib/theme';
import {
  SUPPORTED_LANGUAGES,
  useLanguage,
  useTranslation,
  type SupportedLanguage,
} from '@/lib/i18n';

export interface UserProfileModalProps {
  open: boolean;
  onClose: () => void;
  user: {
    name: string;
    email: string;
  };
  onLogout: () => void;
  isLoggingOut?: boolean;
}

export function UserProfileModal({
  open,
  onClose,
  user,
  onLogout,
  isLoggingOut = false,
}: UserProfileModalProps) {
  const { resolvedTheme, setTheme } = useAppTheme();
  const { language, setLanguage } = useLanguage();
  const { t } = useTranslation();
  const popoverRef = useRef<HTMLDivElement>(null);

  // Auto-close on click outside or Escape
  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (e: MouseEvent | TouchEvent) => {
      // If clicking inside the popover or its parent container, do nothing
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        // Also ensure not clicking on the trigger button itself if parent handles toggle
        const parentButton = popoverRef.current.parentElement?.querySelector(
          '[data-testid="user-profile-button"]',
        );
        if (parentButton && parentButton.contains(e.target as Node)) {
          return;
        }
        onClose();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const initials = user.name
    ? user.name
        .split(' ')
        .map((p) => p[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'U';

  return (
    <div
      ref={popoverRef}
      role="dialog"
      aria-modal="true"
      aria-label={t.profileModalTitle}
      data-testid="user-profile-modal"
      className="absolute end-0 top-full mt-2 w-80 sm:w-88 z-50 rounded-2xl border border-gray-200 bg-white p-5 shadow-2xl transition-all dark:border-gray-800 dark:bg-gray-900"
    >
      <div className="space-y-5">
        {/* User profile info header */}
        <div className="flex items-center gap-3 rounded-xl border border-gray-100 bg-gray-50/70 p-3.5 transition-colors dark:border-gray-800 dark:bg-gray-800/50">
          <div
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-purple-600 to-pink-500 text-sm font-bold text-white shadow-sm"
            aria-hidden="true"
          >
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-gray-900 dark:text-white">
              {user.name}
            </p>
            <p className="truncate text-xs text-gray-500 dark:text-gray-400">
              {user.email}
            </p>
          </div>
        </div>

        {/* Theme Preference Section */}
        <div>
          <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
            {t.profileThemeSection}
          </label>
          <div
            className="grid grid-cols-2 gap-2"
            role="group"
            aria-label={t.profileThemeSection}
          >
            <button
              type="button"
              aria-pressed={resolvedTheme === 'light'}
              onClick={() => setTheme('light')}
              className={`flex items-center justify-center gap-2 rounded-xl border p-2.5 text-xs font-medium transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-600 ${
                resolvedTheme === 'light'
                  ? 'border-purple-600 bg-purple-50 text-purple-700 shadow-sm dark:border-purple-500 dark:bg-purple-950/40 dark:text-purple-300'
                  : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700'
              }`}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4 text-amber-500"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2" />
                <path d="M12 20v2" />
                <path d="m4.93 4.93 1.41 1.41" />
                <path d="m17.66 17.66 1.41 1.41" />
                <path d="M2 12h2" />
                <path d="M20 12h2" />
                <path d="m6.34 17.66-1.41 1.41" />
                <path d="m19.07 4.93-1.41 1.41" />
              </svg>
              <span>{t.themeLightLabel}</span>
            </button>

            <button
              type="button"
              aria-pressed={resolvedTheme === 'dark'}
              onClick={() => setTheme('dark')}
              className={`flex items-center justify-center gap-2 rounded-xl border p-2.5 text-xs font-medium transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-600 ${
                resolvedTheme === 'dark'
                  ? 'border-purple-600 bg-purple-50 text-purple-700 shadow-sm dark:border-purple-500 dark:bg-purple-950/40 dark:text-purple-300'
                  : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700'
              }`}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4 text-purple-600 dark:text-purple-400"
                aria-hidden="true"
              >
                <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
              </svg>
              <span>{t.themeDarkLabel}</span>
            </button>
          </div>
        </div>

        {/* Language Preference Section (Dropdown) */}
        <div>
          <label
            htmlFor="user-profile-lang-select"
            className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400"
          >
            {t.profileLanguageSection}
          </label>
          <div className="relative">
            <span
              className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-sm text-gray-500 dark:text-gray-400"
              aria-hidden="true"
            >
              🌐
            </span>
            <select
              id="user-profile-lang-select"
              data-testid="user-profile-lang-select"
              value={language}
              onChange={(e) => setLanguage(e.target.value as SupportedLanguage)}
              className="h-10 w-full cursor-pointer appearance-none rounded-xl border border-gray-200 bg-white ps-9 pe-8 text-xs font-medium text-gray-800 shadow-xs transition-colors hover:border-purple-400 hover:text-purple-600 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:border-purple-400"
            >
              {SUPPORTED_LANGUAGES.map((lang) => (
                <option
                  key={lang.code}
                  value={lang.code}
                  className="bg-white text-gray-900 dark:bg-gray-800 dark:text-gray-100"
                >
                  {lang.flag} {lang.nativeName} ({lang.name})
                </option>
              ))}
            </select>
            <span
              className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 dark:text-gray-500"
              aria-hidden="true"
            >
              ▼
            </span>
          </div>
        </div>

        {/* Log out Action */}
        <div className="border-t border-gray-100 pt-4 dark:border-gray-800">
          <Button
            variant="secondary"
            loading={isLoggingOut}
            onClick={onLogout}
            className="w-full text-red-600 hover:border-red-400 hover:text-red-700 dark:text-red-400 dark:hover:border-red-500"
          >
            {t.navLogout}
          </Button>
        </div>
      </div>
    </div>
  );
}
