
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isConfigured = process.env.NEXT_PUBLIC_IS_CONFIGURED === 'true';

  // Allow requests for the setup page, API routes, and Next.js internal assets
  if (
    pathname.startsWith('/setup') ||
    pathname.startsWith('/api/') ||
    pathname.startsWith('/_next/') ||
    pathname.includes('.') // a crude way to allow static files like favicon.ico
  ) {
    return NextResponse.next();
  }

  if (!isConfigured) {
    // If not configured, redirect any other page to the setup page
    return NextResponse.redirect(new URL('/setup', request.url));
  }
  
  // If configured, allow the request to proceed
  return NextResponse.next();
}

// See "Matching Paths" below to learn more
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
