'use client';

/**
 * DraggableElement — wraps one element in the canvas for drag / resize / rotate.
 *
 * Strategy:
 *  - react-rnd handles the drag and resize in *pixels*.
 *  - On drag/resize stop we convert back to percentages of the section box and
 *    dispatch moveElement / resizeElement so the metadata stays in % form.
 *  - A separate rotation handle is rendered when the element is selected.
 *  - Snap guides are drawn on the section's SVG overlay (passed in as callbacks).
 *  - Keyboard nudge: Arrow = 1%, Shift+Arrow = 5% — handled here.
 *
 * The component does NOT render the element content itself — the caller passes
 * that as `children`.
 */

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { Rnd } from 'react-rnd';
import type { InvitationElement, LayoutBox, SizeLimit } from '@lets-celebrate/shared';
import { moveElement, resizeElement, rotateElement } from '@/lib/editor/commands';
import { useEditorApi, useEditor } from './EditorContext';
import { SnapGuides, type SnapLine } from './SnapGuides';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const NUDGE_SMALL = 1; // %
const NUDGE_LARGE = 5; // %
const ROTATION_HANDLE_OFFSET = 24; // px above the top edge

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function pxToPercent(px: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((px / total) * 1000) / 10; // 1 decimal
}

function percentToPx(pct: number, total: number): number {
  return (pct / 100) * total;
}

// Snap threshold in pixels
const SNAP_THRESHOLD = 8;

interface SnapResult {
  snappedX: number;
  snappedY: number;
  guides: SnapLine[];
}

/** Snap x/y (in px) to section edges, centre lines, and sibling elements. */
function computeSnap(
  x: number,
  y: number,
  w: number,
  h: number,
  sectionW: number,
  sectionH: number,
  siblings: LayoutBox[],
): SnapResult {
  // Candidates: section edges and centre lines
  const hCandidates = [0, sectionW / 2, sectionW, sectionW / 2 - w / 2];
  const vCandidates = [0, sectionH / 2, sectionH, sectionH / 2 - h / 2];

  // Add sibling edges
  for (const sib of siblings) {
    const sx = percentToPx(sib.x, sectionW);
    const sy = percentToPx(sib.y, sectionH);
    const sw = percentToPx(sib.w, sectionW);
    const sh = percentToPx(sib.h, sectionH);
    hCandidates.push(sx, sx + sw, sx + sw / 2 - w / 2);
    vCandidates.push(sy, sy + sh, sy + sh / 2 - h / 2);
  }

  let snappedX = x;
  let snappedY = y;
  const guides: SnapLine[] = [];

  for (const cx of hCandidates) {
    if (Math.abs(x - cx) < SNAP_THRESHOLD) {
      snappedX = cx;
      guides.push({ axis: 'v', position: cx / sectionW });
      break;
    }
    if (Math.abs(x + w - cx) < SNAP_THRESHOLD) {
      snappedX = cx - w;
      guides.push({ axis: 'v', position: cx / sectionW });
      break;
    }
  }
  for (const cy of vCandidates) {
    if (Math.abs(y - cy) < SNAP_THRESHOLD) {
      snappedY = cy;
      guides.push({ axis: 'h', position: cy / sectionH });
      break;
    }
    if (Math.abs(y + h - cy) < SNAP_THRESHOLD) {
      snappedY = cy - h;
      guides.push({ axis: 'h', position: cy / sectionH });
      break;
    }
  }

  return { snappedX, snappedY, guides };
}

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

