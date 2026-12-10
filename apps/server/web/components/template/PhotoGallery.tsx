'use client';

/**
 * PhotoGallery — shared, template-agnostic gallery widgets for view mode.
 *
 *  - WheelCarousel: photos sit on a wheel. The active photo is centred and sharp, its
 *    neighbours show half-hidden, blurred and turned away on either side. Arrows, swipe, dots and
 *    arrow keys spin the wheel. It fills its parent, so the caller positions it
 *    (e.g. an absolutely positioned box inside a section decor). Colours come from the
 *    template theme (`--t-secondary`, `--t-bg`) unless `accent` is given.
 *  - PhotoLightbox: full-screen modal with prev/next arrows. It renders in a portal outside the
 *    theme root, so it takes explicit `accent` / `backdrop` colours instead of CSS variables.
 *
 * Usage:  <WheelCarousel photos={photos} index={i} onIndexChange={setI} onOpen={open} />
 */

import React, { useCallback, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useReducedMotion } from 'framer-motion';

export interface GalleryPhoto {
  id: string;
  url: string;
  alt: string;
}

const ACCENT = 'var(--t-secondary, #c9a227)';
const PANEL = 'color-mix(in srgb, var(--t-bg, #1a1a1a) 78%, transparent)';

function ArrowButton({
  dir,
  onClick,
  size,
  accent,
  panel,
  style,
}: {
  dir: 'prev' | 'next';
  onClick: () => void;
  size: number;
  accent: string;
  panel: string;
  style?: React.CSSProperties;
}) {
  return (
    <button
      type="button"
      aria-label={dir === 'prev' ? 'Previous photo' : 'Next photo'}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        border: `1.5px solid ${accent}`,
        background: panel,
        color: accent,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        padding: 0,
        ...style,
      }}
    >
      <svg
        width={size * 0.45}
        height={size * 0.45}
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          d={dir === 'prev' ? 'M15 4 7 12l8 8' : 'm9 4 8 8-8 8'}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}

function useSwipe(onPrev: () => void, onNext: () => void) {
  const startX = useRef<number | null>(null);
  return {
    onTouchStart: (e: React.TouchEvent) => {
      startX.current = e.touches[0].clientX;
    },
    onTouchEnd: (e: React.TouchEvent) => {
      if (startX.current === null) return;
      const dx = e.changedTouches[0].clientX - startX.current;
      startX.current = null;
      if (Math.abs(dx) > 40) (dx > 0 ? onPrev : onNext)();
    },
  };
}

// ---------------------------------------------------------------------------
// WheelCarousel
// ---------------------------------------------------------------------------

export interface WheelCarouselProps {
  photos: GalleryPhoto[];
  index: number;
  onIndexChange: (index: number) => void;
  /** Called when the centred photo is clicked / activated. */
  onOpen?: () => void;
  /** Frame, arrow and dot colour. Defaults to the theme's secondary colour. */
  accent?: string;
  /** Arrow button fill. Defaults to the theme background at 78 %. */
  panel?: string;
  /** Focal point of the cover crop, as CSS object-position. */
  objectPosition?: string;
  ariaLabel?: string;
}

/** Shortest signed distance from the active photo around the wheel. */
function wheelOffset(i: number, active: number, n: number): number {
  let d = (((i - active) % n) + n) % n;
  if (d > n / 2) d -= n;
  return d;
}

