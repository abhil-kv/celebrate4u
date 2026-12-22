// apps/server/web/components/editor/ImageProperties.tsx

'use client';

import React, { useRef, useState } from 'react';
import type { ImageContent, ImageShape, InvitationElement } from '@lets-celebrate/shared';
import { useEditorApi, useEditor } from './EditorContext';
import {
  setElementImage,
  removeElementImage,
  deleteGalleryPhoto,
  findElement,
} from '@/lib/editor/commands';
import { useAssetUpload } from '@/lib/upload/useAssetUpload';
import { useUploadStore } from '@/lib/upload/uploadStore';
import { assetToImage } from '@/lib/upload/assetToImage';
import { FocalPointPicker } from './FocalPointPicker';
import { CropDialog } from './CropDialog';
import { MediaLibraryModal } from './MediaLibraryModal';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';

interface ImagePropertiesProps {
  element: InvitationElement;
}

const SHAPES: { id: ImageShape; label: string }[] = [
  { id: 'rect', label: 'Rect' },
  { id: 'rounded', label: 'Rounded' },
  { id: 'circle', label: 'Circle' },
  { id: 'arch', label: 'Arch' },
  { id: 'diamond', label: 'Diamond' },
  { id: 'heart', label: 'Heart' },
  { id: 'squircle', label: 'Squircle' },
  { id: 'octagon', label: 'Octagon' },
  { id: 'ogee', label: 'Ogee arch' },
  { id: 'pane', label: 'Glass pane' },
  { id: 'polaroid', label: 'Polaroid' },
  { id: 'capsule', label: 'Capsule' },
];

