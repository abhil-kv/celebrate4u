'use client';

/**
 * wedding-04 Cosmic Saptapadi, 3D scene (wedding-3d-animation.md §4). Heavy, sci-fi, scroll-driven.
 *
 *  - Camera dolly through the starfield on scroll: 3 star depth layers that scale at different
 *    rates (Layer `dolly`), plus a shooting star with a parallax streak (full only).
 *  - Seven Steps: constellation lines drawn in 3D perspective, scrubbed with scroll, with a lit
 *    star node beside each step; glass step cards rising out of the depth.
 *  - Functions: horizontal 3D cover-flow carousel.
 *
 * Not allowed (§4): 3D effects on the Sanskrit or Hindi vow lines. The step meaning slots are
 * sacred, so the engine never transforms them (motionPresets.ts, sacred.ts).
 */

import React from 'react';
import type { ComponentType } from 'react';
import type { Section } from '@lets-celebrate/shared';
import { resolveLayout } from '@/components/template/SectionRenderer';
import type { DecorOverlayProps } from '@/components/template/SectionRenderer';
import {
  Baseline,
  ContactAll,
  GlareAll,
  Layer,
  Particles,
  ShootingStar,
  cardsBySlot,
  useScene,
} from '../../../_shared/motion';
import type { CardDef } from '../../../_shared/motion';
import { TemplateScene } from '../../../_shared/TemplateScene';

const ID = 'wedding-04';
const COLORS = ['var(--t-primary)', 'var(--t-secondary)', 'var(--t-accent)'];

/** Starfield on 3 depth layers; near layers dolly harder, far ones barely move. */
function Starfield() {
  const { fx, mobile } = useScene();
  const total = fx.num('stars', 'count', 90);
  const layers = [
    { depth: 0.15, dolly: 0.12, share: 0.5, size: 0.7 },
    { depth: 0.5, dolly: 0.3, share: 0.3, size: 1.1 },
    { depth: 0.9, dolly: 0.6, share: 0.2, size: 1.7 },
  ];
  return (
    <>
      {layers.map((l, i) => (
        <Layer key={i} depth={l.depth} dolly={l.dolly}>
          <Particles
            kind="star"
            fxId="stars"
            count={Math.round(total * l.share * (mobile ? 0.6 : 1))}
            depths={1}
            colors={['#ffffff', 'var(--t-primary)', 'var(--t-accent)']}
            dof={i === 2 ? 2 : 0}
            seed={`star${i}`}
            size={l.size}
          />
        </Layer>
      ))}
    </>
  );
}

/** Constellation: a node beside each step, joined by lines drawn in perspective with scroll. */
function Constellation({ section }: { section: Section }) {
  const { mobile, level } = useScene();
  if (level === 'off') return null;
  const nodes = section.elements
    .filter((e) => /^w04-step-\d-num$/.test(e.id))
    .map((e) => {
      const L = resolveLayout(e, mobile);
      return { id: e.id, x: L.x + L.w / 2, y: L.y + L.h / 2 };
    })
    .sort((a, b) => a.y - b.y || a.x - b.x);
  if (nodes.length < 2) return null;
  const full = level === 'full';
  return (
    <>
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="lc-abs"
        style={{
          inset: 0,
          width: '100%',
          height: '100%',
          transformOrigin: '50% 100%',
          transform: full ? 'rotateX(calc((1 - var(--lc-d, 0)) * 14deg))' : undefined,
        }}
        aria-hidden="true"
      >
        {nodes.slice(1).map((n, i) => (
          <line
            key={n.id}
            x1={nodes[i].x}
            y1={nodes[i].y}
            x2={n.x}
            y2={n.y}
            pathLength={1}
            stroke="var(--t-primary)"
            strokeWidth="1"
            strokeDasharray="1"
            strokeDashoffset={
              full
                ? `calc(1 - clamp(0, (var(--lc-d, 0) * ${nodes.length} - ${i}), 1))`
                : 0
            }
            vectorEffect="non-scaling-stroke"
            opacity=".55"
          />
        ))}
      </svg>
      {nodes.map((n, i) => (
        <span
          key={n.id}
          className="lc-abs"
          style={{
            left: `${n.x}%`,
            top: `${n.y}%`,
            width: 12,
            height: 12,
            marginLeft: -6,
            marginTop: -6,
            borderRadius: '50%',
            background:
              'radial-gradient(circle, #fff, var(--t-primary) 55%, transparent 72%)',
            boxShadow: '0 0 14px 3px var(--t-primary)',
            opacity: full
              ? (`calc(.25 + clamp(0, (var(--lc-d, 0) * ${nodes.length} - ${i}), 1) * .75)` as unknown as number)
              : 1,
            transform: full
              ? `translateZ(calc(clamp(0, (var(--lc-d, 0) * ${nodes.length} - ${i}), 1) * 30px))`
              : undefined,
          }}
        />
      ))}
    </>
  );
}

function cardsFor(section: Section): CardDef[] {
  if (section.id === 'w04-sevensteps') {
    return Array.from({ length: 7 }, (_, i) => {
      const n = i + 1;
      return {
        key: `step-${n}`,
        ids: [`w04-step-${n}-num`, `w04-step-${n}-title`, `w04-step-${n}-meaning`],
        panel: 'glass' as const,
        mode: 'tilt' as const,
        max: 5,
        pad: [1.4, 1.4] as [number, number],
      };
    });
  }
  if (section.type === 'schedule') {
    return cardsBySlot(
      section,
      ['schedule.title.', 'schedule.detail.'],
      { panel: 'glass', mode: 'flow', pad: [1.8, 3.6] },
      'fn',
    );
  }
  return [];
}

export function W04Scene({ section, device }: DecorOverlayProps) {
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
          <Baseline colors={COLORS} />
          {hero && <ShootingStar every={9} />}
        </>
      }
      front={
        <>
          {section.id === 'w04-sevensteps' && <Constellation section={section} />}
          <GlareAll />
          <ContactAll shapes={['circle']} />
        </>
      }
    />
  );
}

export const decors: Record<string, ComponentType<DecorOverlayProps>> = {
  '*': W04Scene,
};
