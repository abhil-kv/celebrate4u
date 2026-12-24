import { NextResponse, type NextRequest } from 'next/server';
import { SESSION_COOKIE_NAME } from '@lets-celebrate/shared';

// Optimistic route guard. It only checks that the session cookie exists (the session lives
// in MongoDB, which the edge runtime cannot query). The API enforces real authentication,
// and pages re-check via `useMe`.
export function middleware(req: NextRequest) {
  const hasSession = req.cookies.has(SESSION_COOKIE_NAME);
  if (hasSession) return NextResponse.next();

  const url = req.nextUrl.clone();
  if (req.nextUrl.pathname.startsWith('/admin')) {
    url.pathname = '/admin/login';
    url.search = '';
    return NextResponse.redirect(url);
  }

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
    '/payment/:path*',
    '/admin/dashboard/:path*',
    '/admin/editor/:path*',
  ],
};
