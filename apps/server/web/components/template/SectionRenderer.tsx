'use client';

/**
 * SectionRenderer
 *
 * Renders one metadata Section. Layout model:
 *   - The section box is a positioned container with a known aspect ratio.
 *   - Each element is absolutely positioned inside it at (x%, y%) with size (w% x h%).
 *   - On mobile (device="mobile") we apply element.layout.breakpoints.mobile overrides.
 *   - z-index comes from element.layout.z.
 *   - Background can be a colour, image or gradient.
 *   - Scroll-reveal animation is applied to the section box via framer-motion.
 *
 * STEP 8 additions:
 *   - In edit mode, images, texts and elements with editable.move or editable.resize are wrapped in
 *     DraggableElement (react-rnd) for drag/resize/rotate.
 *   - Snap guides rendered during drag via SnapGuides.
 *   - The section box is measured with a ResizeObserver so px ↔ % conversions work.
 *
 * Section visibility: invisible sections are not rendered (the TemplateRenderer handles that).
 */

import React, { useRef, useState, useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type {
  Section,
  InvitationElement,
  LayoutBox,
  SizeLimit,
} from '@lets-celebrate/shared';
import { TextElement } from './elements/TextElement';
import { ImageElement } from './elements/ImageElement';
import { ButtonElement } from './elements/ButtonElement';
import { DividerElement } from './elements/DividerElement';
import { IconElement } from './elements/IconElement';
import { CountdownElement } from './elements/CountdownElement';
import { DraggableElement } from '@/components/editor/DraggableElement';
import { isElementMovable } from '@/lib/editor/commands';

/** Props handed to a template's decorative overlay for one section. */
export interface DecorOverlayProps {
  section: Section;
  device: 'desktop' | 'tablet' | 'mobile';
  /** Lets a decor skip view-only effects (intro animations) while editing. */
  mode?: 'edit' | 'view';
}

export interface SectionRendererProps {
  section: Section;
  device: 'desktop' | 'tablet' | 'mobile';
  mode: 'edit' | 'view';
  /** ISO date string for countdown elements */
  targetDate?: string;
  /**
   * View mode: keep every section within one viewport height. The box narrows to
   * `100svh * aspectRatio` when it would be taller than the screen, and text scales down with it.
   */
  fitViewport?: boolean;
  /** Scroll-reveal timing from the template's motion easing (view mode only). */
  reveal?: { durationMs: number; ease: 'easeOut' | 'easeInOut' | 'circOut' | 'backOut' };
  selectedElementId?: string;
  /** Edit mode: this section is the selected one. */
  isSelected?: boolean;
  /** Edit mode: the text element currently being typed into. */
  editingElementId?: string | null;
  onSelectElement?: (id: string) => void;
  onSelectSection?: (id: string) => void;
  /** Edit mode: double-click / Enter on a text element starts inline editing. */
  onEditElement?: (id: string) => void;
  onTextChange?: (id: string, value: string) => void;
  onStopEditing?: () => void;
  /** Accessible-name builder for edit-mode targets, e.g. element -> "Edit text: Hello". */
  labelFor?: (element: InvitationElement) => string;
  /** Decorative overlay component unique to a template (borders, particles, etc.) */
  DecorOverlay?: React.ComponentType<DecorOverlayProps>;
  /**
   * Manifest size limits per element kind (passed from Canvas for DraggableElement).
   * Keyed by element kind or slot.
   */
  sizeLimits?: Record<string, SizeLimit>;
}

/** Resolve the layout for the current device, merging mobile override when applicable. */
export function resolveLayout(element: InvitationElement, isMobile: boolean): LayoutBox {
  const base = element.layout;
  if (isMobile && base.breakpoints?.mobile) {
    return { ...base, ...base.breakpoints.mobile };
  }
  return base;
}

/** Build CSS background from a Section.background descriptor. */
function buildSectionBackground(bg: Section['background']): React.CSSProperties {
  if (bg.type === 'color') return { backgroundColor: bg.value };
  if (bg.type === 'gradient') return { background: bg.value };
  if (bg.type === 'image') {
    return {
      backgroundImage: `url("${bg.value}")`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
    };
  }
  return {};
}

/** Scroll-reveal variants (Framer Motion). */
const sectionVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' as const } },
};

/** Width the layouts and px font sizes were designed for, per device. */
const DESIGN_WIDTH = { desktop: 1200, tablet: 768, mobile: 390 } as const;

