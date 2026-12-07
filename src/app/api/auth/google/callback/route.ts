import { NextRequest, NextResponse } from 'next/server';
import { createAdminSessionToken, isEmailAllowed, SESSION_COOKIE_NAME } from '@/lib/auth';

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code');
  const state = request.nextUrl.searchParams.get('state');
  const savedState = request.cookies.get('ax_oauth_state')?.value;

  if (!code || !state || !savedState || state !== savedState) {
    return NextResponse.redirect(new URL('/admin/login?error=invalid_oauth_state', request.url));
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || request.nextUrl.origin;

  if (!clientId || !clientSecret) {
    return NextResponse.redirect(new URL('/admin/login?error=oauth_not_configured', request.url));
  }

  const redirectUri = `${siteUrl.replace(/\/$/, '')}/api/auth/google/callback`;

  try {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    });

    if (!tokenRes.ok) {
      return NextResponse.redirect(new URL('/admin/login?error=oauth_token_failed', request.url));
    }

    const tokenData = (await tokenRes.json()) as { access_token?: string };
    if (!tokenData.access_token) {
      return NextResponse.redirect(new URL('/admin/login?error=oauth_no_token', request.url));
    }

    const userRes = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });

    if (!userRes.ok) {
      return NextResponse.redirect(new URL('/admin/login?error=oauth_userinfo_failed', request.url));
    }

    const user = (await userRes.json()) as { email?: string; verified_email?: boolean };
    if (!user.email || !user.verified_email || !isEmailAllowed(user.email)) {
      return NextResponse.redirect(new URL('/admin/login?error=unauthorized_email', request.url));
    }

    const sessionToken = await createAdminSessionToken(user.email);
    const response = NextResponse.redirect(new URL('/admin', request.url));
    response.cookies.delete('ax_oauth_state');
    response.cookies.set(SESSION_COOKIE_NAME, sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 12,
    });
    return response;
  } catch {
    return NextResponse.redirect(new URL('/admin/login?error=oauth_exception', request.url));
  }
}
