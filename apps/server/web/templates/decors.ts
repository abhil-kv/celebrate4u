/**
 * Template decor registry — templateId -> { sectionKey -> decorative overlay component }.
 * TemplateRenderer uses it automatically, so the gallery, editor, preview and public page
 * all render the same decorations. Templates without entries render with no overlay.
 */

import type { ComponentType } from 'react';
import type { DecorOverlayProps } from '@/components/template/SectionRenderer';
import { decors as wedding01 } from './wedding/wedding-01-royal-mandap/decor';

export type DecorMap = Record<string, ComponentType<DecorOverlayProps>>;

const byTemplate: Record<string, DecorMap> = {
  'wedding-01': wedding01,
};

export function getTemplateDecors(templateId: string): DecorMap | undefined {
  return byTemplate[templateId];
}
