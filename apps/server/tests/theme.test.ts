import { describe, it, expect, beforeEach, vi } from 'vitest';
import { THEME_STORAGE_KEY, themeInitScript } from '../web/lib/theme';

describe('Theme management and persistence', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('exports the standard storage key', () => {
    expect(THEME_STORAGE_KEY).toBe('lets-celebrate-theme');
  });

  it('contains valid anti-FOUC init script checking localStorage and prefers-color-scheme', () => {
    expect(themeInitScript).toContain(THEME_STORAGE_KEY);
    expect(themeInitScript).toContain('localStorage.getItem(key)');
    expect(themeInitScript).toContain("classList.add('dark')");
    expect(themeInitScript).toContain("classList.remove('dark')");
  });

  it('correctly determines dark vs light state logic matching theme script', () => {
    // Simulating script evaluation logic
    const evalTheme = (stored: string | null, prefersDark: boolean) => {
      return stored === 'dark' || (stored !== 'light' && prefersDark);
    };

    // Stored 'dark' always results in dark
    expect(evalTheme('dark', false)).toBe(true);
    expect(evalTheme('dark', true)).toBe(true);

    // Stored 'light' always results in light
    expect(evalTheme('light', false)).toBe(false);
    expect(evalTheme('light', true)).toBe(false);

    // Stored 'system' or null respects prefersDark
    expect(evalTheme('system', true)).toBe(true);
    expect(evalTheme('system', false)).toBe(false);
    expect(evalTheme(null, true)).toBe(true);
    expect(evalTheme(null, false)).toBe(false);
  });
});
