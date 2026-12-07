import { NextRequest, NextResponse } from 'next/server';
import {
  checkRateLimit,
  createAdminSessionToken,
  isEmailAllowed,
  SESSION_COOKIE_NAME,
  verifyScryptPassword,
} from '@/lib/auth';

export async function GET() {
  const oauthEnabled = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
  const passwordEnabled = Boolean(process.env.ADMIN_PASSWORD_HASH);
  const allowlistConfigured = Boolean(process.env.ADMIN_EMAIL_ALLOWLIST);

  return NextResponse.json({
    ok: true,
    oauthEnabled,
    passwordEnabled,
    allowlistConfigured,
  });
}

export async function POST(request: NextRequest) {
  const ip = request.headers.get('x-forwarded-for') || 'local';
  if (!checkRateLimit(`login:${ip}`, 10, 15 * 60 * 1000)) {
    return NextResponse.json(
      { ok: false, error: 'Too many login attempts. Please try again later.' },
      { status: 429 }
    );
  }

  try {
    const body = (await request.json()) as { email?: string; password?: string };
    const email = (body.email || '').trim().toLowerCase();
    const password = body.password || '';

    if (!email || !password) {
      return NextResponse.json({ ok: false, error: 'Email and password are required.' }, { status: 400 });
    }

    const storedHash = process.env.ADMIN_PASSWORD_HASH || '';
    if (!storedHash) {
      return NextResponse.json(
        { ok: false, error: 'Password login is not configured. Configure ADMIN_PASSWORD_HASH or Google OAuth.' },
        { status: 503 }
      );
    }

    if (!isEmailAllowed(email) || !verifyScryptPassword(password, storedHash)) {
      return NextResponse.json({ ok: false, error: 'Invalid credentials.' }, { status: 401 });
    }

    const token = await createAdminSessionToken(email);
    const response = NextResponse.json({ ok: true, email });
    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 12,
    });
    return response;
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request payload.' }, { status: 400 });
  }
}
