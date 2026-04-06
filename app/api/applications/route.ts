import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { applicationSchema } from '@/lib/validators';
import { getClientIp, getUserAgent, jsonError } from '@/lib/security';
import { hashIp } from '@/lib/crypto';
import { logSuspiciousActivity } from '@/lib/audit';
import { rateLimit } from '@/lib/rate-limit';
import { sendTelegramNewApplication } from '@/lib/telegram';

async function verifyTurnstile(token?: string) {
  if (!process.env.TURNSTILE_SECRET_KEY) return true;
  if (!token) return false;

  const body = new URLSearchParams({ secret: process.env.TURNSTILE_SECRET_KEY, response: token });
  const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body
  });
  const result = await response.json();
  return Boolean(result.success);
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const limiter = rateLimit(`public-application:${ip}`, 4, 10 * 60 * 1000);
  if (!limiter.success) {
    await logSuspiciousActivity({ type: 'RATE_LIMIT_PUBLIC_FORM', detail: 'Too many application attempts', ipHash: hashIp(ip), userAgent: getUserAgent(request) });
    return jsonError(429, 'Слишком много попыток. Попробуйте чуть позже.');
  }

  const payload = await request.json().catch(() => null);
  const parsed = applicationSchema.safeParse(payload);
  if (!parsed.success) return jsonError(400, 'Проверьте заполнение формы.');

  if (parsed.data.website) {
    await logSuspiciousActivity({ type: 'HONEYPOT_TRIGGERED', detail: 'Hidden field filled', ipHash: hashIp(ip), userAgent: getUserAgent(request) });
    return jsonError(400, 'Форма отклонена.');
  }

  const turnstileToken = request.headers.get('x-turnstile-token') || undefined;
  const turnstileOk = await verifyTurnstile(turnstileToken);
  if (!turnstileOk) return jsonError(400, 'Не удалось подтвердить отправку формы.');

  const service = parsed.data.serviceId
    ? await db.service.findFirst({ where: { id: parsed.data.serviceId, isActive: true } })
    : null;

  const application = await db.application.create({
    data: {
      name: parsed.data.name,
      phone: parsed.data.phone,
      address: parsed.data.address,
      comment: parsed.data.comment || null,
      consentAt: new Date(),
      serviceId: service?.id,
      serviceNameSnapshot: service?.title || parsed.data.serviceName,
      ipHash: hashIp(ip),
      userAgent: getUserAgent(request)
    }
  });

  await sendTelegramNewApplication({
    id: application.id,
    name: application.name,
    phone: application.phone,
    address: application.address,
    serviceName: application.serviceNameSnapshot,
    comment: application.comment,
    createdAt: application.createdAt
  });

  return NextResponse.json({ success: true, message: 'Заявка принята. Перезвоним в течение 5 минут.' });
}
