'use client';

// Lists the gallery-wall layouts by name. Choosing one rearranges the gallery section's photos.

import { findSection, setGalleryLayout } from '@/lib/editor/commands';
import {
  GALLERY_LAYOUTS,
  detectGalleryLayout,
  layoutBounds,
  type GalleryLayout,
} from '@/lib/editor/galleryLayouts';
import { useToast } from '@/components/ui/Toast';
import { useEditor, useEditorApi } from './EditorContext';

function LayoutThumb({ layout }: { layout: GalleryLayout }) {
  const b = layoutBounds(layout);
  return (
    <svg
      viewBox={`0 0 ${b.w} ${b.h}`}
      className="h-8 w-10 shrink-0 text-gray-700 dark:text-gray-300"
      aria-hidden="true"
    >
      {layout.frames.map(([x, y, w, h], i) => (
        <rect
          key={i}
          x={x - b.minX}
          y={y - b.minY}
          width={w}
          height={h}
          fill="none"
          stroke="currentColor"
          strokeWidth={Math.max(b.w, b.h) / 40}
        />
      ))}
    </svg>
  );
}

export function GalleryLayoutPicker({ sectionId }: { sectionId: string }) {
  const api = useEditorApi();
  const { toast } = useToast();
  const section = useEditor((st) => findSection(st.metadata, sectionId));
  if (!section) return null;

  const current = detectGalleryLayout(section);
  const photoCount = section.elements.filter((e) => e.kind === 'image').length;

  const choose = (layout: GalleryLayout) => {
    if (layout.id === current) return;
    const removed = Math.max(0, photoCount - layout.frames.length);
    const done = api.getState().dispatch(setGalleryLayout(sectionId, layout.id));
    if (done && removed > 0) {
      toast(
        `${removed} ${removed === 1 ? 'photo was' : 'photos were'} removed. Undo to restore.`,
        'info',
      );
    }
  };

  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold text-gray-700 dark:text-gray-300">
        Gallery layout
      </p>
      <ul className="space-y-1" role="list">
        {GALLERY_LAYOUTS.map((layout) => {
          const selected = layout.id === current;
          return (
            <li key={layout.id}>
              <button
                type="button"
                aria-pressed={selected}
                onClick={() => choose(layout)}
                className={`flex w-full items-center gap-3 rounded-md border px-2 py-1.5 text-left transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-600 ${
                  selected
                    ? 'border-purple-600 bg-purple-50 dark:bg-purple-950/40'
                    : 'border-gray-200 bg-white hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700'
                }`}
              >
                <LayoutThumb layout={layout} />
                <span className="min-w-0 text-xs">
                  <span className="block font-medium text-gray-900 dark:text-gray-100">
                    {layout.name}
                  </span>
                  <span className="block text-gray-500 dark:text-gray-400">
                    {layout.frames.length} photos · {layout.dimensions}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {current === null && (
        <p className="text-[11px] text-gray-500 dark:text-gray-400">
          Custom arrangement. Choose a layout to reset it.
        </p>
      )}
    </div>
  );
}
