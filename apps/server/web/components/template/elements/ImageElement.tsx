'use client';

/**
 * ImageElement — renders an image node (kind="image").
 * Supports all ImageShape masks: rect, rounded, circle, arch, heart.
 * Focal point is applied via object-position.
 * In edit mode, the element is selectable.
 */

import React from 'react';
import type { InvitationElement } from '@lets-celebrate/shared';

interface ImageElementProps {
  element: InvitationElement;
  mode: 'edit' | 'view';
  onSelect?: (id: string) => void;
  isSelected?: boolean;
}

/** Returns CSS clip-path / border-radius CSS for each shape. */
function getShapeStyle(shape: string): React.CSSProperties {
  switch (shape) {
    case 'circle':
      return { borderRadius: '50%' };
    case 'rounded':
      return { borderRadius: '12px' };
    case 'arch':
      return { borderRadius: '50% 50% 0 0 / 60% 60% 0 0' };
    case 'heart':
      return {
        // CSS-only heart via clip-path
        clipPath:
          "path('M50 85 C50 85 5 55 5 30 A20 20 0 0 1 50 18 A20 20 0 0 1 95 30 C95 55 50 85 50 85Z')",
        // percentage-based path; works in conjunction with viewBox
      };
    default:
      return {};
  }
}

export function ImageElement({ element, mode, onSelect, isSelected }: ImageElementProps) {
  if (element.kind !== 'image' || !element.image) return null;

  const img = element.image;
  const shapeStyle = getShapeStyle(img.shape ?? 'rect');
  const focalX = img.focalPoint?.x ?? 0.5;
  const focalY = img.focalPoint?.y ?? 0.5;

  const style: React.CSSProperties = {
    width: '100%',
    height: '100%',
    objectFit: img.fit ?? 'cover',
    objectPosition: `${focalX * 100}% ${focalY * 100}%`,
    display: 'block',
    filter: buildFilterString(img.filter),
    outline: isSelected ? '2px solid var(--t-accent, #3b82f6)' : 'none',
    outlineOffset: '2px',
    cursor: mode === 'edit' ? 'pointer' : 'default',
    ...shapeStyle,
  };

  // Container inherits the shape clip/border too, so nothing bleeds.
  const containerStyle: React.CSSProperties = {
    width: '100%',
    height: '100%',
    overflow: 'hidden',
    ...shapeStyle,
  };

  function handleClick(e: React.MouseEvent) {
    if (mode === 'edit' && onSelect) {
      e.stopPropagation();
      onSelect(element.id);
    }
  }

  const src = img.url ?? img.thumbUrl ?? '';

  return (
    <div
      style={containerStyle}
      onClick={handleClick}
      data-element-id={element.id}
      data-kind="image"
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={img.alt ?? ''} style={style} loading="lazy" />
      ) : (
        <div
          style={{
            ...style,
            background: 'var(--t-surface, #f3f4f6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--t-muted, #6b7280)',
            fontSize: '0.75rem',
          }}
        >
          Photo
        </div>
      )}
    </div>
  );
}

function buildFilterString(
  filter?: { brightness?: number; contrast?: number; grayscale?: number } | null,
): string | undefined {
  if (!filter) return undefined;
  const parts: string[] = [];
  if (filter.brightness !== undefined) parts.push(`brightness(${filter.brightness})`);
  if (filter.contrast !== undefined) parts.push(`contrast(${filter.contrast})`);
  if (filter.grayscale !== undefined) parts.push(`grayscale(${filter.grayscale})`);
  return parts.length ? parts.join(' ') : undefined;
}
