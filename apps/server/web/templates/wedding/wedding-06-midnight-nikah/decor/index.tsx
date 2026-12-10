'use client';

/**
 * wedding-06 Midnight Nikah, 3D scene (wedding-3d-animation.md §4). Muslim, cinematic night.
 *
 *  - 4-layer skyline parallax (domes and minarets), with the moon halo drifting on its own layer.
 *  - Fog and horizon fade for atmospheric depth.
 *  - Lanterns on 3D pendulum swings with warm glow and a drop shadow on the surface behind them.
 *  - Starfield on 3 depth layers with depth-of-field, plus a shooting star.
 *  - Glowing calligraphy stroke that draws and lifts off the surface behind the Latin name reveal.
 *  - Moonlight god-rays.
 *  - Lantern-node timeline for the Nikah events: each node pops forward in depth and lights up.
 *  - Pointed-arch (window) frames around arch photos, with glare.
 *  - Gyro tilt on mobile through an opt-in "Enable motion" tap.
 *
 * Not allowed (§4): tilting or orbiting the crescent, and effects on the Bismillah or dua. The
 * moon icon, Bismillah and name-reveal message are sacred slots and the dua section is calm, so
 * the engine never transforms them (motionPresets.ts, sacred.tsx). The moon halo is a separate
 * layer behind the crescent; the crescent itself never moves. Arabic-script text is detected by
 * the shared guard and kept flat.
 */

import React from 'react';
import type { ComponentType } from 'react';
import type { Section } from '@lets-celebrate/shared';
import { resolveLayout } from '@/components/template/SectionRenderer';
import type { DecorOverlayProps } from '@/components/template/SectionRenderer';
import {
  Baseline,
  Beams,
  ContactAll,
  DrawOn,
  EnableMotion,
  Follow,
  Fog,
  GlareAll,
  Glow,
  Lantern,
  Layer,
  Particles,
  ShootingStar,
  Sway,
  cardsBySlot,
  seeded,
  useScene,
} from '../../../_shared/motion';
import type { CardDef } from '../../../_shared/motion';
import { TemplateScene } from '../../../_shared/TemplateScene';

const ID = 'wedding-06';
const COLORS = ['var(--t-primary)', 'var(--t-secondary)', 'var(--t-accent)'];

/** One silhouette strip: domes, minarets and flat roofs along a baseline. */
function skylinePath(seed: string, w: number, h: number, scale: number): string {
  const rnd = seeded(seed);
  let x = 0;
  let d = `M0 ${h}`;
  while (x < w) {
    const bw = (22 + rnd() * 34) * scale;
    const bh = (h * 0.28 + rnd() * h * 0.3) * (0.7 + scale * 0.3);
    const y = h - bh;
    const kind = rnd();
    if (kind < 0.34) {
      // dome with a finial
      const r = bw / 2;
      d += ` L${x} ${y + r * 0.4} Q${x} ${y - r * 0.5} ${x + r} ${y - r * 0.7} Q${x + bw} ${y - r * 0.5} ${x + bw} ${y + r * 0.4}`;
      d += ` M${x + r} ${y - r * 0.7} L${x + r} ${y - r * 1.2} M${x + bw} ${y + r * 0.4}`;
    } else if (kind < 0.62) {
      // minaret: thin tower with a pointed cap
      const tw = bw * 0.28;
      const cx = x + bw / 2;
      const th = bh * 1.45;
      d += ` L${x} ${y} L${cx - tw / 2} ${y} L${cx - tw / 2} ${h - th} L${cx} ${h - th - tw * 1.6} L${cx + tw / 2} ${h - th} L${cx + tw / 2} ${y} L${x + bw} ${y}`;
    } else {
      d += ` L${x} ${y} L${x + bw} ${y}`;
    }
    x += bw;
  }
  return `${d} L${w} ${h} Z`;
}

/** Four skyline layers: the far ones are pale and slow, the near ones are dark and shift more. */
function Skyline() {
  const { level, fx, mobile } = useScene();
  if (level === 'off' || !fx.on('skyline')) return null;
  const layers = [
    { depth: 0.08, o: 0.22, c: 'var(--t-secondary)', scale: 0.7, h: 20 },
    { depth: 0.2, o: 0.34, c: 'var(--t-secondary)', scale: 0.9, h: 24 },
    { depth: 0.38, o: 0.62, c: 'var(--t-surface)', scale: 1.1, h: 28 },
    { depth: 0.6, o: 0.95, c: 'var(--t-bg)', scale: 1.35, h: 32 },
  ];
  return (
    <>
      {layers.map((l, i) => (
        <Layer key={i} depth={l.depth} drift={0.5} style={{ inset: '0 -4%' }}>
          <svg
            className="lc-abs"
            viewBox={`0 0 ${mobile ? 400 : 1000} ${l.h * 2}`}
            preserveAspectRatio="none"
            style={{
              left: 0,
              right: 0,
              bottom: 0,
              width: '100%',
              height: `${l.h * (mobile ? 0.9 : 0.8)}%`,
            }}
            aria-hidden="true"
          >
            <path
              d={skylinePath(
                `sky${i}`,
                mobile ? 400 : 1000,
                l.h * 2,
                l.scale * (mobile ? 0.8 : 1),
              )}
              fill={l.c}
              opacity={l.o}
            />
          </svg>
        </Layer>
      ))}
    </>
  );
}

