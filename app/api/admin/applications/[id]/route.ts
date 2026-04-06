import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAdminApi } from '@/lib/auth';
import { validateCsrfToken } from '@/lib/csrf';
import { applicationStatusSchema } from '@/lib/validators';
import { createAuditLog } from '@/lib/audit';
import { getClientIp } from '@/lib/security';
import { hashIp } from '@/lib/crypto';

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAdminApi('applications:manage');
  if (!auth.ok) return NextResponse.json({ success: false, message: auth.message }, { status: auth.status });
  if (!(await validateCsrfToken(request.headers.get('x-csrf-token')))) return NextResponse.json({ success: false, message: 'CSRF validation failed' }, { status: 403 });

  const payload = await request.json().catch(() => null);
  const parsed = applicationStatusSchema.safeParse(payload);
  if (!parsed.success) return NextResponse.json({ success: false, message: 'Некорректный статус заявки.' }, { status: 400 });

  const { id } = await params;
  const updated = await db.application.update({ where: { id }, data: { status: parsed.data.status } }).catch(() => null);
  if (!updated) return NextResponse.json({ success: false, message: 'Заявка не найдена.' }, { status: 404 });

  await createAuditLog({ actorUserId: auth.user.id, action: 'APPLICATION_STATUS_UPDATED', entityType: 'application', entityId: updated.id, diff: { status: parsed.data.status }, ipHash: hashIp(getClientIp(request)) });
  return NextResponse.json({ success: true, message: 'Статус заявки обновлён.' });
}
