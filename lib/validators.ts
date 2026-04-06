import { z } from 'zod';
import { normalizeString } from '@/lib/text';

const safeText = (min: number, max: number) =>
  z.string().transform(normalizeString).pipe(z.string().min(min).max(max));

export const applicationSchema = z.object({
  name: safeText(2, 80),
  phone: z.string().min(10).max(30),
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
  heroTitle: safeText(10, 150),
  heroSubtitle: safeText(30, 300),
  primaryCta: safeText(2, 40),
  secondaryCta: safeText(2, 40),
  badge: safeText(2, 60),
  phone: z.string().min(10).max(40),
  email: z.string().email(),
  address: safeText(5, 200),
  hours: safeText(2, 80),
  whatsapp: z.string().url(),
  telegram: z.string().url(),
  seoTitle: safeText(10, 80),
  seoDescription: safeText(20, 180),
  seoKeywords: safeText(5, 255),
  advancedJson: z.string().optional().default('{}')
});

export const adminUserSchema = z.object({
  email: z.string().email(),
  name: safeText(2, 120),
  role: z.enum(['SUPER_ADMIN', 'ADMIN', 'MANAGER']),
  password: z.string().min(12).max(128),
  totpEnabled: z.coerce.boolean().optional().default(false)
});
