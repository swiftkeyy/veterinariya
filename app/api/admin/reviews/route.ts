import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db';
import { requireAdminApi } from '@/lib/auth';
import { validateCsrfToken } from '@/lib/csrf';
import { reviewSchema } from '@/lib/validators';
import { createAuditLog } from '@/lib/audit';
import { getClientIp } from '@/lib/security';
import { hashIp } from '@/lib/crypto';

export async function GET() {
  const auth = await requireAdminApi('reviews:manage');
  if (!auth.ok) return NextResponse.json({ success: false, message: auth.message }, { status: auth.status });
  return NextResponse.json({ success: true, data: await db.review.findMany({ orderBy: { sortOrder: 'asc' } }) });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi('reviews:manage');
  if (!auth.ok) return NextResponse.json({ success: false, message: auth.message }, { status: auth.status });
  if (!(await validateCsrfToken(request.headers.get('x-csrf-token')))) return NextResponse.json({ success: false, message: 'CSRF validation failed' }, { status: 403 });
  const payload = await request.json().catch(() => null);
  const parsed = reviewSchema.safeParse(payload);
  if (!parsed.success) return NextResponse.json({ success: false, message: 'Проверьте поля отзыва.' }, { status: 400 });
  const created = await db.review.create({ data: parsed.data });
  await createAuditLog({ actorUserId: auth.user.id, action: 'REVIEW_CREATED', entityType: 'review', entityId: created.id, diff: parsed.data, ipHash: hashIp(getClientIp(request)) });
  revalidatePath('/');
  return NextResponse.json({ success: true, message: 'Отзыв добавлен.', data: created });
}