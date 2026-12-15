/**
 * ImageFrames — draws a double gold line around the photo slots (hero arch, couple circles).
 * It reads each image element's resolved layout, so frames follow the photo when the editor
 * moves or resizes it. Frames never receive pointer events. Gallery photos are not framed.
 */

import React from 'react';
import type { Section } from '@lets-celebrate/shared';
import { resolveLayout } from '@/components/template/SectionRenderer';

const FRAMED_SLOT = /^(hero\.couple|couple\.)/;

function radiusFor(shape: string): string | number {
  switch (shape) {
    case 'circle':
      return '50%';
    case 'rounded':
      return '12px';
    case 'arch':
      return '50% 50% 0 0 / 60% 60% 0 0';
    default:
      return 0;
  }
}

export function ImageFrames({
  section,
  device,
}: {
  section: Section;
  device: 'desktop' | 'tablet' | 'mobile';
}) {
  const isMobile = device === 'mobile';
  return (
    <>
      {section.elements
        .filter(
          (el) => el.kind === 'image' && el.image && FRAMED_SLOT.test(el.slot ?? ''),
        )
        .map((el) => {
          const l = resolveLayout(el, isMobile);
          return (
            <div
              key={el.id}
              data-lc-follow={el.id}
              aria-hidden="true"
              style={{
                position: 'absolute',
                left: `${l.x}%`,
                top: `${l.y}%`,
                width: `${l.w}%`,
                height: `${l.h}%`,
                zIndex: l.z + 1,
                boxSizing: 'border-box',
                border: '2px solid var(--t-secondary)',
                outline:
                  '1px solid color-mix(in srgb, var(--t-secondary) 45%, transparent)',
                outlineOffset: '5px',
                borderRadius: radiusFor(el.image!.shape),
                transform: l.rotation ? `rotate(${l.rotation}deg)` : undefined,
                pointerEvents: 'none',
              }}
            />
          );
        })}
    </>
  );
}
