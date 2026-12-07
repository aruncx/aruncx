import { SignJWT, jwtVerify } from 'jose';

export const SESSION_COOKIE_NAME = 'ax_admin_session';

function getSessionSecret(): Uint8Array {
  const secret = process.env.AUTH_SESSION_SECRET;
  if (!secret || secret.length < 16) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('AUTH_SESSION_SECRET must be configured in production.');
    }
    return new TextEncoder().encode('dev-only-insecure-session-secret-change-me');
  }
  return new TextEncoder().encode(secret);
}

export async function createAdminSessionToken(email: string): Promise<string> {
  return new SignJWT({ email, role: 'admin' })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('12h')
    .sign(getSessionSecret());
}

export async function verifyAdminSessionToken(token: string): Promise<{ email: string } | null> {
  try {
    const { payload } = await jwtVerify(token, getSessionSecret());
    if (typeof payload.email === 'string' && payload.role === 'admin') {
      return { email: payload.email };
    }
    return null;
  } catch {
    return null;
  }
}
