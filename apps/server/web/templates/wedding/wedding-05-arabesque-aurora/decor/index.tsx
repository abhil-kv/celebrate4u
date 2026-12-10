'use client';

/**
 * wedding-05 Arabesque Aurora, 3D scene (wedding-3d-animation.md §4). Muslim, geometry-led.
 *
 *  - Geometric lattice tiling on 3 parallax layers at different scales (depth through a lattice).
 *  - Octagon frame lifted off the page with a soft contact shadow.
 *  - Mashrabiya lattice that opens in 3D (hinged panels) to reveal the venue, scrubbed by scroll.
 *  - Moving window-light patches across surfaces.
 *  - Frosted glass cards with a slight pointer tilt; hover lift on event cards.
 *  - Embossed gold ornament with lighting-aware shadows; iridescent edge sheen on tilt.
 *
 * Not allowed (§4): effects on the Bismillah, verse and dua blocks, and any 3D rotation of Arabic
 * or Urdu lines. Those slots and sections are sacred, and any text in Arabic script is detected
 * and kept flat by the shared guard (sacred.tsx). Photos are optional: every effect works with
 * geometry alone.
 */

import React from 'react';
import type { ComponentType } from 'react';
import type { Section } from '@lets-celebrate/shared';
import type { DecorOverlayProps } from '@/components/template/SectionRenderer';
import {
  Baseline,
  Beams,
  ContactAll,
  Follow,
  GlareAll,
  LatticeTile,
  Layer,
  Particles,
  cardsBySlot,
  useScene,
} from '../../../_shared/motion';
import type { CardDef } from '../../../_shared/motion';
import { TemplateScene } from '../../../_shared/TemplateScene';

const ID = 'wedding-05';
const COLORS = ['var(--t-primary)', 'var(--t-secondary)', 'var(--t-accent)'];

/** Three lattice planes at different scales: the far one is fine and slow, the near one is large. */
function LatticeDepth() {
  const { fx, calm, mobile } = useScene();
  if (!fx.on('lattice')) return null;
  const k = calm ? 0.55 : 1;
  const planes = [
    { depth: 0.12, size: mobile ? 36 : 44, o: 0.16 * k, c: 'var(--t-primary)' },
    { depth: 0.45, size: mobile ? 66 : 84, o: 0.14 * k, c: 'var(--t-secondary)' },
    { depth: 0.85, size: mobile ? 120 : 150, o: 0.1 * k, c: 'var(--t-accent)' },
  ];
  return (
    <>
      {planes.map((p, i) => (
        <Layer key={i} depth={p.depth} drift={0.8}>
          <LatticeTile size={p.size} color={p.c} opacity={p.o} width={0.9} />
        </Layer>
      ))}
    </>
  );
}

/** Octagon frame lifted off the page around the hero photo. */
function OctagonFrame() {
  const { level } = useScene();
  if (level === 'off') return null;
  return (
    <Follow id="w05-hero-couple">
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        style={{
          position: 'absolute',
          inset: '-6%',
          width: '112%',
          height: '112%',
          overflow: 'visible',
        }}
        aria-hidden="true"
      >
        <polygon
          points="29,0 71,0 100,29 100,71 71,100 29,100 0,71 0,29"
          fill="none"
          stroke="var(--t-primary)"
          strokeWidth="1.8"
          vectorEffect="non-scaling-stroke"
          style={{
            filter:
              'drop-shadow(0 8px 10px rgba(0,0,0,.4)) drop-shadow(0 0 6px color-mix(in srgb, var(--t-primary) 55%, transparent))',
          }}
        />
        <polygon
          points="29,0 71,0 100,29 100,71 71,100 29,100 0,71 0,29"
          fill="none"
          stroke="var(--t-primary)"
          strokeWidth=".8"
          vectorEffect="non-scaling-stroke"
          transform="translate(50 50) scale(.9) translate(-50 -50)"
          opacity=".55"
        />
      </svg>
    </Follow>
  );
}

/** Embossed gold eight-point star: highlight and shade shift with the pointer light. */
function EmbossStar({ x, y, size }: { x: number; y: number; size: number }) {
  const { level, fx } = useScene();
  if (level === 'off' || !fx.on('emboss')) return null;
  const full = level === 'full';
  const sh = full
    ? 'drop-shadow(calc(var(--lc-px, 0) * -2px) calc(var(--lc-py, 0) * -2px - 1px) 0 rgba(255,255,255,.5)) drop-shadow(calc(var(--lc-px, 0) * 2px) calc(var(--lc-py, 0) * 2px + 1px) 0 rgba(0,0,0,.5))'
    : 'drop-shadow(-1px -1px 0 rgba(255,255,255,.4)) drop-shadow(1px 1px 0 rgba(0,0,0,.5))';
  return (
    <svg
      className="lc-abs"
      viewBox="-50 -50 100 100"
      style={{
        left: `${x - size / 2}%`,
        top: `${y}%`,
        width: `${size}%`,
        aspectRatio: '1',
        filter: sh,
      }}
      aria-hidden="true"
    >
      <path
        d="M0 -46 L13 -32 L33 -33 L32 -13 L46 0 L32 13 L33 33 L13 32 L0 46 L-13 32 L-33 33 L-32 13 L-46 0 L-32 -13 L-33 -33 L-13 -32Z"
        fill="var(--t-primary)"
        opacity=".92"
      />
      <path
        d="M0 -26 L9 -9 L26 0 L9 9 L0 26 L-9 9 L-26 0 L-9 -9Z"
        fill="none"
        stroke="var(--t-bg)"
        strokeWidth="2"
        opacity=".6"
      />
    </svg>
  );
}

