import { NextRequest, NextResponse } from 'next/server';

function applySecurityHeaders(response: NextResponse) {
  const isDev = process.env.NODE_ENV !== 'production';
  const csp = [
    "default-src 'self'",
    isDev
      ? "script-src 'self' 'unsafe-inline' 'unsafe-eval'"
      : "script-src 'self' 'unsafe-inline'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: https:",
    "font-src 'self' data:",
    isDev
      ? "connect-src 'self' ws: wss: https://challenges.cloudflare.com"
      : "connect-src 'self' https://challenges.cloudflare.com",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'"
  ].join('; ');

  response.headers.set('Content-Security-Policy', csp);
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Cross-Origin-Opener-Policy', 'same-origin');
  if (process.env.NODE_ENV === 'production') {
    response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  }
  return response;
}

const adminPublicPaths = ['/admin/login'];
const adminPublicApiPaths = ['/api/admin/auth/login'];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  let response = NextResponse.next();

  if (request.method === 'OPTIONS') {
    response = new NextResponse(null, { status: 204 });
  }

  const isAdminPage = pathname.startsWith('/admin');
  const isAdminApi = pathname.startsWith('/api/admin');
  const isPublicAdminPage = adminPublicPaths.some((path) => pathname.startsWith(path));
  const isPublicAdminApi = adminPublicApiPaths.some((path) => pathname.startsWith(path));

  if ((isAdminPage && !isPublicAdminPage) || (isAdminApi && !isPublicAdminApi)) {
    const hasSessionCookie = Boolean(request.cookies.get('admin_session')?.value);

    if (!hasSessionCookie) {
      if (isAdminApi) {
        return applySecurityHeaders(
          NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 })
        );
      }

      const loginUrl = new URL('/admin/login', request.url);
      loginUrl.searchParams.set('next', pathname);
      return applySecurityHeaders(NextResponse.redirect(loginUrl));
    }
  }

  return applySecurityHeaders(response);
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)']
};
