'use client';

/**
 * TemplateActionContext
 *
 * Supplies eventData, invitation title, and shareUrl from TemplateRenderer
 * to interactive elements (e.g. ButtonElement for calendar/map/share actions)
 * without threading props through SectionRenderer.
 */

import { createContext, useContext } from 'react';
import type { EventData } from '@lets-celebrate/shared';

export interface TemplateActionContextValue {
  eventData?: EventData;
  title?: string;
  shareUrl?: string;
}

export const TemplateActionContext = createContext<TemplateActionContextValue>({});

export function useTemplateAction(): TemplateActionContextValue {
  return useContext(TemplateActionContext);
}
