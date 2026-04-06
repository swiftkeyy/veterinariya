import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { canViewFullPhone, requireAdminApi } from '@/lib/auth';
import { maskPhone } from '@/lib/utils';

export async function GET() {
  const auth = await requireAdminApi('applications:manage');
  if (!auth.ok) return NextResponse.json({ success: false, message: auth.message }, { status: auth.status });

  const applications = await db.application.findMany({ orderBy: { createdAt: 'desc' }, take: 100 });
  const data = applications.map((item) => ({
    ...item,
    phone: canViewFullPhone(auth.user) ? item.phone : maskPhone(item.phone)
  }));

  return NextResponse.json({ success: true, data });
}
