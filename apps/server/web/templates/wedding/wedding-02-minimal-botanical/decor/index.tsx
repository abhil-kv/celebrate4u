'use client';

/**
 * wedding-02 Minimal Botanical decor. The DNA is "no animation beyond a quick fade, no shadows,
 * no containers": the only decoration is a 1px botanical line-art sprig in the corner of two
 * sections. Static SVG, no scene, no particles.
 */

import React from 'react';
import type { ComponentType } from 'react';
import type { DecorOverlayProps } from '@/components/template/SectionRenderer';

const SPRIG_LEAVES = [
  'M60 118c-18-4-26-16-26-30 16 2 26 12 26 30z',
  'M60 118c18-4 26-16 26-30-16 2-26 12-26 30z',
  'M60 86c-16-4-22-14-22-26 14 2 22 10 22 26z',
  'M60 86c16-4 22-14 22-26-14 2-22 10-22 26z',
  'M60 56c-12-4-16-12-16-22 11 2 16 8 16 22z',
  'M60 56c12-4 16-12 16-22-11 2-16 8-16 22z',
];

/** A single upright sprig: a stem with three leaf pairs. */
function Sprig({ style }: { style: React.CSSProperties }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 130"
      fill="none"
      stroke="var(--t-primary)"
      strokeWidth={1}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ position: 'absolute', pointerEvents: 'none', opacity: 0.55, ...style }}
    >
      <path d="M60 128V20" />
      <path d="M60 20c-4-6-4-12 0-18 4 6 4 12 0 18z" />
      {SPRIG_LEAVES.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

function Hero({ device }: DecorOverlayProps) {
  const mobile = device === 'mobile';
  return (
    <Sprig
      style={
        mobile
          ? { right: '6%', top: '50%', width: '14%', transform: 'rotate(12deg)' }
          : { right: '6%', top: '6%', width: '9%', transform: 'rotate(12deg)' }
      }
    />
  );
}

function Rsvp({ device }: DecorOverlayProps) {
  const mobile = device === 'mobile';
  return (
    <>
      <Sprig
        style={
          mobile
            ? { left: '6%', bottom: '6%', width: '14%', transform: 'rotate(-12deg)' }
            : { left: '8%', bottom: '10%', width: '7%', transform: 'rotate(-12deg)' }
        }
      />
      <Sprig
        style={
          mobile
            ? { right: '6%', bottom: '6%', width: '14%', transform: 'rotate(12deg)' }
            : { right: '8%', bottom: '10%', width: '7%', transform: 'rotate(12deg)' }
        }
      />
    </>
  );
}

export const decors: Record<string, ComponentType<DecorOverlayProps>> = {
  hero: Hero,
  rsvp: Rsvp,
};
