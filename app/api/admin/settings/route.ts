import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db';
import { requireAdminApi } from '@/lib/auth';
import { validateCsrfToken } from '@/lib/csrf';
import { settingsSchema } from '@/lib/validators';
import { createAuditLog } from '@/lib/audit';
import { getClientIp } from '@/lib/security';
import { hashIp } from '@/lib/crypto';

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi('settings:manage');
  if (!auth.ok) return NextResponse.json({ success: false, message: auth.message }, { status: auth.status });
  if (!(await validateCsrfToken(request.headers.get('x-csrf-token')))) return NextResponse.json({ success: false, message: 'CSRF validation failed' }, { status: 403 });
  const payload = await request.json().catch(() => null);
  const parsed = settingsSchema.safeParse(payload);
  if (!parsed.success) return NextResponse.json({ success: false, message: 'Проверьте настройки страницы.' }, { status: 400 });

  const current = await db.siteSetting.findUnique({ where: { key: 'homepage' } });
  const currentValue = current?.value as any;
  let advanced = {};
  try {
    advanced = parsed.data.advancedJson ? JSON.parse(parsed.data.advancedJson) : {};
  } catch {
    return NextResponse.json({ success: false, message: 'Расширенный JSON содержит ошибку.' }, { status: 400 });
  }

  const nextValue = {
    ...currentValue,
    heroTitle: parsed.data.heroTitle,
    heroSubtitle: parsed.data.heroSubtitle,
    primaryCta: parsed.data.primaryCta,
    secondaryCta: parsed.data.secondaryCta,
    badge: parsed.data.badge,
    trustBadges: Array.isArray((advanced as any).trustBadges) ? (advanced as any).trustBadges : currentValue.trustBadges,
    heroAdvantages: Array.isArray((advanced as any).heroAdvantages) ? (advanced as any).heroAdvantages : currentValue.heroAdvantages,
    urgentCases: Array.isArray((advanced as any).urgentCases) ? (advanced as any).urgentCases : currentValue.urgentCases,
    advantages: Array.isArray((advanced as any).advantages) ? (advanced as any).advantages : currentValue.advantages,
    steps: Array.isArray((advanced as any).steps) ? (advanced as any).steps : currentValue.steps,
    caseStudies: Array.isArray((advanced as any).caseStudies) ? (advanced as any).caseStudies : currentValue.caseStudies,
    finalCtaTitle: typeof (advanced as any).finalCtaTitle === 'string' ? (advanced as any).finalCtaTitle : currentValue.finalCtaTitle,
    finalCtaText: typeof (advanced as any).finalCtaText === 'string' ? (advanced as any).finalCtaText : currentValue.finalCtaText,
    contacts: {
      ...currentValue.contacts,
      phone: parsed.data.phone,
      email: parsed.data.email,
      address: parsed.data.address,
      hours: parsed.data.hours,
      whatsapp: parsed.data.whatsapp,
      telegram: parsed.data.telegram
    }
  };

  await db.siteSetting.upsert({
    where: { key: 'homepage' },
    update: { value: nextValue, updatedById: auth.user.id },
    create: { key: 'homepage', value: nextValue, updatedById: auth.user.id }
  });

  await db.seoPage.upsert({
    where: { path: '/' },
    update: {
      title: parsed.data.seoTitle,
      description: parsed.data.seoDescription,
      keywords: parsed.data.seoKeywords,
      ogTitle: parsed.data.seoTitle,
      ogDescription: parsed.data.seoDescription
    },
    create: {
      path: '/',
      title: parsed.data.seoTitle,
      description: parsed.data.seoDescription,
      keywords: parsed.data.seoKeywords,
      ogTitle: parsed.data.seoTitle,
      ogDescription: parsed.data.seoDescription
    }
  });

  await createAuditLog({ actorUserId: auth.user.id, action: 'SETTINGS_UPDATED', entityType: 'settings', entityId: 'homepage', diff: parsed.data, ipHash: hashIp(getClientIp(request)) });
  revalidatePath('/');
  return NextResponse.json({ success: true, message: 'Настройки сохранены.' });
}