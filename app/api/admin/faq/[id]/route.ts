import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db';
import { requireAdminApi } from '@/lib/auth';
import { validateCsrfToken } from '@/lib/csrf';
import { faqSchema } from '@/lib/validators';
import { createAuditLog } from '@/lib/audit';
import { getClientIp } from '@/lib/security';
import { hashIp } from '@/lib/crypto';

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAdminApi('faq:manage');
  if (!auth.ok) return NextResponse.json({ success: false, message: auth.message }, { status: auth.status });
  if (!(await validateCsrfToken(request.headers.get('x-csrf-token')))) return NextResponse.json({ success: false, message: 'CSRF validation failed' }, { status: 403 });

  const payload = await request.json().catch(() => null);
  const parsed = faqSchema.safeParse(payload);
  if (!parsed.success) return NextResponse.json({ success: false, message: 'Проверьте поля FAQ.' }, { status: 400 });

  const { id } = await params;
  const updated = await db.faq.update({ where: { id }, data: parsed.data }).catch(() => null);
  if (!updated) return NextResponse.json({ success: false, message: 'FAQ не найден.' }, { status: 404 });

  await createAuditLog({ actorUserId: auth.user.id, action: 'FAQ_UPDATED', entityType: 'faq', entityId: updated.id, diff: parsed.data, ipHash: hashIp(getClientIp(request)) });
  revalidatePath('/');
  return NextResponse.json({ success: true, message: 'FAQ обновлён.', data: updated });
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAdminApi('faq:manage');
  if (!auth.ok) return NextResponse.json({ success: false, message: auth.message }, { status: auth.status });
  if (!(await validateCsrfToken(request.headers.get('x-csrf-token')))) return NextResponse.json({ success: false, message: 'CSRF validation failed' }, { status: 403 });

  const { id } = await params;
  const deleted = await db.faq.delete({ where: { id } }).catch(() => null);
  if (!deleted) return NextResponse.json({ success: false, message: 'FAQ не найден.' }, { status: 404 });

  await createAuditLog({ actorUserId: auth.user.id, action: 'FAQ_DELETED', entityType: 'faq', entityId: deleted.id, diff: { question: deleted.question }, ipHash: hashIp(getClientIp(request)) });
  revalidatePath('/');
  return NextResponse.json({ success: true, message: 'FAQ удалён.' });
}