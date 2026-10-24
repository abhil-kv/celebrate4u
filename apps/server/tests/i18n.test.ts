import { describe, it, expect } from 'vitest';
import {
  LANGUAGE_STORAGE_KEY,
  SUPPORTED_LANGUAGES,
  DEFAULT_LANGUAGE,
  translations,
  languageInitScript,
  isSupportedLanguage,
  getLanguageInfo,
} from '../web/lib/i18n';
import { EVENT_TYPES } from '@lets-celebrate/shared';

describe('i18n language management and dictionaries', () => {
  it('defines 6 supported languages including Arabic with rtl direction', () => {
    const codes = SUPPORTED_LANGUAGES.map((l) => l.code);
    expect(codes).toEqual(['en', 'hi', 'de', 'es', 'it', 'ar']);

    const ar = getLanguageInfo('ar');
    expect(ar.dir).toBe('rtl');
    expect(ar.nativeName).toBe('العربية');

    const en = getLanguageInfo('en');
    expect(en.dir).toBe('ltr');

    const hi = getLanguageInfo('hi');
    expect(hi.dir).toBe('ltr');
    expect(hi.nativeName).toBe('हिन्दी');
  });

  it('validates supported language codes', () => {
    expect(isSupportedLanguage('en')).toBe(true);
    expect(isSupportedLanguage('hi')).toBe(true);
    expect(isSupportedLanguage('de')).toBe(true);
    expect(isSupportedLanguage('es')).toBe(true);
    expect(isSupportedLanguage('it')).toBe(true);
    expect(isSupportedLanguage('ar')).toBe(true);
    expect(isSupportedLanguage('fr')).toBe(false);
    expect(isSupportedLanguage('')).toBe(false);
    expect(isSupportedLanguage(null)).toBe(false);
  });

  it('uses standard storage key and default language', () => {
    expect(LANGUAGE_STORAGE_KEY).toBe('lets-celebrate-lang');
    expect(DEFAULT_LANGUAGE).toBe('en');
  });

  it('includes anti-FOUC language script with rtl/ltr direction handling', () => {
    expect(languageInitScript).toContain(LANGUAGE_STORAGE_KEY);
    expect(languageInitScript).toContain('root.lang = lang');
    expect(languageInitScript).toContain("root.dir = lang === 'ar' ? 'rtl' : 'ltr'");
  });

  it('has complete translation dictionary for every supported language', () => {
    const expectedKeys = Object.keys(translations.en) as (keyof typeof translations.en)[];

    for (const lang of ['en', 'hi', 'de', 'es', 'it', 'ar'] as const) {
      const dict = translations[lang];
      expect(dict).toBeDefined();

      for (const key of expectedKeys) {
        if (key === 'events') {
          // Verify all 15 event types exist with label and description
          for (const eventId of EVENT_TYPES) {
            expect(
              dict.events[eventId],
              `Missing event ${eventId} in language ${lang}`,
            ).toBeDefined();
            expect(dict.events[eventId].label).toBeTruthy();
            expect(dict.events[eventId].description).toBeTruthy();
          }
        } else {
          expect(dict[key], `Missing key ${key} in language ${lang}`).toBeTruthy();
        }
      }
    }
  });

  it('contains profile modal translation keys for all languages', () => {
    for (const lang of ['en', 'hi', 'de', 'es', 'it', 'ar'] as const) {
      const dict = translations[lang];
      expect(dict.profileModalTitle).toBeTruthy();
      expect(dict.profileThemeSection).toBeTruthy();
      expect(dict.profileLanguageSection).toBeTruthy();
      expect(dict.profileCloseBtn).toBeTruthy();
      expect(dict.themeLightLabel).toBeTruthy();
      expect(dict.themeDarkLabel).toBeTruthy();
    }
  });

  it('formats templates with parameters accurately', () => {
    const format = (template: string, params: Record<string, string | number>) => {
      let result = template;
      for (const [key, val] of Object.entries(params)) {
        result = result.replace(new RegExp(`\\{${key}\\}`, 'g'), String(val));
      }
      return result;
    };

    expect(format(translations.en.dashboardGreeting, { name: 'Sarah' })).toBe(
      'Hi Sarah, welcome back',
    );
    expect(format(translations.hi.dashboardGreeting, { name: 'राहुल' })).toBe(
      'नमस्ते राहुल, वापसी पर स्वागत है',
    );
    expect(format(translations.ar.dashboardGreeting, { name: 'أحمد' })).toBe(
      'أهلاً أحمد، مرحباً بعودتك',
    );
    expect(format(translations.es.galleryTemplatesTitle, { event: 'Boda' })).toBe(
      'Plantillas de Boda',
    );
  });
});
