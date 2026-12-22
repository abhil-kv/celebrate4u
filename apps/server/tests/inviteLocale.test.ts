import { describe, it, expect } from 'vitest';
import { resolveInviteLanguage, resolveInviteTheme } from '../web/lib/i18n/inviteParams';
import { inviteStrings, formatInvite } from '../web/lib/i18n/inviteStrings';
import { SUPPORTED_LANGUAGES } from '../web/lib/i18n/types';

describe('resolveInviteLanguage', () => {
  it('returns supported languages from ?lang=', () => {
    expect(resolveInviteLanguage('en')).toBe('en');
    expect(resolveInviteLanguage('hi')).toBe('hi');
    expect(resolveInviteLanguage('ar')).toBe('ar');
  });

  it('is case- and whitespace-insensitive', () => {
    expect(resolveInviteLanguage('HI')).toBe('hi');
    expect(resolveInviteLanguage(' de ')).toBe('de');
  });

  it('falls back to English when missing, empty or unsupported', () => {
    expect(resolveInviteLanguage(undefined)).toBe('en');
    expect(resolveInviteLanguage('')).toBe('en');
    expect(resolveInviteLanguage('ch')).toBe('en');
    expect(resolveInviteLanguage('hi-IN')).toBe('en');
    expect(resolveInviteLanguage('__proto__')).toBe('en');
  });

  it('uses the first value when the param is repeated', () => {
    expect(resolveInviteLanguage(['es', 'hi'])).toBe('es');
    expect(resolveInviteLanguage([])).toBe('en');
  });
});

describe('resolveInviteTheme', () => {
  it('returns dark only for "dark"', () => {
    expect(resolveInviteTheme('dark')).toBe('dark');
    expect(resolveInviteTheme('DARK')).toBe('dark');
    expect(resolveInviteTheme(['dark', 'light'])).toBe('dark');
  });

  it('defaults to light when missing or unsupported', () => {
    expect(resolveInviteTheme(undefined)).toBe('light');
    expect(resolveInviteTheme('light')).toBe('light');
    expect(resolveInviteTheme('system')).toBe('light');
    expect(resolveInviteTheme('purple')).toBe('light');
  });
});

describe('inviteStrings', () => {
  it('has a non-empty entry for every supported language and key', () => {
    const enKeys = Object.keys(inviteStrings.en).sort();
    for (const { code } of SUPPORTED_LANGUAGES) {
      const dict = inviteStrings[code];
      expect(Object.keys(dict).sort()).toEqual(enKeys);
      for (const value of Object.values(dict)) expect(value.trim()).not.toBe('');
    }
  });

  it('keeps placeholders in every language', () => {
    for (const { code } of SUPPORTED_LANGUAGES) {
      const s = inviteStrings[code];
      expect(s.joinUsAt).toContain('{venue}');
      for (const p of ['{days}', '{hours}', '{minutes}', '{seconds}']) {
        expect(s.remainingAria).toContain(p);
      }
    }
  });

  it('formats placeholders', () => {
    expect(formatInvite(inviteStrings.hi.joinUsAt, { venue: 'Taj' })).toContain('Taj');
    expect(formatInvite('{a}-{a}', { a: 1 })).toBe('1-1');
  });
});