export function WheelCarousel({
  photos,
  index,
  onIndexChange,
  onOpen,
  accent = ACCENT,
  panel = PANEL,
  objectPosition = '50% 40%',
  ariaLabel = 'Photo gallery',
}: WheelCarouselProps) {
  const reduced = useReducedMotion();
  const n = photos.length;
  const prev = () => onIndexChange((index - 1 + n) % n);
  const next = () => onIndexChange((index + 1) % n);
  const swipe = useSwipe(prev, next);
  if (n === 0) return null;

  const ease = reduced ? 'none' : '650ms cubic-bezier(0.22, 0.8, 0.24, 1)';

  return (
    <div
      role="group"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') prev();
        else if (e.key === 'ArrowRight') next();
        else if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen?.();
        }
      }}
      {...swipe}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        outline: 'none',
        touchAction: 'pan-y',
      }}
    >
      {/* The wheel: perspective gives the side photos their turned-away depth. */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 0,
          height: n > 1 ? '88%' : '100%',
          perspective: '900px',
          perspectiveOrigin: '50% 50%',
        }}
      >
        {photos.map((p, i) => {
          const o = wheelOffset(i, index, n);
          const abs = Math.min(Math.abs(o), 2);
          const side = Math.sign(o);
          const active = o === 0;
          const shown = abs <= 1;
          return (
            <div
              key={p.id}
              aria-hidden={!active}
              onClick={() => (active ? onOpen?.() : onIndexChange(i))}
              style={{
                position: 'absolute',
                left: '12%',
                width: '75%',
                top: 55,
                height: '80%',
                boxSizing: 'border-box',
                borderRadius: 12,
                overflow: 'hidden',
                border: `2px solid ${accent}`,
                transform: `translateX(${side * abs * 80}%) translateZ(${-abs * 170}px) rotateY(${side * abs * 40}deg)`,
                transformOrigin: '50% 50%',
                opacity: active ? 1 : shown ? 0.85 : 0,
                filter: active ? 'none' : 'blur(2.5px) brightness(0.6)',
                zIndex: 10 - Math.round(abs * 3),
                pointerEvents: shown ? 'auto' : 'none',
                cursor: 'pointer',
                transition: `transform ${ease}, opacity ${ease}, filter ${ease}`,
                willChange: 'transform, opacity, filter',
                boxShadow: active
                  ? `0 0 0 5px color-mix(in srgb, ${accent} 30%, transparent)`
                  : 'none',
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={p.url}
                alt={active ? p.alt : ''}
                draggable={false}
                loading="lazy"
                decoding="async"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition,
                  display: 'block',
                }}
              />
            </div>
          );
        })}
      </div>

      {n > 1 && (
        <>
          <ArrowButton
            dir="prev"
            onClick={prev}
            size={36}
            accent={accent}
            panel={panel}
            style={{
              position: 'absolute',
              left: '1.5%',
              top: '44%',
              marginTop: -18,
              zIndex: 20,
            }}
          />
          <ArrowButton
            dir="next"
            onClick={next}
            size={36}
            accent={accent}
            panel={panel}
            style={{
              position: 'absolute',
              right: '1.5%',
              top: '44%',
              marginTop: -18,
              zIndex: 20,
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: '1%',
              display: 'flex',
              justifyContent: 'center',
              gap: 8,
              zIndex: 20,
            }}
          >
            {photos.map((p, i) => (
              <span
                key={p.id}
                aria-hidden="true"
                style={{
                  width: i === index ? 18 : 8,
                  height: 8,
                  borderRadius: 4,
                  background:
                    i === index
                      ? accent
                      : `color-mix(in srgb, ${accent} 35%, transparent)`,
                  transition: reduced
                    ? 'none'
                    : 'width 300ms ease, background 300ms ease',
                }}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// PhotoLightbox
// ---------------------------------------------------------------------------

export interface PhotoLightboxProps {
  photos: GalleryPhoto[];
  index: number;
  onIndexChange: (index: number) => void;
  onClose: () => void;
  /** Frame / button colour (concrete colour: the modal sits outside the theme root). */
  accent?: string;
  /** Backdrop colour. */
  backdrop?: string;
  /** Arrow / close button fill. */
  panel?: string;
  /** Show the prev / next arrows. Swipe and keyboard arrows keep working when hidden. */
  showArrows?: boolean;
}

export function PhotoLightbox({
  photos,
  index,
  onIndexChange,
  onClose,
  accent = '#ffffff',
  backdrop = 'rgba(10, 10, 10, 0.94)',
  panel = 'rgba(10, 10, 10, 0.75)',
  showArrows = true,
}: PhotoLightboxProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const n = photos.length;
  const prev = useCallback(
    () => onIndexChange((index - 1 + n) % n),
    [index, n, onIndexChange],
  );
  const next = useCallback(
    () => onIndexChange((index + 1) % n),
    [index, n, onIndexChange],
  );
  const swipe = useSwipe(prev, next);

  useEffect(() => {
    closeRef.current?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = overflow;
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft') prev();
      else if (e.key === 'ArrowRight') next();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, prev, next]);

  const photo = photos[index];
  if (!photo) return null;
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Photo ${index + 1} of ${n}`}
      onClick={onClose}
      {...swipe}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 10000,
        background: backdrop,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={photo.url}
        alt={photo.alt}
        onClick={(e) => e.stopPropagation()}
        draggable={false}
        style={{
          maxWidth: '88vw',
          maxHeight: '86vh',
          objectFit: 'contain',
          borderRadius: 8,
          border: `2px solid ${accent}`,
        }}
      />
      <button
        ref={closeRef}
        type="button"
        aria-label="Close"
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
        style={{
          position: 'absolute',
          top: 16,
          right: 16,
          width: 44,
          height: 44,
          borderRadius: '50%',
          border: `1.5px solid ${accent}`,
          background: panel,
          color: accent,
          fontSize: 26,
          lineHeight: 1,
          cursor: 'pointer',
        }}
      >
        ×
      </button>
      {n > 1 && showArrows && (
        <>
          <ArrowButton
            dir="prev"
            onClick={prev}
            size={44}
            accent={accent}
            panel={panel}
            style={{ position: 'absolute', left: 12, top: '50%', marginTop: -22 }}
          />
          <ArrowButton
            dir="next"
            onClick={next}
            size={44}
            accent={accent}
            panel={panel}
            style={{ position: 'absolute', right: 12, top: '50%', marginTop: -22 }}
          />
        </>
      )}
    </div>,
    document.body,
  );
}
