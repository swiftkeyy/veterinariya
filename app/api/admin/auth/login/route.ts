import { NextRequest, NextResponse } from 'next/server';
import { authenticateAdmin } from '@/lib/auth';
import { loginSchema } from '@/lib/validators';
import { rateLimit } from '@/lib/rate-limit';
import { getClientIp, jsonError } from '@/lib/security';
import { hashIp } from '@/lib/crypto';
import { logSuspiciousActivity } from '@/lib/audit';

const SESSION_TTL_SECONDS = 60 * 60 * 8;

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const limiter = rateLimit(`admin-login:${ip}`, 5, 15 * 60 * 1000);
  if (!limiter.success) {
    await logSuspiciousActivity({ type: 'RATE_LIMIT_LOGIN', detail: 'Too many admin login attempts', ipHash: hashIp(ip), userAgent: request.headers.get('user-agent') || 'unknown' });
    return jsonError(429, 'Слишком много попыток входа. Доступ временно ограничен.');
  }

  const payload = await request.json().catch(() => null);
  const parsed = loginSchema.safeParse(payload);
  if (!parsed.success) return jsonError(400, 'Неверный формат данных для входа.');

  const result = await authenticateAdmin(parsed.data, request);
  if (!result.ok) {
    const map: Record<string, string> = {
      INVALID_CREDENTIALS: 'Неверный email или пароль.',
      LOCKED: 'Учётная запись временно заблокирована после серии неудачных попыток.',
      TOTP_REQUIRED: 'Для этой роли требуется двухфакторный код.',
      INVALID_TOTP: 'Неверный код двухфакторной аутентификации.'
    };
    return jsonError(401, map[result.reason]);
  }

  const response = NextResponse.json({ success: true, message: 'Успешный вход.' });
  response.cookies.set('admin_session', result.jwt, {
    httpOnly: true,
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_TTL_SECONDS
  });
  response.cookies.set('admin_csrf', result.csrfToken, {
    httpOnly: false,
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_TTL_SECONDS
  });
  return response;
}
