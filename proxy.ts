import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const PUBLIC_ROUTES = ['/login', '/forgot-password', '/reset-password'];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Check for your auth cookie name (match what your backend sets)
  const isAuthenticated = request.cookies.has('accessToken');
  const isPublicRoute = PUBLIC_ROUTES.some((route) =>
    pathname.startsWith(route)
  );

  // Not authenticated → redirect to login
  if (!isAuthenticated && !isPublicRoute) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // Already authenticated → redirect away from auth pages
  if (isAuthenticated && isPublicRoute) {
    return NextResponse.redirect(new URL('/overview', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};

// Auth flow overview:

// User visits /dashboard
//        ↓
// middleware.ts checks for cookie
//        ↓
// No cookie → redirect /login
//        ↓
// LoginForm → POST /auth/login → backend sets httpOnly cookie
//        ↓
// RTK Query (credentials: 'include') auto-sends cookie on all requests
//        ↓
// getMe query → confirms session → user object available via useAuth()
//        ↓
// Logout → POST /auth/logout → backend clears cookie → redirect /login