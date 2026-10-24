'use client';

// The live canvas: the real TemplateRenderer in edit mode, scaled to the chosen device width
// and zoom, with a floating text toolbar over the selected element.

import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { Device, InvitationElement, SizeLimit } from '@lets-celebrate/shared';
import { TemplateRenderer } from '@/components/template';
import { editText, findElement } from '@/lib/editor/commands';
import { ZOOM_MAX, ZOOM_MIN } from '@/lib/editor/store';
import { useEditorStrings } from '@/lib/i18n/useEditorStrings';
import { useEditor, useEditorApi } from './EditorContext';
import { elementLabel } from './labels';
import { FloatingToolbar } from './FloatingToolbar';

export const DEVICE_WIDTH: Record<Device, number> = {
  desktop: 1200,
  tablet: 768,
  mobile: 390,
};

const FIT_PADDING = 48;
const ZOOM_STEP = 0.1;

export function Canvas() {
  const { s, format } = useEditorStrings();
  const api = useEditorApi();
  const metadata = useEditor((st) => st.metadata);
  const manifest = useEditor((st) => st.manifest);
  const device = useEditor((st) => st.device);
  const zoom = useEditor((st) => st.zoom);
  const selection = useEditor((st) => st.selection);
  const editingElementId = useEditor((st) => st.editingElementId);

  // Build a merged size-limits map: kind → SizeLimit + slot overrides
  const sizeLimits = useMemo<Record<string, SizeLimit>>(() => {
    const out: Record<string, SizeLimit> = {
      ...(manifest.sizeLimits as Record<string, SizeLimit>),
    };
    if (manifest.slotSizeLimits) {
      Object.assign(out, manifest.slotSizeLimits);
    }
    return out;
  }, [manifest.sizeLimits, manifest.slotSizeLimits]);

  const viewportRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [viewportWidth, setViewportWidth] = useState(0);
  const [contentHeight, setContentHeight] = useState(0);

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    const content = contentRef.current;
    if (!viewport || !content) return;
    const update = () => {
      setViewportWidth(viewport.clientWidth);
      setContentHeight(content.offsetHeight);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(viewport);
    observer.observe(content);
    return () => observer.disconnect();
  }, []);

  const baseWidth = DEVICE_WIDTH[device];
  const fitScale =
    viewportWidth > 0 ? Math.min(1, (viewportWidth - FIT_PADDING) / baseWidth) : 0;
  const scale = zoom === 'fit' ? Math.max(ZOOM_MIN, fitScale) : zoom;
  const effectiveScale = viewportWidth > 0 ? scale : 0;

  const labelFor = useCallback((el: InvitationElement) => elementLabel(el, s), [s]);

  const selectedElementId = selection?.kind === 'element' ? selection.id : undefined;
  const selectedSectionId = selection?.kind === 'section' ? selection.id : undefined;
  const selectedText = useMemo(() => {
    if (!selectedElementId) return null;
    const found = findElement(metadata, selectedElementId);
    return found && found.element.kind === 'text' ? found.element : null;
  }, [metadata, selectedElementId]);

  const setZoomBy = (delta: number) => {
    const base = zoom === 'fit' ? effectiveScale : zoom;
    const next = Math.round((base + delta) * 100) / 100;
    api.getState().setZoom(Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, next)));
  };

  const percent = Math.round(effectiveScale * 100);

  return (
    <div className="relative flex min-h-0 flex-1 flex-col" data-tour="canvas">
      <div
        ref={viewportRef}
        role="region"
        aria-label={s.canvasLabel}
        tabIndex={-1}
        onClick={(e) => {
          // Clicks on the empty area around the invitation clear the selection.
          if (
            e.target === e.currentTarget ||
            (e.target as HTMLElement).dataset.canvasBg
          ) {
            api.getState().clearSelection();
          }
        }}
        className="min-h-0 flex-1 overflow-auto bg-gray-100 dark:bg-gray-950"
      >
        <div
          data-canvas-bg="true"
          style={{
            position: 'relative',
            width: Math.max(baseWidth * effectiveScale + FIT_PADDING, viewportWidth),
            minHeight: '100%',
            padding: FIT_PADDING / 2,
            boxSizing: 'border-box',
          }}
        >
          <div
            data-canvas-sizer="true"
            style={{
              position: 'relative',
              width: baseWidth * effectiveScale,
              height: contentHeight * effectiveScale,
              margin: '0 auto',
            }}
          >
            <div
              ref={contentRef}
              style={{
                width: baseWidth,
                position: 'absolute',
                top: 0,
                left: 0,
                transform: `scale(${effectiveScale})`,
                transformOrigin: 'top left',
                visibility: effectiveScale > 0 ? 'visible' : 'hidden',
                boxShadow: '0 4px 24px rgba(0,0,0,0.15)',
              }}
            >
              <TemplateRenderer
                metadata={metadata}
                mode="edit"
                device={device}
                selectedElementId={selectedElementId}
                selectedSectionId={selectedSectionId}
                editingElementId={editingElementId}
                onSelectElement={(id) => api.getState().selectElement(id)}
                onSelectSection={(id) => api.getState().selectSection(id)}
                onEditElement={(id) => api.getState().startEditing(id)}
                onTextChange={(id, value) => api.getState().dispatch(editText(id, value))}
                onStopEditing={() => api.getState().stopEditing()}
                labelFor={labelFor}
                sizeLimits={sizeLimits}
              />
            </div>
            {selectedText && (
              <FloatingToolbar
                element={selectedText}
                scale={effectiveScale}
                contentRef={contentRef}
                contentHeight={contentHeight}
              />
            )}
          </div>
        </div>
      </div>

      <div
        role="group"
        aria-label={format(s.zoomLevel, { percent })}
        className="absolute bottom-3 left-3 flex items-center gap-1 rounded-full border border-gray-200 bg-white/95 p-1 text-xs shadow dark:border-gray-700 dark:bg-gray-900/95"
      >
        <button
          type="button"
          aria-label={s.zoomOut}
          title={s.zoomOut}
          disabled={zoom !== 'fit' ? zoom <= ZOOM_MIN : effectiveScale <= ZOOM_MIN}
          onClick={() => setZoomBy(-ZOOM_STEP)}
          className="h-7 w-7 rounded-full text-base text-gray-700 hover:bg-gray-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-600 disabled:opacity-40 dark:text-gray-200 dark:hover:bg-gray-800"
        >
          −
        </button>
        <span
          className="min-w-12 text-center tabular-nums text-gray-700 dark:text-gray-200"
          aria-live="polite"
        >
          {format(s.zoomLevel, { percent })}
        </span>
        <button
          type="button"
          aria-label={s.zoomIn}
          title={s.zoomIn}
          disabled={zoom !== 'fit' ? zoom >= ZOOM_MAX : effectiveScale >= ZOOM_MAX}
          onClick={() => setZoomBy(ZOOM_STEP)}
          className="h-7 w-7 rounded-full text-base text-gray-700 hover:bg-gray-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-600 disabled:opacity-40 dark:text-gray-200 dark:hover:bg-gray-800"
        >
          +
        </button>
        <button
          type="button"
          aria-pressed={zoom === 'fit'}
          onClick={() => api.getState().setZoom('fit')}
          className={`h-7 rounded-full px-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-600 ${
            zoom === 'fit'
              ? 'bg-purple-600 text-white'
              : 'text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800'
          }`}
        >
          {s.zoomFit}
        </button>
      </div>
    </div>
  );
}

/** Scrolls the canvas to a section (used by the sections list). */
export function scrollCanvasToSection(sectionId: string): void {
  const el = document.querySelector<HTMLElement>(
    `[data-section-id="${CSS.escape(sectionId)}"]`,
  );
  if (!el) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({ block: 'start', behavior: reduced ? 'auto' : 'smooth' });
}
