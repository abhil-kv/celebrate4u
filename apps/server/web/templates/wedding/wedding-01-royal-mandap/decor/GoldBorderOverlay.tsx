/**
 * GoldBorderOverlay — wedding-01 "Royal Mandap" hero frame.
 *
 * A thin gold rectangle inset 3% from the section edge with an ornate corner at each corner.
 * The corner strokes "draw in" on load (CSS stroke-dashoffset). The animation is pure CSS so it
 * is identical on the server and the client, and is switched off by `prefers-reduced-motion`.
 * Colour comes from the theme (`--t-secondary`), so palette changes recolour the frame.
 */

import React from 'react';

const CSS = `
.w01-draw{stroke-dasharray:1;stroke-dashoffset:1;animation:w01Draw 1.6s ease-out .2s forwards}
.w01-draw-2{animation-delay:.7s}
@keyframes w01Draw{to{stroke-dashoffset:0}}
@media (prefers-reduced-motion:reduce){.w01-draw{animation:none;stroke-dashoffset:0}}
`;

const stroke: React.CSSProperties = {
  stroke: 'var(--t-secondary)',
  fill: 'none',
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
};

function Corner({ transform, pos }: { transform?: string; pos: React.CSSProperties }) {
  return (
    <div
      style={{
        position: 'absolute',
        width: 'clamp(44px, 13%, 130px)',
        aspectRatio: '1',
        transform,
        zIndex: 4,
        pointerEvents: 'none',
        ...pos,
      }}
    >
      <svg viewBox="0 0 60 60" width="100%" height="100%" aria-hidden="true">
        {/* outer rail */}
        <path
          className="w01-draw"
          pathLength={1}
          d="M0.8 46 V8 Q0.8 0.8 8 0.8 H46"
          style={{ ...stroke, strokeWidth: 1.6 }}
        />
        {/* inner rail */}
        <path
          className="w01-draw w01-draw-2"
          pathLength={1}
          d="M7 34 V13 Q7 7 13 7 H34"
          style={{ ...stroke, strokeWidth: 1 }}
        />
        {/* corner flourish */}
        <path
          className="w01-draw w01-draw-2"
          pathLength={1}
          d="M13 13 Q20 14 22 22 Q14 20 13 13Z"
          style={{ ...stroke, strokeWidth: 1 }}
        />
        <path
          d="M0.8 0.8 L5 0.8 L0.8 5Z"
          style={{ fill: 'var(--t-secondary)', stroke: 'none' }}
        />
        <circle cx="30" cy="0.8" r="1.6" style={{ fill: 'var(--t-secondary)' }} />
        <circle cx="0.8" cy="30" r="1.6" style={{ fill: 'var(--t-secondary)' }} />
      </svg>
    </div>
  );
}

export function GoldBorderOverlay() {
  return (
    <>
      <style>{CSS}</style>
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: '3%',
          border: '1px solid color-mix(in srgb, var(--t-secondary) 40%, transparent)',
          pointerEvents: 'none',
          zIndex: 3,
        }}
      />
      <Corner pos={{ top: '3%', left: '3%' }} />
      <Corner pos={{ top: '3%', right: '3%' }} transform="scaleX(-1)" />
      <Corner pos={{ bottom: '3%', left: '3%' }} transform="scaleY(-1)" />
      <Corner pos={{ bottom: '3%', right: '3%' }} transform="scale(-1,-1)" />
    </>
  );
}
