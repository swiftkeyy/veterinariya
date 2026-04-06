import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db';
import { requireAdminApi } from '@/lib/auth';
import { validateCsrfToken } from '@/lib/csrf';
import { doctorSchema } from '@/lib/validators';
import { createAuditLog } from '@/lib/audit';
import { getClientIp } from '@/lib/security';
import { hashIp } from '@/lib/crypto';

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAdminApi('doctors:manage');
  if (!auth.ok) return NextResponse.json({ success: false, message: auth.message }, { status: auth.status });
  if (!(await validateCsrfToken(request.headers.get('x-csrf-token')))) return NextResponse.json({ success: false, message: 'CSRF validation failed' }, { status: 403 });

  const payload = await request.json().catch(() => null);
  const parsed = doctorSchema.safeParse(payload);
  if (!parsed.success) return NextResponse.json({ success: false, message: 'Проверьте поля врача.' }, { status: 400 });

  const { id } = await params;
  const updated = await db.doctor.update({ where: { id }, data: parsed.data }).catch(() => null);
  if (!updated) return NextResponse.json({ success: false, message: 'Врач не найден или slug уже занят.' }, { status: 404 });

  await createAuditLog({ actorUserId: auth.user.id, action: 'DOCTOR_UPDATED', entityType: 'doctor', entityId: updated.id, diff: parsed.data, ipHash: hashIp(getClientIp(request)) });
  revalidatePath('/');
  return NextResponse.json({ success: true, message: 'Профиль врача обновлён.', data: updated });
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAdminApi('doctors:manage');
  if (!auth.ok) return NextResponse.json({ success: false, message: auth.message }, { status: auth.status });
  if (!(await validateCsrfToken(request.headers.get('x-csrf-token')))) return NextResponse.json({ success: false, message: 'CSRF validation failed' }, { status: 403 });

  const { id } = await params;
  const deleted = await db.doctor.delete({ where: { id } }).catch(() => null);
  if (!deleted) return NextResponse.json({ success: false, message: 'Врач не найден.' }, { status: 404 });

  await createAuditLog({ actorUserId: auth.user.id, action: 'DOCTOR_DELETED', entityType: 'doctor', entityId: deleted.id, diff: { name: deleted.name }, ipHash: hashIp(getClientIp(request)) });
  revalidatePath('/');
  return NextResponse.json({ success: true, message: 'Врач удалён.' });
}