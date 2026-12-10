/**
 * Template decor registry — templateId -> { sectionKey -> decorative overlay component }.
 * TemplateRenderer uses it automatically, so the gallery, editor, preview and public page
 * all render the same decorations. Templates without entries render with no overlay.
 */

import type { ComponentType } from 'react';
import type { DecorOverlayProps } from '@/components/template/SectionRenderer';
import { decors as wedding01 } from './wedding/wedding-01-royal-mandap/decor';
import { decors as wedding02 } from './wedding/wedding-02-minimal-botanical/decor';
import { decors as wedding03 } from './wedding/wedding-03-neon-mandap/decor';
import { decors as wedding04 } from './wedding/wedding-04-cosmic-saptapadi/decor';
import { decors as wedding05 } from './wedding/wedding-05-arabesque-aurora/decor';
import { decors as wedding06 } from './wedding/wedding-06-midnight-nikah/decor';
import { decors as wedding07 } from './wedding/wedding-07-stained-light/decor';
import { decors as wedding08 } from './wedding/wedding-08-celestial-vows/decor';
import { decors as wedding09 } from './wedding/wedding-09-phulkari-neo/decor';
import { decors as wedding10 } from './wedding/wedding-10-anand-karaj-glow/decor';

export type DecorMap = Record<string, ComponentType<DecorOverlayProps>>;

const byTemplate: Record<string, DecorMap> = {
  'wedding-01': wedding01,
  'wedding-02': wedding02,
  'wedding-03': wedding03,
  'wedding-04': wedding04,
  'wedding-05': wedding05,
  'wedding-06': wedding06,
  'wedding-07': wedding07,
  'wedding-08': wedding08,
  'wedding-09': wedding09,
  'wedding-10': wedding10,
};

export function getTemplateDecors(templateId: string): DecorMap | undefined {
  return byTemplate[templateId];
}
