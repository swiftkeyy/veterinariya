import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db';
import { requireAdminApi } from '@/lib/auth';
import { validateCsrfToken } from '@/lib/csrf';
import { serviceSchema } from '@/lib/validators';
import { createAuditLog } from '@/lib/audit';
import { getClientIp } from '@/lib/security';
import { hashIp } from '@/lib/crypto';

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAdminApi('services:manage');
  if (!auth.ok) return NextResponse.json({ success: false, message: auth.message }, { status: auth.status });
  if (!(await validateCsrfToken(request.headers.get('x-csrf-token')))) return NextResponse.json({ success: false, message: 'CSRF validation failed' }, { status: 403 });

  const payload = await request.json().catch(() => null);
  const parsed = serviceSchema.safeParse(payload);
  if (!parsed.success) return NextResponse.json({ success: false, message: 'Проверьте поля услуги.' }, { status: 400 });

  const { id } = await params;
  const updated = await db.service.update({
    where: { id },
    data: {
      title: parsed.data.title,
      slug: parsed.data.slug,
      excerpt: parsed.data.excerpt,
      description: parsed.data.description,
      priceFrom: parsed.data.priceFrom,
      icon: parsed.data.icon,
      imageUrl: parsed.data.imageUrl || null,
      sortOrder: parsed.data.sortOrder,
      isActive: parsed.data.isActive
    }
  }).catch(() => null);

  if (!updated) return NextResponse.json({ success: false, message: 'Услуга не найдена или slug уже занят.' }, { status: 404 });

  await createAuditLog({ actorUserId: auth.user.id, action: 'SERVICE_UPDATED', entityType: 'service', entityId: updated.id, diff: parsed.data, ipHash: hashIp(getClientIp(request)) });
  revalidatePath('/');
  return NextResponse.json({ success: true, message: 'Услуга обновлена.', data: updated });
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAdminApi('services:manage');
  if (!auth.ok) return NextResponse.json({ success: false, message: auth.message }, { status: auth.status });
  if (!(await validateCsrfToken(request.headers.get('x-csrf-token')))) return NextResponse.json({ success: false, message: 'CSRF validation failed' }, { status: 403 });

  const { id } = await params;
  const deleted = await db.service.delete({ where: { id } }).catch(() => null);
  if (!deleted) return NextResponse.json({ success: false, message: 'Услуга не найдена.' }, { status: 404 });

  await createAuditLog({ actorUserId: auth.user.id, action: 'SERVICE_DELETED', entityType: 'service', entityId: deleted.id, diff: { title: deleted.title }, ipHash: hashIp(getClientIp(request)) });
  revalidatePath('/');
  return NextResponse.json({ success: true, message: 'Услуга удалена.' });
}