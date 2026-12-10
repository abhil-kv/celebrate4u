'use client';

/**
 * wedding-10 Anand Karaj Glow, 3D scene (wedding-3d-animation.md §4). Sikh, serene. The lightest
 * of all ten templates, on purpose.
 *
 *  - Fine-line flower-of-life geometry on 2 slow parallax layers (draws once, then stays still).
 *  - Soft saffron glow rising from the bottom of the section.
 *  - 2 slow vertical light rays at very low opacity.
 *  - Glass cards with a very subtle pointer tilt (max 3 deg).
 *  - Soft contact shadows under circle photos.
 *  - Gentle depth fade on section entrances (300 ms, no bounce or pops; set in motionPresets.ts).
 *  - Thin divider lines that extend from the centre (shared engine entrance).
 *
 * Not allowed (§4): particles, WebGL and flips (none are configured in the preset, and this file
 * renders none). The Shabad section is `still` (zero animation, no tilt) and Ik Onkar is a sacred
 * slot that never moves. The welcome and etiquette sections are calm (fades only).
 */

import React from 'react';
import type { ComponentType } from 'react';
import type { Section } from '@lets-celebrate/shared';
import type { DecorOverlayProps } from '@/components/template/SectionRenderer';
import {
  Beams,
  ContactAll,
  DrawOn,
  FlowerOfLife,
  Layer,
  cardsBySlot,
  useScene,
} from '../../../_shared/motion';
import type { CardDef } from '../../../_shared/motion';
import { TemplateScene } from '../../../_shared/TemplateScene';

const ID = 'wedding-10';

/** Two flower-of-life planes: a large faint one far away and a smaller one nearer. Both are slow. */
function Geometry() {
  const { fx, mobile } = useScene();
  if (!fx.on('geometry')) return null;
  const planes = [
    {
      depth: 0.08,
      rings: 2,
      r: mobile ? 30 : 36,
      color: 'var(--t-primary)',
      o: 0.16,
      cx: 130,
      cy: 80,
    },
    {
      depth: 0.22,
      rings: 1,
      r: mobile ? 26 : 30,
      color: 'var(--t-accent)',
      o: 0.1,
      cx: 290,
      cy: 170,
    },
  ];
  return (
    <>
      {planes.map((p, i) => (
        <Layer key={i} depth={p.depth} drift={0.35}>
          <DrawOn viewBox="0 0 400 240" duration={3.2} delay={0.3 + i * 0.4}>
            <FlowerOfLife
              color={p.color}
              opacity={p.o}
              rings={p.rings}
              r={p.r}
              cx={p.cx}
              cy={p.cy}
              strokeWidth={0.6}
            />
          </DrawOn>
        </Layer>
      ))}
    </>
  );
}

/** Saffron glow that rises from the bottom edge as the section scrolls into view. */
function SaffronGlow() {
  const { fx, level } = useScene();
  if (level === 'off' || !fx.on('glow')) return null;
  const full = level === 'full';
  return (
    <div
      className="lc-abs"
      style={{
        left: '-10%',
        right: '-10%',
        bottom: 0,
        height: '46%',
        background:
          'radial-gradient(60% 100% at 50% 100%, color-mix(in srgb, var(--t-primary) 20%, transparent), transparent 72%)',
        transform: full ? 'translateY(calc((1 - var(--lc-d, 0)) * 14%))' : undefined,
        opacity: full ? ('calc(.55 + var(--lc-d, 0) * .45)' as unknown as number) : 1,
      }}
    />
  );
}

function cardsFor(section: Section): CardDef[] {
  if (section.id === 'w10-schedule') {
    return cardsBySlot(
      section,
      ['schedule.title.', 'schedule.detail.'],
      { panel: 'glass', mode: 'tilt', max: 3, light: true, pad: [2, 1.4] },
      'ev',
    );
  }
  return [];
}

export function W10Scene({ section, device }: DecorOverlayProps) {
  return (
    <TemplateScene
      templateId={ID}
      section={section}
      device={device}
      cards={cardsFor(section)}
      back={
        <>
          <SaffronGlow />
          <Geometry />
          <Beams
            count={2}
            fxId="rays"
            color="color-mix(in srgb, var(--t-primary) 40%, transparent)"
            opacity={0.06}
            angle={0}
            seed="r10"
          />
        </>
      }
      front={<ContactAll shapes={['circle']} />}
    />
  );
}

export const decors: Record<string, ComponentType<DecorOverlayProps>> = {
  '*': W10Scene,
};
