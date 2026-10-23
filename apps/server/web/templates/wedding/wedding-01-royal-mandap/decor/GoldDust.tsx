/**
 * GoldDust — wedding-01 hero signature: slowly drifting gold particles.
 * Positions come from a seeded generator (not Math.random) so server and client markup match.
 * Hidden entirely under `prefers-reduced-motion`; purely decorative.
 */

import React from 'react';

const COUNT = 26;

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

const particles = (() => {
  const rnd = seeded(20260214);
  return Array.from({ length: COUNT }, () => ({
    left: (rnd() * 100).toFixed(2),
    top: (8 + rnd() * 84).toFixed(2),
    size: (2 + rnd() * 3.2).toFixed(1),
    dur: (10 + rnd() * 9).toFixed(1),
    delay: (-rnd() * 14).toFixed(1),
    drift: Math.round(70 + rnd() * 90),
  }));
})();

const CSS = `
@keyframes w01Dust{0%{transform:translateY(0);opacity:0}25%{opacity:.85}100%{transform:translateY(var(--w01-drift));opacity:0}}
@media (prefers-reduced-motion:reduce){.w01-dust{display:none}}
`;

export function GoldDust() {
  return (
    <>
      <style>{CSS}</style>
      <div
        aria-hidden="true"
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 1 }}
      >
        {particles.map((p, i) => (
          <span
            key={i}
            className="w01-dust"
            style={
              {
                position: 'absolute',
                left: `${p.left}%`,
                top: `${p.top}%`,
                width: `${p.size}px`,
                height: `${p.size}px`,
                borderRadius: '50%',
                background: 'var(--t-secondary)',
                boxShadow: '0 0 6px var(--t-secondary)',
                opacity: 0,
                '--w01-drift': `-${p.drift}px`,
                animation: `w01Dust ${p.dur}s linear ${p.delay}s infinite`,
              } as React.CSSProperties
            }
          />
        ))}
      </div>
    </>
  );
}
