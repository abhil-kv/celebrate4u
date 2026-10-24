// Browser API client. Sends cookies, echoes the CSRF cookie in a header on unsafe
// methods, and transparently refreshes the session once on a 401.

import type { AuthResponse } from '@lets-celebrate/shared';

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

let refreshing: Promise<boolean> | null = null;
function refreshSession(): Promise<boolean> {
  refreshing ??= rawRequest('/api/auth/refresh', { method: 'POST' })
    .then((r) => r.ok)
    .catch(() => false)
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

export async function api<T>(
  path: string,
  init: RequestInit & { json?: unknown; skipRefresh?: boolean } = {},
): Promise<T> {
  let res = await rawRequest(path, init);
  if (res.status === 401 && !init.skipRefresh && (await refreshSession())) {
    res = await rawRequest(path, init);
  }
  if (res.status === 204) return undefined as T;

  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(
      res.status,
      typeof body.error === 'string' ? body.error : 'Something went wrong',
      body.issues,
    );
  }
  return body as T;
}

api.get = <T>(path: string, init?: RequestInit & { skipRefresh?: boolean }) =>
  api<T>(path, { ...init, method: 'GET' });

api.post = <T>(
  path: string,
  json?: unknown,
  init?: RequestInit & { skipRefresh?: boolean },
) => api<T>(path, { ...init, method: 'POST', json });

api.put = <T>(
  path: string,
  json?: unknown,
  init?: RequestInit & { skipRefresh?: boolean },
) => api<T>(path, { ...init, method: 'PUT', json });

api.delete = <T>(path: string, init?: RequestInit & { skipRefresh?: boolean }) =>
  api<T>(path, { ...init, method: 'DELETE' });

export const authApi = {
  me: () => api<AuthResponse>('/api/me'),
  login: (json: { email: string; password: string }) =>
    api<AuthResponse>('/api/auth/login', { method: 'POST', json, skipRefresh: true }),
  register: (json: {
    name: string;
    email: string;
    password: string;
    confirmPassword: string;
  }) =>
    api<AuthResponse>('/api/auth/register', { method: 'POST', json, skipRefresh: true }),
  logout: () => api<void>('/api/auth/logout', { method: 'POST', skipRefresh: true }),
};
