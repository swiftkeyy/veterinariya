import { unstable_noStore as noStore } from 'next/cache';
import { db } from '@/lib/db';

export async function getPublicContent() {
  noStore();
  const [settingsRecord, services, doctors, reviews, faq, seo] = await Promise.all([
    db.siteSetting.findUnique({ where: { key: 'homepage' } }),
    db.service.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } }),
    db.doctor.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } }),
    db.review.findMany({ where: { isPublished: true }, orderBy: { sortOrder: 'asc' }, take: 6 }),
    db.faq.findMany({ where: { isPublished: true }, orderBy: { sortOrder: 'asc' } }),
    db.seoPage.findUnique({ where: { path: '/' } })
  ]);

  return {
    settings: settingsRecord?.value as any,
    services,
    doctors,
    reviews,
    faq,
    seo
  };
}
