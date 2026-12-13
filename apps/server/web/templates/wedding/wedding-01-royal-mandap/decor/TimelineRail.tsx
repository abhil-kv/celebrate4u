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

/**
 * Each event card has an "Open in Maps" button (`<prefix>-map`) next to its title and details
 * (`<prefix>-title`, `<prefix>-details`). In the published view the button is hidden until the
 * card is hovered or the button is focused; touch screens have no hover, so it is always shown
 * there. The editor never hides it, so its link stays editable.
 */
function mapButtonCss(section: Section): string {
  const wrap = (id: string) => `[data-element-wrapper="${id}"]`;
  const scope = `[data-template-mode="view"] [data-section-id="${section.id}"]`;
  const prefixes = section.elements
    .filter((el) => el.kind === 'button' && el.id.endsWith('-map'))
    .map((el) => el.id.slice(0, -'-map'.length));
  if (prefixes.length === 0) return '';
  const hidden = prefixes.map((p) => `${scope} ${wrap(`${p}-map`)}`).join(',');
  const shown = prefixes
    .flatMap((p) => [
      `${scope}:has(${wrap(`${p}-title`)}:hover, ${wrap(`${p}-details`)}:hover, ${wrap(`${p}-map`)}:hover) ${wrap(`${p}-map`)}`,
      `${scope} ${wrap(`${p}-map`)}:focus-within`,
    ])
    .join(',');
  return `${hidden}{opacity:0;pointer-events:none;transition:opacity 200ms ease}
${shown}{opacity:1;pointer-events:auto}
@media (hover:none){${hidden}{opacity:1;pointer-events:auto}}`;
}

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
      <style>{mapButtonCss(section)}</style>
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
