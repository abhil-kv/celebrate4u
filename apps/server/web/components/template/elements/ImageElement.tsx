// apps/server/web/components/template/elements/ImageElement.tsx

'use client';

/**
 * ImageElement — renders an image node (kind="image").
 * Supports all ImageShape masks: rect, rounded, circle, arch, diamond, heart, squircle,
 * capsule, octagon, ogee, pane, polaroid.
 * Supports focal point, crop percentage regions, filters, and live upload previews.
 */

import React, { useContext } from 'react';
import { imageAlt, type InvitationElement } from '@lets-celebrate/shared';
import { useUploadStore } from '@/lib/upload/uploadStore';
import { PhotoFrameContext } from '../PhotoFrameContext';
import { PhotoFrame } from './PhotoFrame';

interface ImageElementProps {
  element: InvitationElement;
  mode: 'edit' | 'view';
  onSelect?: (id: string) => void;
  isSelected?: boolean;
}

/** Returns CSS clip-path / border-radius CSS for each shape. */
export function getShapeStyle(shape: string): React.CSSProperties {
  switch (shape) {
    case 'circle':
      return { borderRadius: '50%' };
    case 'rounded':
      return { borderRadius: '16px' };
    case 'arch':
      return { borderRadius: '999px 999px 0 0' };
    case 'diamond':
      return { clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)' };
    case 'heart':
      return {
        clipPath: 'url(#clip-heart)',
      };
    case 'squircle':
      return { borderRadius: '28%' };
    case 'capsule':
      return { borderRadius: '999px' };
    case 'octagon':
      return {
        clipPath:
          'polygon(30% 0%, 70% 0%, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0% 70%, 0% 30%)',
      };
    case 'ogee':
      return {
        clipPath:
          'polygon(0% 100%, 0% 45%, 4% 30%, 14% 18%, 30% 8%, 50% 0%, 70% 8%, 86% 18%, 96% 30%, 100% 45%, 100% 100%)',
      };
    case 'pane':
      return { clipPath: 'polygon(0% 6%, 10% 0%, 100% 0%, 100% 90%, 90% 100%, 0% 100%)' };
    case 'polaroid':
      return {
        boxSizing: 'border-box',
        border: '8px solid #ffffff',
        borderBottomWidth: '28px',
        background: '#ffffff',
      };
    default:
      return {};
  }
}

/** crop = {x,y,w,h} in % of natural image. Shows only that subregion, filling the container. */
export function getCropStyle(c: {
  x: number;
  y: number;
  w: number;
  h: number;
}): React.CSSProperties {
  const w = Math.max(1, c.w);
  const h = Math.max(1, c.h);
  return {
    position: 'absolute',
    maxWidth: 'none',
    width: `${10000 / w}%`,
    height: `${10000 / h}%`,
    left: `${(-100 * c.x) / w}%`,
    top: `${(-100 * c.y) / h}%`,
    objectFit: 'cover',
  };
}

export function ImageElement({ element, mode, onSelect, isSelected }: ImageElementProps) {
  const pending = useUploadStore((s) => {
    const id = s.byElement[element.id];
    return id ? s.items[id] : undefined;
  });

  const frameFor = useContext(PhotoFrameContext);

  if (element.kind !== 'image' || !element.image) return null;

  const img = element.image;
  const frame = frameFor?.(element) ?? null;
  const shapeStyle = getShapeStyle(img.shape ?? 'rect');
  const focalX = img.focalPoint?.x ?? 0.5;
  const focalY = img.focalPoint?.y ?? 0.5;

  const src = pending?.previewUrl || img.url || img.thumbUrl || '';

  const imgStyle: React.CSSProperties = {
    ...(img.crop
      ? getCropStyle(img.crop)
      : {
          width: '100%',
          height: '100%',
          objectFit: img.fit ?? 'cover',
          objectPosition: `${focalX * 100}% ${focalY * 100}%`,
        }),
    display: 'block',
    filter: buildFilterString(img.filter),
  };

  const containerStyle: React.CSSProperties = {
    position: 'relative',
    width: '100%',
    height: '100%',
    overflow: 'hidden',
    outline: isSelected ? '2px solid var(--t-accent, #7c3aed)' : 'none',
    outlineOffset: '2px',
    cursor: mode === 'edit' ? 'pointer' : 'default',
    boxShadow: 'var(--t-shadow, none)',
    ...shapeStyle,
  };

  function handleClick(e: React.MouseEvent) {
    if (mode === 'edit' && onSelect) {
      e.stopPropagation();
      onSelect(element.id);
    }
  }

  const photo = (
    <div
      style={containerStyle}
      onClick={handleClick}
      data-element-id={element.id}
      data-kind="image"
    >
      <ImageClipDefs />
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={imageAlt(img.alt)}
          style={imgStyle}
          loading={mode === 'view' ? 'lazy' : 'eager'}
          decoding="async"
          draggable={false}
        />
      ) : (
        <div
          style={{
            width: '100%',
            height: '100%',
            background: 'var(--t-surface, #f3f4f6)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--t-muted, #6b7280)',
            fontSize: '0.75rem',
            gap: '4px',
          }}
        >
          <svg
            className="h-6 w-6 stroke-current opacity-60"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth="1.5"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z"
            />
          </svg>
          <span>Photo slot</span>
        </div>
      )}

      {pending && (
        <div
          className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/60 p-2 text-center text-xs font-medium text-white"
          aria-live="polite"
        >
          <span>
            {pending.status === 'processing' ? 'Processing…' : `${pending.progress}%`}
          </span>
          <div className="mt-1 h-1 w-3/4 overflow-hidden rounded-full bg-white/20">
            <div
              className="h-full bg-white transition-all duration-150 ease-out"
              style={{ width: `${pending.progress}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );

  // The frame sits in the same box as the photo (outside its clip), on the photo's own edge.
  if (!frame) return photo;
  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {photo}
      <PhotoFrame shape={img.shape ?? 'rect'} spec={frame} />
    </div>
  );
}

/** SVG Heart clip definition */
export function ImageClipDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true">
      <defs>
        <clipPath id="clip-heart" clipPathUnits="objectBoundingBox">
          <path d="M 0.5,0.95 C 0.1,0.65 0,0.4 0,0.28 C 0,0.12 0.12,0 0.27,0 C 0.37,0 0.46,0.06 0.5,0.15 C 0.54,0.06 0.63,0 0.73,0 C 0.88,0 1,0.12 1,0.28 C 1,0.4 0.9,0.65 0.5,0.95 Z" />
        </clipPath>
      </defs>
    </svg>
  );
}

function buildFilterString(
  filter?: { brightness?: number; contrast?: number; grayscale?: number } | null,
): string | undefined {
  if (!filter) return undefined;
  const parts: string[] = [];
  if (filter.brightness !== undefined && filter.brightness !== 1) {
    parts.push(`brightness(${filter.brightness})`);
  }
  if (filter.contrast !== undefined && filter.contrast !== 1) {
    parts.push(`contrast(${filter.contrast})`);
  }
  if (filter.grayscale !== undefined && filter.grayscale > 0) {
    parts.push(`grayscale(${filter.grayscale})`);
  }
  return parts.length ? parts.join(' ') : undefined;
}
