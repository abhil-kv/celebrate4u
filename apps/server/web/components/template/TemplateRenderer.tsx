'use client';

/**
 * TemplateRenderer
 *
 * The top-level renderer. Given `InvitationMetadata` and a `mode`, it:
 *  1. Wraps everything in a ThemeProvider (CSS variables + Google Fonts).
 *  2. Iterates `metadata.sections` in order, skipping invisible ones.
 *  3. Delegates each section to SectionRenderer.
 *  4. In edit mode it exposes selection callbacks so the editor can hook in.
 *
 * Usage (view):   <TemplateRenderer metadata={m} mode="view" device="mobile" />
 * Usage (edit):   <TemplateRenderer metadata={m} mode="edit" device="desktop"
 *                   selectedElementId={id} onSelectElement={fn} onSelectSection={fn} />
 */

import React, { useEffect } from 'react';
import type {
  InvitationElement,
  InvitationMetadata,
  SizeLimit,
} from '@lets-celebrate/shared';
import { getTemplateDecors } from '@/templates/decors';
import { zonedDateTimeToIso } from '@/lib/zonedTime';
import { loadGoogleFont } from '@/lib/fonts';
import { ThemeProvider } from './ThemeProvider';
import { SectionRenderer } from './SectionRenderer';
import type { SectionRendererProps } from './SectionRenderer';
import { patternImage, patternSize } from './patterns';
import { TemplateDnaContext } from './TemplateDnaContext';
import { TemplateActionContext } from './TemplateActionContext';
import { PhotoFrameContext } from './PhotoFrameContext';
import { getPhotoFrames } from '@/templates/_shared/photoFrames';
import { getWeddingDna, weddingTokenVars } from '@/templates/_shared/dna/weddingTheme';

export interface TemplateRendererProps {
  metadata: InvitationMetadata;
  mode: 'edit' | 'view';
  device?: 'desktop' | 'tablet' | 'mobile';
  // Edit-mode state and callbacks
  selectedElementId?: string;
  selectedSectionId?: string;
  editingElementId?: string | null;
  onSelectElement?: (elementId: string) => void;
  onSelectSection?: (sectionId: string) => void;
  onEditElement?: (elementId: string) => void;
  onTextChange?: (elementId: string, value: string) => void;
  onStopEditing?: () => void;
  labelFor?: (element: InvitationElement) => string;
  /**
   * Per-section decorative overlays from the template itself.
   * Keyed by section id (stable uuid), section type, or "*" (any section).
   * Defaults to the decor registered for `metadata.meta.templateId`.
   */
  decors?: Record<string, SectionRendererProps['DecorOverlay']>;
  /** Manifest size limits forwarded to DraggableElement (edit mode only). */
  sizeLimits?: Record<string, SizeLimit>;
  className?: string;
  /** View mode: keep each section within one viewport height (full-width views). */
  fitToViewport?: boolean;
  /** Public invitation URL used by share buttons in view mode. */
  shareUrl?: string;
  /** Override the inline style applied to the ThemeProvider root (e.g. to clear maxWidth). */
  style?: React.CSSProperties;
}

export function TemplateRenderer({
  metadata,
  mode,
  device = 'desktop',
  selectedElementId,
  selectedSectionId,
  editingElementId,
  onSelectElement,
  onSelectSection,
  onEditElement,
  onTextChange,
  onStopEditing,
  labelFor,
  decors,
  sizeLimits,
  fitToViewport,
  shareUrl,
  className,
  style: styleProp,
}: TemplateRendererProps) {
  const { theme, sections, eventData } = metadata;
  const pattern = theme.backgroundPattern;
  const patternUrl =
    pattern && pattern.opacity > 0
      ? patternImage(pattern.type, theme.palette.secondary)
      : undefined;
  const templateDecors = decors ?? getTemplateDecors(metadata.meta.templateId);
  const dna = getWeddingDna(metadata.meta.templateId);
  const photoFrames = getPhotoFrames(metadata.meta.templateId);

  // Elements may use fonts that are not theme fonts (the editor lets users pick any allowed
  // family per element), so load every family the document uses, at the weight it asks for.
  useEffect(() => {
    for (const section of sections) {
      for (const el of section.elements) {
        const family = el.style?.fontFamily;
        if (family) loadGoogleFont(family, el.style?.fontWeight ?? 400);
      }
    }
  }, [sections]);

  // Absolute instant (ISO) of the event, for countdown elements.
  const targetDate = eventData.date
    ? zonedDateTimeToIso(eventData.date, eventData.time ?? '00:00', eventData.timezone)
    : undefined;

  // Max-width container mirrors common device widths.
  const maxWidth =
    device === 'mobile' ? '390px' : device === 'tablet' ? '768px' : '1200px';

  return (
    <ThemeProvider
      theme={theme}
      className={className}
      style={
        {
          maxWidth,
          margin: '0 auto',
          ...(dna ? weddingTokenVars(dna) : {}),
          ...styleProp,
        } as React.CSSProperties
      }
    >
      <TemplateDnaContext.Provider
        value={
          dna
            ? { button: dna.button, divider: dna.divider, countdown: dna.countdown }
            : {}
        }
      >
        <TemplateActionContext.Provider
          value={{ eventData, title: metadata.meta.title, shareUrl }}
        >
          <PhotoFrameContext.Provider value={photoFrames}>
            <div
              style={{
                position: 'relative',
                background: 'var(--t-bg)',
                color: 'var(--t-text)',
                fontFamily: 'var(--t-font-body)',
                overflow: 'hidden',
              }}
              data-template-id={metadata.meta.templateId}
              data-template-mode={mode}
            >
              {sections
                .filter((s) => s.visible)
                .map((section) => (
                  <SectionRenderer
                    key={section.id}
                    section={section}
                    device={device}
                    mode={mode}
                    targetDate={targetDate}
                    selectedElementId={selectedElementId}
                    isSelected={selectedSectionId === section.id}
                    editingElementId={editingElementId}
                    onSelectElement={onSelectElement}
                    onSelectSection={onSelectSection}
                    onEditElement={onEditElement}
                    onTextChange={onTextChange}
                    onStopEditing={onStopEditing}
                    labelFor={labelFor}
                    sizeLimits={sizeLimits}
                    fitViewport={fitToViewport}
                    reveal={
                      dna ? { durationMs: dna.easingMs, ease: dna.ease } : undefined
                    }
                    DecorOverlay={
                      templateDecors?.[section.id] ??
                      templateDecors?.[section.type] ??
                      templateDecors?.['*']
                    }
                  />
                ))}
              {patternUrl && pattern && (
                <div
                  aria-hidden="true"
                  data-theme-pattern={pattern.type}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    pointerEvents: 'none',
                    zIndex: 1,
                    backgroundImage: patternUrl,
                    backgroundSize: `${patternSize(pattern.type)}px`,
                    opacity: pattern.opacity,
                  }}
                />
              )}
            </div>
          </PhotoFrameContext.Provider>
        </TemplateActionContext.Provider>
      </TemplateDnaContext.Provider>
    </ThemeProvider>
  );
}
