'use client';

/**
 * wedding-01 Royal Mandap, 3D scene (wedding-3d-animation.md §4).
 * Grand and symmetric: garlands and drapes hang from the top of the hero, a curtain opens on
 * load, gold foil shimmers along the border, diyas glow with contact shadows, rings tumble like
 * a gyroscope, and the function list is a stack of cards that recede as they leave the centre.
 * Sacred slots (Om motif, shloka) are never transformed (see motionPresets.ts, sacred.ts).
 */

import React from 'react';
import type { Section } from '@lets-celebrate/shared';
import {
  Baseline,
  ContactAll,
  CurtainIntro,
  Diya,
  Drape,
  EnableMotion,
  Foil,
  GlareAll,
  Sway,
  cardsBySlot,
  useScene,
} from '../../../_shared/motion';
import { TemplateScene } from '../../../_shared/TemplateScene';

const ID = 'wedding-01';
const COLORS = ['var(--t-secondary)', 'var(--t-primary)', 'var(--t-accent)'];

/** One marigold string: a thread with flowers that sways like a pendulum. */
function Strand({
  x,
  len,
  delay,
  mobile,
}: {
  x: number;
  len: number;
  delay: number;
  mobile: boolean;
}) {
  const n = Math.round(len / 20);
  return (
    <Sway x={x} y={0} period={4.2} amp={mobile ? 3 : 5} delay={delay} pendulum>
      <svg
        width="22"
        height={len}
        viewBox={`0 0 22 ${len}`}
        style={{ marginLeft: -11, display: 'block' }}
        aria-hidden="true"
      >
        <line
          x1="11"
          y1="0"
          x2="11"
          y2={len}
          stroke="var(--t-secondary)"
          strokeWidth="1"
        />
        {Array.from({ length: n }, (_, i) => (
          <g key={i} transform={`translate(11 ${12 + i * 20})`}>
            <circle r="6.5" fill={i % 2 ? '#e8890c' : '#f4a51c'} />
            <circle r="3.2" fill="#c96a05" />
          </g>
        ))}
      </svg>
    </Sway>
  );
}

function HeroObjects() {
  const { fx, mobile } = useScene();
  return (
    <>
      {fx.on('drapes') && (
        <>
          <Drape
            side="left"
            w={mobile ? 3.2 : 6.5}
            h={mobile ? 50 : 58}
            color="var(--t-primary)"
            period={6.4}
          />
          <Drape
            side="right"
            w={mobile ? 3.2 : 6.5}
            h={mobile ? 50 : 58}
            color="var(--t-primary)"
            period={7.2}
          />
        </>
      )}
      {fx.on('garlands') && (
        <>
          <Strand
            x={mobile ? 6 : 10.5}
            len={mobile ? 90 : 150}
            delay={0}
            mobile={mobile}
          />
          <Strand
            x={mobile ? 94 : 89.5}
            len={mobile ? 90 : 150}
            delay={-1.6}
            mobile={mobile}
          />
          {!mobile && <Strand x={14.5} len={96} delay={-0.8} mobile={mobile} />}
          {!mobile && <Strand x={85.5} len={96} delay={-2.4} mobile={mobile} />}
        </>
      )}
      {fx.on('diya') && (
        <>
          <div
            className="lc-abs"
            style={{ left: mobile ? '7%' : '12.5%', top: mobile ? '89%' : '82%' }}
          >
            <Diya size={mobile ? 26 : 36} />
          </div>
          <div
            className="lc-abs"
            style={{ left: mobile ? '85%' : '84%', top: mobile ? '89%' : '82%' }}
          >
            <Diya size={mobile ? 26 : 36} />
          </div>
        </>
      )}
    </>
  );
}

export function W01Scene({
  section,
  device,
}: {
  section: Section;
  device: 'desktop' | 'tablet' | 'mobile';
}) {
  const isHero = section.type === 'hero';
  const cards =
    section.type === 'schedule'
      ? cardsBySlot(
          section,
          ['timeline.title.', 'timeline.details.'],
          { panel: 'plain', mode: 'peel', pad: [2.2, 1.6] },
          'fn',
        )
      : [];
  return (
    <TemplateScene
      templateId={ID}
      section={section}
      device={device}
      cards={cards}
      back={<Baseline colors={COLORS} />}
      front={
        <>
          {isHero && <HeroObjects />}
          {isHero && <Foil inset="3%" />}
          <GlareAll />
          <ContactAll />
          {isHero && <CurtainIntro />}
          {isHero && <EnableMotion x={50} y={97} />}
        </>
      }
    />
  );
}
