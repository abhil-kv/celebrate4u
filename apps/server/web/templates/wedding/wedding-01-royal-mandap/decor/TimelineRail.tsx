/**
 * TimelineRail — the vertical gold line with diamond nodes for the multi-day Event Timeline.
 *
 * Nodes are placed from the section's `timeline.title.*` text elements (their resolved y), so
 * adding/removing/moving an event in the editor keeps the rail in sync. The rail sits at x=16%
 * on desktop and x=9% on mobile (single column with the line on the left).
 */

import React from 'react';
import type { Section } from '@lets-celebrate/shared';
import { resolveLayout } from '@/components/template/SectionRenderer';

/** Half a line of the 22px title, so the node lines up with the first line of text. */
const NODE_OFFSET_PX = 15;

export function TimelineRail({
  section,
  device,
}: {
  section: Section;
  device: 'desktop' | 'tablet' | 'mobile';
}) {
  const isMobile = device === 'mobile';
  const ys = section.elements
    .filter((el) => el.slot?.startsWith('timeline.title.'))
    .map((el) => resolveLayout(el, isMobile).y)
    .sort((a, b) => a - b);
  if (ys.length === 0) return null;

  const x = isMobile ? 9 : 16;
  const first = ys[0];
  const last = ys[ys.length - 1];

  return (
    <div
      aria-hidden="true"
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
    >
      <div
        style={{
          position: 'absolute',
          left: `${x}%`,
          top: `calc(${first}% + ${NODE_OFFSET_PX}px)`,
          height: `${last - first}%`,
          width: 1,
          transform: 'translateX(-50%)',
          background:
            'linear-gradient(to bottom, color-mix(in srgb, var(--t-secondary) 30%, transparent), var(--t-secondary) 18%, var(--t-secondary) 82%, color-mix(in srgb, var(--t-secondary) 30%, transparent))',
        }}
      />
      {ys.map((y, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: `${x}%`,
            top: `calc(${y}% + ${NODE_OFFSET_PX}px)`,
            width: 13,
            height: 13,
            transform: 'translate(-50%, -50%) rotate(45deg)',
            background: 'var(--t-secondary)',
            boxShadow:
              '0 0 0 3px var(--t-surface), 0 0 14px color-mix(in srgb, var(--t-secondary) 55%, transparent)',
            zIndex: 1,
          }}
        />
      ))}
    </div>
  );
}
