import { z } from 'zod';
import { normalizeString } from '@/lib/text';

const safeText = (min: number, max: number) =>
  z.string().transform(normalizeString).pipe(z.string().min(min).max(max));

export const applicationSchema = z.object({
  name: safeText(5, 120),
  phone: z.string().min(10).max(30),
  address: safeText(5, 255),
  serviceId: z.string().optional().nullable(),
  serviceName: safeText(2, 120),
  comment: safeText(0, 1000).optional().nullable(),
  consent: z.literal(true),
  website: z.string().max(0).optional().default('')
});

export const loginSchema = z.object({
  email: z.string().email().transform((value) => value.toLowerCase().trim()),
  password: z.string().min(12).max(128),
  totp: z.string().trim().min(6).max(6).optional().or(z.literal(''))
});

export const serviceSchema = z.object({
  title: safeText(2, 120),
  slug: z.string().regex(/^[a-z0-9-]+$/).max(120),
  excerpt: safeText(5, 220),
  description: safeText(20, 1000),
  priceFrom: z.coerce.number().int().positive().max(500000),
  icon: z.string().max(40),
  imageUrl: z.string().url().optional().or(z.literal('')),
  sortOrder: z.coerce.number().int().min(0).max(999),
  isActive: z.coerce.boolean()
});

export const doctorSchema = z.object({
  name: safeText(2, 120),
  slug: z.string().regex(/^[a-z0-9-]+$/).max(120),
  photoUrl: z.string().url(),
  experienceYears: z.coerce.number().int().min(1).max(60),
  specialization: safeText(2, 200),
  bio: safeText(20, 1000),
  sortOrder: z.coerce.number().int().min(0).max(999),
  isActive: z.coerce.boolean()
});

export const reviewSchema = z.object({
  authorName: safeText(2, 120),
  petType: safeText(2, 60),
  rating: z.coerce.number().int().min(1).max(5),
  text: safeText(10, 1000),
  serviceName: safeText(2, 120),
  sortOrder: z.coerce.number().int().min(0).max(999),
  isPublished: z.coerce.boolean()
});

export const faqSchema = z.object({
  question: safeText(5, 200),
  answer: safeText(10, 1000),
  sortOrder: z.coerce.number().int().min(0).max(999),
  isPublished: z.coerce.boolean()
});

export const applicationStatusSchema = z.object({
  status: z.enum(['NEW', 'IN_PROGRESS', 'COMPLETED', 'CANCELED'])
});

export const settingsSchema = z.object({
  brandName: safeText(2, 80),
  brandTagline: safeText(5, 120),
  logoLetter: safeText(1, 3),
  headerCta: safeText(2, 40),
  headerBadge: safeText(2, 60),
  heroEyebrow: safeText(2, 80),
  heroTitle: safeText(2, 120),
  heroHighlight: safeText(2, 140),
  heroSubtitle: safeText(20, 400),
  primaryCta: safeText(2, 40),
  secondaryCta: safeText(2, 40),
  badge: safeText(2, 80),
  heroFormLabel: safeText(2, 40),
  heroFormTitle: safeText(2, 80),
  heroFormText: safeText(10, 260),
  heroImageUrl: z.string().url().optional().or(z.literal('')),
  heroImageAlt: safeText(2, 120),
  urgentEyebrow: safeText(2, 60),
  urgentTitle: safeText(5, 140),
  urgentDescription: safeText(10, 260),
  advantagesEyebrow: safeText(2, 60),
  advantagesTitle: safeText(5, 140),
  advantagesDescription: safeText(10, 260),
  servicesEyebrow: safeText(2, 60),
  servicesTitle: safeText(5, 140),
  servicesDescription: safeText(10, 260),
  stepsEyebrow: safeText(2, 60),
  stepsTitle: safeText(5, 140),
  stepsDescription: safeText(10, 260),
  doctorEyebrow: safeText(2, 60),
  doctorTitle: safeText(5, 160),
  doctorDescription: safeText(10, 260),
  doctorFeatureOneTitle: safeText(2, 80),
  doctorFeatureOneText: safeText(10, 240),
  doctorFeatureTwoTitle: safeText(2, 80),
  doctorFeatureTwoText: safeText(10, 240),
  casesEyebrow: safeText(2, 60),
  casesTitle: safeText(5, 140),
  reviewsEyebrow: safeText(2, 60),
  reviewsTitle: safeText(5, 140),
  faqEyebrow: safeText(2, 60),
  faqTitle: safeText(5, 140),
  finalCtaTitle: safeText(5, 140),
  finalCtaText: safeText(10, 260),
  finalFormHint: safeText(5, 120),
  footerText: safeText(10, 260),
  geoLabel: safeText(2, 80),
  phone: z.string().min(10).max(40),
  email: z.string().email(),
  address: safeText(5, 200),
  hours: safeText(2, 80),
  whatsapp: z.string().url(),
  telegram: z.string().url(),
  seoTitle: safeText(10, 80),
  seoDescription: safeText(20, 180),
  seoKeywords: safeText(5, 255),
  heroPillsJson: z.string().optional().default('[]'),
  heroSignalCardsJson: z.string().optional().default('[]'),
  trustBadgesJson: z.string().optional().default('[]'),
  urgentCasesJson: z.string().optional().default('[]'),
  advantagesJson: z.string().optional().default('[]'),
  stepsJson: z.string().optional().default('[]'),
  caseStudiesJson: z.string().optional().default('[]')
});

export const adminUserSchema = z.object({
  email: z.string().email(),
  name: safeText(2, 120),
  role: z.enum(['SUPER_ADMIN', 'ADMIN', 'MANAGER']),
  password: z.string().min(12).max(128),
  totpEnabled: z.coerce.boolean().optional().default(false)
});
