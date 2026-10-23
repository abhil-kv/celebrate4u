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
 * Section visibility: invisible sections are not rendered (the TemplateRenderer handles that).
 */

import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { Section, InvitationElement, LayoutBox } from '@lets-celebrate/shared';
import { TextElement } from './elements/TextElement';
import { ImageElement } from './elements/ImageElement';
import { ButtonElement } from './elements/ButtonElement';
import { DividerElement } from './elements/DividerElement';
import { IconElement } from './elements/IconElement';
import { CountdownElement } from './elements/CountdownElement';

/** Props handed to a template's decorative overlay for one section. */
export interface DecorOverlayProps {
  section: Section;
  device: 'desktop' | 'tablet' | 'mobile';
}

export interface SectionRendererProps {
  section: Section;
  device: 'desktop' | 'tablet' | 'mobile';
  mode: 'edit' | 'view';
  /** ISO date string for countdown elements */
  targetDate?: string;
  selectedElementId?: string;
  onSelectElement?: (id: string) => void;
  onSelectSection?: (id: string) => void;
  /** Decorative overlay component unique to a template (borders, particles, etc.) */
  DecorOverlay?: React.ComponentType<DecorOverlayProps>;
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

export function SectionRenderer({
  section,
  device,
  mode,
  targetDate,
  selectedElementId,
  onSelectElement,
  onSelectSection,
  DecorOverlay,
}: SectionRendererProps) {
  const prefersReduced = useReducedMotion();
  const isMobile = device === 'mobile';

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
    ...bg,
  };

  const variants = prefersReduced ? { hidden: {}, visible: {} } : sectionVariants;

  // Sort elements by z-index for rendering order.
  const sorted = [...section.elements].sort((a, b) => a.layout.z - b.layout.z);

  function handleSectionClick() {
    if (mode === 'edit' && onSelectSection) {
      onSelectSection(section.id);
    }
  }

  return (
    <motion.div
      style={sectionStyle}
      initial="hidden"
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
      {DecorOverlay && <DecorOverlay section={section} device={device} />}

      {/* Elements */}
      {sorted.map((el) => {
        const layout = resolveLayout(el, isMobile);
        const elStyle: React.CSSProperties = {
          position: 'absolute',
          left: `${layout.x}%`,
          top: `${layout.y}%`,
          width: `${layout.w}%`,
          height: `${layout.h}%`,
          zIndex: layout.z,
          transform: layout.rotation ? `rotate(${layout.rotation}deg)` : undefined,
        };

        const isSelected = selectedElementId === el.id;

        const commonProps = {
          element: el,
          mode,
          onSelect: onSelectElement,
          isSelected,
        };

        return (
          <div key={el.id} style={elStyle} data-element-wrapper={el.id}>
            {el.kind === 'text' && <TextElement {...commonProps} />}
            {el.kind === 'image' && <ImageElement {...commonProps} />}
            {el.kind === 'button' && <ButtonElement {...commonProps} />}
            {el.kind === 'divider' && <DividerElement {...commonProps} />}
            {el.kind === 'icon' && <IconElement {...commonProps} />}
            {el.kind === 'countdown' && (
              <CountdownElement {...commonProps} targetDate={targetDate} />
            )}
          </div>
        );
      })}
    </motion.div>
  );
}
