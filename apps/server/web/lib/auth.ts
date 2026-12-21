'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ApiError, authApi } from './api';

export const ME_KEY = ['me'] as const;

/** Current user; `data` is null when logged out. */
export function useMe() {
  return useQuery({
    queryKey: ME_KEY,
    queryFn: async () => {
      try {
        return (await authApi.me()).user;
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) return null;
        throw err;
      }
    },
    staleTime: 60_000,
    retry: false,
  });
}

export function useLogin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: authApi.login,
    onSuccess: ({ user }) => qc.setQueryData(ME_KEY, user),
  });
}

/** Google login and registration: the backend verifies the ID token and sets the session. */
export function useGoogleAuth() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: authApi.google,
    onSuccess: ({ user }) => qc.setQueryData(ME_KEY, user),
  });
}

/** Step 1 of sign-up: sends the verification email. No session exists yet. */
export function useRegister() {
  return useMutation({ mutationFn: authApi.register });
}

/** Final step of sign-up: the backend creates the account and sets the session cookie. */
export function useCompleteRegistration() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: authApi.completeRegistration,
    onSuccess: ({ user }) => qc.setQueryData(ME_KEY, user),
  });
}

export function useLogout() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: authApi.logout,
    onSuccess: () => {
      qc.setQueryData(ME_KEY, null);
      qc.removeQueries({ predicate: (q) => q.queryKey[0] !== 'me' });
    },
  });
}

/** Only allow same-site relative paths to prevent open redirects. */
export function safeReturnTo(value: string | null | undefined): string {
  if (
    !value ||
    !value.startsWith('/') ||
    value.startsWith('//') ||
    value.includes('\\')
  ) {
    return '/dashboard';
  }
  return value;
}
