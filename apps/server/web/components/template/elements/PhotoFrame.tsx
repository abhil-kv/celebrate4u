/**
 * PhotoFrame — an outline drawn inside the photo's own element, on the photo's own edge and in
 * the photo's own shape. Because it lives in the same box as the photo, it can never drift from
 * it: it moves, resizes, rotates, lifts and tilts together with the photo, live while dragging.
 */

import React from 'react';
import { getShapeStyle } from './ImageElement';

export interface PhotoFrameSpec {
  color: string;
  /** Stroke width in px. */
  width?: number;
  /** Dashed stroke, as an SVG dash array ("4 3"). */
  dash?: string;
  /** CSS filter for a glow or lift shadow, e.g. "drop-shadow(0 0 6px red)". */
  glow?: string;
  /** A second, thinner line drawn just inside the first. */
  inner?: { color?: string; width?: number; inset?: number; opacity?: number };
}

/** Outlines for the shapes that are cut with clip-path (a CSS border cannot follow those). */
const POLYGONS: Record<string, string> = {
  diamond: '50,0 100,50 50,100 0,50',
  octagon: '30,0 70,0 100,30 100,70 70,100 30,100 0,70 0,30',
  pane: '0,6 10,0 100,0 100,90 90,100 0,100',
  ogee: '0,100 0,45 4,30 14,18 30,8 50,0 70,8 86,18 96,30 100,45 100,100',
};
const HEART_PATH =
  'M 50,95 C 10,65 0,40 0,28 C 0,12 12,0 27,0 C 37,0 46,6 50,15 C 54,6 63,0 73,0 C 88,0 100,12 100,28 C 100,40 90,65 50,95 Z';

function Outline({
  shape,
  color,
  width,
  dash,
  scale = 1,
  opacity,
}: {
  shape: string;
  color: string;
  width: number;
  dash?: string;
  scale?: number;
  opacity?: number;
}) {
  const common = {
    fill: 'none',
    stroke: color,
    strokeWidth: width,
    strokeDasharray: dash,
    vectorEffect: 'non-scaling-stroke' as const,
    opacity,
    transform:
      scale === 1 ? undefined : `translate(50 50) scale(${scale}) translate(-50 -50)`,
  };
  return shape === 'heart' ? (
    <path d={HEART_PATH} {...common} />
  ) : (
    <polygon points={POLYGONS[shape]} {...common} />
  );
}

export function PhotoFrame({ shape, spec }: { shape: string; spec: PhotoFrameSpec }) {
  if (shape === 'polaroid') return null;
  const width = spec.width ?? 1.5;
  const inner = spec.inner;
  const fill: React.CSSProperties = {
    position: 'absolute',
    inset: 0,
    pointerEvents: 'none',
    filter: spec.glow,
  };

  if (shape in POLYGONS || shape === 'heart') {
    const gap = inner ? (inner.inset ?? 5) : 0;
    return (
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
        data-photo-frame=""
        style={{ ...fill, width: '100%', height: '100%', overflow: 'visible' }}
      >
        <Outline shape={shape} color={spec.color} width={width} dash={spec.dash} />
        {inner && (
          <Outline
            shape={shape}
            color={inner.color ?? spec.color}
            width={inner.width ?? 1}
            scale={(100 - 2 * gap) / 100}
            opacity={inner.opacity}
          />
        )}
      </svg>
    );
  }

  const radius = getShapeStyle(shape).borderRadius ?? 0;
  const line = (
    w: number,
    color: string,
    dashed: boolean,
    extra: React.CSSProperties,
  ): React.CSSProperties => ({
    position: 'absolute',
    boxSizing: 'border-box',
    border: `${w}px ${dashed ? 'dashed' : 'solid'} ${color}`,
    borderRadius: radius,
    pointerEvents: 'none',
    ...extra,
  });
  return (
    <div aria-hidden="true" data-photo-frame="" style={fill}>
      <div style={line(width, spec.color, !!spec.dash, { inset: 0 })} />
      {inner && (
        <div
          style={line(inner.width ?? 1, inner.color ?? spec.color, false, {
            inset: `${inner.inset ?? 2.5}%`,
            opacity: inner.opacity,
          })}
        />
      )}
    </div>
  );
}
