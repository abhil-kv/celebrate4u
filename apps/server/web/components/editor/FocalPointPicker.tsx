// apps/server/web/components/editor/FocalPointPicker.tsx

'use client';

import React, { useRef } from 'react';
import { DEFAULT_IMAGE_ALT } from '@lets-celebrate/shared';

interface FocalPointPickerProps {
  url: string;
  value: { x: number; y: number };
  onChange: (v: { x: number; y: number }) => void;
  onCommit?: (v: { x: number; y: number }) => void;
}

export function FocalPointPicker({
  url,
  value,
  onChange,
  onCommit,
}: FocalPointPickerProps) {
  const currentVal = useRef(value);
  currentVal.current = value;

  const calculatePoint = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    const y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
    return {
      x: Math.round(x * 100) / 100,
      y: Math.round(y * 100) / 100,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = calculatePoint(e);
    onChange(pt);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.buttons === 1) {
      const pt = calculatePoint(e);
      onChange(pt);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const pt = calculatePoint(e);
    if (onCommit) {
      onCommit(pt);
    } else {
      onChange(pt);
    }
  };

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
        <span>Focal Point</span>
        <span>
          {Math.round(value.x * 100)}%, {Math.round(value.y * 100)}%
        </span>
      </div>
      <div
        className="relative aspect-video w-full cursor-crosshair select-none overflow-hidden rounded-lg border border-gray-200 bg-gray-100 dark:border-gray-700 dark:bg-gray-800"
        role="slider"
        aria-label="Focal point"
        aria-valuenow={Math.round(value.x * 100)}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={url}
          alt={DEFAULT_IMAGE_ALT}
          className="h-full w-full object-cover pointer-events-none"
          draggable={false}
        />
        <span
          className="pointer-events-none absolute h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-md ring-2 ring-black/40"
          style={{ left: `${value.x * 100}%`, top: `${value.y * 100}%` }}
        />
      </div>
      <p className="text-[11px] text-gray-400">
        Click or drag where the image should stay centred.
      </p>
    </div>
  );
}
