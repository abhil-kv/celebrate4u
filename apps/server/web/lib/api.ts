// Browser API client. Sends the HttpOnly session cookie, and echoes the CSRF cookie in a
// header on unsafe methods. No tokens are ever stored in JavaScript-accessible storage.

import type {
  AdminAuthResponse,
  AdminMeResponse,
  AuthResponse,
  InvitationMetadata,
  MeResponse,
  MessageResponse,
  TemplateManifest,
  VerifyEmailResponse,
} from '@lets-celebrate/shared';

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public issues?: { path: string; message: string }[],
  ) {
    super(message);
  }
}

function readCookie(name: string): string | undefined {
  if (typeof document === 'undefined') return undefined;
  const match = document.cookie.split('; ').find((c) => c.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.slice(name.length + 1)) : undefined;
}

async function ensureCsrfToken(): Promise<string | undefined> {
  const existing = readCookie('csrf_token');
  if (existing) return existing;
  // The server sets the cookie on any response.
  await fetch('/api/health', { credentials: 'same-origin' });
  return readCookie('csrf_token');
}

async function rawRequest(path: string, init: RequestInit & { json?: unknown }) {
  const method = (init.method ?? 'GET').toUpperCase();
  const headers = new Headers(init.headers);
  if (init.json !== undefined) headers.set('content-type', 'application/json');
  if (method !== 'GET' && method !== 'HEAD') {
    const token = await ensureCsrfToken();
    if (token) headers.set('x-csrf-token', token);
  }
  return fetch(path, {
    ...init,
    method,
    headers,
    credentials: 'same-origin',
    body: init.json !== undefined ? JSON.stringify(init.json) : init.body,
  });
}

export async function api<T>(
  path: string,
  init: RequestInit & { json?: unknown } = {},
): Promise<T> {
  const res = await rawRequest(path, init);
  if (res.status === 204) return undefined as T;

  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = body.error ?? body.message;
    throw new ApiError(
      res.status,
      typeof message === 'string' ? message : 'Something went wrong',
      body.issues,
    );
  }
  return body as T;
}

api.get = <T>(path: string, init?: RequestInit) =>
  api<T>(path, { ...init, method: 'GET' });

api.post = <T>(path: string, json?: unknown, init?: RequestInit) =>
  api<T>(path, { ...init, method: 'POST', json });

api.put = <T>(path: string, json?: unknown, init?: RequestInit) =>
  api<T>(path, { ...init, method: 'PUT', json });

api.delete = <T>(path: string, init?: RequestInit) =>
  api<T>(path, { ...init, method: 'DELETE' });

const AUTH = '/api/v1/auth';

export const authApi = {
  me: () => api<MeResponse>(`${AUTH}/me`),
  register: (json: { email: string }) =>
    api<MessageResponse>(`${AUTH}/register`, { method: 'POST', json }),
  verifyEmail: (json: { token: string }) =>
    api<VerifyEmailResponse>(`${AUTH}/verify-email`, { method: 'POST', json }),
  completeRegistration: (json: {
    registrationToken: string;
    password: string;
    confirmPassword: string;
  }) => api<AuthResponse>(`${AUTH}/complete-registration`, { method: 'POST', json }),
  resendVerification: (json: { email: string }) =>
    api<MessageResponse>(`${AUTH}/resend-verification`, { method: 'POST', json }),
  login: (json: { email: string; password: string }) =>
    api<AuthResponse>(`${AUTH}/login`, { method: 'POST', json }),
  google: (json: { credential: string }) =>
    api<AuthResponse>(`${AUTH}/google`, { method: 'POST', json }),
  linkGoogle: (json: { credential: string }) =>
    api<AuthResponse>(`${AUTH}/google/link`, { method: 'POST', json }),
  logout: () => api<MessageResponse>(`${AUTH}/logout`, { method: 'POST' }),
  forgotPassword: (json: { email: string }) =>
    api<MessageResponse>(`${AUTH}/forgot-password`, { method: 'POST', json }),
  resetPassword: (json: { token: string; password: string; confirmPassword: string }) =>
    api<MessageResponse>(`${AUTH}/reset-password`, { method: 'POST', json }),
};

const ADMIN = '/api/v1/admin';

export interface AdminTemplateItem {
  templateId: string;
  manifest: TemplateManifest;
  metadata: InvitationMetadata;
  price: number;
  updatedAt?: string;
}

export const adminApi = {
  me: () => api<AdminMeResponse>(`${ADMIN}/auth/me`),
  login: (json: { email: string; password: string }) =>
    api<AdminAuthResponse>(`${ADMIN}/auth/login`, { method: 'POST', json }),
  google: (json: { credential: string }) =>
    api<AdminAuthResponse>(`${ADMIN}/auth/google`, { method: 'POST', json }),
  logout: () => api<MessageResponse>(`${ADMIN}/auth/logout`, { method: 'POST' }),
  getTemplates: () =>
    api<{ success: true; templates: AdminTemplateItem[] }>(`${ADMIN}/templates`),
  getTemplate: (templateId: string) =>
    api<{
      success: true;
      templateId: string;
      manifest: TemplateManifest;
      metadata: InvitationMetadata;
      price: number;
      updatedAt?: string;
    }>(`${ADMIN}/templates/${encodeURIComponent(templateId)}`),
  updateTemplate: (
    templateId: string,
    json: {
      price?: number;
      metadata?: InvitationMetadata;
      theme?: unknown;
    },
  ) =>
    api<{
      success: true;
      message: string;
      templateId: string;
      price: number;
      updatedAt: string;
    }>(`${ADMIN}/templates/${encodeURIComponent(templateId)}`, {
      method: 'PUT',
      json,
    }),
};
