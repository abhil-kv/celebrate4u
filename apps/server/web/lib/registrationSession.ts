// Short-lived, in-memory hand-off between /auth/verify and /set-password.
// Deliberately NOT localStorage/sessionStorage/URL: a page reload drops the token and the
// user restarts verification (the token is single-use and expires after minutes anyway).

let registrationToken: string | null = null;

export function setRegistrationToken(token: string | null): void {
  registrationToken = token;
}

export function getRegistrationToken(): string | null {
  return registrationToken;
}

/** Remembers which address the "check your inbox" screen refers to (cleared on tab close). */
const PENDING_EMAIL_KEY = 'lc-pending-email';

export function rememberPendingEmail(email: string): void {
  try {
    sessionStorage.setItem(PENDING_EMAIL_KEY, email);
  } catch {
    /* storage unavailable: the page falls back to asking again */
  }
}

export function readPendingEmail(): string | null {
  try {
    return sessionStorage.getItem(PENDING_EMAIL_KEY);
  } catch {
    return null;
  }
}
