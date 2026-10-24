'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type {
  LanguageInfo,
  SupportedLanguage,
  TextDirection,
  TranslationDictionary,
} from './types';
import { SUPPORTED_LANGUAGES } from './types';
import { translations } from './translations';

export const LANGUAGE_STORAGE_KEY = 'lets-celebrate-lang';

export const DEFAULT_LANGUAGE: SupportedLanguage = 'en';

export interface LanguageContextValue {
  language: SupportedLanguage;
  currentLanguage: LanguageInfo;
  dir: TextDirection;
  t: TranslationDictionary;
  setLanguage: (lang: SupportedLanguage) => void;
  format: (template: string, params: Record<string, string | number>) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function getLanguageInfo(code: SupportedLanguage): LanguageInfo {
  return SUPPORTED_LANGUAGES.find((l) => l.code === code) ?? SUPPORTED_LANGUAGES[0];
}

export function isSupportedLanguage(code: unknown): code is SupportedLanguage {
  return typeof code === 'string' && SUPPORTED_LANGUAGES.some((l) => l.code === code);
}

function applyLanguageToDocument(code: SupportedLanguage) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const info = getLanguageInfo(code);
  root.lang = code;
  root.dir = info.dir;
}

/**
 * Script string injected in `<head>` to prevent layout shifts / wrong direction on initial load.
 */
export const languageInitScript = `(function() {
  try {
    var key = '${LANGUAGE_STORAGE_KEY}';
    var stored = localStorage.getItem(key);
    var lang = (stored === 'en' || stored === 'hi' || stored === 'de' || stored === 'es' || stored === 'it' || stored === 'ar') ? stored : 'en';
    var root = document.documentElement;
    root.lang = lang;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
  } catch (e) {}
})();`;

export function LanguageProvider({
  children,
  defaultLanguage = DEFAULT_LANGUAGE,
}: {
  children: ReactNode;
  defaultLanguage?: SupportedLanguage;
}) {
  const [language, setLanguageState] = useState<SupportedLanguage>(defaultLanguage);

  useEffect(() => {
    let initialLang: SupportedLanguage = defaultLanguage;
    try {
      const stored = localStorage.getItem(LANGUAGE_STORAGE_KEY);
      if (isSupportedLanguage(stored)) {
        initialLang = stored;
      }
    } catch {
      // localStorage may be disabled
    }

    setLanguageState(initialLang);
    applyLanguageToDocument(initialLang);
  }, [defaultLanguage]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleStorage = (e: StorageEvent) => {
      if (e.key === LANGUAGE_STORAGE_KEY && isSupportedLanguage(e.newValue)) {
        setLanguageState(e.newValue);
        applyLanguageToDocument(e.newValue);
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const setLanguage = useCallback((newLang: SupportedLanguage) => {
    setLanguageState(newLang);
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, newLang);
    } catch {
      // localStorage may be disabled
    }
    applyLanguageToDocument(newLang);
  }, []);

  const format = useCallback(
    (template: string, params: Record<string, string | number>): string => {
      let result = template;
      for (const [key, val] of Object.entries(params)) {
        result = result.replace(new RegExp(`\\{${key}\\}`, 'g'), String(val));
      }
      return result;
    },
    [],
  );

  const currentLanguage = useMemo(() => getLanguageInfo(language), [language]);
  const dictionary = useMemo(() => translations[language] || translations.en, [language]);

  const value = useMemo(
    () => ({
      language,
      currentLanguage,
      dir: currentLanguage.dir,
      t: dictionary,
      setLanguage,
      format,
    }),
    [language, currentLanguage, dictionary, setLanguage, format],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useTranslation(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useTranslation must be used within a <LanguageProvider>');
  }
  return ctx;
}

export function useLanguage() {
  const { language, currentLanguage, dir, setLanguage } = useTranslation();
  return { language, currentLanguage, dir, setLanguage };
}
