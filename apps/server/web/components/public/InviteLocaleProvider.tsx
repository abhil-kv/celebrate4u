'use client';

// InviteLocaleProvider — gives the public invitation page its language (`?lang=`) and
// theme (`?theme=`). The values come from the URL, so they are NOT written to localStorage:
// opening a friend's Hindi/dark invite must not change the visitor's own app preferences.

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  inviteStrings,
  formatInvite,
  type InviteStrings,
} from '@/lib/i18n/inviteStrings';
import { getLanguageInfo } from '@/lib/i18n/context';
import type { SupportedLanguage } from '@/lib/i18n/types';
import type { InviteTheme } from '@/lib/i18n/inviteParams';

interface InviteLocaleValue {
  lang: SupportedLanguage;
  theme: InviteTheme;
  s: InviteStrings;
  format: typeof formatInvite;
}

const InviteLocaleContext = createContext<InviteLocaleValue | null>(null);

export function InviteLocaleProvider({
  lang,
  theme,
  children,
}: {
  lang: SupportedLanguage;
  theme: InviteTheme;
  children: ReactNode;
}) {
  const dir = getLanguageInfo(lang).dir;
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  // Runs one render after mount so it lands AFTER the app-wide LanguageProvider and
  // AppThemeProvider effects, which apply the visitor's stored preferences on mount.
  useEffect(() => {
    if (!mounted) return;
    const root = document.documentElement;
    const prev = {
      lang: root.lang,
      dir: root.dir,
      dark: root.classList.contains('dark'),
      scheme: root.style.colorScheme,
    };
    root.lang = lang;
    root.dir = dir;
    root.classList.toggle('dark', theme === 'dark');
    root.style.colorScheme = theme;
    return () => {
      root.lang = prev.lang;
      root.dir = prev.dir;
      root.classList.toggle('dark', prev.dark);
      root.style.colorScheme = prev.scheme;
    };
  }, [mounted, lang, dir, theme]);

  const value = useMemo(
    () => ({ lang, theme, s: inviteStrings[lang], format: formatInvite }),
    [lang, theme],
  );

  // The wrapper carries `dark` + `dir` in the server HTML, so the first paint is already
  // correct (Tailwind darkMode is 'class', so any ancestor with `.dark` works).
  return (
    <InviteLocaleContext.Provider value={value}>
      <div
        lang={lang}
        dir={dir}
        className={`${theme === 'dark' ? 'dark ' : ''}min-h-dvh bg-white text-gray-900 dark:bg-gray-950 dark:text-gray-100`}
        style={{ colorScheme: theme }}
      >
        {children}
      </div>
    </InviteLocaleContext.Provider>
  );
}

export function useInviteLocale(): InviteLocaleValue {
  const ctx = useContext(InviteLocaleContext);
  if (!ctx) throw new Error('useInviteLocale must be used within <InviteLocaleProvider>');
  return ctx;
}
