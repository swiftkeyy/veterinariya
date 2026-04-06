import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAdminApi } from '@/lib/auth';

export async function GET() {
  const auth = await requireAdminApi('dashboard:view');
  if (!auth.ok) return NextResponse.json({ success: false, message: auth.message }, { status: auth.status });

  const [totalApplications, newApplications, popularServices] = await Promise.all([
    db.application.count(),
    db.application.count({ where: { status: 'NEW' } }),
    db.service.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' }, take: 5 })
  ]);

  return NextResponse.json({ success: true, data: { totalApplications, newApplications, popularServices } });
}
