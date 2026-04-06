import bcrypt from 'bcryptjs';
import { NextRequest, NextResponse } from 'next/server';
import { authenticator } from 'otplib';
import { db } from '@/lib/db';
import { requireAdminApi, passwordPolicy } from '@/lib/auth';
import { validateCsrfToken } from '@/lib/csrf';
import { adminUserSchema } from '@/lib/validators';
import { createAuditLog } from '@/lib/audit';
import { encrypt, hashIp } from '@/lib/crypto';
import { getClientIp } from '@/lib/security';

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi('users:manage');
  if (!auth.ok) return NextResponse.json({ success: false, message: auth.message }, { status: auth.status });
  if (!(await validateCsrfToken(request.headers.get('x-csrf-token')))) return NextResponse.json({ success: false, message: 'CSRF validation failed' }, { status: 403 });
  const payload = await request.json().catch(() => null);
  const parsed = adminUserSchema.safeParse(payload);
  if (!parsed.success) return NextResponse.json({ success: false, message: 'Проверьте поля пользователя.' }, { status: 400 });
  if (!passwordPolicy(parsed.data.password)) return NextResponse.json({ success: false, message: 'Пароль должен быть не короче 12 символов и содержать цифры, буквы разного регистра и спецсимвол.' }, { status: 400 });

  const totpSecret = parsed.data.totpEnabled ? authenticator.generateSecret() : null;
  const passwordHash = await bcrypt.hash(parsed.data.password, 12);
  const user = await db.user.create({
    data: {
      email: parsed.data.email.toLowerCase(),
      name: parsed.data.name,
      role: parsed.data.role,
      passwordHash,
      totpEnabled: parsed.data.totpEnabled,
      totpSecretEncrypted: totpSecret ? encrypt(totpSecret) : null
    }
  });

  await createAuditLog({ actorUserId: auth.user.id, action: 'ADMIN_USER_CREATED', entityType: 'user', entityId: user.id, diff: { email: user.email, role: user.role }, ipHash: hashIp(getClientIp(request)) });
  return NextResponse.json({ success: true, message: totpSecret ? `Пользователь создан. Секрет 2FA: ${totpSecret}` : 'Пользователь создан.', data: { id: user.id, email: user.email } });
}
