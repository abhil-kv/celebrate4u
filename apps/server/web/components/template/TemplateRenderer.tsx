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

import React from 'react';
import type { InvitationMetadata } from '@lets-celebrate/shared';
import { getTemplateDecors } from '@/templates/decors';
import { zonedDateTimeToIso } from '@/lib/zonedTime';
import { ThemeProvider } from './ThemeProvider';
import { SectionRenderer } from './SectionRenderer';
import type { SectionRendererProps } from './SectionRenderer';

export interface TemplateRendererProps {
  metadata: InvitationMetadata;
  mode: 'edit' | 'view';
  device?: 'desktop' | 'tablet' | 'mobile';
  // Edit-mode callbacks
  selectedElementId?: string;
  onSelectElement?: (elementId: string) => void;
  onSelectSection?: (sectionId: string) => void;
  /**
   * Per-section decorative overlays from the template itself.
   * Keyed by section id (stable uuid), section type, or "*" (any section).
   * Defaults to the decor registered for `metadata.meta.templateId`.
   */
  decors?: Record<string, SectionRendererProps['DecorOverlay']>;
  className?: string;
}

export function TemplateRenderer({
  metadata,
  mode,
  device = 'desktop',
  selectedElementId,
  onSelectElement,
  onSelectSection,
  decors,
  className,
}: TemplateRendererProps) {
  const { theme, sections, eventData } = metadata;
  const templateDecors = decors ?? getTemplateDecors(metadata.meta.templateId);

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
      style={{ maxWidth, margin: '0 auto' } as React.CSSProperties}
    >
      <div
        style={{
          background: 'var(--t-bg)',
          color: 'var(--t-text)',
          fontFamily: 'var(--t-font-body)',
          overflowX: 'hidden',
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
              onSelectElement={onSelectElement}
              onSelectSection={onSelectSection}
              DecorOverlay={
                templateDecors?.[section.id] ??
                templateDecors?.[section.type] ??
                templateDecors?.['*']
              }
            />
          ))}
      </div>
    </ThemeProvider>
  );
}
