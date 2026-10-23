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
   * Keyed by section id (stable uuid) or section type string.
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

  // Build a target datetime string from eventData for countdown elements.
  const targetDate =
    eventData.date && eventData.time
      ? `${eventData.date}T${eventData.time}${eventData.timezone ? `[${eventData.timezone}]` : ''}`
      : eventData.date
        ? `${eventData.date}T00:00:00`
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
              DecorOverlay={decors?.[section.id] ?? decors?.[section.type]}
            />
          ))}
      </div>
    </ThemeProvider>
  );
}
