import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminTokenEdge, adminCookieName } from './lib/admin-session-edge';
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname.startsWith('/admin/login') || pathname.startsWith('/api/admin/login')) return NextResponse.next();
  if (pathname.startsWith('/admin') || pathname.startsWith('/api/admin')) {
    const token = request.cookies.get(adminCookieName)?.value;
    if (!(await verifyAdminTokenEdge(token))) {
      if (pathname.startsWith('/api/')) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      const url = request.nextUrl.clone(); url.pathname = '/admin/login';
      return NextResponse.redirect(url);
    }
  }
  return NextResponse.next();
}
export const config = { matcher: ['/admin/:path*', '/api/admin/:path*'] };
