'use client';

/**
 * wedding-07 Stained Light, 3D scene (wedding-3d-animation.md §4). Christian, grand and jewel-toned.
 *
 *  - Rose window as a 3D glass disc behind the hero photo. It lights up ring by ring (one time),
 *    and the coloured glass and the lead lines drift against each other for parallax.
 *  - Volumetric light shafts with dust motes inside them.
 *  - Coloured caustic patches on a floor plane (WebGL, desktop only, with a static gradient fallback).
 *  - Door-open transition: two leaves swing open as the couple section scrolls in.
 *  - Arch photos rise like a doorway opening (clip-path entrance plus Z push, from the shared engine).
 *  - Holographic glass sheen on tilt.
 *  - Candle-flicker glow beside the Order of Service steps.
 *  - Camera dolly down the nave: converging nave lines that scale with scroll behind the gallery.
 *
 * Not allowed (§4): animating the cross, and any effect on the verse block. The cross gets a
 * static glow only (the icon is a sacred slot and never transformed). The welcome section is calm,
 * so the engine downgrades it to fades only (motionPresets.ts, sacred.tsx).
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
  DoorOpen,
  GlareAll,
  Layer,
  Particles,
  WebGLBackdrop,
  cardsBySlot,
  useScene,
} from '../../../_shared/motion';
import type { CardDef } from '../../../_shared/motion';
import { TemplateScene } from '../../../_shared/TemplateScene';

const ID = 'wedding-07';
const COLORS = ['var(--t-primary)', 'var(--t-secondary)', 'var(--t-accent)'];
const JEWELS = ['#C4314B', '#2D5BFF', '#F2A93B', '#7A4DE0'];

const pt = (r: number, deg: number): [number, number] => [
  Math.cos((deg * Math.PI) / 180) * r,
  Math.sin((deg * Math.PI) / 180) * r,
];

/** Rose window geometry: rings of petal panes (glass) and the lead lines between them. */
function RoseGlass() {
  const rings = [
    { n: 12, r: 40, pr: 8.2, hue: 0 },
    { n: 8, r: 28, pr: 8, hue: 1 },
    { n: 6, r: 16, pr: 6.4, hue: 2 },
  ];
  return (
    <>
      {rings.map((ring, ri) => (
        <g key={ri} className="w07-ring" style={{ animationDelay: `${0.4 + ri * 0.7}s` }}>
          {Array.from({ length: ring.n }, (_, i) => {
            const [x, y] = pt(ring.r, (360 / ring.n) * i);
            return (
              <circle
                key={i}
                cx={x}
                cy={y}
                r={ring.pr}
                fill={JEWELS[(i + ring.hue) % JEWELS.length]}
                opacity=".4"
              />
            );
          })}
        </g>
      ))}
      <g className="w07-ring" style={{ animationDelay: '2.6s' }}>
        <circle r="7" fill="#F2A93B" opacity=".55" />
      </g>
    </>
  );
}

function RoseLead() {
  const rings = [
    { n: 12, r: 40, pr: 8.2 },
    { n: 8, r: 28, pr: 8 },
    { n: 6, r: 16, pr: 6.4 },
  ];
  return (
    <g fill="none" stroke="var(--t-primary)" strokeWidth=".7" opacity=".85">
      <circle r="48" strokeWidth="1.4" />
      <circle r="47" strokeWidth=".4" />
      <circle r="9" />
      {rings.map((ring, ri) =>
        Array.from({ length: ring.n }, (_, i) => {
          const [x, y] = pt(ring.r, (360 / ring.n) * i);
          return <circle key={`${ri}-${i}`} cx={x} cy={y} r={ring.pr} />;
        }),
      )}
      {Array.from({ length: 12 }, (_, i) => {
        const [x, y] = pt(48, (360 / 12) * i);
        return <line key={i} x1="0" y1="0" x2={x} y2={y} strokeWidth=".35" />;
      })}
    </g>
  );
}

