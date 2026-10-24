'use client';

// Create-flow data hooks: event types, templates for an event, and draft creation.

import { useMutation, useQuery } from '@tanstack/react-query';
import type {
  CreateDraftInput,
  CreateDraftResponse,
  DraftResponse,
  EventType,
  EventTypesResponse,
  TemplatesResponse,
} from '@lets-celebrate/shared';
import { api } from './api';

export const draftsApi = {
  create: (json: CreateDraftInput) =>
    api<CreateDraftResponse>('/api/drafts', { method: 'POST', json }),
  get: (id: string) => api<DraftResponse>(`/api/drafts/${encodeURIComponent(id)}`),
};

export function useEventTypes() {
  return useQuery({
    queryKey: ['event-types'],
    queryFn: () => api<EventTypesResponse>('/api/event-types'),
    staleTime: Infinity,
  });
}

export function useTemplates(eventType: EventType) {
  return useQuery({
    queryKey: ['templates', eventType],
    queryFn: () =>
      api<TemplatesResponse>(`/api/templates?eventType=${encodeURIComponent(eventType)}`),
    staleTime: Infinity,
  });
}

export function useCreateDraft() {
  return useMutation({ mutationFn: draftsApi.create });
}

export function useDraft(id: string) {
  return useQuery({ queryKey: ['draft', id], queryFn: () => draftsApi.get(id) });
}
