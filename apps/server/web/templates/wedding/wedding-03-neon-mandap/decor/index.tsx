'use client';

/**
 * wedding-03 Neon Mandap, 3D scene (wedding-3d-animation.md §4). Heavy.
 *
 *  - Mandala as a true 3D disc: the icon tilts on X/Y with pointer + scroll (Scene `disc`),
 *    and 3 stacked ring layers sit at different Z depths and follow its tilt.
 *  - Octagon neon frame around the hero photo, glowing more as it nears screen centre.
 *  - Glass timeline cards tilting toward the pointer, with a light pulse travelling the rail.
 *  - Embers at three depths with depth-of-field blur, radial god-rays behind the mandala.
 *  - Countdown tiles with 3D flip digits (Scene `flip`, real text stays underneath).
 *  - Magnetic CTA with press-in depth (Scene `magnetic`).
 *  - Optional WebGL nebula behind the mandala (desktop only, lazy, gradient fallback).
 *
 * Not allowed (§4): tilting or spinning the invocation line or any Om-type glyph. The invocation
 * slots are sacred, so the engine never transforms them (motionPresets.ts, sacred.ts).
 */

import React from 'react';
import type { ComponentType } from 'react';
import type { Section } from '@lets-celebrate/shared';
import { resolveLayout } from '@/components/template/SectionRenderer';
import type { DecorOverlayProps } from '@/components/template/SectionRenderer';
import {
  Baseline,
  ContactAll,
  Follow,
  GlareAll,
  Glow,
  Particles,
  TravelPulse,
  WebGLBackdrop,
  cardsBySlot,
  useScene,
} from '../../../_shared/motion';
import type { CardDef } from '../../../_shared/motion';
import { TemplateScene } from '../../../_shared/TemplateScene';

const ID = 'wedding-03';
const COLORS = ['var(--t-primary)', 'var(--t-secondary)', 'var(--t-accent)'];

/** Three stacked ring layers at different Z depths, mirroring the mandala's disc tilt. */
function MandalaRings() {
  const { level, fx } = useScene();
  if (level === 'off') return null;
  const layers = [
    { z: 0, s: 1, c: 'var(--t-primary)', o: 0.5, dash: '' },
    { z: 34, s: 0.78, c: 'var(--t-secondary)', o: 0.5, dash: '2 6' },
    { z: 68, s: 0.56, c: 'var(--t-accent)', o: 0.6, dash: '' },
  ];
  return (
    <Follow id="w03-hero-mandala" style={{ transformStyle: 'preserve-3d' }}>
      {layers.map((l, i) => (
        <svg
          key={i}
          viewBox="-50 -50 100 100"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            transform:
              level === 'full' && fx.on('disc')
                ? `translateZ(${l.z}px) scale(${l.s})`
                : `scale(${l.s})`,
            opacity: l.o,
            overflow: 'visible',
          }}
          aria-hidden="true"
        >
          <g
            fill="none"
            stroke={l.c}
            strokeWidth="0.5"
            strokeDasharray={l.dash || undefined}
            vectorEffect="non-scaling-stroke"
          >
            <circle r="46" />
            <circle r="38" />
            {Array.from({ length: 12 }, (_, k) => (
              <ellipse
                key={k}
                rx="7"
                ry="20"
                transform={`rotate(${k * 30}) translate(0 -28)`}
              />
            ))}
          </g>
        </svg>
      ))}
    </Follow>
  );
}

/** Neon octagon outline around the hero photo; the photo's lift glow rides with it. */
function OctagonFrame() {
  const { level } = useScene();
  if (level === 'off') return null;
  return (
    <Follow id="w03-hero-couple">
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        style={{
          position: 'absolute',
          inset: '-7%',
          width: '114%',
          height: '114%',
          overflow: 'visible',
        }}
        aria-hidden="true"
      >
        <polygon
          points="30,0 70,0 100,30 100,70 70,100 30,100 0,70 0,30"
          fill="none"
          stroke="var(--t-primary)"
          strokeWidth="1.6"
          vectorEffect="non-scaling-stroke"
          style={{
            filter:
              'drop-shadow(0 0 6px var(--t-primary)) drop-shadow(0 0 14px color-mix(in srgb, var(--t-primary) 60%, transparent))',
          }}
        />
      </svg>
    </Follow>
  );
}

