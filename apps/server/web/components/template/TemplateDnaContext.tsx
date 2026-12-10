'use client';

/**
 * Carries the per-template element variants (button, divider, countdown) from TemplateRenderer
 * down to the element components. Templates without a DNA entry get the neutral defaults.
 */

import { createContext, useContext } from 'react';
import type {
  ButtonVariant,
  CountdownVariant,
  DividerVariant,
} from '@/templates/_shared/dna/weddingTheme';

export interface TemplateDnaValue {
  button?: ButtonVariant;
  divider?: DividerVariant;
  countdown?: CountdownVariant;
}

export const TemplateDnaContext = createContext<TemplateDnaValue>({});

export function useTemplateDna(): TemplateDnaValue {
  return useContext(TemplateDnaContext);
}
