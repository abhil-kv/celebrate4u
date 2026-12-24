'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminApi, ApiError } from './api';
import type { InvitationMetadata } from '@lets-celebrate/shared';

export const ADMIN_ME_KEY = ['admin', 'me'] as const;
export const ADMIN_TEMPLATES_KEY = ['admin', 'templates'] as const;
export const adminTemplateKey = (templateId: string) =>
  ['admin', 'template', templateId] as const;

/** Current admin; `data` is null when logged out or unauthorized. */
export function useAdminMe() {
  return useQuery({
    queryKey: ADMIN_ME_KEY,
    queryFn: async () => {
      try {
        return (await adminApi.me()).admin;
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) return null;
        throw err;
      }
    },
    staleTime: 60_000,
    retry: false,
  });
}

export function useAdminLogin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminApi.login,
    onSuccess: ({ admin }) => qc.setQueryData(ADMIN_ME_KEY, admin),
  });
}

export function useAdminGoogleAuth() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminApi.google,
    onSuccess: ({ admin }) => qc.setQueryData(ADMIN_ME_KEY, admin),
  });
}

export function useAdminLogout() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminApi.logout,
    onSuccess: () => {
      qc.setQueryData(ADMIN_ME_KEY, null);
      qc.removeQueries({ predicate: (q) => q.queryKey[0] === 'admin' });
    },
  });
}

export function useAdminTemplates() {
  return useQuery({
    queryKey: ADMIN_TEMPLATES_KEY,
    queryFn: async () => {
      const res = await adminApi.getTemplates();
      return res.templates;
    },
    staleTime: 30_000,
  });
}

export function useAdminTemplate(templateId: string) {
  return useQuery({
    queryKey: adminTemplateKey(templateId),
    queryFn: async () => {
      return adminApi.getTemplate(templateId);
    },
    staleTime: 30_000,
    enabled: Boolean(templateId),
  });
}

export function useAdminUpdateTemplate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      templateId,
      price,
      metadata,
    }: {
      templateId: string;
      price?: number;
      metadata?: InvitationMetadata;
    }) => adminApi.updateTemplate(templateId, { price, metadata }),
    onSuccess: (_data, { templateId }) => {
      qc.invalidateQueries({ queryKey: ADMIN_TEMPLATES_KEY });
      qc.invalidateQueries({ queryKey: adminTemplateKey(templateId) });
    },
  });
}