/** Vertical rail beside the timeline titles with a light pulse travelling along it. */
function TimelineRail({ section }: { section: Section }) {
  const { mobile, level } = useScene();
  if (level === 'off') return null;
  const ys = section.elements
    .filter((e) => e.slot?.startsWith('timeline.title.'))
    .map((e) => resolveLayout(e, mobile).y)
    .sort((a, b) => a - b);
  if (ys.length < 2) return null;
  const x = mobile ? 9 : 17;
  const top = ys[0] + 1.6;
  const run = ys[ys.length - 1] - ys[0];
  return (
    <>
      <div
        className="lc-abs"
        style={{
          left: `${x}%`,
          top: `${top}%`,
          height: `${run}%`,
          width: 1,
          background:
            'linear-gradient(to bottom, transparent, var(--t-primary), var(--t-secondary), transparent)',
        }}
      />
      {ys.map((y) => (
        <span
          key={y}
          className="lc-abs"
          style={{
            left: `${x}%`,
            top: `${y + 1.6}%`,
            width: 9,
            height: 9,
            marginLeft: -4,
            marginTop: -4,
            borderRadius: '50%',
            background: 'var(--t-bg)',
            border: '1.5px solid var(--t-primary)',
            boxShadow: '0 0 10px var(--t-primary)',
          }}
        />
      ))}
      <TravelPulse x={x} y={top} run={run} />
    </>
  );
}

function cardsFor(section: Section): CardDef[] {
  if (section.type === 'schedule') {
    return cardsBySlot(
      section,
      ['timeline.title.', 'timeline.details.'],
      { panel: 'glass', mode: 'tilt', max: 6, pad: [2, 1.2] },
      'tl',
    );
  }
  if (section.type === 'familyList') {
    return [
      {
        key: 'fam-g',
        ids: ['w03-family-groom-heading', 'w03-family-groom-side'],
        panel: 'glass',
        mode: 'tilt',
        max: 5,
        pad: [2, 2],
      },
      {
        key: 'fam-b',
        ids: ['w03-family-bride-heading', 'w03-family-bride-side'],
        panel: 'glass',
        mode: 'tilt',
        max: 5,
        pad: [2, 2],
      },
    ];
  }
  return [];
}

function Back({ section }: { section: Section }) {
  const { fx, mobile } = useScene();
  const hero = section.type === 'hero';
  const cx = 50;
  const cy = mobile ? 35 : 40;
  return (
    <>
      {hero && (
        <WebGLBackdrop
          kind="nebula"
          fallback="radial-gradient(60% 55% at 50% 40%, color-mix(in srgb, var(--t-secondary) 20%, transparent), transparent 70%), radial-gradient(45% 40% at 30% 70%, color-mix(in srgb, var(--t-accent) 14%, transparent), transparent 70%)"
        />
      )}
      {hero && fx.on('rays') && (
        <Glow
          x={cx}
          y={cy}
          size={mobile ? 110 : 90}
          rays={12}
          color="color-mix(in srgb, var(--t-primary) 30%, transparent)"
          slow={9}
        />
      )}
      <Baseline colors={COLORS} />
      <Particles
        kind="ember"
        fxId="embers"
        count={fx.num('embers', 'count', 54)}
        depths={3}
        colors={['var(--t-primary)', 'var(--t-secondary)']}
        dof={1.6}
        band={[10, 100]}
        seed="ember"
      />
      {hero && <MandalaRings />}
    </>
  );
}

export function W03Scene({ section, device }: DecorOverlayProps) {
  const hero = section.type === 'hero';
  return (
    <TemplateScene
      templateId={ID}
      section={section}
      device={device}
      cards={cardsFor(section)}
      back={<Back section={section} />}
      front={
        <>
          {hero && <OctagonFrame />}
          {section.type === 'schedule' && <TimelineRail section={section} />}
          <GlareAll />
          <ContactAll shapes={['circle']} />
        </>
      }
    />
  );
}

export const decors: Record<string, ComponentType<DecorOverlayProps>> = {
  '*': W03Scene,
};
