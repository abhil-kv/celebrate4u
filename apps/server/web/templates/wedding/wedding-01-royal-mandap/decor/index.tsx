/**
 * wedding-01 decor map. Resolved by TemplateRenderer in this order:
 * section id -> section type -> "*". Keyed by type so user-added sections keep the look.
 */

import React from 'react';
import type { ComponentType } from 'react';
import type { DecorOverlayProps } from '@/components/template/SectionRenderer';
import { GoldBorderOverlay } from './GoldBorderOverlay';
import { GoldDust } from './GoldDust';
import { MarigoldGarland } from './MarigoldGarland';
import { ImageFrames } from './ImageFrames';
import { TimelineRail } from './TimelineRail';

const Hero: ComponentType<DecorOverlayProps> = ({ section, device }) => (
  <>
    <GoldDust />
    <GoldBorderOverlay />
    <ImageFrames section={section} device={device} />
  </>
);

const Framed: ComponentType<DecorOverlayProps> = ({ section, device }) => (
  <>
    <MarigoldGarland />
    <ImageFrames section={section} device={device} />
  </>
);

const Schedule: ComponentType<DecorOverlayProps> = ({ section, device }) => (
  <>
    <MarigoldGarland />
    <TimelineRail section={section} device={device} />
  </>
);

/** Vertical gold rule between the two family columns (desktop only). */
const Family: ComponentType<DecorOverlayProps> = ({ device }) => (
  <>
    <MarigoldGarland />
    {device !== 'mobile' && (
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          left: '50%',
          top: '24%',
          height: '62%',
          width: 1,
          background:
            'linear-gradient(to bottom, transparent, var(--t-secondary), transparent)',
          pointerEvents: 'none',
        }}
      />
    )}
  </>
);

const GarlandOnly: ComponentType<DecorOverlayProps> = () => <MarigoldGarland />;

export const decors: Record<string, ComponentType<DecorOverlayProps>> = {
  hero: Hero,
  couple: Framed,
  gallery: Framed,
  schedule: Schedule,
  familyList: Family,
  '*': GarlandOnly,
};
