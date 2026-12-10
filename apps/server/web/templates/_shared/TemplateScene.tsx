'use client';

import React from 'react';
import type { Section } from '@lets-celebrate/shared';
import { Scene } from './motion/Scene';
import type { CardDef } from './motion/types';
import { motionPresets, sacredFor } from './motionPresets';

/** The Scene bound to one template's preset. Decor files render this once per section. */
export function TemplateScene({
  templateId,
  section,
  device,
  cards,
  back,
  front,
}: {
  templateId: string;
  section: Section;
  device: 'desktop' | 'tablet' | 'mobile';
  cards?: CardDef[];
  back?: React.ReactNode;
  front?: React.ReactNode;
}) {
  return (
    <Scene
      section={section}
      device={device}
      effects={motionPresets[templateId] ?? []}
      sacred={sacredFor(templateId)}
      cards={cards}
      back={back}
      front={front}
    />
  );
}
