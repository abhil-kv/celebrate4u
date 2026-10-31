// Server-only helper. Dev mode is enabled with DEV_MODE=true in apps/server/.env and is
// always off in production builds, regardless of the flag.
export function isDevMode(): boolean {
  return process.env.NODE_ENV !== 'production' && process.env.DEV_MODE === 'true';
}
