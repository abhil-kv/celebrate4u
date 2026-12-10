'use client';

/**
 * Shared scene parts. Every part is a pure function of (seed, props), so server and client
 * markup always match (§1 "arrangement seeded per template and per section"). Looping parts
 * render only at `full`; each has a static fallback (a gradient or an SVG) that stays at
 * `low` and `off` (§6 "Fallbacks"). Counts halve on mobile (§H).
 */

import React, { useId, useState } from 'react';
import { enableGyro, gyroSupported } from './pointer';
import { Layer, useScene } from './Scene';

// ---------------------------------------------------------------------------------------------
// Seeded random
// ---------------------------------------------------------------------------------------------

export function seeded(seed: string): () => number {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pc = (n: number) => `${Math.round(n * 100) / 100}%`;

// ---------------------------------------------------------------------------------------------
// Particles: motes, embers, petals, leaves, stars, bokeh, threads
// ---------------------------------------------------------------------------------------------

export type ParticleKind =
  'mote' | 'ember' | 'petal' | 'leaf' | 'star' | 'bokeh' | 'thread';

export interface ParticlesProps {
  kind: ParticleKind;
  count: number;
  /** Depth layers: far layers are smaller, slower and blurred (depth of field). */
  depths?: number;
  color?: string;
  colors?: string[];
  /** Blur far / near layers (px). */
  dof?: number;
  /** Keep particles inside this vertical band, in %. */
  band?: [number, number];
  seed?: string;
  size?: number;
  /** Cluster some particles around these y positions, in % (e.g. headings). */
  clump?: number[];
  /** Effect id to read the enabled state from (default "particles"). */
  fxId?: string;
}

export function Particles({
  kind,
  count,
  depths = 3,
  color = 'var(--t-primary)',
  colors,
  dof = 0,
  band = [0, 100],
  seed = 'p',
  size = 1,
  clump,
  fxId = 'particles',
}: ParticlesProps) {
  const { fx, level, mobile, section } = useScene();
  if (level !== 'full' || !fx.on(fxId)) return null;
  const rnd = seeded(`${section.id}:${seed}`);
  const n = Math.round(count * (mobile ? 0.5 : 1));
  const items = Array.from({ length: n }, (_, i) => {
    const d = i % depths;
    const near = depths > 1 ? d / (depths - 1) : 0.5;
    const clumped = clump && clump.length && rnd() < 0.45;
    const y = clumped
      ? clump![Math.floor(rnd() * clump!.length)] + (rnd() - 0.5) * 8
      : band[0] + rnd() * (band[1] - band[0]);
    return {
      i,
      d,
      near,
      x: rnd() * 100,
      y,
      s:
        (kind === 'bokeh' ? 14 : kind === 'petal' || kind === 'leaf' ? 11 : 3.2) *
        size *
        (0.5 + near * 1.1),
      dur: (kind === 'star' ? 3 + rnd() * 4 : 9 + rnd() * 9) * (1.6 - near * 0.8),
      delay: -rnd() * 14,
      dx: (rnd() - 0.5) * 70,
      rot: 120 + rnd() * 240,
      o: 0.35 + near * 0.55,
      c: colors ? colors[Math.floor(rnd() * colors.length)] : color,
    };
  });
  const anim = (p: (typeof items)[number]) =>
    kind === 'star'
      ? `lc-twinkle ${p.dur}s ease-in-out ${p.delay}s infinite`
      : kind === 'petal' || kind === 'leaf'
        ? `lc-fall ${p.dur * 1.4}s linear ${p.delay}s infinite`
        : `lc-float ${p.dur}s ease-in-out ${p.delay}s infinite`;
  return (
    <div className="lc-layer" data-lc-live-layer>
      {items.map((p) => (
        <span
          key={p.i}
          className="lc-abs"
          style={
            {
              left: pc(p.x),
              top: pc(p.y),
              width: p.s,
              height:
                kind === 'thread'
                  ? p.s * 0.28
                  : kind === 'petal'
                    ? p.s * 0.65
                    : kind === 'leaf'
                      ? p.s * 0.5
                      : p.s,
              borderRadius:
                kind === 'petal'
                  ? '60% 40% 60% 40%'
                  : kind === 'leaf'
                    ? '100% 0 100% 0'
                    : kind === 'thread'
                      ? 2
                      : '50%',
              background:
                kind === 'bokeh'
                  ? `radial-gradient(circle, ${p.c}, transparent 70%)`
                  : kind === 'ember'
                    ? `radial-gradient(circle, #fff7d6, ${p.c} 55%, transparent)`
                    : kind === 'star'
                      ? `radial-gradient(circle, #fff, ${p.c} 60%, transparent)`
                      : p.c,
              boxShadow:
                kind === 'ember' || kind === 'mote'
                  ? `0 0 ${p.s * 2.6}px ${p.c}`
                  : undefined,
              filter:
                dof && (p.near < 0.2 || p.near > 0.9)
                  ? `blur(${dof * (p.near < 0.2 ? 1 : 1.4)}px)`
                  : undefined,
              transform: kind === 'thread' ? `rotate(${(p.i * 47) % 180}deg)` : undefined,
              animation: anim(p),
              '--dx': `${p.dx}px`,
              '--dy': `${-60 - p.near * 140}px`,
              '--rot': `${p.rot}deg`,
              '--o': p.o,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------------------------
// Light: beams / god-rays, glow, shooting star, fog
// ---------------------------------------------------------------------------------------------

/** Pulsing vertical (or angled) light beams. Static fallback: the same gradient, no pulse. */
export function Beams({
  count = 3,
  color = 'rgba(255,230,160,.5)',
  opacity = 0.3,
  angle = -12,
  seed = 'b',
  pulse = true,
  from = 'top',
  fxId = 'beams',
}: {
  count?: number;
  color?: string;
  opacity?: number;
  angle?: number;
  seed?: string;
  pulse?: boolean;
  from?: 'top' | 'bottom';
  fxId?: string;
}) {
  const { fx, level, section } = useScene();
  if (level === 'off' || !fx.on(fxId)) return null;
  const rnd = seeded(`${section.id}:${seed}`);
  const full = level === 'full';
  return (
    <div className="lc-layer">
      {Array.from({ length: count }, (_, i) => {
        const w = 8 + rnd() * 12;
        return (
          <span
            key={i}
            className="lc-abs"
            style={
              {
                left: pc(8 + (84 / Math.max(1, count)) * i + rnd() * 8),
                [from === 'top' ? 'top' : 'bottom']: '-6%',
                width: pc(w),
                height: '112%',
                background: `linear-gradient(${from === 'top' ? '180deg' : '0deg'}, ${color}, transparent 78%)`,
                opacity,
                transform: `skewX(${angle}deg)`,
                transformOrigin: from === 'top' ? 'top' : 'bottom',
                animation:
                  full && pulse
                    ? `lc-beam ${5 + rnd() * 5}s ease-in-out ${-rnd() * 6}s infinite`
                    : undefined,
                '--lo': opacity * 0.5,
                '--hi': opacity * 1.2,
              } as React.CSSProperties
            }
          />
        );
      })}
    </div>
  );
}

/** Radial glow or god-ray fan behind a focal point. */
export function Glow({
  x = 50,
  y = 50,
  size = 60,
  color = 'rgba(255,176,0,.35)',
  rays = 0,
  pulse = true,
  slow = 8,
}: {
  x?: number;
  y?: number;
  size?: number;
  color?: string;
  /** Number of radial god-rays drawn as a conic gradient (0 = soft glow only). */
  rays?: number;
  pulse?: boolean;
  slow?: number;
}) {
  const { level, fx } = useScene();
  if (level === 'off') return null;
  const full = level === 'full';
  const step = rays ? 360 / rays : 0;
  const conic = rays
    ? `repeating-conic-gradient(from 0deg, ${color} 0deg ${step * 0.18}deg, transparent ${step * 0.18}deg ${step}deg)`
    : '';
  return (
    <div
      className="lc-abs"
      style={
        {
          left: pc(x - size / 2),
          top: pc(y - size / 2),
          width: pc(size),
          aspectRatio: '1',
          borderRadius: '50%',
          background: `${rays ? `${conic}, ` : ''}radial-gradient(circle, ${color}, transparent 68%)`,
          WebkitMaskImage: rays
            ? 'radial-gradient(circle, #000 20%, transparent 70%)'
            : undefined,
          maskImage: rays
            ? 'radial-gradient(circle, #000 20%, transparent 70%)'
            : undefined,
          animation:
            full && pulse && fx.on('glow')
              ? `lc-pulse ${slow}s ease-in-out infinite`
              : undefined,
          '--lo': 0.55,
          '--hi': 1,
        } as React.CSSProperties
      }
    />
  );
}

/** Shooting star with a parallax streak (full only). */
export function ShootingStar({
  every = 9,
  seed = 's',
  color = '#fff',
}: {
  every?: number;
  seed?: string;
  color?: string;
}) {
  const { level, fx, section } = useScene();
  if (level !== 'full' || !fx.on('shooting')) return null;
  const rnd = seeded(`${section.id}:${seed}`);
  return (
    <div className="lc-layer">
      <span
        className="lc-abs"
        style={
          {
            left: pc(10 + rnd() * 40),
            top: pc(6 + rnd() * 22),
            width: 120,
            height: 2,
            background: `linear-gradient(90deg, transparent, ${color})`,
            borderRadius: 2,
            animation: `lc-shoot ${every}s linear ${-rnd() * every}s infinite`,
            '--len': '420px',
            '--ang': '32deg',
          } as React.CSSProperties
        }
      />
    </div>
  );
}

/** Horizon / fog fade for depth cueing. */
export function Fog({
  at = 'bottom',
  color = 'var(--t-bg)',
  size = 38,
  opacity = 0.9,
}: {
  at?: 'top' | 'bottom';
  color?: string;
  size?: number;
  opacity?: number;
}) {
  const { level } = useScene();
  if (level === 'off') return null;
  return (
    <div
      className="lc-abs"
      style={{
        left: 0,
        right: 0,
        [at]: 0,
        height: pc(size),
        background: `linear-gradient(${at === 'bottom' ? '0deg' : '180deg'}, ${color}, transparent)`,
        opacity,
      }}
    />
  );
}

// ---------------------------------------------------------------------------------------------
// Hanging objects: garlands, drapes, lanterns, ribbons
// ---------------------------------------------------------------------------------------------

/** Anything hung from a top anchor that sways like a pendulum (SwayGroup in the README). */
export function Sway({
  x,
  y = 0,
  period = 3.4,
  amp = 8,
  delay = 0,
  children,
  style,
  pendulum = false,
}: {
  x: number;
  y?: number;
  period?: number;
  amp?: number;
  delay?: number;
  pendulum?: boolean;
  children?: React.ReactNode;
  style?: React.CSSProperties;
}) {
  const { level } = useScene();
  return (
    <div
      className="lc-abs"
      style={
        {
          left: pc(x),
          top: pc(y),
          transformOrigin: '50% 0',
          animation:
            level === 'full'
              ? `${pendulum ? 'lc-pend' : 'lc-sway'} ${period}s ease-in-out ${delay}s infinite`
              : undefined,
          '--amp': `${amp}deg`,
          ...style,
        } as React.CSSProperties
      }
    >
      {children}
    </div>
  );
}

/** Lantern drawn in SVG with a flickering glow and a drop shadow on the surface behind it. */
export function Lantern({
  size = 54,
  color = '#ffb86b',
  body = '#2a1a0a',
  cord = 80,
  shadow = true,
}: {
  size?: number;
  color?: string;
  body?: string;
  cord?: number;
  shadow?: boolean;
}) {
  const { level } = useScene();
  const full = level === 'full';
  return (
    <div style={{ position: 'relative', width: size, marginLeft: -size / 2 }}>
      <span
        style={{
          position: 'absolute',
          left: '50%',
          top: 0,
          width: 1,
          height: cord,
          background: 'var(--t-secondary)',
          opacity: 0.7,
        }}
      />
      <div style={{ position: 'relative', top: cord }}>
        {shadow && (
          <span
            style={{
              position: 'absolute',
              left: '-10%',
              top: '88%',
              width: '120%',
              height: size * 0.3,
              borderRadius: '50%',
              background: 'radial-gradient(closest-side, rgba(0,0,0,.4), transparent)',
              animation: full ? 'lc-shadowsway 3.2s ease-in-out infinite' : undefined,
            }}
          />
        )}
        <span
          style={{
            position: 'absolute',
            inset: '-30%',
            borderRadius: '50%',
            background: `radial-gradient(circle, ${color}88, transparent 65%)`,
            animation: full ? 'lc-flicker 2.6s ease-in-out infinite' : undefined,
          }}
        />
        <svg
          viewBox="0 0 40 60"
          width={size}
          height={size * 1.5}
          style={{ position: 'relative', display: 'block' }}
        >
          <path d="M14 2 h12 l2 6 h-16z" fill={body} />
          <path
            d="M12 8 h16 q6 12 0 36 h-16 q-6 -24 0 -36z"
            fill={color}
            fillOpacity=".92"
            stroke={body}
            strokeWidth="1.4"
          />
          <path
            d="M20 8 v36 M14 12 q6 14 0 30 M26 12 q-6 14 0 30"
            stroke={body}
            strokeWidth=".8"
            fill="none"
            opacity=".6"
          />
          <path d="M14 44 h12 l-2 8 h-8z" fill={body} />
        </svg>
      </div>
    </div>
  );
}

/** Diya: a small clay lamp with a flickering flame and a warm glow plus contact shadow. */
export function Diya({
  size = 34,
  color = '#ffb347',
}: {
  size?: number;
  color?: string;
}) {
  const { level } = useScene();
  const full = level === 'full';
  return (
    <div style={{ position: 'relative', width: size, height: size * 0.9 }}>
      <span
        style={{
          position: 'absolute',
          inset: '-70% -70% 20% -70%',
          borderRadius: '50%',
          background: `radial-gradient(circle, ${color}66, transparent 62%)`,
          animation: full ? 'lc-flicker 2.4s ease-in-out infinite' : undefined,
        }}
      />
      <span
        style={{
          position: 'absolute',
          left: '15%',
          bottom: '-12%',
          width: '70%',
          height: '16%',
          borderRadius: '50%',
          background: 'radial-gradient(closest-side, rgba(0,0,0,.45), transparent)',
        }}
      />
      <svg
        viewBox="0 0 40 36"
        width={size}
        height={size * 0.9}
        style={{ position: 'relative', display: 'block' }}
      >
        <path
          d="M20 2 q5 7 0 13 q-5 -6 0 -13z"
          fill="#fff3c4"
          stroke={color}
          strokeWidth="1"
          style={{
            transformOrigin: '20px 15px',
            animation: full ? 'lc-flicker 1.9s ease-in-out infinite' : undefined,
          }}
        />
        <path
          d="M3 17 h34 q-2 14 -17 14 q-15 0 -17 -14z"
          fill="#b5651d"
          stroke="var(--t-secondary)"
          strokeWidth="1.2"
        />
      </svg>
    </div>
  );
}

/** Drape / silk ribbon with a gentle cloth wave. */
export function Drape({
  x,
  w,
  h,
  color = 'var(--t-primary)',
  side = 'left',
  period = 6,
  opacity = 0.85,
}: {
  x?: number;
  w: number;
  h: number;
  color?: string;
  side?: 'left' | 'right' | 'top';
  period?: number;
  opacity?: number;
}) {
  const { level } = useScene();
  const full = level === 'full';
  const pos: React.CSSProperties =
    side === 'top'
      ? { left: 0, right: 0, top: 0, height: pc(h) }
      : { [side]: 0, top: 0, width: pc(w), height: pc(h) };
  return (
    <div
      className="lc-abs"
      style={{
        ...pos,
        left: x !== undefined ? pc(x) : pos.left,
        background: `repeating-linear-gradient(90deg, ${color}, rgba(0,0,0,.35) 4%, ${color} 9%)`,
        opacity,
        transformOrigin: 'top',
        clipPath:
          side === 'top'
            ? 'polygon(0 0,100% 0,100% 70%,92% 90%,76% 74%,60% 100%,44% 78%,28% 96%,12% 76%,0 92%)'
            : undefined,
        borderRadius: side === 'top' ? undefined : '0 0 40% 40% / 0 0 6% 6%',
        animation: full ? `lc-wave ${period}s ease-in-out infinite` : undefined,
        boxShadow: '0 12px 24px rgba(0,0,0,.35)',
      }}
    />
  );
}

// ---------------------------------------------------------------------------------------------
// Draw-on SVG art (draw once, then still): lattice, flower of life, constellation, stitches
// ---------------------------------------------------------------------------------------------

/** Wraps SVG paths so they draw on once (`low` and `full`) or scrub with scroll. Off = complete. */
export function DrawOn({
  viewBox,
  children,
  duration = 2.4,
  delay = 0.2,
  scrub = false,
  style,
}: {
  viewBox: string;
  children: React.ReactNode;
  duration?: number;
  delay?: number;
  /** Scroll-scrubbed progress using --lc-d. */
  scrub?: boolean;
  style?: React.CSSProperties;
}) {
  const { level } = useScene();
  const animate = level !== 'off' && !scrub;
  const scrubbed = level === 'full' && scrub;
  return (
    <svg
      viewBox={viewBox}
      preserveAspectRatio="xMidYMid meet"
      className="lc-abs"
      style={{ inset: 0, width: '100%', height: '100%', ...style }}
      aria-hidden="true"
    >
      <style>{`
        .lc-do path,.lc-do circle,.lc-do line,.lc-do polygon,.lc-do polyline{stroke-dasharray:1;stroke-dashoffset:${animate ? 1 : scrubbed ? 'calc(1 - var(--lc-d,0))' : 0};${animate ? `animation:lc-drawin ${duration}s ease-out ${delay}s forwards;` : ''}}
      `}</style>
      <g className="lc-do">{children}</g>
    </svg>
  );
}

/** Fine-line flower-of-life geometry: abstract, no figures. `layers` slow parallax planes. */
export function FlowerOfLife({
  color = 'var(--t-primary)',
  opacity = 0.22,
  rings = 2,
  r = 36,
  cx = 200,
  cy = 120,
  strokeWidth = 0.7,
}: {
  color?: string;
  opacity?: number;
  rings?: number;
  r?: number;
  cx?: number;
  cy?: number;
  strokeWidth?: number;
}) {
  const pts: [number, number][] = [[0, 0]];
  for (let ring = 1; ring <= rings; ring++) {
    for (let k = 0; k < 6 * ring; k++) {
      const side = Math.floor(k / ring);
      const idx = k % ring;
      const a0 = (Math.PI / 3) * side;
      const a1 = (Math.PI / 3) * (side + 1);
      const sx = Math.cos(a0) * ring * r;
      const sy = Math.sin(a0) * ring * r;
      const ex = Math.cos(a1) * ring * r;
      const ey = Math.sin(a1) * ring * r;
      pts.push([sx + ((ex - sx) * idx) / ring, sy + ((ey - sy) * idx) / ring]);
    }
  }
  return (
    <>
      {pts.map(([px, py], i) => (
        <circle
          key={i}
          cx={cx + px}
          cy={cy + py}
          r={r}
          pathLength={1}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          opacity={opacity}
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </>
  );
}

/** Eight-point geometric star lattice tile (Islamic geometry): abstract, no figures. */
export function LatticeTile({
  size = 60,
  color = 'var(--t-primary)',
  opacity = 0.18,
  width = 0.8,
}: {
  size?: number;
  color?: string;
  opacity?: number;
  width?: number;
}) {
  const id = `lt${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const s = size;
  const h = s / 2;
  const q = s * 0.146;
  return (
    <svg
      width="100%"
      height="100%"
      aria-hidden="true"
      style={{ position: 'absolute', inset: 0 }}
    >
      <defs>
        <pattern id={id} width={s} height={s} patternUnits="userSpaceOnUse">
          <g fill="none" stroke={color} strokeWidth={width} opacity={opacity}>
            <path
              d={`M${h} 0 L${s - q} ${q} L${s} ${h} L${s - q} ${s - q} L${h} ${s} L${q} ${s - q} L0 ${h} L${q} ${q}Z`}
            />
            <path d={`M${q} ${q} L${s - q} ${q} L${s - q} ${s - q} L${q} ${s - q}Z`} />
            <path d={`M${h} ${q} L${s - q} ${h} L${h} ${s - q} L${q} ${h}Z`} />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

// ---------------------------------------------------------------------------------------------
// One-time intros: curtain, envelope, wax seal, door
// ---------------------------------------------------------------------------------------------

function useIntro(): { run: boolean; key: string } {
  const { level, fx, section } = useScene();
  return { run: level === 'full' && fx.on('intro'), key: section.id };
}

/** Two curtain halves slide apart over the hero; gone for good after the animation. */
export function CurtainIntro({
  color = 'var(--t-primary)',
  trim = 'var(--t-secondary)',
}: {
  color?: string;
  trim?: string;
}) {
  const { run } = useIntro();
  if (!run) return null;
  const half = (side: 'left' | 'right'): React.CSSProperties => ({
    position: 'absolute',
    top: 0,
    bottom: 0,
    [side]: 0,
    width: '50.5%',
    background: `repeating-linear-gradient(90deg, ${color}, rgba(0,0,0,.4) 6%, ${color} 12%)`,
    borderRight: side === 'left' ? `3px solid ${trim}` : undefined,
    borderLeft: side === 'right' ? `3px solid ${trim}` : undefined,
    transformOrigin: side === 'left' ? 'left' : 'right',
    animation: 'lc-curtain-l 2.6s cubic-bezier(.7,0,.2,1) .4s forwards',
  });
  return (
    <div
      className="lc-abs"
      style={{ inset: 0, zIndex: 30, animation: 'lc-intro-out 3.4s linear forwards' }}
    >
      <span style={half('left')} />
      <span style={half('right')} />
    </div>
  );
}

/** Envelope flap opens and the card slides out in 3D, then the wax seal breaks. */
export function EnvelopeIntro({
  seal = 'var(--t-secondary)',
  paper = 'var(--t-surface)',
}: {
  seal?: string;
  paper?: string;
}) {
  const { run } = useIntro();
  if (!run) return null;
  return (
    <div
      className="lc-abs"
      style={{
        inset: 0,
        zIndex: 30,
        display: 'grid',
        placeItems: 'center',
        background: 'var(--t-bg)',
        animation: 'lc-intro-out 3.6s linear forwards',
        perspective: 900,
      }}
    >
      <div
        style={{
          position: 'relative',
          width: '46%',
          aspectRatio: '1.5',
          transformStyle: 'preserve-3d',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: paper,
            borderRadius: 6,
            boxShadow: '0 20px 40px rgba(0,0,0,.25)',
            animation: 'lc-cardout 3s ease-in-out forwards',
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `linear-gradient(135deg, ${paper}, rgba(0,0,0,.08))`,
            borderRadius: 6,
            clipPath: 'polygon(0 30%, 50% 62%, 100% 30%, 100% 100%, 0 100%)',
            filter: 'drop-shadow(0 -2px 4px rgba(0,0,0,.2))',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 0,
            height: '62%',
            background: `linear-gradient(180deg, rgba(0,0,0,.1), ${paper})`,
            clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
            transformOrigin: 'top',
            animation: 'lc-flap 3s ease-in-out forwards',
          }}
        />
        <span
          style={{
            position: 'absolute',
            left: '50%',
            top: '52%',
            width: '14%',
            aspectRatio: '1',
            marginLeft: '-7%',
            borderRadius: '50%',
            background: `radial-gradient(circle at 35% 30%, #fff8, ${seal} 45%, #0006)`,
            boxShadow: '0 3px 8px rgba(0,0,0,.4)',
            animation: 'lc-seal 3s ease-in-out forwards',
          }}
        />
      </div>
    </div>
  );
}

/** Wax seal that breaks as the hero enters. */
export function WaxSeal({
  x = 50,
  y = 50,
  size = 9,
  color = 'var(--t-secondary)',
}: {
  x?: number;
  y?: number;
  size?: number;
  color?: string;
}) {
  const { run } = useIntro();
  if (!run) return null;
  return (
    <span
      className="lc-abs"
      style={{
        left: pc(x - size / 2),
        top: pc(y - size / 2),
        width: pc(size),
        aspectRatio: '1',
        borderRadius: '50%',
        zIndex: 31,
        background: `radial-gradient(circle at 35% 30%, #fff8, ${color} 45%, #0006)`,
        boxShadow: '0 3px 10px rgba(0,0,0,.4)',
        animation: 'lc-seal 2.4s ease-in-out forwards',
      }}
    />
  );
}

/** Two door leaves swing open into the next space (door-open transition). */
export function DoorOpen({
  color = 'var(--t-surface)',
  trim = 'var(--t-primary)',
}: {
  color?: string;
  trim?: string;
}) {
  const { level, fx } = useScene();
  if (level !== 'full' || !fx.on('door')) return null;
  const leaf = (side: 'left' | 'right'): React.CSSProperties => ({
    position: 'absolute',
    top: 0,
    bottom: 0,
    [side]: 0,
    width: '50%',
    background: `linear-gradient(${side === 'left' ? '90deg' : '270deg'}, ${color}, rgba(0,0,0,.35))`,
    borderRight: side === 'left' ? `2px solid ${trim}` : undefined,
    borderLeft: side === 'right' ? `2px solid ${trim}` : undefined,
    transformOrigin: side === 'left' ? 'left center' : 'right center',
    transform: `rotateY(calc(clamp(0, (var(--lc-d, 0) - .15) * 1.8, 1) * ${side === 'left' ? '-' : ''}92deg))`,
  });
  return (
    <div
      className="lc-abs"
      style={{
        inset: 0,
        zIndex: 6,
        perspective: 1000,
        opacity: 'calc(1 - clamp(0, (var(--lc-d, 0) - .45) * 2, 1))' as unknown as number,
      }}
    >
      <span style={leaf('left')} />
      <span style={leaf('right')} />
    </div>
  );
}

/** Metallic foil shimmer sweeping along a border (full only; the static border stays underneath). */
export function Foil({
  inset = '3%',
  radius = 0,
  width = 2,
  color = 'rgba(255,244,200,.95)',
}: {
  inset?: string;
  radius?: number | string;
  width?: number;
  color?: string;
}) {
  const { level, fx } = useScene();
  if (level !== 'full' || !fx.on('foil')) return null;
  return (
    <div className="lc-foil" style={{ inset, borderWidth: width, borderRadius: radius }}>
      <i
        style={{
          background: `linear-gradient(105deg, transparent, ${color}, transparent)`,
        }}
      />
    </div>
  );
}

// ---------------------------------------------------------------------------------------------
// Perspective grid floor (hero only) and travelling light pulse
// ---------------------------------------------------------------------------------------------

/** Perspective grid floor sliding toward the viewer. Static fallback: the same grid, no slide. */
export function GridFloor({
  color = 'var(--t-primary)',
  opacity = 0.28,
  height = 38,
  cell = 48,
}: {
  color?: string;
  opacity?: number;
  height?: number;
  cell?: number;
}) {
  const { level, fx } = useScene();
  if (level === 'off' || !fx.on('floor')) return null;
  const full = level === 'full';
  return (
    <div
      className="lc-abs"
      style={{
        left: '-20%',
        right: '-20%',
        bottom: 0,
        height: pc(height),
        perspective: 420,
        overflow: 'hidden',
        maskImage: 'linear-gradient(0deg, #000, transparent)',
        WebkitMaskImage: 'linear-gradient(0deg, #000, transparent)',
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: '260%',
          transform: 'rotateX(62deg)',
          transformOrigin: 'bottom',
          overflow: 'hidden',
        }}
      >
        <div
          style={
            {
              position: 'absolute',
              inset: `-${cell}px 0 0 0`,
              backgroundImage: `linear-gradient(${color} 1px, transparent 1px), linear-gradient(90deg, ${color} 1px, transparent 1px)`,
              backgroundSize: `${cell}px ${cell}px`,
              opacity,
              animation: full ? 'lc-floor 2.4s linear infinite' : undefined,
              '--cell': `${cell}px`,
            } as React.CSSProperties
          }
        />
      </div>
    </div>
  );
}

/** A small light pulse that travels down a line (timeline rail). */
export function TravelPulse({
  x,
  y,
  run,
  color = 'var(--t-primary)',
}: {
  x: number;
  y: number;
  run: number;
  color?: string;
}) {
  const { level, fx } = useScene();
  if (level !== 'full' || !fx.on('pulse')) return null;
  return (
    <span
      className="lc-abs"
      style={
        {
          left: pc(x),
          top: pc(y),
          width: 7,
          height: 7,
          marginLeft: -3,
          borderRadius: '50%',
          background: color,
          boxShadow: `0 0 14px 4px ${color}`,
          animation: 'lc-ptravel 4.2s ease-in-out infinite',
          '--run': `calc(var(--lc-h, 600px) * ${run / 100})`,
        } as React.CSSProperties
      }
    />
  );
}

// ---------------------------------------------------------------------------------------------
// Gyroscope opt-in button ("Enable motion")
// ---------------------------------------------------------------------------------------------

/** Shown only at full on touch devices that support orientation; never prompts on load. */
export function EnableMotion({ x = 50, y = 96 }: { x?: number; y?: number }) {
  const { level, fx } = useScene();
  const [on, setOn] = useState(false);
  if (level !== 'full' || !fx.on('gyro') || !gyroSupported() || on) return null;
  if (
    typeof window !== 'undefined' &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches
  )
    return null;
  return (
    <button
      type="button"
      onClick={async () => setOn(await enableGyro())}
      style={{
        position: 'absolute',
        left: pc(x),
        top: pc(y),
        transform: 'translate(-50%, -50%)',
        pointerEvents: 'auto',
        fontSize: 11,
        padding: '6px 12px',
        borderRadius: 999,
        border: '1px solid var(--t-secondary)',
        background: 'rgba(0,0,0,.45)',
        color: '#fff',
        letterSpacing: '.04em',
        zIndex: 50,
      }}
    >
      Enable motion
    </button>
  );
}

// Re-exported for template decor files.
export { Layer };
