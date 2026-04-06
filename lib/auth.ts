import bcrypt from 'bcryptjs';
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { Role, type User } from '@prisma/client';
import { authenticator } from 'otplib';
import { db } from '@/lib/db';
import { decrypt, hashIp, randomToken, sha256 } from '@/lib/crypto';
import { hasPermission } from '@/lib/rbac';
import { getClientIp, getUserAgent } from '@/lib/security';
import { createAuditLog } from '@/lib/audit';
import type { NextRequest } from 'next/server';
import { env } from '@/lib/env';

const encoder = new TextEncoder();
const SESSION_COOKIE = 'admin_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 8;
const IDLE_TIMEOUT_MS = 1000 * 60 * 30;

async function signSessionJwt(payload: { sub: string; role: Role; sid: string }) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('8h')
    .sign(encoder.encode(env.SESSION_SECRET));
}

async function verifySessionJwt(token: string) {
  const { payload } = await jwtVerify(token, encoder.encode(env.SESSION_SECRET));
  return payload as { sub: string; role: Role; sid: string };
}

export async function validatePassword(password: string, passwordHash: string) {
  return bcrypt.compare(password, passwordHash);
}

export function passwordPolicy(password: string) {
  return /[A-Z]/.test(password) && /[a-z]/.test(password) && /\d/.test(password) && /[^A-Za-z0-9]/.test(password) && password.length >= 12;
}

export async function authenticateAdmin(input: { email: string; password: string; totp?: string }, request: NextRequest) {
  const user = await db.user.findUnique({ where: { email: input.email } });
  if (!user || !user.isActive) return { ok: false, reason: 'INVALID_CREDENTIALS' as const };

  if (user.lockedUntil && user.lockedUntil > new Date()) {
    return { ok: false, reason: 'LOCKED' as const };
  }

  const passwordOk = await validatePassword(input.password, user.passwordHash);
  if (!passwordOk) {
    await db.user.update({
      where: { id: user.id },
      data: {
        failedLoginCount: { increment: 1 },
        lockedUntil: user.failedLoginCount + 1 >= 5 ? new Date(Date.now() + 15 * 60 * 1000) : user.lockedUntil
      }
    });

    await createAuditLog({
      actorUserId: user.id,
      action: 'LOGIN_FAILED',
      entityType: 'auth',
      ipHash: hashIp(getClientIp(request))
    });

    return { ok: false, reason: 'INVALID_CREDENTIALS' as const };
  }

  if ((user.role === Role.SUPER_ADMIN || user.role === Role.ADMIN) && user.totpEnabled) {
    if (!input.totp || !user.totpSecretEncrypted) {
      return { ok: false, reason: 'TOTP_REQUIRED' as const };
    }
    const secret = decrypt(user.totpSecretEncrypted);
    const validTotp = authenticator.verify({ token: input.totp, secret });
    if (!validTotp) return { ok: false, reason: 'INVALID_TOTP' as const };
  }

  const rawSessionToken = randomToken(32);
  const rawCsrfToken = randomToken(24);
  const session = await db.session.create({
    data: {
      userId: user.id,
      tokenHash: sha256(rawSessionToken),
      csrfHash: sha256(rawCsrfToken),
      ipHash: hashIp(getClientIp(request)),
      userAgent: getUserAgent(request),
      expiresAt: new Date(Date.now() + SESSION_TTL_MS)
    }
  });

  await db.user.update({
    where: { id: user.id },
    data: { failedLoginCount: 0, lockedUntil: null, lastLoginAt: new Date() }
  });

  await createAuditLog({
    actorUserId: user.id,
    action: 'LOGIN_SUCCESS',
    entityType: 'auth',
    entityId: session.id,
    ipHash: hashIp(getClientIp(request))
  });

  const jwt = await signSessionJwt({ sub: user.id, role: user.role, sid: rawSessionToken });
  return { ok: true, jwt, csrfToken: rawCsrfToken, user } as const;
}

export async function setAdminCookies(jwt: string, csrfToken: string) {
  const store = await cookies();
  store.set(SESSION_COOKIE, jwt, {
    httpOnly: true,
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_TTL_MS / 1000
  });
  store.set('admin_csrf', csrfToken, {
    httpOnly: false,
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_TTL_MS / 1000
  });
}

export async function clearAdminCookies() {
  const store = await cookies();
  store.set(SESSION_COOKIE, '', { httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 0 });
  store.set('admin_csrf', '', { httpOnly: false, sameSite: 'strict', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 0 });
}

async function readSessionFromCookies() {
  const store = await cookies();
  const jwt = store.get(SESSION_COOKIE)?.value;
  if (!jwt) return null;

  try {
    const payload = await verifySessionJwt(jwt);
    return payload;
  } catch {
    return null;
  }
}

export async function getCurrentAdmin() {
  const payload = await readSessionFromCookies();
  if (!payload?.sid || !payload.sub) return null;

  const session = await db.session.findFirst({
    where: {
      tokenHash: sha256(payload.sid),
      userId: String(payload.sub),
      revokedAt: null,
      expiresAt: { gt: new Date() }
    },
    include: { user: true }
  });

  if (!session) return null;
  if (new Date(session.lastActivityAt).getTime() + IDLE_TIMEOUT_MS < Date.now()) {
    await db.session.update({ where: { id: session.id }, data: { revokedAt: new Date() } });
    return null;
  }

  await db.session.update({ where: { id: session.id }, data: { lastActivityAt: new Date() } });
  return session.user;
}

export async function requireAdminPage(permission?: string) {
  const user = await getCurrentAdmin();
  if (!user) redirect('/admin/login');
  if (permission && !hasPermission(user.role, permission)) redirect('/admin/dashboard');
  return user;
}

export async function requireAdminApi(permission?: string) {
  const user = await getCurrentAdmin();
  if (!user) return { ok: false as const, status: 401, message: 'Unauthorized' };
  if (permission && !hasPermission(user.role, permission)) {
    return { ok: false as const, status: 403, message: 'Forbidden' };
  }
  return { ok: true as const, user };
}

export async function verifySessionForMiddleware(token: string) {
  try {
    const payload = await verifySessionJwt(token);
    return payload;
  } catch {
    return null;
  }
}

export async function revokeCurrentSession() {
  const payload = await readSessionFromCookies();
  if (payload?.sid) {
    await db.session.updateMany({ where: { tokenHash: sha256(payload.sid), revokedAt: null }, data: { revokedAt: new Date() } });
  }
  await clearAdminCookies();
}

export function canViewFullPhone(user: Pick<User, 'role'>) {
  return user.role === Role.SUPER_ADMIN || user.role === Role.ADMIN;
}
