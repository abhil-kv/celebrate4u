'use client';

/**
 * IconElement — kind="icon".
 * Renders an SVG icon from a small built-in set (the full icon set can be
 * expanded; for now we cover the names used by the wedding templates).
 * Falls back to a circle placeholder for unknown icon names.
 */

import React from 'react';
import type { InvitationElement } from '@lets-celebrate/shared';

interface IconElementProps {
  element: InvitationElement;
  mode: 'edit' | 'view';
  onSelect?: (id: string) => void;
  isSelected?: boolean;
}

/** A tiny inline SVG icon catalogue. Add more as templates require them. */
function BuiltInIcon({ name, color }: { name: string; color?: string }) {
  const fill = color ?? 'currentColor';
  switch (name) {
    case 'om':
      return (
        <svg viewBox="0 0 64 64" fill={fill} xmlns="http://www.w3.org/2000/svg">
          <text x="8" y="52" fontSize="52" fontFamily="serif" fill={fill}>
            ॐ
          </text>
        </svg>
      );
    case 'ganesh':
      // Stylised single-colour elephant-head silhouette: crown, ears, head, curled trunk, tusk.
      return (
        <svg viewBox="0 0 64 64" fill={fill} xmlns="http://www.w3.org/2000/svg">
          <path d="M23 17 L32 2 L41 17 Q32 12 23 17Z" />
          <ellipse cx="32" cy="27" rx="11" ry="12" />
          <ellipse cx="14.5" cy="29" rx="8.5" ry="13" opacity="0.85" />
          <ellipse cx="49.5" cy="29" rx="8.5" ry="13" opacity="0.85" />
          <path
            d="M32 34 C32 48 27 52 22 53"
            fill="none"
            stroke={fill}
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path d="M40 38 Q46 46 41 54 Q43 45 38 40Z" />
          <path d="M14 62 Q32 46 50 62Z" opacity="0.9" />
        </svg>
      );
    case 'lotus':
      // Simple 8-petal lotus approximation
      return (
        <svg viewBox="0 0 64 64" fill={fill} xmlns="http://www.w3.org/2000/svg">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <ellipse
              key={deg}
              cx="32"
              cy="18"
              rx="5"
              ry="12"
              fill={fill}
              transform={`rotate(${deg} 32 32)`}
              opacity="0.85"
            />
          ))}
          <circle cx="32" cy="32" r="6" fill={fill} />
        </svg>
      );
    case 'kalash':
      return (
        <svg viewBox="0 0 64 64" fill={fill} xmlns="http://www.w3.org/2000/svg">
          <rect x="24" y="8" width="16" height="4" rx="2" />
          <ellipse cx="32" cy="26" rx="16" ry="18" />
          <rect x="20" y="44" width="24" height="4" rx="2" />
          <rect x="18" y="48" width="28" height="8" rx="4" />
        </svg>
      );
    case 'ring':
      return (
        <svg
          viewBox="0 0 64 64"
          fill="none"
          stroke={fill}
          strokeWidth="5"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle cx="32" cy="32" r="20" />
          <circle cx="32" cy="32" r="12" fill={fill} opacity="0.15" />
        </svg>
      );
    case 'cross':
      return (
        <svg viewBox="0 0 64 64" fill={fill} xmlns="http://www.w3.org/2000/svg">
          <rect x="27" y="6" width="10" height="52" rx="2" />
          <rect x="14" y="20" width="36" height="10" rx="2" />
        </svg>
      );
    case 'crescent':
      return (
        <svg viewBox="0 0 64 64" fill={fill} xmlns="http://www.w3.org/2000/svg">
          <path d="M42 8 A26 26 0 1 0 42 56 A20 20 0 1 1 42 8Z" />
          <path d="M48 20 l2.4 5 5.4 .7 -4 3.8 1 5.4 -4.8 -2.7 -4.8 2.7 1 -5.4 -4 -3.8 5.4 -.7Z" />
        </svg>
      );
    case 'none':
      return null;
    case 'leaf':
      return (
        <svg viewBox="0 0 64 64" fill={fill} xmlns="http://www.w3.org/2000/svg">
          <path d="M32 4 C52 4 60 24 60 36 C60 52 46 60 32 60 C18 60 4 52 4 36 C4 24 12 4 32 4Z" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 64 64" fill={fill} xmlns="http://www.w3.org/2000/svg">
          <circle cx="32" cy="32" r="28" opacity="0.4" />
        </svg>
      );
  }
}

export function IconElement({ element, mode, onSelect, isSelected }: IconElementProps) {
  if (element.kind !== 'icon' || !element.icon) return null;

  // IconContent only has `name`; colour comes from element.style.color.
  const { name } = element.icon;
  const color = element.style?.color ?? undefined;
  const opacity = element.style?.opacity ?? 1;

  const style: React.CSSProperties = {
    width: '100%',
    height: '100%',
    opacity,
    outline: isSelected ? '2px solid var(--t-accent)' : 'none',
    outlineOffset: '2px',
    cursor: mode === 'edit' ? 'pointer' : 'default',
    color: color ?? 'var(--t-secondary)',
  };

  function handleClick(e: React.MouseEvent) {
    if (mode === 'edit' && onSelect) {
      e.stopPropagation();
      onSelect(element.id);
    }
  }

  return (
    <div
      style={style}
      onClick={handleClick}
      data-element-id={element.id}
      data-kind="icon"
    >
      <BuiltInIcon name={name} color={color} />
    </div>
  );
}
