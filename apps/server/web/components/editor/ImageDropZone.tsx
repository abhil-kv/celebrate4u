// apps/server/web/components/editor/ImageDropZone.tsx

'use client';

import React from 'react';
import { useDropzone } from 'react-dropzone';
import type { ImageContent } from '@lets-celebrate/shared';
import { ACCEPT_IMAGES, MAX_IMAGE_MB } from '@/lib/upload/config';
import { useAssetUpload } from '@/lib/upload/useAssetUpload';
import { assetToImage } from '@/lib/upload/assetToImage';
import { useUploadStore } from '@/lib/upload/uploadStore';
import { useEditorApi } from './EditorContext';
import { setElementImage } from '@/lib/editor/commands';
import { useToast } from '@/components/ui/Toast';

interface ImageDropZoneProps {
  draftId: string;
  elementId: string;
  current?: Partial<ImageContent> | null;
  children?: React.ReactNode;
  className?: string;
}

export function ImageDropZone({
  draftId,
  elementId,
  current,
  children,
  className,
}: ImageDropZoneProps) {
  const editorApi = useEditorApi();
  const { upload } = useAssetUpload(draftId);
  const { toast } = useToast();
  const pending = useUploadStore((s) => {
    const id = s.byElement[elementId];
    return id ? s.items[id] : undefined;
  });

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    accept: ACCEPT_IMAGES,
    maxFiles: 1,
    maxSize: 50 * 1024 * 1024,
    noClick: !!current?.url,
    noKeyboard: false,
    onDropAccepted: async ([file]) => {
      try {
        const asset = await upload(file, { elementId });
        if (asset) {
          editorApi
            .getState()
            .dispatch(
              setElementImage(
                elementId,
                assetToImage(asset, current),
                `image:${elementId}`,
              ),
            );
        }
      } catch (err: unknown) {
        const msg = (err as Error)?.message || 'Upload failed';
        toast(msg, 'error');
      } finally {
        const uploadId = useUploadStore.getState().byElement[elementId];
        if (uploadId) useUploadStore.getState().remove(uploadId);
      }
    },
    onDropRejected: () => {
      toast(`Use a JPG, PNG, WebP or HEIC image under ${MAX_IMAGE_MB} MB`, 'error');
    },
  });

  return (
    <div {...getRootProps({ className })} data-drag-active={isDragActive}>
      <input {...getInputProps()} aria-label="Upload image" />
      {children}
      {pending && (
        <div
          className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/60 p-2 text-center text-xs font-medium text-white"
          aria-live="polite"
        >
          <span>
            {pending.status === 'processing'
              ? 'Processing…'
              : pending.status === 'error'
                ? pending.error
                : `${pending.progress}%`}
          </span>
          <div className="mt-2 h-1.5 w-3/4 overflow-hidden rounded-full bg-white/20">
            <div
              className="h-full bg-white transition-all duration-150 ease-out"
              style={{ width: `${pending.progress}%` }}
            />
          </div>
        </div>
      )}
      {!current?.url && !pending && (
        <button
          type="button"
          onClick={open}
          className="absolute inset-0 z-10 flex flex-col items-center justify-center p-2 text-center text-xs text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200"
        >
          <svg
            className="mb-1 h-6 w-6 stroke-current"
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
          <span>Drop image or click</span>
        </button>
      )}
    </div>
  );
}
