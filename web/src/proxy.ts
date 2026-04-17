import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from './lib/auth';

const authRoutes = ['/login', '/signup'];
const protectedPrefixes = ['/stats', '/transactions', '/budget', '/settings'];

export default async function proxy(req: NextRequest) {
  const path = req.nextUrl.pathname;
  
  // Exclude static files and API routes (APIs handle auth themselves)
  if (
    path.startsWith('/_next') ||
    path.startsWith('/api') ||
    path.startsWith('/favicon.ico') ||
    path.includes('.')
  ) {
    return NextResponse.next();
  }

  const token = req.cookies.get('expense-tracker-token')?.value || '';
  const payload = token ? await verifyToken(token) : null;
  const isAuthenticated = !!payload;

  const isAuthRoute = authRoutes.includes(path);
  
  const isProtectedPath = path === '/' || protectedPrefixes.some(prefix => path.startsWith(prefix));

  if (isAuthenticated && isAuthRoute) {
    return NextResponse.redirect(new URL('/', req.nextUrl));
  }

  if (!isAuthenticated && isProtectedPath) {
    return NextResponse.redirect(new URL('/login', req.nextUrl));
  }

  return NextResponse.next();
}