/** 3D glass disc behind the hero photo. The cross above it is never touched. */
function RoseWindow() {
  const { level, fx, section, mobile } = useScene();
  const photo = section.elements.find((e) => e.id === 'w07-hero-couple');
  if (level === 'off' || !fx.on('rose') || !photo) return null;
  const L = resolveLayout(photo, mobile);
  const full = level === 'full';
  const size = L.w * (mobile ? 2.5 : 2.3);
  return (
    <div
      className="lc-abs"
      style={{
        left: `${L.x + L.w / 2}%`,
        top: `${L.y + L.h / 2}%`,
        width: `${size}%`,
        aspectRatio: '1',
        transform: 'translate(-50%, -50%)',
        perspective: 900,
      }}
    >
      <style>{`.w07-ring{opacity:1;animation:${level === 'low' || full ? 'lc-ringlight 1.4s ease-out both' : 'none'}}`}</style>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transformStyle: 'preserve-3d',
          transform: full
            ? 'rotateY(calc(var(--lc-px, 0) * 9deg)) rotateX(calc(var(--lc-py, 0) * -9deg))'
            : undefined,
          filter:
            'drop-shadow(0 0 22px color-mix(in srgb, var(--t-primary) 25%, transparent))',
        }}
      >
        <svg
          viewBox="-50 -50 100 100"
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            overflow: 'visible',
            transform: full ? 'translateZ(-14px)' : undefined,
          }}
        >
          <g
            style={
              full
                ? {
                    transform:
                      'translate(calc(var(--lc-px, 0) * 1.6px), calc(var(--lc-py, 0) * 1.6px))',
                  }
                : undefined
            }
          >
            <RoseGlass />
          </g>
        </svg>
        <svg
          viewBox="-50 -50 100 100"
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            overflow: 'visible',
            transform: full ? 'translateZ(14px)' : undefined,
          }}
        >
          <g
            style={
              full
                ? {
                    transform:
                      'translate(calc(var(--lc-px, 0) * -1.6px), calc(var(--lc-py, 0) * -1.6px))',
                  }
                : undefined
            }
          >
            <RoseLead />
          </g>
        </svg>
      </div>
    </div>
  );
}

/** The cross: a static glow behind the icon. Nothing here moves. */
function CrossGlow() {
  const { section, mobile, level } = useScene();
  const cross = section.elements.find((e) => e.slot === 'hero.cross');
  if (level === 'off' || !cross) return null;
  const L = resolveLayout(cross, mobile);
  return (
    <div
      className="lc-abs"
      style={{
        left: `${L.x + L.w / 2 - 9}%`,
        top: `${L.y + L.h / 2 - 12}%`,
        width: '18%',
        height: '24%',
        background:
          'radial-gradient(closest-side, color-mix(in srgb, var(--t-primary) 32%, transparent), transparent)',
      }}
    />
  );
}

/** Caustic light patches on a floor plane: WebGL on desktop, a static gradient everywhere else. */
function CausticFloor() {
  return (
    <WebGLBackdrop
      kind="caustics"
      fallback="radial-gradient(40% 50% at 30% 90%, color-mix(in srgb, #2D5BFF 22%, transparent), transparent 70%), radial-gradient(36% 46% at 70% 94%, color-mix(in srgb, #C4314B 20%, transparent), transparent 70%)"
      style={{
        inset: 'auto 0 0 0',
        height: '38%',
        WebkitMaskImage: 'linear-gradient(0deg, #000 30%, transparent)',
        maskImage: 'linear-gradient(0deg, #000 30%, transparent)',
      }}
    />
  );
}

/** Coloured light shafts falling from the window, with dust motes drifting inside them. */
function Shafts({ hero }: { hero: boolean }) {
  const { fx, mobile } = useScene();
  if (!hero) return null;
  const count = mobile ? 2 : 4;
  return (
    <>
      {fx.on('shafts') && (
        <>
          <Beams
            count={count}
            fxId="shafts"
            color="color-mix(in srgb, #C4314B 55%, transparent)"
            opacity={0.13}
            angle={-14}
            seed="s1"
          />
          <Beams
            count={count}
            fxId="shafts"
            color="color-mix(in srgb, #2D5BFF 55%, transparent)"
            opacity={0.12}
            angle={-10}
            seed="s2"
          />
          <Beams
            count={Math.max(1, count - 1)}
            fxId="shafts"
            color="color-mix(in srgb, #F2A93B 55%, transparent)"
            opacity={0.14}
            angle={-18}
            seed="s3"
          />
        </>
      )}
      <Particles
        kind="mote"
        fxId="dust"
        count={fx.num('dust', 'count', 30)}
        depths={3}
        color="var(--t-primary)"
        dof={1.2}
        band={[4, 80]}
        seed="dust"
      />
    </>
  );
}

