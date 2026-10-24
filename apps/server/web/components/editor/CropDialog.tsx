// apps/server/web/components/editor/CropDialog.tsx

'use client';

import React, { useState } from 'react';
import Cropper, { type Area, type Point } from 'react-easy-crop';
import { Button } from '@/components/ui/Button';

interface CropDialogProps {
  url: string;
  aspect: number;
  initial?: { x: number; y: number; w: number; h: number };
  onSave: (c: { x: number; y: number; w: number; h: number } | undefined) => void;
  onClose: () => void;
}

export function CropDialog({ url, aspect, initial, onSave, onClose }: CropDialogProps) {
  const [crop, setCrop] = useState<Point>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPercent, setCroppedAreaPercent] = useState<Area | null>(null);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="crop-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
    >
      <div className="flex w-full max-w-2xl flex-col rounded-2xl bg-white shadow-2xl dark:bg-gray-900">
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-800">
          <h2
            id="crop-dialog-title"
            className="text-base font-semibold text-gray-900 dark:text-gray-100"
          >
            Crop Image
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
            aria-label="Close dialog"
          >
            <svg
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <div className="relative h-80 w-full bg-neutral-950 sm:h-96">
          <Cropper
            image={url}
            crop={crop}
            zoom={zoom}
            aspect={aspect}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={(_croppedArea, areaPercent) => {
              setCroppedAreaPercent(areaPercent);
            }}
          />
        </div>

        <div className="p-6 space-y-4">
          <div className="flex items-center gap-3">
            <span className="text-xs text-gray-500">Zoom</span>
            <input
              type="range"
              min={1}
              max={4}
              step={0.01}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              className="h-1.5 w-full cursor-pointer accent-purple-600"
              aria-label="Zoom"
            />
            <span className="text-xs font-mono text-gray-500">{zoom.toFixed(1)}x</span>
          </div>

          <div className="flex items-center justify-between pt-2">
            <Button
              variant="secondary"
              className="px-3 py-1.5 text-xs"
              onClick={() => {
                onSave(undefined);
                onClose();
              }}
            >
              Reset Crop
            </Button>
            <div className="flex gap-2">
              <Button variant="ghost" className="px-3 py-1.5 text-xs" onClick={onClose}>
                Cancel
              </Button>
              <Button
                variant="primary"
                className="px-3 py-1.5 text-xs"
                onClick={() => {
                  if (croppedAreaPercent) {
                    onSave({
                      x: Math.round(croppedAreaPercent.x * 100) / 100,
                      y: Math.round(croppedAreaPercent.y * 100) / 100,
                      w: Math.round(croppedAreaPercent.width * 100) / 100,
                      h: Math.round(croppedAreaPercent.height * 100) / 100,
                    });
                  }
                  onClose();
                }}
              >
                Apply Crop
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
