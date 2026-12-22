// apps/server/web/components/editor/GalleryUploader.tsx

'use client';

import React from 'react';
import { useDropzone } from 'react-dropzone';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  rectSortingStrategy,
  useSortable,
  arrayMove,
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  imageAlt,
  type ImageContent,
  type InvitationElement,
} from '@lets-celebrate/shared';
import { ACCEPT_IMAGES, MAX_CONCURRENT_UPLOADS, MAX_IMAGE_MB } from '@/lib/upload/config';
import { useAssetUpload } from '@/lib/upload/useAssetUpload';
import { assetToImage } from '@/lib/upload/assetToImage';
import { useEditor, useEditorApi } from './EditorContext';
import {
  fillGallery,
  reorderGalleryImages,
  removeElementImage,
} from '@/lib/editor/commands';
import { useToast } from '@/components/ui/Toast';

interface GalleryUploaderProps {
  sectionId: string;
}

export function GalleryUploader({ sectionId }: GalleryUploaderProps) {
  const editorApi = useEditorApi();
  const draftId = useEditor((st) => st.metadata.meta.draftId);
  const section = useEditor((st) => st.metadata.sections.find((s) => s.id === sectionId));
  const { upload } = useAssetUpload(draftId);
  const { toast } = useToast();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const images = (section?.elements ?? []).filter((e) => e.kind === 'image');

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: ACCEPT_IMAGES,
    multiple: true,
    maxSize: 50 * 1024 * 1024,
    onDropAccepted: async (files) => {
      try {
        const results: ImageContent[] = [];
        for (let i = 0; i < files.length; i += MAX_CONCURRENT_UPLOADS) {
          const batch = await Promise.all(
            files.slice(i, i + MAX_CONCURRENT_UPLOADS).map((f) => upload(f)),
          );
          batch.filter(Boolean).forEach((asset) => {
            if (asset) results.push(assetToImage(asset));
          });
        }
        if (results.length > 0) {
          editorApi.getState().dispatch(fillGallery(sectionId, results));
          toast(`Added ${results.length} photos to gallery`, 'success');
        }
      } catch (err: unknown) {
        toast((err as Error)?.message || 'Upload failed', 'error');
      }
    },
    onDropRejected: () => {
      toast(`Use JPG, PNG, WebP or HEIC images under ${MAX_IMAGE_MB} MB`, 'error');
    },
  });

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const ids = images.map((img) => img.id);
    const oldIndex = ids.indexOf(String(active.id));
    const newIndex = ids.indexOf(String(over.id));

    if (oldIndex !== -1 && newIndex !== -1) {
      editorApi
        .getState()
        .dispatch(reorderGalleryImages(sectionId, arrayMove(ids, oldIndex, newIndex)));
    }
  };

  const handleMove = (id: string, delta: number) => {
    const ids = images.map((img) => img.id);
    const oldIndex = ids.indexOf(id);
    const newIndex = oldIndex + delta;
    if (newIndex >= 0 && newIndex < ids.length) {
      editorApi
        .getState()
        .dispatch(reorderGalleryImages(sectionId, arrayMove(ids, oldIndex, newIndex)));
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
          Gallery Photos ({images.length})
        </label>
        <p className="text-[11px] text-gray-400">
          Drag to reorder thumbnails or drop new photos to add to this section.
        </p>
      </div>

      <div
        {...getRootProps({
          className: `cursor-pointer rounded-xl border-2 border-dashed p-4 text-center transition ${
            isDragActive
              ? 'border-purple-600 bg-purple-50 dark:bg-purple-950/20'
              : 'border-gray-300 hover:border-purple-500 dark:border-gray-700'
          }`,
        })}
      >
        <input {...getInputProps()} />
        <svg
          className="mx-auto h-6 w-6 text-gray-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M12 4v16m8-8H4"
          />
        </svg>
        <p className="mt-1 text-xs font-medium text-gray-700 dark:text-gray-300">
          Drop photos here or click to add
        </p>
        <p className="text-[10px] text-gray-400">Multiple files supported</p>
      </div>

      {images.length > 0 && (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext items={images.map((i) => i.id)} strategy={rectSortingStrategy}>
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {images.map((el, idx) => (
                <GalleryThumb
                  key={el.id}
                  el={el}
                  index={idx}
                  total={images.length}
                  onMove={handleMove}
                  onSelect={() => editorApi.getState().selectElement(el.id)}
                  onDelete={() =>
                    editorApi.getState().dispatch(removeElementImage(el.id))
                  }
                />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      )}
    </div>
  );
}

function GalleryThumb({
  el,
  index,
  total,
  onMove,
  onSelect,
  onDelete,
}: {
  el: InvitationElement;
  index: number;
  total: number;
  onMove: (id: string, delta: number) => void;
  onSelect: () => void;
  onDelete: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: el.id });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 20 : 1,
    opacity: isDragging ? 0.6 : 1,
  };

  const src = el.image?.thumbUrl || el.image?.url;

  return (
    <li
      ref={setNodeRef}
      style={style}
      className="group relative aspect-square overflow-hidden rounded-lg border border-gray-200 bg-gray-100 dark:border-gray-800 dark:bg-gray-800"
    >
      <div
        {...attributes}
        {...listeners}
        className="h-full w-full cursor-grab active:cursor-grabbing"
      >
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={imageAlt(el.image?.alt)}
            className="h-full w-full object-cover"
            draggable={false}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-[10px] text-gray-400">
            Empty slot
          </div>
        )}
      </div>

      <div className="absolute inset-0 bg-black/60 opacity-0 transition group-hover:opacity-100 flex flex-col justify-between p-1.5 pointer-events-none group-hover:pointer-events-auto">
        <div className="flex justify-between items-center">
          <button
            type="button"
            onClick={onSelect}
            className="rounded bg-white/80 p-1 text-[10px] font-medium text-gray-800 hover:bg-white"
            title="Edit properties"
          >
            Edit
          </button>
          <button
            type="button"
            onClick={onDelete}
            className="rounded bg-red-600/80 p-1 text-white hover:bg-red-600"
            title="Clear image"
          >
            <svg
              className="h-3 w-3"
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

        <div className="flex justify-center gap-1">
          {index > 0 && (
            <button
              type="button"
              onClick={() => onMove(el.id, -1)}
              className="rounded bg-white/80 px-1.5 py-0.5 text-[10px] font-bold text-gray-800 hover:bg-white"
              title="Move left"
              aria-label="Move left"
            >
              ←
            </button>
          )}
          {index < total - 1 && (
            <button
              type="button"
              onClick={() => onMove(el.id, 1)}
              className="rounded bg-white/80 px-1.5 py-0.5 text-[10px] font-bold text-gray-800 hover:bg-white"
              title="Move right"
              aria-label="Move right"
            >
              →
            </button>
          )}
        </div>
      </div>
    </li>
  );
}
