'use client';
/**
 * GoldBorderOverlay — wedding-01 "Royal Mandap"
 * Renders an ornate gold corner-frame inset by ~3% of the section box.
 * Uses inline SVG so no external assets are needed.
 * The stroke-dashoffset animation draws the border in on mount (honours prefers-reduced-motion).
 */

import React from 'react';
import { useReducedMotion } from 'framer-motion';

export function GoldBorderOverlay() {
  const prefersReduced = useReducedMotion();

  const cornerStyle: React.CSSProperties = {
    position: 'absolute',
    width: '18%',
    height: '18%',
    pointerEvents: 'none',
  };

  const svgStyle: React.CSSProperties = {
    width: '100%',
    height: '100%',
    overflow: 'visible',
  };

  const strokeProps = {
    stroke: '#C9A227',
    strokeWidth: 1.5,
    fill: 'none',
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    style: prefersReduced
      ? undefined
      : {
          strokeDasharray: 200,
          strokeDashoffset: 200,
          animation: 'drawBorder 1.4s ease forwards',
        },
  };

  return (
    <>
      {/* CSS keyframe injected once */}
      <style>{`
        @keyframes drawBorder {
          to { stroke-dashoffset: 0; }
        }
      `}</style>

      {/* Thin full-perimeter inset rectangle */}
      <div
        style={{
          position: 'absolute',
          inset: '3%',
          border: '1px solid rgba(201, 162, 39, 0.35)',
          pointerEvents: 'none',
          zIndex: 3,
        }}
      />

      {/* Top-left ornate corner */}
      <div style={{ ...cornerStyle, top: '3%', left: '3%', zIndex: 4 }}>
        <svg viewBox="0 0 60 60" style={svgStyle}>
          <path d="M2 30 L2 4 Q2 2 4 2 L30 2" {...strokeProps} />
          <path
            d="M2 14 Q8 8 14 8 L8 14 Q8 8 14 8"
            stroke="#C9A227"
            strokeWidth={1}
            fill="none"
          />
          <circle cx="2" cy="2" r="2" fill="#C9A227" opacity="0.7" />
          <path d="M10 2 Q14 6 10 10 Q6 6 10 2Z" fill="#C9A227" opacity="0.5" />
        </svg>
      </div>

      {/* Top-right ornate corner */}
      <div
        style={{
          ...cornerStyle,
          top: '3%',
          right: '3%',
          zIndex: 4,
          transform: 'scaleX(-1)',
        }}
      >
        <svg viewBox="0 0 60 60" style={svgStyle}>
          <path d="M2 30 L2 4 Q2 2 4 2 L30 2" {...strokeProps} />
          <path
            d="M2 14 Q8 8 14 8 L8 14 Q8 8 14 8"
            stroke="#C9A227"
            strokeWidth={1}
            fill="none"
          />
          <circle cx="2" cy="2" r="2" fill="#C9A227" opacity="0.7" />
          <path d="M10 2 Q14 6 10 10 Q6 6 10 2Z" fill="#C9A227" opacity="0.5" />
        </svg>
      </div>

      {/* Bottom-left ornate corner */}
      <div
        style={{
          ...cornerStyle,
          bottom: '3%',
          left: '3%',
          zIndex: 4,
          transform: 'scaleY(-1)',
        }}
      >
        <svg viewBox="0 0 60 60" style={svgStyle}>
          <path d="M2 30 L2 4 Q2 2 4 2 L30 2" {...strokeProps} />
          <path
            d="M2 14 Q8 8 14 8 L8 14 Q8 8 14 8"
            stroke="#C9A227"
            strokeWidth={1}
            fill="none"
          />
          <circle cx="2" cy="2" r="2" fill="#C9A227" opacity="0.7" />
          <path d="M10 2 Q14 6 10 10 Q6 6 10 2Z" fill="#C9A227" opacity="0.5" />
        </svg>
      </div>

      {/* Bottom-right ornate corner */}
      <div
        style={{
          ...cornerStyle,
          bottom: '3%',
          right: '3%',
          zIndex: 4,
          transform: 'scale(-1, -1)',
        }}
      >
        <svg viewBox="0 0 60 60" style={svgStyle}>
          <path d="M2 30 L2 4 Q2 2 4 2 L30 2" {...strokeProps} />
          <path
            d="M2 14 Q8 8 14 8 L8 14 Q8 8 14 8"
            stroke="#C9A227"
            strokeWidth={1}
            fill="none"
          />
          <circle cx="2" cy="2" r="2" fill="#C9A227" opacity="0.7" />
          <path d="M10 2 Q14 6 10 10 Q6 6 10 2Z" fill="#C9A227" opacity="0.5" />
        </svg>
      </div>
    </>
  );
}
