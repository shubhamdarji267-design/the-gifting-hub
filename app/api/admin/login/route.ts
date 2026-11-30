import { NextResponse } from 'next/server';
import {
  createAdminToken,
  adminCookieName,
  adminCookieMaxAge
} from '@/lib/admin-session';

export async function POST(req: Request) {
  try {
    const { password } = await req.json();

    const expected = process.env.ADMIN_PASSWORD?.trim();

    console.log('ADMIN PASSWORD LOADED:', !!expected);
    console.log('ADMIN PASSWORD LENGTH:', expected?.length);

    if (!expected) {
      return NextResponse.json(
        { error: 'ADMIN_PASSWORD not loaded' },
        { status: 500 }
      );
    }

    if (typeof password !== 'string' || password !== expected) {
      return NextResponse.json(
        { error: 'Password mismatch' },
        { status: 401 }
      );
    }

    const response = NextResponse.json({ ok: true });

    response.cookies.set(
      adminCookieName,
      createAdminToken(),
      {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        path: '/',
        maxAge: adminCookieMaxAge
      }
    );

    return response;
  } catch {
    return NextResponse.json(
      { error: 'Login failed' },
      { status: 400 }
    );
  }
}