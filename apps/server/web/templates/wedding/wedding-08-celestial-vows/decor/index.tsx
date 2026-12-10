'use client';

/**
 * wedding-08 Celestial Vows, 3D scene (wedding-3d-animation.md §4). Christian, airy glass, light theme.
 *
 *  - Doves on 3 depth layers with slow parallax (foreground slower, distant faster). They glide
 *    and bob gently and never flap quickly. Drawn as abstract SVG silhouettes.
 *  - Frosted-glass panels with backdrop blur and a slight pointer tilt.
 *  - Vows scroll that unrolls with a curl and paper shadow, scrubbed by scroll, behind the vows.
 *  - Silk ribbon with a gentle cloth wave.
 *  - Soft bokeh motes in the background.
 *  - Envelope open with the card sliding out in 3D, with the wax seal breaking as it opens (one time, hero).
 *  - Arch hero photo with lift shadow and glare.
 *
 * Not allowed (§4 / §3): effects on the vow text. `vows.groom` and `vows.bride` are sacred slots
 * (Bible-style vows), so the engine never transforms them; only the paper behind them unrolls.
 */

import React from 'react';
import type { ComponentType } from 'react';
import type { Section } from '@lets-celebrate/shared';
import { resolveLayout } from '@/components/template/SectionRenderer';
import type { DecorOverlayProps } from '@/components/template/SectionRenderer';
import {
  Baseline,
  ContactAll,
  EnvelopeIntro,
  GlareAll,
  Layer,
  Particles,
  cardsBySlot,
  useScene,
} from '../../../_shared/motion';
import type { CardDef } from '../../../_shared/motion';
import { TemplateScene } from '../../../_shared/TemplateScene';

const ID = 'wedding-08';
const COLORS = ['var(--t-primary)', 'var(--t-secondary)', 'var(--t-accent)'];

/** Abstract dove: a body, two raised wings and a tail, in one soft silhouette. */
function Dove({ w, color, opacity }: { w: number; color: string; opacity: number }) {
  return (
    <svg
      width={w}
      height={w * 0.55}
      viewBox="0 0 100 55"
      aria-hidden="true"
      style={{ display: 'block', opacity }}
    >
      <path
        d="M8 34 C22 30 34 30 48 33 C60 26 74 14 94 8 C86 22 78 32 66 38 C74 40 82 44 92 50 C76 50 62 46 50 42 C36 46 22 44 8 34 Z"
        fill={color}
      />
      <path d="M44 32 C40 18 46 6 58 0 C58 12 56 24 52 33 Z" fill={color} opacity=".75" />
    </svg>
  );
}

/** Three depth layers of doves: the near ones are large and slow, the far ones small and faster. */
function Doves() {
  const { level, fx, mobile } = useScene();
  if (level === 'off' || !fx.on('doves')) return null;
  const full = level === 'full';
  const set = [
    // depth 0.1 parallax (slow, foreground) -> big
    {
      depth: 0.1,
      w: mobile ? 56 : 84,
      items: [{ x: 14, y: 22, dur: 16 }],
      o: 0.9,
      blur: 1.4,
    },
    // depth 0.35
    {
      depth: 0.35,
      w: mobile ? 36 : 54,
      items: [
        { x: 70, y: 14, dur: 13 },
        { x: 36, y: 34, dur: 15 },
      ],
      o: 0.75,
      blur: 0,
    },
    // depth 0.8 parallax (faster, distant) -> small
    {
      depth: 0.8,
      w: mobile ? 22 : 30,
      items: [
        { x: 84, y: 30, dur: 11 },
        { x: 52, y: 10, dur: 12 },
        { x: 22, y: 8, dur: 14 },
      ],
      o: 0.6,
      blur: 0,
    },
  ];
  return (
    <>
      {set.map((layer, li) => (
        <Layer key={li} depth={layer.depth} drift={1.1}>
          {layer.items.map((d, i) => (
            <span
              key={i}
              className="lc-abs"
              style={{
                left: `${d.x}%`,
                top: `${d.y}%`,
                animation: full
                  ? `lc-glide ${d.dur}s ease-in-out ${-i * 3}s infinite`
                  : undefined,
                filter: layer.blur ? `blur(${layer.blur}px)` : undefined,
              }}
            >
              <Dove
                w={layer.w}
                color="color-mix(in srgb, var(--t-secondary) 45%, white)"
                opacity={layer.o}
              />
            </span>
          ))}
        </Layer>
      ))}
    </>
  );
}

