'use client';

// Publishing helpers for the preview and submit screens: reading the freshest copy of a draft,
// the submit request, links back into the editor, QR codes and share links.

import { useCallback, useMemo } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { generate } from 'lean-qr';
import { toSvgDataURL } from 'lean-qr/extras/svg';
import {
  buildChecklist,
  validateMetadata,
  type ChecklistItem,
  type ChecklistTarget,
  type InvitationMetadata,
  type PublishInvitationResponse,
} from '@lets-celebrate/shared';
import { getTemplate } from '@/templates';
import { api } from './api';
import { useMe } from './auth';
import { draftsApi, useDraft } from './create';
import { loadDraftFromStorage } from './editor/storage';

// ---------------------------------------------------------------------------
// Freshest copy of the draft
// ---------------------------------------------------------------------------

/**
 * The editor saves to this browser first and to the server a few seconds later, so after leaving
 * the editor the newest edits can still be local only. This picks the newer of the two, using
 * the same rule as the editor's own conflict check.
 */
export function useLatestDraft(draftId: string) {
  const { data: user } = useMe();
  const query = useDraft(draftId);
  const server = query.data?.draft;
  const userId = user?.id;

  const local = useMemo(() => {
    if (!server || !userId || typeof window === 'undefined') return null;
    const record = loadDraftFromStorage(window.localStorage, userId, draftId);
    if (!record) return null;
    const newer =
      new Date(record.savedAt).getTime() > new Date(server.updatedAt).getTime() &&
      record.metadata.meta.updatedAt !== server.metadata.meta.updatedAt;
    return newer ? record.metadata : null;
  }, [server, userId, draftId]);

  /** Writes browser-only edits to the server so a submit publishes what the user sees. */
  const syncToServer = useCallback(async (): Promise<void> => {
    if (!local) return;
    await draftsApi.update(draftId, local);
  }, [local, draftId]);

  return {
    isLoading: query.isLoading,
    error: query.error,
    draft: server,
    invitation: query.data?.invitation,
    metadata: local ?? server?.metadata,
    hasUnsyncedEdits: local !== null,
    syncToServer,
  };
}

// ---------------------------------------------------------------------------
// Checklist
// ---------------------------------------------------------------------------

export interface SchemaProblem {
  id: string;
  path: string;
  message: string;
  target?: ChecklistTarget;
}

function schemaProblem(
  metadata: InvitationMetadata,
  path: (string | number)[],
  message: string,
): SchemaProblem {
  const joined = path.join('.');
  let target: ChecklistTarget | undefined;
  if (path[0] === 'sections' && typeof path[1] === 'number') {
    const section = metadata.sections[path[1]];
    if (section) {
      target = { sectionId: section.id };
      if (path[2] === 'elements' && typeof path[3] === 'number') {
        const element = section.elements[path[3]];
        if (element) target.elementId = element.id;
      }
    }
  } else if (path[0] === 'eventData' || path[0] === 'meta') {
    target = { tab: 'event' };
  }
  return { id: `schema:${joined}`, path: joined, message, ...(target ? { target } : {}) };
}

/** The shared checklist, plus any schema problems, each with a place to jump to. */
export function useSubmitChecklist(
  metadata: InvitationMetadata | undefined,
  templateId: string | undefined,
  draftId: string,
): { items: ChecklistItem[]; schemaErrors: SchemaProblem[] } {
  return useMemo(() => {
    if (!metadata || !templateId) return { items: [], schemaErrors: [] };
    let defaults: InvitationMetadata | undefined;
    try {
      defaults = getTemplate(templateId).createDefaultMetadata(draftId);
    } catch {
      defaults = undefined;
    }
    const checked = validateMetadata(metadata);
    return {
      items: buildChecklist(metadata, { defaults }),
      schemaErrors: checked.success
        ? []
        : checked.issues.map((i) => schemaProblem(metadata, i.path, i.message)),
    };
  }, [metadata, templateId, draftId]);
}

/** Editor URL that selects the element (or section, or tab) a checklist item points at. */
export function editorHref(draftId: string, target?: ChecklistTarget): string {
  const base = `/editor/${encodeURIComponent(draftId)}`;
  if (!target) return base;
  const params = new URLSearchParams();
  if (target.elementId) params.set('element', target.elementId);
  if (target.sectionId) params.set('section', target.sectionId);
  if (target.tab) params.set('tab', target.tab);
  const query = params.toString();
  return query ? `${base}?${query}` : base;
}

export interface EditorFocus {
  elementId?: string;
  sectionId?: string;
  tab?: 'event';
}

/** Reads what editorHref() put in the URL. Ids are only ever used to look things up. */
export function readEditorFocus(search: string): EditorFocus {
  const params = new URLSearchParams(search);
  const focus: EditorFocus = {};
  const element = params.get('element');
  const section = params.get('section');
  if (element) focus.elementId = element;
  if (section) focus.sectionId = section;
  if (params.get('tab') === 'event') focus.tab = 'event';
  return focus;
}

// ---------------------------------------------------------------------------
// Submit
// ---------------------------------------------------------------------------

export function usePublishInvitation() {
  return useMutation({
    mutationFn: (draftId: string) =>
      api<PublishInvitationResponse>('/api/invitations', {
        method: 'POST',
        json: { draftId },
      }),
  });
}

// ---------------------------------------------------------------------------
// QR code and sharing
// ---------------------------------------------------------------------------

/** An SVG data URL for the QR code of `text`. Generated in the browser; nothing is sent out. */
export function qrDataUrl(text: string): string {
  return toSvgDataURL(generate(text), { on: '#000000', off: '#ffffff', pad: 2 });
}

export function useQrDataUrl(text: string): string | undefined {
  return useQuery({
    queryKey: ['qr', text],
    queryFn: () => qrDataUrl(text),
    staleTime: Infinity,
  }).data;
}

export interface ShareLinks {
  whatsapp: string;
  email: string;
  instagram: string;
}

export function shareLinks(opts: { message: string; emailSubject: string }): ShareLinks {
  return {
    whatsapp: `https://wa.me/?text=${encodeURIComponent(opts.message)}`,
    email: `mailto:?subject=${encodeURIComponent(opts.emailSubject)}&body=${encodeURIComponent(opts.message)}`,
    // Instagram has no web share intent: the link is copied and Instagram is opened.
    instagram: 'https://www.instagram.com/',
  };
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
