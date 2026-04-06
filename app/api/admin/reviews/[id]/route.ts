import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db';
import { requireAdminApi } from '@/lib/auth';
import { validateCsrfToken } from '@/lib/csrf';
import { reviewSchema } from '@/lib/validators';
import { createAuditLog } from '@/lib/audit';
import { getClientIp } from '@/lib/security';
import { hashIp } from '@/lib/crypto';

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAdminApi('reviews:manage');
  if (!auth.ok) return NextResponse.json({ success: false, message: auth.message }, { status: auth.status });
  if (!(await validateCsrfToken(request.headers.get('x-csrf-token')))) return NextResponse.json({ success: false, message: 'CSRF validation failed' }, { status: 403 });

  const payload = await request.json().catch(() => null);
  const parsed = reviewSchema.safeParse(payload);
  if (!parsed.success) return NextResponse.json({ success: false, message: 'Проверьте поля отзыва.' }, { status: 400 });

  const { id } = await params;
  const updated = await db.review.update({ where: { id }, data: parsed.data }).catch(() => null);
  if (!updated) return NextResponse.json({ success: false, message: 'Отзыв не найден.' }, { status: 404 });

  await createAuditLog({ actorUserId: auth.user.id, action: 'REVIEW_UPDATED', entityType: 'review', entityId: updated.id, diff: parsed.data, ipHash: hashIp(getClientIp(request)) });
  revalidatePath('/');
  return NextResponse.json({ success: true, message: 'Отзыв обновлён.', data: updated });
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAdminApi('reviews:manage');
  if (!auth.ok) return NextResponse.json({ success: false, message: auth.message }, { status: auth.status });
  if (!(await validateCsrfToken(request.headers.get('x-csrf-token')))) return NextResponse.json({ success: false, message: 'CSRF validation failed' }, { status: 403 });

  const { id } = await params;
  const deleted = await db.review.delete({ where: { id } }).catch(() => null);
  if (!deleted) return NextResponse.json({ success: false, message: 'Отзыв не найден.' }, { status: 404 });

  await createAuditLog({ actorUserId: auth.user.id, action: 'REVIEW_DELETED', entityType: 'review', entityId: deleted.id, diff: { authorName: deleted.authorName }, ipHash: hashIp(getClientIp(request)) });
  revalidatePath('/');
  return NextResponse.json({ success: true, message: 'Отзыв удалён.' });
}