/** Silk ribbon across the section with a gentle cloth wave. */
function SilkRibbon({ y = 62 }: { y?: number }) {
  const { level, fx } = useScene();
  if (level === 'off' || !fx.on('ribbon')) return null;
  const full = level === 'full';
  return (
    <div
      className="lc-abs"
      style={{
        left: '-4%',
        right: '-4%',
        top: `${y}%`,
        height: '16%',
        animation: full ? 'lc-wave 9s ease-in-out infinite' : undefined,
        filter: 'drop-shadow(0 8px 10px rgba(80,90,120,.22))',
      }}
    >
      <svg
        viewBox="0 0 400 60"
        preserveAspectRatio="none"
        style={{ width: '100%', height: '100%' }}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="w08-silk" x1="0" x2="1">
            <stop offset="0" stopColor="var(--t-accent)" stopOpacity=".0" />
            <stop offset=".25" stopColor="var(--t-accent)" stopOpacity=".75" />
            <stop offset=".55" stopColor="#ffffff" stopOpacity=".9" />
            <stop offset=".8" stopColor="var(--t-accent)" stopOpacity=".75" />
            <stop offset="1" stopColor="var(--t-accent)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M0 34 C60 6 110 6 170 28 S290 52 400 20 L400 34 C300 64 220 46 160 40 S50 22 0 48 Z"
          fill="url(#w08-silk)"
        />
      </svg>
    </div>
  );
}

/**
 * Parchment behind the two vows. It unrolls from the top as the section scrolls into view, with a
 * rolled curl at the leading edge and a paper shadow. Only the paper moves; the vow text stays flat.
 */
function VowsScroll({ section }: { section: Section }) {
  const { level, mobile } = useScene();
  if (level === 'off') return null;
  const vows = section.elements.filter(
    (e) => e.slot === 'vows.groom' || e.slot === 'vows.bride',
  );
  if (!vows.length) return null;
  const boxes = vows.map((e) => resolveLayout(e, mobile));
  const x0 = Math.min(...boxes.map((b) => b.x)) - 2.5;
  const x1 = Math.max(...boxes.map((b) => b.x + b.w)) + 2.5;
  const y0 = Math.min(...boxes.map((b) => b.y)) - 6;
  const y1 = Math.max(...boxes.map((b) => b.y + b.h)) + 3;
  const full = level === 'full';
  const open = 'clamp(0, var(--lc-d, 0) * 2.4, 1)';
  return (
    <div
      className="lc-abs"
      style={{
        left: `${x0}%`,
        top: `${y0}%`,
        width: `${x1 - x0}%`,
        height: `${y1 - y0}%`,
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: 6,
          background:
            'linear-gradient(180deg, color-mix(in srgb, var(--t-bg) 96%, var(--t-primary)), var(--t-bg))',
          border: '1px solid color-mix(in srgb, var(--t-primary) 40%, transparent)',
          boxShadow: '0 14px 30px rgba(90,80,60,.22), 0 2px 0 rgba(255,255,255,.7) inset',
          clipPath: full
            ? `inset(0 0 calc((1 - ${open}) * 100%) 0 round 6px)`
            : undefined,
        }}
      />
      {full && (
        <span
          style={{
            position: 'absolute',
            left: '-1.5%',
            right: '-1.5%',
            top: `calc(${open} * 100%)`,
            height: 14,
            marginTop: -7,
            borderRadius: 7,
            background: 'linear-gradient(180deg, #d9c9a3, #fbf4e1 40%, #cdb98c)',
            boxShadow: '0 6px 10px rgba(80,70,50,.3)',
            opacity: `calc(1 - clamp(0, (${open} - .92) * 12, 1))` as unknown as number,
          }}
        />
      )}
    </div>
  );
}

function cardsFor(section: Section): CardDef[] {
  const glass = { panel: 'glass' as const, mode: 'tilt' as const, max: 4, light: true };
  if (section.id === 'w08-details') {
    return [
      {
        key: 'cer',
        ids: ['w08-det-ceremony-label', 'w08-det-ceremony-info'],
        ...glass,
        pad: [2, 2],
      },
      {
        key: 'rec',
        ids: ['w08-det-reception-label', 'w08-det-reception-info'],
        ...glass,
        pad: [2, 2],
      },
    ];
  }
  if (section.id === 'w08-welcome') {
    return cardsBySlot(
      section,
      ['welcome.title', 'welcome.message'],
      { ...glass, pad: [3, 3] },
      'wl',
    ).slice(0, 1);
  }
  return [];
}

export function W08Scene({ section, device }: DecorOverlayProps) {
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
          <Particles
            kind="bokeh"
            fxId="bokeh"
            count={28}
            depths={3}
            colors={['var(--t-accent)', 'var(--t-secondary)', '#ffffff']}
            dof={2}
            seed="bk"
          />
          {hero && <Doves />}
          {hero && <SilkRibbon y={64} />}
          {section.id === 'w08-vows' && <VowsScroll section={section} />}
          {section.id === 'w08-footer' && <SilkRibbon y={40} />}
        </>
      }
      front={
        <>
          <GlareAll />
          <ContactAll shapes={['circle', 'arch']} />
          {hero && <EnvelopeIntro seal="var(--t-primary)" paper="var(--t-surface)" />}
        </>
      }
    />
  );
}

export const decors: Record<string, ComponentType<DecorOverlayProps>> = {
  '*': W08Scene,
};
