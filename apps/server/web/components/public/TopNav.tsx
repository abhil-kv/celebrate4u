'use client';

import React, { useEffect, useState, useId, useMemo } from 'react';
import type { InvitationMetadata, SectionType } from '@lets-celebrate/shared';
import { SUPPORTED_LANGUAGES, type SupportedLanguage } from '@/lib/i18n';
import { useInviteLocale } from './InviteLocaleProvider';

export interface TopNavProps {
  metadata: InvitationMetadata;
  className?: string;
}

/** Converts a hex color (#RRGGBB or #RGB) into an rgba string. */
export function hexToRgba(hex: string | undefined, alpha: number): string {
  if (!hex || typeof hex !== 'string') return `rgba(255, 255, 255, ${alpha})`;
  const clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }
  }
  return hex;
}

/** Extracts the first letters of event participants separated by '&'. */
export function getParticipantMonogram(metadata: InvitationMetadata): {
  initials: string[];
  text: string;
} {
  const hosts = metadata.eventData?.hosts?.filter((h) => h?.name?.trim());
  if (hosts && hosts.length > 0) {
    const initials = hosts
      .map((h) => h.name.trim()[0].toUpperCase())
      .filter((ch) => /[A-Z0-9]/i.test(ch));
    if (initials.length > 0) {
      return {
        initials,
        text: initials.join(' & '),
      };
    }
  }

  // Fallback: parse from title (e.g. "Aarav & Meera", "Aarav weds Meera", "Aarav and Meera")
  const title = metadata.meta?.title?.trim() || '';
  const pairMatch = title.match(
    /\b([A-Za-z0-9])\w*\s*(?:&|and|weds|with)\s*([A-Za-z0-9])\w*/i,
  );
  if (pairMatch) {
    const initials = [pairMatch[1].toUpperCase(), pairMatch[2].toUpperCase()];
    return {
      initials,
      text: initials.join(' & '),
    };
  }

  const words = title.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    const initials = [words[0][0].toUpperCase(), words[1][0].toUpperCase()];
    return {
      initials,
      text: initials.join(' & '),
    };
  }
  if (words.length === 1 && words[0].length > 0) {
    const init = words[0][0].toUpperCase();
    return {
      initials: [init],
      text: init,
    };
  }

  return {
    initials: ['L', 'C'],
    text: 'L & C',
  };
}

const SECTION_LABEL_MAP: Record<SectionType, string> = {
  hero: 'Welcome',
  couple: 'Couple',
  story: 'Our Story',
  eventDetails: 'Event Details',
  countdown: 'Countdown',
  schedule: 'Celebrations',
  gallery: 'Moments',
  venue: 'Venue',
  familyList: 'Family',
  hostMessage: 'Message',
  rsvp: 'RSVP',
  gifts: 'Gifts',
  video: 'Video',
  dressCode: 'Dress Code',
  footer: 'Thank You',
  custom: 'Details',
};

