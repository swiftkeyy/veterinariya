import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db';
import { requireAdminApi } from '@/lib/auth';
import { validateCsrfToken } from '@/lib/csrf';
import { serviceSchema } from '@/lib/validators';
import { createAuditLog } from '@/lib/audit';
import { getClientIp } from '@/lib/security';
import { hashIp } from '@/lib/crypto';

export async function GET() {
  const auth = await requireAdminApi('services:manage');
  if (!auth.ok) return NextResponse.json({ success: false, message: auth.message }, { status: auth.status });
  const services = await db.service.findMany({ orderBy: { sortOrder: 'asc' } });
  return NextResponse.json({ success: true, data: services });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi('services:manage');
  if (!auth.ok) return NextResponse.json({ success: false, message: auth.message }, { status: auth.status });
  if (!(await validateCsrfToken(request.headers.get('x-csrf-token')))) return NextResponse.json({ success: false, message: 'CSRF validation failed' }, { status: 403 });

  const payload = await request.json().catch(() => null);
  const parsed = serviceSchema.safeParse(payload);
  if (!parsed.success) return NextResponse.json({ success: false, message: 'Проверьте поля услуги.' }, { status: 400 });

  const created = await db.service.create({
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
  });

  await createAuditLog({ actorUserId: auth.user.id, action: 'SERVICE_CREATED', entityType: 'service', entityId: created.id, diff: parsed.data, ipHash: hashIp(getClientIp(request)) });
  revalidatePath('/');
  return NextResponse.json({ success: true, message: 'Услуга добавлена.', data: created });
}