/** Candle flames beside each Order of Service step. They flicker only at full motion. */
function Candles({ section }: { section: Section }) {
  const { level, fx, mobile } = useScene();
  if (level === 'off' || !fx.on('candles')) return null;
  const steps = section.elements.filter((e) => e.slot?.startsWith('order.step.'));
  const full = level === 'full';
  return (
    <>
      {steps.map((s, i) => {
        const L = resolveLayout(s, mobile);
        const x = mobile ? L.x - 6 : L.x - 4;
        const y = L.y + Math.min(L.h, 5) / 2;
        return (
          <span
            key={s.id}
            className="lc-abs"
            style={{
              left: `${x}%`,
              top: `${y}%`,
              width: 18,
              height: 26,
              marginLeft: -9,
              marginTop: -13,
              animation: full
                ? `lc-flicker ${2.2 + (i % 3) * 0.5}s ease-in-out ${-i * 0.37}s infinite`
                : undefined,
            }}
          >
            <span
              style={{
                position: 'absolute',
                inset: '-60%',
                borderRadius: '50%',
                background:
                  'radial-gradient(circle, color-mix(in srgb, #F2A93B 55%, transparent), transparent 65%)',
              }}
            />
            <span
              style={{
                position: 'absolute',
                left: '36%',
                top: '10%',
                width: '28%',
                height: '48%',
                borderRadius: '50% 50% 45% 45%',
                background:
                  'radial-gradient(circle at 50% 70%, #fff6d8, #F2A93B 60%, #C4314B)',
                boxShadow: '0 0 8px 2px rgba(242,169,59,.7)',
              }}
            />
            <span
              style={{
                position: 'absolute',
                left: '40%',
                top: '56%',
                width: '20%',
                height: '40%',
                borderRadius: 2,
                background: '#efe4c4',
              }}
            />
          </span>
        );
      })}
    </>
  );
}

/** Converging nave lines behind the gallery: the camera dollies down the nave as it scrolls. */
function NaveDolly() {
  const { level, fx } = useScene();
  if (level === 'off' || !fx.on('dolly')) return null;
  const lines = [-48, -34, -20, -8, 8, 20, 34, 48];
  return (
    <Layer depth={0.3} dolly={0.35} style={{ inset: 0 }}>
      <svg
        viewBox="-50 -50 100 100"
        preserveAspectRatio="none"
        className="lc-abs"
        style={{ inset: 0, width: '100%', height: '100%' }}
        aria-hidden="true"
      >
        <g
          stroke="var(--t-primary)"
          strokeWidth=".25"
          opacity=".22"
          fill="none"
          vectorEffect="non-scaling-stroke"
        >
          {lines.map((x) => (
            <line
              key={x}
              x1="0"
              y1="-8"
              x2={x * 2.2}
              y2="52"
              vectorEffect="non-scaling-stroke"
            />
          ))}
          {[8, 18, 32, 50].map((y) => (
            <line
              key={y}
              x1={-y * 1.6}
              y1={y - 8}
              x2={y * 1.6}
              y2={y - 8}
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </g>
      </svg>
    </Layer>
  );
}

function cardsFor(section: Section): CardDef[] {
  if (section.id === 'w07-details') {
    return [
      {
        key: 'cer',
        ids: ['w07-det-ceremony-label', 'w07-det-ceremony-info'],
        panel: 'glass',
        mode: 'tilt',
        max: 5,
        pad: [2, 2],
      },
      {
        key: 'rec',
        ids: ['w07-det-reception-label', 'w07-det-reception-info'],
        panel: 'glass',
        mode: 'tilt',
        max: 5,
        pad: [2, 2],
      },
    ];
  }
  if (section.id === 'w07-order') {
    return cardsBySlot(section, ['order.step.'], { panel: 'none', mode: 'none' }, 'step');
  }
  return [];
}

export function W07Scene({ section, device }: DecorOverlayProps) {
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
          {hero && <RoseWindow />}
          {hero && <Shafts hero />}
          {hero && <CausticFloor />}
          {section.id === 'w07-gallery' && <NaveDolly />}
        </>
      }
      front={
        <>
          {hero && <CrossGlow />}
          {section.id === 'w07-order' && <Candles section={section} />}
          <GlareAll holo />
          <ContactAll shapes={['circle']} />
          {section.id === 'w07-couple' && (
            <DoorOpen color="var(--t-surface)" trim="var(--t-primary)" />
          )}
        </>
      }
    />
  );
}

export const decors: Record<string, ComponentType<DecorOverlayProps>> = {
  '*': W07Scene,
};
