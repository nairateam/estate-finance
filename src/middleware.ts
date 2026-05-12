import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getIronSession } from 'iron-session';
import type { SessionData } from '@/lib/session';

export async function middleware(request: NextRequest) {
    const response = NextResponse.next();

    const session = await getIronSession<SessionData>(request, response, {
        password: process.env.SESSION_SECRET!,
        cookieName: 'estate-session',
        cookieOptions: {
            secure: process.env.NODE_ENV === 'production',
        },
    });

    const { pathname } = request.nextUrl;

    const isAdminRoute = pathname.startsWith('/admin');
    const isTenantRoute = pathname.startsWith('/dashboard');

    if (isAdminRoute && session.role !== 'admin') {
        return NextResponse.redirect(new URL('/login', request.url));
    }

    if (isTenantRoute && !session.role) {
        return NextResponse.redirect(new URL('/login', request.url));
    }

    return response;
}

export const config = {
    matcher: ['/admin/:path*', '/dashboard/:path*'],
};