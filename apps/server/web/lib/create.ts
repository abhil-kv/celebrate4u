'use client';

// Create-flow data hooks: event types, templates for an event, and draft creation.

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  CreateDraftInput,
  CreateDraftResponse,
  DraftListResponse,
  DraftResponse,
  EventType,
  EventTypesResponse,
  InvitationMetadata,
  TemplatesResponse,
  UpdateDraftResponse,
} from '@lets-celebrate/shared';
import { api } from './api';

export const draftsApi = {
  list: () => api<DraftListResponse>('/api/drafts'),
  create: (json: CreateDraftInput) =>
    api<CreateDraftResponse>('/api/drafts', { method: 'POST', json }),
  remove: (id: string) =>
    api<void>(`/api/drafts/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  get: (id: string) => api<DraftResponse>(`/api/drafts/${encodeURIComponent(id)}`),
  update: (id: string, metadata: InvitationMetadata) =>
    api<UpdateDraftResponse>(`/api/drafts/${encodeURIComponent(id)}`, {
      method: 'PUT',
      json: { metadata },
    }),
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

/** The signed-in user's drafts, always fresh (the editor autosaves them). */
export function useMyDrafts() {
  return useQuery({
    queryKey: ['drafts'],
    queryFn: draftsApi.list,
    staleTime: 0,
    refetchOnMount: 'always',
  });
}

export function useDeleteDraft() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: draftsApi.remove,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['drafts'] }),
  });
}

/**
 * Always loads fresh from the server: the editor autosaves, so a cached older copy
 * must never be used as the starting point (it would overwrite newer data).
 */
export function useDraft(id: string) {
  return useQuery({
    queryKey: ['draft', id],
    queryFn: () => draftsApi.get(id),
    staleTime: 0,
    gcTime: 0,
    refetchOnMount: 'always',
    refetchOnWindowFocus: false,
    retry: false,
  });
}
