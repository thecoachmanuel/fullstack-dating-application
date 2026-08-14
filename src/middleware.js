import { NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-jwt-key-change-this-in-production-euromeet-2026';
const secretKey = new TextEncoder().encode(JWT_SECRET);

export async function middleware(req) {
  const { pathname } = req.nextUrl;

  // Paths that do not require authentication
  const isPublicPath =
    pathname.startsWith('/login') ||
    pathname.startsWith('/signup') ||
    pathname.startsWith('/confirm-login') ||
    pathname.startsWith('/api/auth/login') ||
    pathname.startsWith('/api/auth/register') ||
    pathname.startsWith('/api/media') ||
    pathname.startsWith('/sw.js') ||
    pathname.startsWith('/icons') ||
    pathname.startsWith('/ringtones') ||
    pathname.startsWith('/_next') ||
    pathname.startsWith('/favicon.ico');

  if (isPublicPath) {
    return NextResponse.next();
  }

  const token = req.cookies.get('token')?.value;

  if (!token) {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const loginUrl = new URL('/login', req.url);
    return NextResponse.redirect(loginUrl);
  }

  try {
    const { payload } = await jwtVerify(token, secretKey);

    // If accessing admin pages or admin APIs, verify role
    if (pathname.startsWith('/admin') || pathname.startsWith('/api/admin')) {
      if (pathname === '/admin/login') {
        return NextResponse.next();
      }
      if (payload.role !== 'admin') {
        if (pathname.startsWith('/api/')) {
          return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
        }
        return NextResponse.redirect(new URL('/feed', req.url));
      }
    }

    return NextResponse.next();
  } catch (err) {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json({ error: 'Invalid or expired token' }, { status: 401 });
    }
    const loginUrl = new URL('/login', req.url);
    return NextResponse.redirect(loginUrl);
  }
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/feed/:path*',
    '/discover/:path*',
    '/find-friends/:path*',
    '/conversations/:path*',
    '/chat/:path*',
    '/reels/:path*',
    '/marketplace/:path*',
    '/wallet/:path*',
    '/subscriptions/:path*',
    '/profile/:path*',
    '/verify-identity/:path*',
    '/settings/:path*',
    '/api/admin/:path*',
    '/api/users/:path*',
    '/api/posts/:path*',
    '/api/chat/:path*',
    '/api/wallet/:path*',
    '/api/kyc/:path*',
  ],
};
