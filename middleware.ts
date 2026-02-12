import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
    const path = request.nextUrl.pathname;

    // Define public paths that don't need auth
    const isPublicPath = path === '/login' || path.startsWith('/api/auth');

    // Get the token from the cookies
    const token = request.cookies.get('auth_token')?.value;

    // If trying to access a protected path without a token, redirect to login
    if (!isPublicPath && !token) {
        return NextResponse.redirect(new URL('/login', request.url));
    }

    // If trying to access login page WITH a token, redirect to dashboard
    if (path === '/login' && token) {
        return NextResponse.redirect(new URL('/', request.url));
    }

    return NextResponse.next();
}

// Configure which paths the middleware runs on
export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         * - public folder content (if any)
         */
        '/((?!_next/static|_next/image|favicon.ico).*)',
    ],
};