/** Moving window-light patches across the surface (parallelograms sliding with scroll). */
function WindowLight() {
  const { level, fx, calm } = useScene();
  if (level !== 'full' || !fx.on('patches') || calm) return null;
  const patches = [
    { l: 6, t: 14, w: 16, h: 30, sp: 80 },
    { l: 40, t: 40, w: 20, h: 36, sp: -120 },
    { l: 72, t: 8, w: 14, h: 26, sp: 150 },
  ];
  return (
    <div className="lc-layer">
      {patches.map((p, i) => (
        <span
          key={i}
          className="lc-abs"
          style={{
            left: `${p.l}%`,
            top: `${p.t}%`,
            width: `${p.w}%`,
            height: `${p.h}%`,
            background:
              'linear-gradient(135deg, color-mix(in srgb, var(--t-accent) 22%, transparent), transparent 72%)',
            clipPath: 'polygon(18% 0, 100% 8%, 82% 100%, 0 90%)',
            transform: `translate3d(calc((var(--lc-p, .5) - .5) * ${p.sp}px), calc((var(--lc-p, .5) - .5) * ${-p.sp * 0.5}px), 0)`,
          }}
        />
      ))}
    </div>
  );
}

/** Hinged mashrabiya panels: open in 3D as the venue section scrolls to the centre. */
function Mashrabiya() {
  const { level, fx, section } = useScene();
  if (level !== 'full' || !fx.on('mashrabiya') || section.type !== 'venue') return null;
  const panels = 4;
  const open = 'clamp(0, (var(--lc-d, 0) - .1) * 2.2, 1)';
  return (
    <div className="lc-abs" style={{ inset: 0, perspective: 900, zIndex: 8 }}>
      {Array.from({ length: panels }, (_, i) => {
        const left = i < panels / 2;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              [left ? 'left' : 'right']:
                `${((left ? i : panels - 1 - i) * (50 / (panels / 2))) / 1}%`,
              width: `${100 / panels}%`,
              transformOrigin: left ? 'left center' : 'right center',
              transform: `rotateY(calc(${open} * ${left ? '-' : ''}86deg))`,
              opacity: `calc(1 - ${open} * .55)` as unknown as number,
              background:
                'linear-gradient(90deg, color-mix(in srgb, var(--t-surface) 82%, transparent), color-mix(in srgb, var(--t-bg) 70%, transparent))',
              borderLeft:
                '1px solid color-mix(in srgb, var(--t-primary) 55%, transparent)',
              borderRight:
                '1px solid color-mix(in srgb, var(--t-primary) 55%, transparent)',
              overflow: 'hidden',
              backfaceVisibility: 'hidden',
            }}
          >
            <LatticeTile size={34} color="var(--t-primary)" opacity={0.6} width={1} />
          </div>
        );
      })}
    </div>
  );
}

function cardsFor(section: Section): CardDef[] {
  const glass = { panel: 'glass' as const, mode: 'tilt' as const, max: 5 };
  if (section.id === 'w05-schedule') {
    return cardsBySlot(
      section,
      ['schedule.title.', 'schedule.detail.'],
      { ...glass, max: 6, pad: [2, 1.6] },
      'ev',
    );
  }
  if (section.id === 'w05-nikah') {
    return [
      {
        key: 'nikah',
        ids: [
          'w05-nikah-time',
          'w05-nikah-venue',
          'w05-nikah-address',
          'w05-nikah-dress',
        ],
        ...glass,
        pad: [3, 3],
      },
    ];
  }
  if (section.id === 'w05-couple') {
    return [
      { key: 'invite', ids: ['w05-couple-invitation'], ...glass, max: 3, pad: [2, 2.5] },
    ];
  }
  return [];
}

export function W05Scene({ section, device }: DecorOverlayProps) {
  const hero = section.type === 'hero';
  return (
    <TemplateScene
      templateId={ID}
      section={section}
      device={device}
      cards={cardsFor(section)}
      back={
        <>
          <LatticeDepth />
          <Baseline colors={COLORS} />
          {hero && (
            <Beams
              count={3}
              color="color-mix(in srgb, var(--t-accent) 45%, transparent)"
              opacity={0.14}
            />
          )}
          <WindowLight />
          <Particles
            kind="mote"
            fxId="motes"
            count={12}
            depths={3}
            color="var(--t-primary)"
            dof={1.2}
            seed="m5"
          />
        </>
      }
      front={
        <>
          {hero && <OctagonFrame />}
          {hero && <EmbossStar x={50} y={1.2} size={device === 'mobile' ? 8 : 5} />}
          <GlareAll holo />
          <ContactAll shapes={['circle']} />
          <Mashrabiya />
        </>
      }
    />
  );
}

export const decors: Record<string, ComponentType<DecorOverlayProps>> = {
  '*': W05Scene,
};