export function TopNav({ metadata, className = '' }: TopNavProps) {
  const { lang, theme: currentTheme, setLang, toggleTheme, s } = useInviteLocale();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const langSelectId = useId();
  const drawerLangSelectId = useId();

  const monogram = getParticipantMonogram(metadata);
  const visibleSections = metadata.sections.filter((sec) => sec.visible);

  const { palette, fonts } = metadata.theme;

  // Theme-derived colors and typography styles
  const styles = useMemo(() => {
    const bg = palette?.background || '#ffffff';
    const surface = palette?.surface || '#f7f8fa';
    const text = palette?.text || '#1f2328';
    const muted = palette?.mutedText || '#57606a';
    const secondary = palette?.secondary || '#c6a76a';
    const headingFont = fonts?.heading?.family
      ? `"${fonts.heading.family}", serif`
      : 'serif';
    const bodyFont = fonts?.body?.family
      ? `"${fonts.body.family}", sans-serif`
      : 'sans-serif';
    const scriptFont = fonts?.script?.family
      ? `"${fonts.script.family}", cursive`
      : headingFont;

    return {
      bg,
      surface,
      text,
      muted,
      secondary,
      headingFont,
      bodyFont,
      scriptFont,
      // Bar background with frosted glass tint matching template palette
      navBg: hexToRgba(bg, scrolled ? 0.92 : 0.78),
      navBorder: hexToRgba(secondary, 0.22),
      // Buttons & controls
      ctrlBg: hexToRgba(surface, 0.85),
      ctrlBgHover: hexToRgba(surface, 1),
      ctrlBorder: hexToRgba(secondary, 0.35),
      ctrlBorderHover: secondary,
      // Drawer
      drawerBg: hexToRgba(surface, 0.98),
      drawerBorder: hexToRgba(secondary, 0.28),
      drawerDivider: hexToRgba(secondary, 0.18),
      itemHoverBg: hexToRgba(secondary, 0.14),
    };
  }, [palette, fonts, scrolled]);

  // Monitor scroll state for elevation
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Lock body scroll and handle Escape key when drawer is open
  useEffect(() => {
    if (!drawerOpen) return;
    const origOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = origOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [drawerOpen]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToSection = (sectionId: string, sectionType: string) => {
    setDrawerOpen(false);
    setTimeout(() => {
      const el =
        document.querySelector(`[data-section-id="${sectionId}"]`) ||
        document.querySelector(`[data-section-type="${sectionType}"]`) ||
        document.getElementById(sectionId) ||
        document.getElementById(`section-${sectionType}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  };

  const isDark = currentTheme === 'dark';

  return (
    <>
      {/* Top Nav Header */}
      <header
        role="banner"
        aria-label={s.navigation || 'Navigation'}
        style={{
          backgroundColor: styles.navBg,
          borderBottom: `1px solid ${styles.navBorder}`,
          color: styles.text,
          fontFamily: styles.bodyFont,
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          boxShadow: scrolled ? '0 2px 12px rgba(0, 0, 0, 0.08)' : 'none',
          paddingLeft: '3rem',
          paddingRight: '3rem',
        }}
        className={`fixed top-0 inset-x-0 z-40 h-14 md:h-16 transition-all duration-300 ${className}`}
      >
        <div className="flex h-full w-full items-center justify-between">
          {/* Left: Participant Initials Monogram Logo */}
          <button
            type="button"
            onClick={scrollToTop}
            data-testid="topnav-logo"
            aria-label={`${monogram.text} - ${s.backToTop || 'Back to top'}`}
            style={{
              fontFamily: styles.headingFont,
              color: styles.text,
            }}
            className="group flex items-center gap-1 rounded-full py-1 text-lg font-semibold tracking-wider transition-opacity hover:opacity-85 focus-visible:outline focus-visible:outline-2 sm:text-xl"
          >
            {monogram.initials.map((init, idx) => (
              <React.Fragment key={idx}>
                {idx > 0 && (
                  <span
                    style={{
                      fontFamily: styles.scriptFont,
                      color: styles.secondary,
                      fontStyle: 'italic',
                      fontWeight: 400,
                    }}
                    aria-hidden="true"
                  >
                    &amp;
                  </span>
                )}
                <span>{init}</span>
              </React.Fragment>
            ))}
          </button>

          {/* Right Controls: Desktop (Language Switcher -> Theme Switcher -> Hamburger) */}
          <div className="hidden md:flex items-center gap-2.5 sm:gap-3">
            {/* 1. Language Switcher (Desktop) */}
            <div
              className="relative inline-flex items-center"
              data-testid="desktop-lang-switcher"
            >
              <label htmlFor={langSelectId} className="sr-only">
                {s.language || 'Language'}
              </label>
              <span
                style={{ color: styles.muted }}
                className="pointer-events-none absolute start-2.5 text-xs"
                aria-hidden="true"
              >
                🌐
              </span>
              <select
                id={langSelectId}
                value={lang}
                onChange={(e) => setLang(e.target.value as SupportedLanguage)}
                style={{
                  backgroundColor: styles.ctrlBg,
                  borderColor: styles.ctrlBorder,
                  color: styles.text,
                  fontFamily: styles.bodyFont,
                }}
                className="h-8.5 cursor-pointer appearance-none rounded-full border ps-7.5 pe-6.5 py-1 text-xs font-medium shadow-2xs transition-colors hover:opacity-90 focus:outline-none focus:ring-1"
              >
                {SUPPORTED_LANGUAGES.map((item) => (
                  <option
                    key={item.code}
                    value={item.code}
                    style={{
                      backgroundColor: styles.surface,
                      color: styles.text,
                    }}
                  >
                    {item.flag} {item.nativeName}
                  </option>
                ))}
              </select>
              <span
                style={{ color: styles.muted }}
                className="pointer-events-none absolute end-2 text-[9px]"
                aria-hidden="true"
              >
                ▼
              </span>
            </div>

            {/* 2. Theme Switcher (Desktop) */}
            <button
              type="button"
              onClick={toggleTheme}
              data-testid="desktop-theme-toggle"
              aria-label={
                isDark
                  ? `${s.theme || 'Theme'}: ${s.themeLight || 'Light'}`
                  : `${s.theme || 'Theme'}: ${s.themeDark || 'Dark'}`
              }
              title={
                isDark
                  ? `${s.theme || 'Theme'}: ${s.themeLight || 'Light'}`
                  : `${s.theme || 'Theme'}: ${s.themeDark || 'Dark'}`
              }
              style={{
                backgroundColor: styles.ctrlBg,
                borderColor: styles.ctrlBorder,
                color: styles.secondary,
              }}
              className="inline-flex h-8.5 w-8.5 items-center justify-center rounded-full border shadow-2xs transition-all hover:scale-105 focus-visible:outline focus-visible:outline-2"
            >
              {isDark ? (
                // Sun icon for switching to light theme
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4 transition-transform duration-200 hover:rotate-45"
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
              ) : (
                // Moon icon for switching to dark theme
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4 transition-transform duration-200 hover:-rotate-12"
                  aria-hidden="true"
                >
                  <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
                </svg>
              )}
            </button>

            {/* 3. Hamburger Menu Button (Desktop) */}
            <button
              type="button"
              onClick={() => setDrawerOpen((prev) => !prev)}
              data-testid="desktop-hamburger"
              aria-expanded={drawerOpen}
              aria-controls="navigation-drawer"
              aria-label={s.menu || 'Menu'}
              title={s.menu || 'Menu'}
              style={{
                backgroundColor: styles.ctrlBg,
                borderColor: styles.ctrlBorder,
                color: styles.text,
              }}
              className="inline-flex h-8.5 w-8.5 items-center justify-center rounded-full border shadow-2xs transition-all hover:scale-105 focus-visible:outline focus-visible:outline-2"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke={styles.secondary}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
                aria-hidden="true"
              >
                <line x1="4" x2="20" y1="12" y2="12" />
                <line x1="4" x2="20" y1="6" y2="6" />
                <line x1="4" x2="20" y1="18" y2="18" />
              </svg>
            </button>
          </div>

          {/* Right Controls: Mobile (ONLY Hamburger on top bar) */}
          <div className="flex md:hidden items-center">
            <button
              type="button"
              onClick={() => setDrawerOpen((prev) => !prev)}
              data-testid="mobile-hamburger"
              aria-expanded={drawerOpen}
              aria-controls="navigation-drawer"
              aria-label={s.menu || 'Menu'}
              style={{
                backgroundColor: styles.ctrlBg,
                borderColor: styles.ctrlBorder,
                color: styles.text,
              }}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border shadow-2xs transition-all focus-visible:outline focus-visible:outline-2"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke={styles.secondary}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
                aria-hidden="true"
              >
                <line x1="4" x2="20" y1="12" y2="12" />
                <line x1="4" x2="20" y1="6" y2="6" />
                <line x1="4" x2="20" y1="18" y2="18" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Right Drawer Overlay Backdrop */}
      <div
        data-testid="drawer-backdrop"
        onClick={() => setDrawerOpen(false)}
        className={`fixed inset-0 z-50 bg-black/50 backdrop-blur-2xs transition-opacity duration-300 ${
          drawerOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden="true"
      />

      {/* Right Drawer Panel with Ripple Reveal */}
      <aside
        id="navigation-drawer"
        role="dialog"
        aria-modal="true"
        aria-label={s.navigation || 'Navigation Menu'}
        data-testid="navigation-drawer"
        style={{
          backgroundColor: styles.drawerBg,
          borderLeft: `1px solid ${styles.drawerBorder}`,
          color: styles.text,
          fontFamily: styles.bodyFont,
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          clipPath: drawerOpen
            ? 'circle(150% at calc(100% - 28px) 28px)'
            : 'circle(0% at calc(100% - 28px) 28px)',
          WebkitClipPath: drawerOpen
            ? 'circle(150% at calc(100% - 28px) 28px)'
            : 'circle(0% at calc(100% - 28px) 28px)',
          transition:
            'clip-path 0.65s cubic-bezier(0.76, 0, 0.24, 1), -webkit-clip-path 0.65s cubic-bezier(0.76, 0, 0.24, 1), opacity 0.4s ease-out, visibility 0.65s',
          opacity: drawerOpen ? 1 : 0,
          visibility: drawerOpen ? 'visible' : 'hidden',
          pointerEvents: drawerOpen ? 'auto' : 'none',
        }}
        className="fixed inset-y-0 right-0 z-50 flex w-full max-w-xs sm:max-w-sm flex-col justify-between p-5 sm:p-6 shadow-2xl"
      >
        {/* Drawer Header */}
        <div>
          <div
            style={{ borderBottom: `1px solid ${styles.drawerDivider}` }}
            className="flex items-center justify-between pb-4"
          >
            <div
              style={{
                fontFamily: styles.headingFont,
                color: styles.text,
              }}
              className="flex items-center gap-1.5 text-lg font-semibold tracking-wider"
            >
              {monogram.initials.map((init, idx) => (
                <React.Fragment key={idx}>
                  {idx > 0 && (
                    <span
                      style={{
                        fontFamily: styles.scriptFont,
                        color: styles.secondary,
                        fontStyle: 'italic',
                        fontWeight: 400,
                      }}
                    >
                      &amp;
                    </span>
                  )}
                  <span>{init}</span>
                </React.Fragment>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              data-testid="drawer-close"
              aria-label={s.closeMenu || 'Close menu'}
              style={{
                backgroundColor: styles.ctrlBg,
                borderColor: styles.ctrlBorder,
                color: styles.text,
              }}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border shadow-2xs transition-colors hover:opacity-80 focus-visible:outline focus-visible:outline-2"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
                aria-hidden="true"
              >
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </button>
          </div>

          {/* Mobile-only Controls: Language Switcher and Theme Switcher inside Drawer */}
          <div
            data-testid="drawer-mobile-controls"
            style={{ borderBottom: `1px solid ${styles.drawerDivider}` }}
            className="md:hidden mt-4 pb-4 space-y-3"
          >
            {/* Language Switcher in Drawer */}
            <div className="flex items-center justify-between">
              <label
                htmlFor={drawerLangSelectId}
                style={{ color: styles.muted, fontFamily: styles.bodyFont }}
                className="text-xs font-semibold uppercase tracking-wider"
              >
                {s.language || 'Language'}
              </label>
              <div className="relative inline-flex items-center">
                <span
                  style={{ color: styles.muted }}
                  className="pointer-events-none absolute start-2.5 text-xs"
                  aria-hidden="true"
                >
                  🌐
                </span>
                <select
                  id={drawerLangSelectId}
                  value={lang}
                  onChange={(e) => setLang(e.target.value as SupportedLanguage)}
                  style={{
                    backgroundColor: styles.ctrlBg,
                    borderColor: styles.ctrlBorder,
                    color: styles.text,
                    fontFamily: styles.bodyFont,
                  }}
                  className="h-8.5 cursor-pointer appearance-none rounded-full border ps-7.5 pe-6.5 py-1 text-xs font-medium shadow-2xs transition-colors focus:outline-none"
                >
                  {SUPPORTED_LANGUAGES.map((item) => (
                    <option
                      key={item.code}
                      value={item.code}
                      style={{
                        backgroundColor: styles.surface,
                        color: styles.text,
                      }}
                    >
                      {item.flag} {item.nativeName}
                    </option>
                  ))}
                </select>
                <span
                  style={{ color: styles.muted }}
                  className="pointer-events-none absolute end-2 text-[9px]"
                  aria-hidden="true"
                >
                  ▼
                </span>
              </div>
            </div>

            {/* Theme Switcher in Drawer */}
            <div className="flex items-center justify-between">
              <span
                style={{ color: styles.muted, fontFamily: styles.bodyFont }}
                className="text-xs font-semibold uppercase tracking-wider"
              >
                {s.theme || 'Theme'}
              </span>
              <button
                type="button"
                onClick={toggleTheme}
                data-testid="drawer-theme-toggle"
                style={{
                  backgroundColor: styles.ctrlBg,
                  borderColor: styles.ctrlBorder,
                  color: styles.text,
                  fontFamily: styles.bodyFont,
                }}
                className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium shadow-2xs transition-colors focus-visible:outline focus-visible:outline-2"
              >
                {isDark ? (
                  <>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke={styles.secondary}
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-3.5 w-3.5"
                      aria-hidden="true"
                    >
                      <circle cx="12" cy="12" r="4" />
                      <path d="M12 2v2" />
                      <path d="M12 20v2" />
                      <path d="m4.93 4.93 1.41 1.41" />
                      <path d="m17.66 17.66 1.41 1.41" />
                      <path d="M2 12h2" />
                      <path d="M20 12h2" />
                    </svg>
                    <span>{s.themeLight || 'Light'}</span>
                  </>
                ) : (
                  <>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke={styles.secondary}
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-3.5 w-3.5"
                      aria-hidden="true"
                    >
                      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
                    </svg>
                    <span>{s.themeDark || 'Dark'}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Navigation Section Links */}
          <nav
            aria-label={s.navigation || 'Event sections'}
            className="mt-4 max-h-[50vh] overflow-y-auto space-y-1"
          >
            <p
              style={{ color: styles.muted, fontFamily: styles.bodyFont }}
              className="px-2 pb-1.5 text-[11px] font-bold uppercase tracking-widest"
            >
              {s.navigation || 'Navigation'}
            </p>
            {visibleSections.map((sec) => {
              const label = SECTION_LABEL_MAP[sec.type] || sec.type;
              const isHovered = hoveredItem === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => scrollToSection(sec.id, sec.type)}
                  onMouseEnter={() => setHoveredItem(sec.id)}
                  onMouseLeave={() => setHoveredItem(null)}
                  data-testid={`drawer-nav-item-${sec.type}`}
                  style={{
                    backgroundColor: isHovered ? styles.itemHoverBg : 'transparent',
                    color: isHovered ? styles.secondary : styles.text,
                    fontFamily: styles.headingFont,
                  }}
                  className="flex w-full cursor-pointer items-center rounded-xl px-3 py-2.5 text-start text-base font-medium transition-colors focus-visible:outline focus-visible:outline-2"
                >
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Drawer Footer */}
        <div
          style={{ borderTop: `1px solid ${styles.drawerDivider}` }}
          className="pt-4 text-center"
        >
          <p
            style={{
              color: styles.muted,
              fontFamily: styles.bodyFont,
            }}
            className="text-xs italic"
          >
            {metadata.meta?.title || 'Let’s Celebrate'}
          </p>
        </div>
      </aside>
    </>
  );
}
