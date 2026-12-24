// packages/shared/src/createFlow.ts
// Contracts for the create flow: event types -> templates -> draft.

import { z } from 'zod';
import { EventTypeSchema } from './eventTypes';
import type { EventType, EventTypeInfo } from './eventTypes';
import type { DraftInvitationDto } from './invitation';
import type { InvitationMetadata } from './metadata';
import type { TemplateManifest } from './manifest';

// ---------------------------------------------------------------------------
// Request schemas
// ---------------------------------------------------------------------------

/** GET /api/templates?eventType=wedding */
export const templatesQuerySchema = z.object({ eventType: EventTypeSchema }).strict();

/** POST /api/drafts */
export const createDraftSchema = z
  .object({
    eventType: EventTypeSchema,
    templateId: z.string().min(1).max(64),
  })
  .strict();
export type CreateDraftInput = z.infer<typeof createDraftSchema>;

/**
 * PUT /api/drafts/:id (autosave). The metadata is checked with validateMetadata() by the route,
 * so the editor gets path-level issues for the exact field that is wrong.
 */
export const updateDraftSchema = z.object({ metadata: z.unknown() }).strict();
export type UpdateDraftInput = z.infer<typeof updateDraftSchema>;

// ---------------------------------------------------------------------------
// Responses
// ---------------------------------------------------------------------------

export interface EventTypesResponse {
  eventTypes: readonly EventTypeInfo[];
}

/** A template as shown in the gallery: its manifest plus sample (default) metadata. */
export interface TemplateListing {
  manifest: TemplateManifest;
  metadata: InvitationMetadata;
  /** Price in the smallest currency unit (paise for INR). */
  pricePaise: number;
  currency: string;
}

export interface TemplatesResponse {
  templates: TemplateListing[];
}

export interface CreateDraftResponse {
  draftId: string;
}

export interface DraftDto {
  id: string;
  eventType: EventType;
  templateId: string;
  templateNo: number;
  metadata: InvitationMetadata;
  isPaid?: boolean;
  /** Public invite link; only set by the list endpoint for paid, published drafts. */
  inviteUrl?: string;
  updatedAt: string;
}

/** GET /api/drafts: the caller's drafts, newest first (metadata drives the card preview). */
export interface DraftListResponse {
  drafts: DraftDto[];
}

export interface DraftResponse {
  draft: DraftDto;
  /** Present once the draft has been submitted: the link stays the same on later edits. */
  invitation?: DraftInvitationDto;
}

export interface UpdateDraftResponse {
  updatedAt: string;
}