export function ImageProperties({ element }: ImagePropertiesProps) {
  const editorApi = useEditorApi();
  const draftId = useEditor((st) => st.metadata.meta.draftId);
  const gallerySectionId = useEditor((st) => {
    const found = findElement(st.metadata, element.id);
    return found?.section.type === 'gallery' ? found.section.id : null;
  });
  const { upload } = useAssetUpload(draftId);
  const { toast } = useToast();

  const [isCropOpen, setIsCropOpen] = useState(false);
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const img = element.image;
  const currentShape = img?.shape ?? 'rect';
  const currentFit = img?.fit ?? 'cover';
  const currentAlt = img?.alt ?? '';

  const patch = (p: Partial<ImageContent>, coalesceKey?: string) => {
    editorApi.getState().dispatch(setElementImage(element.id, p, coalesceKey));
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const asset = await upload(file, { elementId: element.id });
      if (asset) {
        editorApi
          .getState()
          .dispatch(
            setElementImage(element.id, assetToImage(asset, img), `image:${element.id}`),
          );
        toast('Image updated', 'success');
      }
    } catch (err: unknown) {
      toast((err as Error)?.message || 'Failed to upload image', 'error');
    } finally {
      // Clear the pending-upload overlay (the hook leaves a finished upload in the store).
      const uploadId = useUploadStore.getState().byElement[element.id];
      if (uploadId) useUploadStore.getState().remove(uploadId);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleRemove = () => {
    editorApi.getState().dispatch(removeElementImage(element.id));
    toast('Image cleared', 'info');
  };

  const handleDelete = () => {
    const state = editorApi.getState();
    if (state.dispatch(deleteGalleryPhoto(element.id)) && gallerySectionId) {
      state.selectSection(gallerySectionId);
      toast('Photo deleted. Undo to restore.', 'info');
    }
  };

  const filter = img?.filter ?? { brightness: 1, contrast: 1, grayscale: 0 };
  const hasCustomFilter =
    filter.brightness !== 1 || filter.contrast !== 1 || filter.grayscale !== 0;

  return (
    <div className="space-y-6">
      {/* ── Actions Row: Replace / Remove / Library ── */}
      <div className="space-y-2">
        <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
          Image Source
        </label>
        <div className="flex flex-wrap gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
            onChange={handleFileChange}
            className="hidden"
          />
          <Button
            variant="secondary"
            className="px-3 py-1.5 text-xs"
            onClick={() => fileInputRef.current?.click()}
          >
            {img?.url ? 'Replace' : 'Upload Image'}
          </Button>
          <Button
            variant="secondary"
            className="px-3 py-1.5 text-xs"
            onClick={() => setIsLibraryOpen(true)}
          >
            Media Library
          </Button>
          {img?.url && (
            <Button
              variant="ghost"
              className="px-3 py-1.5 text-xs"
              onClick={handleRemove}
            >
              Remove
            </Button>
          )}
          {gallerySectionId && (
            <Button
              variant="secondary"
              className="px-3 py-1.5 text-xs text-red-700 dark:text-red-400"
              onClick={handleDelete}
            >
              Delete
            </Button>
          )}
        </div>
      </div>

      {/* ── Info Row ── */}
      {img?.url && (
        <div className="flex items-center gap-3 rounded-lg border border-gray-100 bg-gray-50 px-3 py-2 text-xs text-gray-600 dark:border-gray-800 dark:bg-gray-800/50 dark:text-gray-400">
          <span className="capitalize font-medium text-purple-700 dark:text-purple-300">
            {img.orientation || 'landscape'}
          </span>
          {img.naturalWidth && img.naturalHeight && (
            <span>
              {img.naturalWidth} × {img.naturalHeight} px
            </span>
          )}
        </div>
      )}

      {/* ── Alt Text ── */}
      <div className="space-y-1">
        <div className="flex justify-between text-xs font-semibold text-gray-700 dark:text-gray-300">
          <label htmlFor={`alt-text-${element.id}`}>Alt text (description)</label>
          <span className="font-normal text-gray-400">{currentAlt.length}/250</span>
        </div>
        <input
          id={`alt-text-${element.id}`}
          type="text"
          value={currentAlt}
          maxLength={250}
          onChange={(e) => patch({ alt: e.target.value }, `alt:${element.id}`)}
          placeholder="Describe photo for accessibility (default: image)"
          className="w-full rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs text-gray-900 focus:border-purple-600 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
        />
        <p className="text-[11px] text-gray-400">
          Optional. Read by screen readers; if left empty, “image” is used.
        </p>
      </div>

      {/* ── Shape Mask ── */}
      <div className="space-y-2">
        <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
          Shape Mask
        </label>
        <div className="grid grid-cols-3 gap-1.5">
          {SHAPES.map((shape) => (
            <button
              key={shape.id}
              type="button"
              onClick={() => patch({ shape: shape.id })}
              className={`rounded-md border py-1.5 text-xs font-medium transition ${
                currentShape === shape.id
                  ? 'border-purple-600 bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300'
                  : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300'
              }`}
            >
              {shape.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Fit ── */}
      <div className="space-y-2">
        <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
          Object Fit
        </label>
        <div className="grid grid-cols-2 gap-2">
          {(['cover', 'contain'] as const).map((fit) => (
            <button
              key={fit}
              type="button"
              onClick={() => patch({ fit })}
              className={`rounded-md border py-1.5 text-xs font-medium capitalize transition ${
                currentFit === fit
                  ? 'border-purple-600 bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300'
                  : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300'
              }`}
            >
              {fit}
            </button>
          ))}
        </div>
      </div>

      {/* ── Crop / Focal Point ── */}
      {img?.url && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
              Crop & Focal Point
            </label>
            <div className="flex gap-2">
              {img.crop && (
                <button
                  type="button"
                  onClick={() => patch({ crop: undefined })}
                  className="text-xs text-red-600 hover:underline"
                >
                  Reset Crop
                </button>
              )}
              <Button
                variant="secondary"
                className="px-3 py-1 text-xs"
                onClick={() => setIsCropOpen(true)}
              >
                {img.crop ? 'Edit Crop' : 'Crop Image'}
              </Button>
            </div>
          </div>

          {!img.crop && (
            <FocalPointPicker
              url={img.url}
              value={img.focalPoint ?? { x: 0.5, y: 0.5 }}
              onChange={(focalPoint) => patch({ focalPoint })}
              onCommit={(focalPoint) => patch({ focalPoint }, `focal:${element.id}`)}
            />
          )}
        </div>
      )}

      {/* ── Filters ── */}
      <div className="space-y-3 border-t border-gray-200 pt-4 dark:border-gray-800">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
            Photo Filters
          </label>
          {hasCustomFilter && (
            <button
              type="button"
              onClick={() =>
                patch({ filter: { brightness: 1, contrast: 1, grayscale: 0 } })
              }
              className="text-xs text-purple-600 hover:underline"
            >
              Reset
            </button>
          )}
        </div>

        {/* Brightness */}
        <div className="space-y-1">
          <div className="flex justify-between text-[11px] text-gray-500">
            <span>Brightness</span>
            <span>{Math.round((filter.brightness ?? 1) * 100)}%</span>
          </div>
          <input
            type="range"
            min={0.5}
            max={1.5}
            step={0.02}
            value={filter.brightness ?? 1}
            onChange={(e) =>
              patch(
                { filter: { ...filter, brightness: Number(e.target.value) } },
                `filter:${element.id}`,
              )
            }
            className="h-1.5 w-full cursor-pointer accent-purple-600"
            aria-label="Brightness"
          />
        </div>

        {/* Contrast */}
        <div className="space-y-1">
          <div className="flex justify-between text-[11px] text-gray-500">
            <span>Contrast</span>
            <span>{Math.round((filter.contrast ?? 1) * 100)}%</span>
          </div>
          <input
            type="range"
            min={0.5}
            max={1.5}
            step={0.02}
            value={filter.contrast ?? 1}
            onChange={(e) =>
              patch(
                { filter: { ...filter, contrast: Number(e.target.value) } },
                `filter:${element.id}`,
              )
            }
            className="h-1.5 w-full cursor-pointer accent-purple-600"
            aria-label="Contrast"
          />
        </div>

        {/* Grayscale */}
        <div className="space-y-1">
          <div className="flex justify-between text-[11px] text-gray-500">
            <span>Grayscale</span>
            <span>{Math.round((filter.grayscale ?? 0) * 100)}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={filter.grayscale ?? 0}
            onChange={(e) =>
              patch(
                { filter: { ...filter, grayscale: Number(e.target.value) } },
                `filter:${element.id}`,
              )
            }
            className="h-1.5 w-full cursor-pointer accent-purple-600"
            aria-label="Grayscale"
          />
        </div>
      </div>

      {/* ── Dialogs ── */}
      {isCropOpen && img?.url && (
        <CropDialog
          url={img.url}
          aspect={
            element.layout.w && element.layout.h ? element.layout.w / element.layout.h : 1
          }
          initial={img.crop}
          onSave={(crop) => patch({ crop })}
          onClose={() => setIsCropOpen(false)}
        />
      )}

      {isLibraryOpen && (
        <MediaLibraryModal
          draftId={draftId}
          isOpen={isLibraryOpen}
          onClose={() => setIsLibraryOpen(false)}
          onSelect={(asset) => {
            editorApi
              .getState()
              .dispatch(
                setElementImage(
                  element.id,
                  assetToImage(asset, img),
                  `image:${element.id}`,
                ),
              );
            toast('Image applied from library', 'success');
          }}
        />
      )}
    </div>
  );
}