export function SectionRenderer({
  section,
  reveal,
  fitViewport,
  device,
  mode,
  targetDate,
  selectedElementId,
  isSelected: sectionSelected,
  editingElementId,
  onSelectElement,
  onSelectSection,
  onEditElement,
  onTextChange,
  onStopEditing,
  labelFor,
  DecorOverlay,
  sizeLimits,
}: SectionRendererProps) {
  const prefersReduced = useReducedMotion();
  const isEdit = mode === 'edit';
  const isMobile = device === 'mobile';

  // Measure the section box in pixels so DraggableElement can convert % ↔ px.
  const boxRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const fit = !!fitViewport && !isEdit;
  const [boxSize, setBoxSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    if (!isEdit) return;
    const el = boxRef.current;
    if (!el) return;
    const update = () => setBoxSize({ w: el.offsetWidth, h: el.offsetHeight });
    update();
    const obs = new ResizeObserver(update);
    obs.observe(el);
    return () => obs.disconnect();
  }, [isEdit]);

  // Fit mode: shrink the text with the box so a narrower hero keeps its proportions.
  useEffect(() => {
    const wrap = wrapRef.current;
    const box = boxRef.current;
    if (!fit || !wrap || !box) return;
    const base = parseFloat(
      getComputedStyle(wrap.parentElement ?? wrap).getPropertyValue('--t-font-scale'),
    );
    const baseScale = Number.isFinite(base) && base > 0 ? base : 1;
    const update = () => {
      const k = Math.min(1, box.offsetWidth / DESIGN_WIDTH[device]);
      wrap.style.setProperty('--t-font-scale', String(+(baseScale * k).toFixed(3)));
    };
    update();
    const obs = new ResizeObserver(update);
    obs.observe(box);
    return () => {
      obs.disconnect();
      wrap.style.removeProperty('--t-font-scale');
    };
  }, [fit, device]);

  const aspectRatio = isMobile
    ? (section.mobileAspectRatio ?? section.aspectRatio)
    : section.aspectRatio;

  const bg = buildSectionBackground(section.background);

  // Overlay colour for image/gradient backgrounds.
  const overlayStyle: React.CSSProperties =
    section.background.overlayOpacity > 0
      ? {
          position: 'absolute',
          inset: 0,
          background: `rgba(0,0,0,${section.background.overlayOpacity})`,
          pointerEvents: 'none',
          zIndex: 0,
        }
      : {};

  const sectionStyle: React.CSSProperties = {
    position: 'relative',
    width: '100%',
    aspectRatio: String(aspectRatio),
    overflow: 'hidden',
    ...(fit
      ? { width: `min(100%, calc(100svh * ${aspectRatio}))`, margin: '0 auto' }
      : {}),
    ...bg,
    // Edit mode: ring drawn inside the box (the box clips outside outlines).
    ...(isEdit && sectionSelected ? { boxShadow: 'inset 0 0 0 3px #7c3aed' } : {}),
  };

  // The editor shows content immediately: a scroll-reveal would leave sections invisible.
  const variants =
    prefersReduced || isEdit
      ? { hidden: {}, visible: {} }
      : reveal
        ? {
            hidden: sectionVariants.hidden,
            visible: {
              ...sectionVariants.visible,
              transition: { duration: reveal.durationMs / 1000, ease: reveal.ease },
            },
          }
        : sectionVariants;

  // Sort elements by z-index for rendering order.
  const sorted = [...section.elements].sort((a, b) => a.layout.z - b.layout.z);

  function handleSectionClick() {
    if (isEdit && onSelectSection) {
      onSelectSection(section.id);
    }
  }

  const box = (
    <motion.div
      ref={boxRef}
      style={sectionStyle}
      initial={isEdit ? false : 'hidden'}
      whileInView="visible"
      viewport={{ once: true, amount: 0.15 }}
      variants={variants}
      data-section-id={section.id}
      data-section-type={section.type}
      onClick={handleSectionClick}
    >
      {/* Overlay for image/gradient backgrounds */}
      {section.background.overlayOpacity > 0 && <div style={overlayStyle} />}

      {/* Template-specific decorative overlay (borders, particles…) */}
      {DecorOverlay && <DecorOverlay section={section} device={device} mode={mode} />}

      {/* Elements */}
      {sorted.map((el) => {
        const layout = resolveLayout(el, isMobile);
        const isSelected = selectedElementId === el.id;
        const editing = isEdit && editingElementId === el.id;

        // In edit mode with a measured box, use DraggableElement for moveable elements.
        const canMove = isElementMovable(el);
        const useDraggable = isEdit && boxSize.w > 0 && (canMove || el.editable.resize);

        if (useDraggable) {
          const siblingLayouts = section.elements
            .filter((e) => e.id !== el.id)
            .map((e) => resolveLayout(e, isMobile));

          const limit: SizeLimit | undefined =
            el.slot && sizeLimits?.[el.slot]
              ? sizeLimits[el.slot]
              : el.kind in (sizeLimits ?? {})
                ? sizeLimits![el.kind as keyof typeof sizeLimits]
                : undefined;

          return (
            <DraggableElement
              key={el.id}
              element={el}
              canMove={canMove}
              editing={editing}
              label={labelFor?.(el)}
              onEdit={el.kind === 'text' ? () => onEditElement?.(el.id) : undefined}
              layout={layout}
              mobile={isMobile}
              sectionW={boxSize.w}
              sectionH={boxSize.h}
              siblings={siblingLayouts}
              sizeLimits={limit}
              isSelected={isSelected}
              onSelect={() => onSelectElement?.(el.id)}
            >
              {renderElementContent(el, {
                mode,
                isSelected,
                editing,
                onSelectElement,
                onEditElement,
                onTextChange,
                onStopEditing,
                labelFor,
                targetDate,
              })}
            </DraggableElement>
          );
        }

        // Fallback: static absolute placement (view mode, or non-draggable element).
        const elStyle: React.CSSProperties = {
          position: 'absolute',
          left: `${layout.x}%`,
          top: `${layout.y}%`,
          width: `${layout.w}%`,
          height: `${layout.h}%`,
          zIndex: layout.z,
          transform: layout.rotation ? `rotate(${layout.rotation}deg)` : undefined,
        };

        // Edit mode: every element is a keyboard-reachable target
        const editA11y: React.HTMLAttributes<HTMLDivElement> = isEdit
          ? {
              tabIndex: 0,
              role: 'button',
              'aria-label': labelFor?.(el),
              'aria-pressed': isSelected,
              onKeyDown: (e) => {
                if (e.target !== e.currentTarget) return;
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  if (isSelected && el.kind === 'text') onEditElement?.(el.id);
                  else onSelectElement?.(el.id);
                }
              },
              onDoubleClick: (e) => {
                if (el.kind !== 'text') return;
                e.stopPropagation();
                onEditElement?.(el.id);
              },
            }
          : {};

        return (
          <div
            key={el.id}
            style={elStyle}
            data-element-wrapper={el.id}
            {...(editing ? {} : editA11y)}
          >
            {renderElementContent(el, {
              mode,
              isSelected,
              editing,
              onSelectElement,
              onEditElement,
              onTextChange,
              onStopEditing,
              labelFor,
              targetDate,
            })}
          </div>
        );
      })}
    </motion.div>
  );

  if (!fit) return box;
  // The wrapper carries the section background edge to edge behind the narrower box.
  return (
    <div
      ref={wrapRef}
      style={{ width: '100%', overflow: 'hidden', ...bg }}
      data-fit-viewport
    >
      {box}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Element content renderer (shared between draggable and static paths)
// ---------------------------------------------------------------------------

interface RenderContext {
  mode: 'edit' | 'view';
  isSelected: boolean;
  editing: boolean;
  onSelectElement?: (id: string) => void;
  onEditElement?: (id: string) => void;
  onTextChange?: (id: string, value: string) => void;
  onStopEditing?: () => void;
  labelFor?: (element: InvitationElement) => string;
  targetDate?: string;
}

function renderElementContent(el: InvitationElement, ctx: RenderContext) {
  const commonProps = {
    element: el,
    mode: ctx.mode,
    onSelect: ctx.onSelectElement,
    isSelected: ctx.isSelected,
  };

  if (el.kind === 'text')
    return (
      <TextElement
        {...commonProps}
        editing={ctx.editing}
        onChange={ctx.onTextChange}
        onStopEditing={ctx.onStopEditing}
        editLabel={ctx.labelFor?.(el)}
      />
    );
  if (el.kind === 'image') return <ImageElement {...commonProps} />;
  if (el.kind === 'button') return <ButtonElement {...commonProps} />;
  if (el.kind === 'divider') return <DividerElement {...commonProps} />;
  if (el.kind === 'icon') return <IconElement {...commonProps} />;
  if (el.kind === 'countdown')
    return <CountdownElement {...commonProps} targetDate={ctx.targetDate} />;
  return null;
}
