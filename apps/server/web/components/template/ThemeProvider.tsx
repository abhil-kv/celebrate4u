'use client';

/**
 * ThemeProvider
 *
 * Converts a metadata `theme` object into CSS custom properties and injects
 * them on the wrapping `<div>`. Also lazy-loads the required Google Fonts.
 *
 * CSS variables exposed (consumed by element components):
 *   --t-primary, --t-secondary, --t-accent, --t-bg, --t-surface,
 *   --t-text, --t-muted,
 *   --t-font-heading, --t-font-body, --t-font-script,
 *   --t-font-scale, --t-radius
 */

import React, { useEffect, useRef } from 'react';
import type { Theme } from '@lets-celebrate/shared';

interface ThemeProviderProps {
  theme: Theme;
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

/** Families already enqueued in this page session (avoids duplicate <link> tags). */
const loadedFonts = new Set<string>();

function loadGoogleFont(family: string, weight: string | number = 400) {
  const key = `${family}:${weight}`;
  if (loadedFonts.has(key) || typeof document === 'undefined') return;
  loadedFonts.add(key);
  const href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:wght@${weight}&display=swap`;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = href;
  document.head.appendChild(link);
}

/**
 * Indic fallback appended to the heading/body stacks. Google serves it with unicode-range
 * subsets, so the browser only downloads the Devanagari file when such text is on the page.
 */
const INDIC_FALLBACK = '"Noto Serif Devanagari"';

export function ThemeProvider({ theme, children, className, style }: ThemeProviderProps) {
  const ref = useRef<HTMLDivElement>(null);

  // Lazy-load the Google Font families named in the theme.
  useEffect(() => {
    const { heading, body, script } = theme.fonts;
    loadGoogleFont(heading.family, heading.weight ?? 600);
    loadGoogleFont(body.family, body.weight ?? 400);
    if (script) loadGoogleFont(script.family, script.weight ?? 400);
    loadGoogleFont('Noto Serif Devanagari', 400);
  }, [theme.fonts]);

  // Build CSS variable string.
  const vars: Record<string, string> = {
    '--t-primary': theme.palette.primary,
    '--t-secondary': theme.palette.secondary,
    '--t-accent': theme.palette.accent,
    '--t-bg': theme.palette.background,
    '--t-surface': theme.palette.surface,
    '--t-text': theme.palette.text,
    '--t-muted': theme.palette.mutedText,
    '--t-font-heading': `"${theme.fonts.heading.family}", ${INDIC_FALLBACK}, serif`,
    '--t-font-body': `"${theme.fonts.body.family}", ${INDIC_FALLBACK}, sans-serif`,
    '--t-font-script': theme.fonts.script
      ? `"${theme.fonts.script.family}", cursive`
      : 'cursive',
    '--t-font-scale': String(theme.baseFontScale ?? 1),
    '--t-radius': `${theme.radius ?? 8}px`,
  };

  return (
    <div
      ref={ref}
      className={className}
      style={{ ...(vars as React.CSSProperties), ...style }}
      data-theme-provider
    >
      {children}
    </div>
  );
}