/** Moon halo on its own slow layer behind the crescent. The crescent itself stays still. */
function MoonHalo() {
  const { level, fx, section, mobile } = useScene();
  const moon = section.elements.find((e) => e.slot === 'hero.moon');
  if (level === 'off' || !fx.on('moon') || !moon) return null;
  const L = resolveLayout(moon, mobile);
  const cx = L.x + L.w / 2;
  const cy = L.y + L.h / 2;
  return (
    <>
      <Layer depth={0.05} drift={0.4} style={{ inset: 0 }}>
        <div
          className="lc-abs"
          style={{
            left: `${cx - 22}%`,
            top: `${cy - 30}%`,
            width: '44%',
            height: '60%',
            borderRadius: '50%',
            background:
              'radial-gradient(closest-side, color-mix(in srgb, var(--t-primary) 26%, transparent), transparent)',
          }}
        />
      </Layer>
      <Glow
        x={cx}
        y={cy}
        size={mobile ? 90 : 70}
        rays={9}
        color="color-mix(in srgb, var(--t-primary) 22%, transparent)"
        slow={10}
      />
    </>
  );
}

/** Starfield on 3 depth layers; the near layer gets depth-of-field blur. */
function Starfield() {
  const { fx, mobile } = useScene();
  const total = fx.num('stars', 'count', 100);
  const layers = [
    { depth: 0.1, share: 0.5, size: 0.7 },
    { depth: 0.35, share: 0.3, size: 1.1 },
    { depth: 0.75, share: 0.2, size: 1.7 },
  ];
  return (
    <>
      {layers.map((l, i) => (
        <Layer key={i} depth={l.depth}>
          <Particles
            kind="star"
            fxId="stars"
            count={Math.round(total * l.share * (mobile ? 0.6 : 1))}
            depths={1}
            colors={['#ffffff', 'var(--t-primary)', 'var(--t-accent)']}
            dof={i === 2 ? 2 : 0}
            band={[0, 62]}
            seed={`star${i}`}
            size={l.size}
          />
        </Layer>
      ))}
    </>
  );
}

/** Hero lanterns on pendulum swings, each with a different cord length and phase. */
function HeroLanterns() {
  const { level, fx, mobile } = useScene();
  if (level === 'off' || !fx.on('lanterns')) return null;
  const set: Array<{
    x: number;
    cord: number;
    size: number;
    delay: number;
    period: number;
  }> = mobile
    ? [
        { x: 7, cord: 40, size: 30, delay: 0, period: 4.4 },
        { x: 93, cord: 70, size: 34, delay: -1.5, period: 4.9 },
      ]
    : [
        { x: 8, cord: 50, size: 40, delay: 0, period: 4.4 },
        { x: 15, cord: 96, size: 34, delay: -1.2, period: 5.1 },
        { x: 85, cord: 80, size: 36, delay: -2.1, period: 4.7 },
        { x: 92, cord: 44, size: 42, delay: -0.6, period: 4.2 },
      ];
  return (
    <>
      {set.map((l, i) => (
        <Sway
          key={i}
          x={l.x}
          y={0}
          period={l.period}
          amp={mobile ? 3 : 5}
          delay={l.delay}
          pendulum
        >
          <Lantern size={l.size} cord={l.cord} color="var(--t-accent)" body="#1b1208" />
        </Sway>
      ))}
    </>
  );
}

/**
 * Glowing calligraphy stroke behind the Latin couple names: a swash that draws on with scroll and
 * rises off the surface. It sits behind the text and never overlays or replaces Arabic lettering.
 */
function CalligraphyStroke() {
  const { level, fx, section, mobile } = useScene();
  const names = section.elements.find((e) => e.id === 'w06-nr-names');
  if (level === 'off' || !fx.on('calligraphy') || !names) return null;
  const L = resolveLayout(names, mobile);
  const full = level === 'full';
  return (
    <div
      className="lc-abs"
      style={{
        left: `${L.x}%`,
        top: `${L.y + L.h * 0.62}%`,
        width: `${L.w}%`,
        height: `${L.h * 0.9}%`,
        transform: full ? 'translateZ(calc(var(--lc-d, 0) * 36px))' : undefined,
        filter:
          'drop-shadow(0 0 6px var(--t-primary)) drop-shadow(0 0 16px color-mix(in srgb, var(--t-primary) 55%, transparent))',
      }}
    >
      <DrawOn viewBox="0 0 400 60" scrub={full} duration={3} delay={0.4}>
        <path
          d="M10 34 C60 6 90 56 140 30 S210 8 250 32 S330 56 390 24"
          pathLength={1}
          fill="none"
          stroke="var(--t-primary)"
          strokeWidth="2.2"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M60 44 C120 58 170 40 230 48 S330 46 360 40"
          pathLength={1}
          fill="none"
          stroke="var(--t-accent)"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity=".7"
          vectorEffect="non-scaling-stroke"
        />
      </DrawOn>
    </div>
  );
}