export interface DraggableElementProps {
  element: InvitationElement;
  /** Whether the element can be dragged, nudged and rotated. */
  canMove: boolean;
  /** A text element being typed into: dragging and nudging are off so the caret works. */
  editing?: boolean;
  /** Accessible name, so the element stays a keyboard-reachable target. */
  label?: string;
  /** Text only: double-click / Enter on the selected element starts inline editing. */
  onEdit?: () => void;
  /** Resolved layout for current device (may be mobile override). */
  layout: LayoutBox;
  mobile: boolean;
  /** Pixel dimensions of the containing section box. */
  sectionW: number;
  sectionH: number;
  /** Sibling element layouts for snapping (exclude self). */
  siblings: LayoutBox[];
  /** Manifest size limits for this element (if any). */
  sizeLimits?: SizeLimit;
  isSelected: boolean;
  onSelect: () => void;
  children: ReactNode;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function DraggableElement({
  element,
  canMove,
  editing = false,
  label,
  onEdit,
  layout,
  mobile,
  sectionW,
  sectionH,
  siblings,
  sizeLimits,
  isSelected,
  onSelect,
  children,
}: DraggableElementProps) {
  const api = useEditorApi();

  const [snapGuides, setSnapGuides] = useState<SnapLine[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);

  // Local rotation angle during a rotation drag (starts from layout.rotation)
  const [localRotation, setLocalRotation] = useState(layout.rotation);
  const [isRotating, setIsRotating] = useState(false);
  const rotateStartRef = useRef<{
    clientX: number;
    clientY: number;
    startAngle: number;
  } | null>(null);
  const elementRef = useRef<HTMLDivElement>(null);

  // Keep local rotation in sync with metadata when not rotating
  useEffect(() => {
    if (!isRotating) setLocalRotation(layout.rotation);
  }, [layout.rotation, isRotating]);

  const canResize = element.editable.resize;

  // Pixel position/size derived from percentages
  const x = percentToPx(layout.x, sectionW);
  const y = percentToPx(layout.y, sectionH);
  const w = percentToPx(layout.w, sectionW);
  const h = percentToPx(layout.h, sectionH);

  // Manifest min/max in pixels
  const minW = sizeLimits ? percentToPx(sizeLimits.minW, sectionW) : 10;
  const minH = sizeLimits ? percentToPx(sizeLimits.minH, sectionH) : 10;
  const maxW = sizeLimits ? percentToPx(sizeLimits.maxW, sectionW) : sectionW * 2;
  const maxH = sizeLimits ? percentToPx(sizeLimits.maxH, sectionH) : sectionH * 2;

  // ---------------------------------------------------------------------------
  // Keyboard nudge
  // ---------------------------------------------------------------------------

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLDivElement>) => {
      // Keys typed into the inline editor (or any child control) are not nudges.
      if (e.target !== e.currentTarget) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (isSelected && onEdit) onEdit();
        else onSelect();
        return;
      }
      if (!isSelected || !canMove || editing) return;
      const dirs: Record<string, [number, number]> = {
        ArrowLeft: [-1, 0],
        ArrowRight: [1, 0],
        ArrowUp: [0, -1],
        ArrowDown: [0, 1],
      };
      const dir = dirs[e.key];
      if (!dir) return;
      e.preventDefault();
      const step = e.shiftKey ? NUDGE_LARGE : NUDGE_SMALL;
      const [dx, dy] = dir;
      const nextX = layout.x + dx * step;
      const nextY = layout.y + dy * step;
      api.getState().dispatch(moveElement(element.id, nextX, nextY, mobile));
    },
    [
      api,
      element.id,
      isSelected,
      canMove,
      editing,
      onEdit,
      onSelect,
      layout.x,
      layout.y,
      mobile,
    ],
  );

  // ---------------------------------------------------------------------------
  // Rotation handle pointer events
  // ---------------------------------------------------------------------------

  function startRotation(e: React.PointerEvent) {
    e.stopPropagation();
    e.preventDefault();
    setIsRotating(true);
    const rect = elementRef.current?.getBoundingClientRect();
    if (!rect) return;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const angle = Math.atan2(e.clientY - cy, e.clientX - cx) * (180 / Math.PI);
    rotateStartRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      startAngle: angle - layout.rotation,
    };
    window.addEventListener('pointermove', onRotateMove);
    window.addEventListener('pointerup', onRotateEnd, { once: true });
  }

  function onRotateMove(e: PointerEvent) {
    if (!rotateStartRef.current || !elementRef.current) return;
    const rect = elementRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const angle = Math.atan2(e.clientY - cy, e.clientX - cx) * (180 / Math.PI);
    const newRotation = angle - rotateStartRef.current.startAngle;
    setLocalRotation(newRotation);
  }

  function onRotateEnd() {
    window.removeEventListener('pointermove', onRotateMove);
    if (rotateStartRef.current !== null) {
      api.getState().dispatch(rotateElement(element.id, localRotation, mobile));
    }
    rotateStartRef.current = null;
    setIsRotating(false);
  }

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  const effectiveRotation = isRotating ? localRotation : layout.rotation;

  return (
    <>
      {/* Snap guides drawn on a full-section overlay */}
      {(isDragging || isResizing) && snapGuides.length > 0 && (
        <SnapGuides guides={snapGuides} />
      )}

      <Rnd
        size={{ width: w, height: h }}
        position={{ x, y }}
        disableDragging={!canMove || editing}
        enableResizing={canResize ? undefined : false}
        minWidth={minW}
        minHeight={minH}
        maxWidth={maxW}
        maxHeight={maxH}
        bounds="parent"
        style={{
          transform: `rotate(${effectiveRotation}deg)`,
          transformOrigin: 'center center',
          // Override rnd's inline transform so rotation works alongside translate
          // rnd sets `transform: translate(...)` — we layer on rotation via a wrapper
        }}
        onDragStart={() => {
          setIsDragging(true);
          if (!isSelected) onSelect();
        }}
        onDrag={(_e, d) => {
          const { snappedX, snappedY, guides } = computeSnap(
            d.x,
            d.y,
            w,
            h,
            sectionW,
            sectionH,
            siblings,
          );
          setSnapGuides(guides);
          // Move the rnd handle to the snapped position
          // We can't call d.setPosition here but snap is applied on dragStop
          void snappedX;
          void snappedY; // used in stop
        }}
        onDragStop={(_e, d) => {
          setIsDragging(false);
          setSnapGuides([]);
          const { snappedX, snappedY } = computeSnap(
            d.x,
            d.y,
            w,
            h,
            sectionW,
            sectionH,
            siblings,
          );
          const newX = pxToPercent(snappedX, sectionW);
          const newY = pxToPercent(snappedY, sectionH);
          api.getState().dispatch(moveElement(element.id, newX, newY, mobile));
        }}
        onResizeStart={() => {
          setIsResizing(true);
          if (!isSelected) onSelect();
        }}
        onResizeStop={(_e, _dir, _ref, _delta, position) => {
          setIsResizing(false);
          setSnapGuides([]);
          const el = _ref as HTMLElement;
          const newX = pxToPercent(position.x, sectionW);
          const newY = pxToPercent(position.y, sectionH);
          const newW = pxToPercent(el.offsetWidth, sectionW);
          const newH = pxToPercent(el.offsetHeight, sectionH);
          api
            .getState()
            .dispatch(resizeElement(element.id, newX, newY, newW, newH, mobile));
        }}
        onClick={(e: React.MouseEvent) => {
          e.stopPropagation();
          onSelect();
        }}
      >
        {/* Inner div for rotation + keyboard handling */}
        <div
          ref={elementRef}
          tabIndex={0}
          {...(editing
            ? {}
            : { role: 'button', 'aria-label': label, 'aria-pressed': isSelected })}
          data-element-wrapper={element.id}
          onKeyDown={handleKeyDown}
          onDoubleClick={(e) => {
            if (!onEdit) return;
            e.stopPropagation();
            onEdit();
          }}
          style={{ width: '100%', height: '100%' }}
          className={`relative ${
            isSelected ? 'outline outline-2 outline-offset-1 outline-purple-500' : ''
          }`}
        >
          {children}

          {/* Rotation handle (only when selected and canMove) */}
          {isSelected && canMove && (
            <div
              aria-hidden="true"
              onPointerDown={startRotation}
              style={{
                position: 'absolute',
                top: -ROTATION_HANDLE_OFFSET,
                left: '50%',
                transform: 'translateX(-50%)',
                width: 16,
                height: 16,
                borderRadius: '50%',
                background: '#7c3aed',
                cursor: 'crosshair',
                zIndex: 10,
                boxShadow: '0 0 0 2px white',
              }}
              title="Rotate"
            />
          )}
          {/* Rotation handle stem */}
          {isSelected && canMove && (
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                top: -ROTATION_HANDLE_OFFSET + 8,
                left: '50%',
                transform: 'translateX(-50%)',
                width: 1,
                height: ROTATION_HANDLE_OFFSET - 8,
                background: '#7c3aed',
                pointerEvents: 'none',
                zIndex: 9,
              }}
            />
          )}
        </div>
      </Rnd>
    </>
  );
}
