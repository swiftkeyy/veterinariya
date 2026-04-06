import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db';
import { requireAdminApi } from '@/lib/auth';
import { validateCsrfToken } from '@/lib/csrf';
import { settingsSchema } from '@/lib/validators';
import { createAuditLog } from '@/lib/audit';
import { getClientIp } from '@/lib/security';
import { hashIp } from '@/lib/crypto';
import { mergeHomepageSettings } from '@/lib/site-defaults';

function parseJsonArray<T>(value: string, fallback: T[]): T[] {
  try {
    const parsed = JSON.parse(value || '[]');
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi('settings:manage');
  if (!auth.ok) return NextResponse.json({ success: false, message: auth.message }, { status: auth.status });
  if (!(await validateCsrfToken(request.headers.get('x-csrf-token')))) {
    return NextResponse.json({ success: false, message: 'CSRF validation failed' }, { status: 403 });
  }

  const payload = await request.json().catch(() => null);
  const parsed = settingsSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ success: false, message: 'Проверьте поля контент-студии.' }, { status: 400 });
  }

  const current = await db.siteSetting.findUnique({ where: { key: 'homepage' } });
  const currentValue = mergeHomepageSettings(current?.value as any);

  const nextValue = {
    ...currentValue,
    brandName: parsed.data.brandName,
    brandTagline: parsed.data.brandTagline,
    logoLetter: parsed.data.logoLetter,
    headerCta: parsed.data.headerCta,
    headerBadge: parsed.data.headerBadge,
    heroEyebrow: parsed.data.heroEyebrow,
    heroTitle: parsed.data.heroTitle,
    heroHighlight: parsed.data.heroHighlight,
    heroSubtitle: parsed.data.heroSubtitle,
    primaryCta: parsed.data.primaryCta,
    secondaryCta: parsed.data.secondaryCta,
    badge: parsed.data.badge,
    heroFormLabel: parsed.data.heroFormLabel,
    heroFormTitle: parsed.data.heroFormTitle,
    heroFormText: parsed.data.heroFormText,
    heroImageUrl: parsed.data.heroImageUrl || '',
    heroImageAlt: parsed.data.heroImageAlt,
    urgentEyebrow: parsed.data.urgentEyebrow,
    urgentTitle: parsed.data.urgentTitle,
    urgentDescription: parsed.data.urgentDescription,
    advantagesEyebrow: parsed.data.advantagesEyebrow,
    advantagesTitle: parsed.data.advantagesTitle,
    advantagesDescription: parsed.data.advantagesDescription,
    servicesEyebrow: parsed.data.servicesEyebrow,
    servicesTitle: parsed.data.servicesTitle,
    servicesDescription: parsed.data.servicesDescription,
    stepsEyebrow: parsed.data.stepsEyebrow,
    stepsTitle: parsed.data.stepsTitle,
    stepsDescription: parsed.data.stepsDescription,
    doctorEyebrow: parsed.data.doctorEyebrow,
    doctorTitle: parsed.data.doctorTitle,
    doctorDescription: parsed.data.doctorDescription,
    doctorFeatureOneTitle: parsed.data.doctorFeatureOneTitle,
    doctorFeatureOneText: parsed.data.doctorFeatureOneText,
    doctorFeatureTwoTitle: parsed.data.doctorFeatureTwoTitle,
    doctorFeatureTwoText: parsed.data.doctorFeatureTwoText,
    casesEyebrow: parsed.data.casesEyebrow,
    casesTitle: parsed.data.casesTitle,
    reviewsEyebrow: parsed.data.reviewsEyebrow,
    reviewsTitle: parsed.data.reviewsTitle,
    faqEyebrow: parsed.data.faqEyebrow,
    faqTitle: parsed.data.faqTitle,
    finalCtaTitle: parsed.data.finalCtaTitle,
    finalCtaText: parsed.data.finalCtaText,
    finalFormHint: parsed.data.finalFormHint,
    footerText: parsed.data.footerText,
    geoLabel: parsed.data.geoLabel,
    heroPills: parseJsonArray(parsed.data.heroPillsJson, currentValue.heroPills),
    heroSignalCards: parseJsonArray(parsed.data.heroSignalCardsJson, currentValue.heroSignalCards),
    trustBadges: parseJsonArray(parsed.data.trustBadgesJson, currentValue.trustBadges),
    urgentCases: parseJsonArray(parsed.data.urgentCasesJson, currentValue.urgentCases),
    advantages: parseJsonArray(parsed.data.advantagesJson, currentValue.advantages),
    steps: parseJsonArray(parsed.data.stepsJson, currentValue.steps),
    caseStudies: parseJsonArray(parsed.data.caseStudiesJson, currentValue.caseStudies),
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
      ogDescription: parsed.data.seoDescription,
      ogImageUrl: parsed.data.heroImageUrl || null
    },
    create: {
      path: '/',
      title: parsed.data.seoTitle,
      description: parsed.data.seoDescription,
      keywords: parsed.data.seoKeywords,
      ogTitle: parsed.data.seoTitle,
      ogDescription: parsed.data.seoDescription,
      ogImageUrl: parsed.data.heroImageUrl || null
    }
  });

  await createAuditLog({
    actorUserId: auth.user.id,
    action: 'SETTINGS_UPDATED',
    entityType: 'settings',
    entityId: 'homepage',
    diff: parsed.data,
    ipHash: hashIp(getClientIp(request))
  });

  revalidatePath('/');
  return NextResponse.json({ success: true, message: 'Контент и визуал обновлены.' });
}
