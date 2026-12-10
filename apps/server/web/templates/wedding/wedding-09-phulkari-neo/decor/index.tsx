'use client';

/**
 * wedding-09 Phulkari Neo, 3D scene (wedding-3d-animation.md §4). Sikh, festive.
 *
 *  - Stitched frame on a raised layer around the hero: the thread draws on once, in perspective.
 *  - Embroidery patch cards (visible thickness edge, pointer tilt); stitches re-thread on hover.
 *  - Thread sparkles at three depths, clumping near headings.
 *  - Diamond-mask style hero photo with lift shadow and glare (the hero photo is a rounded shape in
 *    this template's data, so the frame is a diamond-cut stitched border around it).
 *  - Cover-flow bento gallery with a pointer-driven spotlight.
 *  - Magnetic buttons with press-in depth (shared engine).
 *  - A playful 100 bpm pulse only on the Celebrations (Jaago / Sangeet) cards.
 *
 * Not allowed (§4): moving or tilting Ik Onkar, and 3D on Gurmukhi lines. `hero.ik-onkar`,
 * `hero.gurmukhi` and `gurdwara.note.` are sacred slots. The Gurdwara info and countdown sections
 * are calm: the engine downgrades them to fades only, so no tilt and no sparkles run there.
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
  Layer,
  Particles,
  cardsBySlot,
  useScene,
} from '../../../_shared/motion';
import type { CardDef } from '../../../_shared/motion';
import { TemplateScene } from '../../../_shared/TemplateScene';

const ID = 'wedding-09';
const COLORS = ['var(--t-primary)', 'var(--t-secondary)', 'var(--t-accent)'];
const THREADS = ['var(--t-primary)', 'var(--t-secondary)', 'var(--t-accent)', '#ffffff'];

/** Stitched phulkari frame on a raised layer; the thread draws on once, with a slight perspective. */
function StitchedFrame() {
  const { level, fx } = useScene();
  if (level === 'off' || !fx.on('frame')) return null;
  const full = level === 'full';
  return (
    <div
      className="lc-abs"
      style={{
        inset: '2.5%',
        perspective: 900,
        filter: 'drop-shadow(0 10px 12px rgba(0,0,0,.35))',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: full
            ? 'rotateX(calc(var(--lc-py, 0) * -2.4deg)) rotateY(calc(var(--lc-px, 0) * 2.4deg)) translateZ(10px)'
            : undefined,
          transformStyle: 'preserve-3d',
        }}
      >
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="lc-abs"
          style={{ inset: 0, width: '100%', height: '100%' }}
          aria-hidden="true"
        >
          <style>{`.w09-draw{stroke-dasharray:1;stroke-dashoffset:1;animation:lc-drawin 2.8s ease-out .3s forwards}`}</style>
          <polygon
            className="w09-draw"
            points="1,1 99,1 99,99 1,99"
            pathLength={1}
            fill="none"
            stroke="var(--t-primary)"
            strokeWidth="1.4"
            vectorEffect="non-scaling-stroke"
          />
          <polygon
            className="w09-draw"
            points="3,3 97,3 97,97 3,97"
            pathLength={1}
            fill="none"
            stroke="var(--t-secondary)"
            strokeWidth="0.8"
            vectorEffect="non-scaling-stroke"
            opacity=".85"
          />
        </svg>
        {/* Stitch ticks along the frame: a dashed line over the drawn border */}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="lc-abs"
          style={{ inset: 0, width: '100%', height: '100%' }}
          aria-hidden="true"
        >
          <rect
            x="2"
            y="2"
            width="96"
            height="96"
            fill="none"
            stroke="var(--t-accent)"
            strokeWidth="1.1"
            strokeDasharray="3 3"
            vectorEffect="non-scaling-stroke"
            opacity=".75"
          />
        </svg>
      </div>
    </div>
  );
}

/** Diamond-cut stitched border around the hero photo; it rides with the photo's 3D movement. */
function DiamondMask() {
  const { level } = useScene();
  if (level === 'off') return null;
  return (
    <Follow id="w09-hero-couple">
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
          points="50,0 100,50 50,100 0,50"
          fill="none"
          stroke="var(--t-primary)"
          strokeWidth="1.4"
          strokeDasharray="4 3"
          vectorEffect="non-scaling-stroke"
          style={{ filter: 'drop-shadow(0 6px 8px rgba(0,0,0,.4))' }}
        />
      </svg>
    </Follow>
  );
}

/** Thread sparkles at three depths. Some cluster around headings (title elements). */
function ThreadSparkles({ section }: { section: Section }) {
  const { mobile, fx } = useScene();
  const total = fx.num('threads', 'count', 36);
  const clump = section.elements
    .filter((e) => e.kind === 'text' && /-(title|label)$/.test(e.id))
    .map((e) => resolveLayout(e, mobile).y + 2);
  const layers = [
    { depth: 0.1, share: 0.4, size: 0.8, dof: 0 },
    { depth: 0.4, share: 0.35, size: 1.2, dof: 0 },
    { depth: 0.85, share: 0.25, size: 1.8, dof: 1.6 },
  ];
  return (
    <>
      {layers.map((l, i) => (
        <Layer key={i} depth={l.depth}>
          <Particles
            kind="thread"
            fxId="threads"
            count={Math.round(total * l.share)}
            depths={1}
            colors={THREADS}
            dof={l.dof}
            clump={clump}
            seed={`th${i}`}
            size={l.size}
          />
        </Layer>
      ))}
    </>
  );
}

/** Soft spotlight in the gallery that follows the pointer. */
function GallerySpotlight() {
  const { level, fx } = useScene();
  if (level !== 'full' || !fx.on('spotlight')) return null;
  return (
    <div
      className="lc-abs"
      style={{
        inset: 0,
        background:
          'radial-gradient(circle at calc(50% + var(--lc-px, 0) * 40%) calc(50% + var(--lc-py, 0) * 40%), rgba(255,255,255,.14), transparent 38%)',
        mixBlendMode: 'screen',
        zIndex: 6,
      }}
    />
  );
}

function cardsFor(section: Section): CardDef[] {
  if (section.id === 'w09-timeline') {
    // Playful 100 bpm pulse only here (the Celebrations / Jaago / Sangeet section).
    return cardsBySlot(
      section,
      ['timeline.title.', 'timeline.detail.'],
      { panel: 'patch', mode: 'tilt', max: 5, pad: [2.4, 1.2], pulse: true },
      'ev',
    );
  }
  if (section.id === 'w09-gallery') {
    return section.elements
      .filter((e) => e.slot?.startsWith('gallery.'))
      .map((e) => ({
        key: e.id,
        ids: [e.id],
        panel: 'none' as const,
        mode: 'flow' as const,
      }));
  }
  return [];
}

export function W09Scene({ section, device }: DecorOverlayProps) {
  const hero = section.type === 'hero';
  return (
    <TemplateScene
      templateId={ID}
      section={section}
      device={device}
      cards={cardsFor(section)}
      back={
        <>
          <Baseline colors={COLORS} />
          <ThreadSparkles section={section} />
        </>
      }
      front={
        <>
          {hero && <StitchedFrame />}
          {hero && <DiamondMask />}
          {section.id === 'w09-gallery' && <GallerySpotlight />}
          <GlareAll />
          <ContactAll shapes={['circle', 'rounded']} />
        </>
      }
    />
  );
}

export const decors: Record<string, ComponentType<DecorOverlayProps>> = {
  '*': W09Scene,
};
