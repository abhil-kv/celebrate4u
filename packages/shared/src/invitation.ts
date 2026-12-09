// packages/shared/src/invitation.ts
// Contracts for publishing: the stored Invitation as the client sees it, and the request/response
// shapes of /api/invitations.

import { z } from 'zod';
import type { EventType } from './eventTypes';

export const INVITATION_STATUSES = ['published', 'unpublished'] as const;
export type InvitationStatus = (typeof INVITATION_STATUSES)[number];

/** Length of the public hash in `/i/<hash>`. */
export const INVITATION_HASH_LENGTH = 12;
export const INVITATION_HASH_REGEX = /^[0-9A-Za-z]{12}$/;

/** How many previous versions are kept per invitation. */
export const MAX_INVITATION_VERSIONS = 10;

// ---------------------------------------------------------------------------
// Request schemas
// ---------------------------------------------------------------------------

/** POST /api/invitations: publish a draft (or update the invitation the draft is linked to). */
export const publishInvitationSchema = z
  .object({ draftId: z.string().regex(/^[a-f0-9]{24}$/i, 'Invalid draft id') })
  .strict();
export type PublishInvitationInput = z.infer<typeof publishInvitationSchema>;

/** PUT /api/invitations/:id. The metadata is validated by the route (path-level issues). */
export const updateInvitationSchema = z.object({ metadata: z.unknown() }).strict();
export type UpdateInvitationInput = z.infer<typeof updateInvitationSchema>;

/** PATCH /api/invitations/:id/status */
export const invitationStatusSchema = z
  .object({ status: z.enum(INVITATION_STATUSES) })
  .strict();
export type InvitationStatusInput = z.infer<typeof invitationStatusSchema>;

// ---------------------------------------------------------------------------
// Responses
// ---------------------------------------------------------------------------

export interface InvitationSummaryDto {
  id: string;
  hash: string;
  /** Public address: `${APP_BASE_URL}/i/${hash}`. */
  url: string;
  eventType: EventType;
  templateId: string;
  templateNo: number;
  /** The draft this invitation is edited through, if it still exists. */
  draftId?: string;
  title: string;
  status: InvitationStatus;
  version: number;
  views: number;
  createdAt: string;
  updatedAt: string;
}

export interface InvitationResponse {
  invitation: InvitationSummaryDto;
}

export interface InvitationListResponse {
  invitations: InvitationSummaryDto[];
}

export interface PublishInvitationResponse {
  id: string;
  hash: string;
  url: string;
  version: number;
  /** True the first time a draft is published; false when an existing invitation was updated. */
  created: boolean;
}

/** A copy of a published invitation is a new draft: it only gets its own link once submitted. */
export interface DuplicateInvitationResponse {
  draftId: string;
}

/** The invitation a draft has been published as, returned with GET /api/drafts/:id. */
export interface DraftInvitationDto {
  id: string;
  hash: string;
  url: string;
  version: number;
  status: InvitationStatus;
}
