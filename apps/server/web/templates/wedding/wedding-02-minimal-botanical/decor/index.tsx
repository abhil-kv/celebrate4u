'use client';

/**
 * wedding-02 Minimal Botanical, 3D scene (wedding-3d-animation.md §4). The lightest of the
 * general templates: floating leaves on 3 depth layers with depth-of-field blur, soft contact and
 * ambient-occlusion shadows, paper cards with a gentle curl, text tip-up reveals, subtle pointer
 * parallax and clip-path photo reveals. No sacred content in this template.
 */

import React from 'react';
import type { ComponentType } from 'react';
import type { Section } from '@lets-celebrate/shared';
import type { DecorOverlayProps } from '@/components/template/SectionRenderer';
import {
  Baseline,
  ContactAll,
  Layer,
  Particles,
  useScene,
} from '../../../_shared/motion';
import type { CardDef } from '../../../_shared/motion';
import { TemplateScene } from '../../../_shared/TemplateScene';

const ID = 'wedding-02';
const COLORS = ['var(--t-primary)', 'var(--t-secondary)', 'var(--t-accent)'];

/** Soft occlusion between layers: a faint shade under the section top and over the bottom. */
function Occlusion() {
  const { level } = useScene();
  if (level === 'off') return null;
  return (
    <>
      <div
        className="lc-abs"
        style={{
          left: 0,
          right: 0,
          top: 0,
          height: '9%',
          background: 'linear-gradient(180deg, rgba(40,50,40,.07), transparent)',
        }}
      />
      <div
        className="lc-abs"
        style={{
          left: 0,
          right: 0,
          bottom: 0,
          height: '9%',
          background: 'linear-gradient(0deg, rgba(40,50,40,.06), transparent)',
        }}
      />
    </>
  );
}

/** Depth-sorted foliage on three layers: far = small and blurred, near = large and blurred. */
function Foliage() {
  const { fx } = useScene();
  const count = fx.num('leaves', 'count', 16);
  return (
    <>
      <Layer depth={0.2}>
        <Particles
          kind="leaf"
          fxId="leaves"
          count={Math.round(count * 0.4)}
          depths={1}
          dof={2.2}
          colors={['var(--t-secondary)']}
          seed="far"
          size={0.7}
        />
      </Layer>
      <Layer depth={0.55}>
        <Particles
          kind="leaf"
          fxId="leaves"
          count={Math.round(count * 0.35)}
          depths={1}
          colors={['var(--t-primary)', 'var(--t-secondary)']}
          seed="mid"
          size={1.1}
        />
      </Layer>
      <Layer depth={0.95}>
        <Particles
          kind="leaf"
          fxId="leaves"
          count={Math.round(count * 0.25)}
          depths={1}
          dof={3.4}
          colors={['var(--t-primary)']}
          seed="near"
          size={1.9}
        />
      </Layer>
    </>
  );
}

function cardsFor(section: Section): CardDef[] {
  const paper = {
    panel: 'paper' as const,
    mode: 'tilt' as const,
    max: 3.5,
    pad: [1.8, 2.4] as [number, number],
  };
  if (section.id === 'w02-story') {
    const caps = section.elements.filter((e) => e.id.startsWith('w02-story-p'));
    return caps.map((e) => ({
      key: e.id,
      ids: [e.id, `${e.id}-caption`],
      ...paper,
    }));
  }
  if (section.id === 'w02-details') {
    return ['col1', 'col2', 'col3'].map((c) => ({
      key: c,
      ids: [`w02-details-${c}`],
      ...paper,
      pad: [1.6, 2.6] as [number, number],
    }));
  }
  if (section.id === 'w02-schedule') {
    return [
      {
        key: 'sched',
        ids: ['w02-sched-items'],
        ...paper,
        pad: [2.4, 3] as [number, number],
      },
    ];
  }
  return [];
}

export function W02Scene({ section, device }: DecorOverlayProps) {
  const hero = section.type === 'hero';
  return (
    <TemplateScene
      templateId={ID}
      section={section}
      device={device}
      cards={cardsFor(section)}
      back={
        <>
          <Baseline colors={COLORS} moteBand={[5, 95]} />
          <Foliage />
          <Occlusion />
        </>
      }
      front={
        hero ? (
          <ContactAll shapes={['rounded', 'rect', 'circle', 'arch']} />
        ) : (
          <ContactAll shapes={['rounded']} />
        )
      }
    />
  );
}

export const decors: Record<string, ComponentType<DecorOverlayProps>> = {
  '*': W02Scene,
};