/** Lantern nodes beside each Nikah event: they pop forward in depth and light up with scroll. */
function LanternTimeline({ section }: { section: Section }) {
  const { mobile, level } = useScene();
  if (level === 'off') return null;
  const ys = section.elements
    .filter((e) => e.slot?.startsWith('nikah.title.'))
    .map((e) => resolveLayout(e, mobile).y)
    .sort((a, b) => a - b);
  if (ys.length < 1) return null;
  const x = mobile ? 8 : 16;
  const full = level === 'full';
  return (
    <>
      {ys.length > 1 && (
        <div
          className="lc-abs"
          style={{
            left: `${x}%`,
            top: `${ys[0] + 2}%`,
            height: `${ys[ys.length - 1] - ys[0]}%`,
            width: 1,
            background:
              'linear-gradient(to bottom, transparent, var(--t-secondary), transparent)',
          }}
        />
      )}
      {ys.map((y, i) => {
        const lit = `clamp(0, (var(--lc-d, 0) * ${ys.length + 1} - ${i}), 1)`;
        return (
          <span
            key={y}
            className="lc-abs"
            style={{
              left: `${x}%`,
              top: `${y + 2}%`,
              width: 16,
              height: 22,
              marginLeft: -8,
              marginTop: -11,
              borderRadius: '45% 45% 40% 40%',
              background:
                'radial-gradient(circle at 50% 40%, #fff6dd, var(--t-accent) 55%, color-mix(in srgb, var(--t-accent) 40%, black))',
              border: '1px solid var(--t-secondary)',
              boxShadow:
                '0 0 16px 4px color-mix(in srgb, var(--t-accent) 70%, transparent)',
              opacity: full ? (`calc(.35 + ${lit} * .65)` as unknown as number) : 1,
              transform: full
                ? `translateZ(calc(${lit} * 34px)) scale(calc(.85 + ${lit} * .25))`
                : undefined,
            }}
          />
        );
      })}
    </>
  );
}

/** Pointed-arch window outline around arch photos; it rides with the photo's 3D movement. */
function ArchFrames({ section }: { section: Section }) {
  const { level } = useScene();
  if (level === 'off') return null;
  const photos = section.elements.filter(
    (e) => e.kind === 'image' && e.image?.shape === 'arch',
  );
  return (
    <>
      {photos.map((p) => (
        <Follow key={p.id} id={p.id}>
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            style={{
              position: 'absolute',
              inset: '-5%',
              width: '110%',
              height: '110%',
              overflow: 'visible',
            }}
            aria-hidden="true"
          >
            <path
              d="M0 100 V42 C0 20 28 8 50 0 C72 8 100 20 100 42 V100 Z"
              fill="none"
              stroke="var(--t-secondary)"
              strokeWidth="1.4"
              vectorEffect="non-scaling-stroke"
              style={{
                filter:
                  'drop-shadow(0 0 6px color-mix(in srgb, var(--t-secondary) 60%, transparent))',
              }}
            />
          </svg>
        </Follow>
      ))}
    </>
  );
}

function cardsFor(section: Section): CardDef[] {
  if (section.id === 'w06-nikah') {
    return cardsBySlot(
      section,
      ['nikah.title.', 'nikah.detail.'],
      { panel: 'glass', mode: 'tilt', max: 5, pad: [2.2, 1.6] },
      'ev',
    );
  }
  return [];
}

export function W06Scene({ section, device }: DecorOverlayProps) {
  const hero = section.type === 'hero';
  return (
    <TemplateScene
      templateId={ID}
      section={section}
      device={device}
      cards={cardsFor(section)}
      back={
        <>
          <Starfield />
          {hero && <MoonHalo />}
          <Baseline colors={COLORS} />
          {hero && (
            <Beams
              count={3}
              color="color-mix(in srgb, var(--t-primary) 40%, transparent)"
              opacity={0.12}
            />
          )}
          {hero && <ShootingStar every={10} />}
          {hero && <Skyline />}
          {hero && <Fog at="bottom" size={30} opacity={0.85} />}
        </>
      }
      front={
        <>
          {hero && <HeroLanterns />}
          {section.id === 'w06-namereveal' && <CalligraphyStroke />}
          {section.id === 'w06-nikah' && <LanternTimeline section={section} />}
          <ArchFrames section={section} />
          <GlareAll />
          <ContactAll shapes={['circle', 'arch']} />
          {hero && <EnableMotion x={50} y={97} />}
        </>
      }
    />
  );
}

export const decors: Record<string, ComponentType<DecorOverlayProps>> = {
  '*': W06Scene,
};
