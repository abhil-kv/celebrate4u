'use client';

import React, { useEffect, useState } from 'react';
import { SUPPORTED_LANGUAGES, useLanguage, type SupportedLanguage } from '@/lib/i18n';

export interface LanguageSwitcherProps {
  className?: string;
}

export function LanguageSwitcher({ className = '' }: LanguageSwitcherProps) {
  const { language, setLanguage } = useLanguage();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div
        className={`inline-flex h-9 items-center rounded-full border border-gray-200 bg-white px-2.5 text-xs text-gray-400 opacity-60 dark:border-gray-800 dark:bg-gray-900 ${className}`}
      >
        <span className="h-4 w-12" />
      </div>
    );
  }

  return (
    <div className={`relative inline-flex items-center ${className}`}>
      <label htmlFor="language-switcher-select" className="sr-only">
        Select language
      </label>
      <div className="relative inline-flex items-center">
        <span
          className="pointer-events-none absolute start-2.5 text-sm text-gray-500 dark:text-gray-400"
          aria-hidden="true"
        >
          🌐
        </span>
        <select
          id="language-switcher-select"
          data-testid="language-switcher"
          value={language}
          onChange={(e) => setLanguage(e.target.value as SupportedLanguage)}
          className="h-9 cursor-pointer appearance-none rounded-full border border-gray-200 bg-white ps-8 pe-7 py-1 text-xs font-medium text-gray-700 shadow-sm transition-colors hover:border-purple-400 hover:text-purple-600 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:border-purple-400 dark:hover:text-purple-300 dark:focus:border-purple-400"
        >
          {SUPPORTED_LANGUAGES.map((lang) => (
            <option
              key={lang.code}
              value={lang.code}
              className="bg-white text-gray-900 dark:bg-gray-800 dark:text-gray-100"
            >
              {lang.flag} {lang.nativeName}
            </option>
          ))}
        </select>
        <span
          className="pointer-events-none absolute end-2.5 text-[10px] text-gray-400 dark:text-gray-500"
          aria-hidden="true"
        >
          ▼
        </span>
      </div>
    </div>
  );
}
