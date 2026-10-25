import { NextResponse, type NextRequest } from 'next/server';

// Optimistic route guard. It only checks that a session cookie exists (JWTs cannot be
// verified with the Node-only library on the edge runtime). The API enforces real
// authentication, and pages re-check via `useMe`.
export function middleware(req: NextRequest) {
  const hasSession = req.cookies.has('access_token') || req.cookies.has('refresh_token');
  if (hasSession) return NextResponse.next();

  const url = req.nextUrl.clone();
  url.pathname = '/login';
  url.search = '';
  url.searchParams.set('returnTo', req.nextUrl.pathname + req.nextUrl.search);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/create/:path*',
    '/editor/:path*',
    '/preview/:path*',
    '/submit/:path*',
  ],
};
