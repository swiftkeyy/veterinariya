import type { ComponentType } from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Clock3,
  Flower2,
  HeartHandshake,
  HeartPulse,
  MapPinned,
  PawPrint,
  Scissors,
  ScanLine,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Syringe,
  Zap
} from 'lucide-react';
import { getPublicContent } from '@/lib/content';
import { formatPrice } from '@/lib/utils';
import { mergeHomepageSettings } from '@/lib/site-defaults';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { SectionHeading } from '@/components/ui/section-heading';
import { ApplicationForm } from '@/components/public/application-form';
import { SiteHeader } from '@/components/public/site-header';
import { SiteFooter } from '@/components/public/site-footer';
import { FloatingActions } from '@/components/public/floating-actions';
import { Reveal } from '@/components/public/reveal';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const iconMap: Record<string, ComponentType<{ className?: string }>> = {
  Activity,
  Clock3,
  Flower2,
  HeartPulse,
  PawPrint,
  Scissors,
  ScanLine,
  ShieldCheck,
  Stethoscope,
  Syringe
};

const pets = [
  { emoji: '🐕', className: 'left-[5%] top-20 hidden lg:flex', delay: '0s' },
  { emoji: '🐈', className: 'right-[7%] top-28 hidden lg:flex', delay: '1.2s' },
  { emoji: '🐾', className: 'left-[15%] bottom-16 hidden md:flex', delay: '0.7s' },
  { emoji: '🦴', className: 'right-[16%] bottom-16 hidden xl:flex', delay: '1.8s' }
];

function PetBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="hero-grid absolute inset-0 opacity-40" />
      <div className="glow-orb absolute -left-24 top-0 h-80 w-80 bg-[radial-gradient(circle,_rgba(78,195,247,0.42),_transparent_70%)]" />
      <div className="glow-orb absolute right-0 top-10 h-[28rem] w-[28rem] bg-[radial-gradient(circle,_rgba(44,208,154,0.28),_transparent_68%)]" style={{ animationDelay: '1.2s' }} />
      {pets.map((item) => (
        <div
          key={`${item.emoji}-${item.className}`}
          className={`pet-float absolute h-16 w-16 items-center justify-center rounded-full border border-white/20 bg-white/10 text-3xl shadow-[0_18px_50px_rgba(4,19,30,0.14)] backdrop-blur-md ${item.className}`}
          style={{ animationDelay: item.delay }}
        >
          <span>{item.emoji}</span>
        </div>
      ))}
    </div>
  );
}

export async function generateMetadata(): Promise<Metadata> {
  const { settings, seo } = await getPublicContent();
  const content = mergeHomepageSettings(settings);
  return {
    title: seo?.title || `${content.brandName} — ветеринар на дом в Москве 24/7`,
    description: seo?.description || content.heroSubtitle,
    keywords: seo?.keywords,
    openGraph: {
      title: seo?.ogTitle || seo?.title || `${content.brandName} — ветеринар на дом в Москве 24/7`,
      description: seo?.ogDescription || seo?.description || content.heroSubtitle,
      images: seo?.ogImageUrl ? [seo.ogImageUrl] : content.heroImageUrl ? [content.heroImageUrl] : undefined
    }
  };
}

export default async function HomePage() {
  const { settings, services, doctors, reviews, faq } = await getPublicContent();
  const content = mergeHomepageSettings(settings);
  const doctor = doctors[0];
  const contacts = content.contacts;

  return (
    <>
      <SiteHeader
        phone={contacts.phone}
        brand={content.brandName}
        tagline={content.brandTagline}
        ctaLabel={content.headerCta}
        badge={content.headerBadge}
        logoLetter={content.logoLetter}
      />
      <main className="overflow-hidden">
        <section className="relative isolate overflow-hidden bg-[#06131b] text-white">
          <PetBackdrop />
          <div className="mx-auto max-w-7xl px-4 pb-10 pt-8 md:px-6 lg:pb-16 lg:pt-10">
            <div className="mb-6 flex flex-wrap items-center gap-3">
              <Badge className="border-white/14 bg-white/8 text-white">{content.brandName}</Badge>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/14 bg-white/8 px-4 py-2 text-xs uppercase tracking-[0.22em] text-white/78 backdrop-blur-xl">
                <Zap className="h-3.5 w-3.5 text-cyan-300" /> {content.badge}
              </div>
            </div>

            <div className="grid gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:items-start xl:gap-12">
              <div className="relative z-10 max-w-3xl pt-6 lg:pt-12">
                <p className="text-sm uppercase tracking-[0.34em] text-white/54">{content.heroEyebrow}</p>
                <h1 className="mt-5 max-w-4xl text-5xl font-semibold tracking-[-0.04em] text-balance md:text-7xl">
                  <span className="block">{content.heroTitle}</span>
                  <span className="hero-shine block bg-[linear-gradient(135deg,#ffffff_0%,#b5ebff_42%,#9af8d0_100%)] bg-clip-text text-transparent">
                    {content.heroHighlight}
                  </span>
                </h1>
                <p className="mt-6 max-w-2xl text-lg leading-8 text-white/72 md:text-xl">{content.heroSubtitle}</p>

                <div className="mt-8 flex flex-col gap-4 sm:flex-row">
                  <a href="#lead"><Button className="h-14 px-7 text-base">{content.primaryCta}</Button></a>
                  <a href="#services"><Button variant="ghost" className="h-14 border-white/14 bg-white/8 px-7 text-base text-white hover:bg-white/14">{content.secondaryCta}</Button></a>
                </div>

                <div className="mt-8 grid max-w-2xl gap-3 sm:grid-cols-3">
                  {(content.heroPills || []).map((item: string) => (
                    <div key={item} className="rounded-full border border-white/14 bg-white/8 px-4 py-3 text-sm font-medium text-white/80 backdrop-blur-lg">
                      {item}
                    </div>
                  ))}
                </div>

                <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {(content.heroSignalCards || []).map((item: any, index: number) => (
                    <Reveal key={`${item.title}-${index}`} delay={index * 0.05}>
                      <div className="rounded-[28px] border border-white/14 bg-white/8 p-5 backdrop-blur-xl">
                        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/12 text-white"><Sparkles className="h-5 w-5" /></div>
                        <div className="text-base font-semibold text-white">{item.title}</div>
                        <p className="mt-2 text-sm leading-6 text-white/72">{item.text}</p>
                      </div>
                    </Reveal>
                  ))}
                </div>
              </div>

              <div id="lead" className="relative z-10 lg:pl-2 xl:pl-6">
                <div className="relative overflow-hidden rounded-[34px] border border-white/14 bg-white/10 p-3 shadow-[0_30px_100px_rgba(0,0,0,0.32)] backdrop-blur-2xl">
                  <div className="absolute inset-x-0 top-0 h-24 bg-[linear-gradient(180deg,rgba(255,255,255,0.16),transparent)]" />
                  <div className="grid gap-3 rounded-[28px] bg-white p-6 text-ink md:p-7">
                    {content.heroImageUrl ? (
                      <div className="relative overflow-hidden rounded-[24px] border border-slate-200 bg-slate-100 aspect-[16/9]">
                        <Image src={content.heroImageUrl} alt={content.heroImageAlt} fill className="object-cover" />
                      </div>
                    ) : null}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-700">{content.heroFormLabel}</div>
                        <div className="mt-2 text-2xl font-semibold tracking-tight">{content.heroFormTitle}</div>
                      </div>
                      <div className="rounded-full bg-[#eefaf5] px-4 py-2 text-sm font-semibold text-brand-700">24/7</div>
                    </div>
                    <p className="text-sm leading-7 text-muted">{content.heroFormText}</p>
                    <ApplicationForm defaultServiceName="Срочный выезд" />
                    <div className="grid gap-3 sm:grid-cols-3">
                      {(content.trustBadges || []).map((item: string) => (
                        <div key={item} className="rounded-2xl border border-slate-200/80 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-600">
                          {item}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="relative mx-auto max-w-7xl px-4 py-20 md:px-6">
          <div className="absolute inset-x-0 top-0 -z-10 h-40 bg-[radial-gradient(circle_at_top,rgba(88,196,255,0.16),transparent_65%)]" />
          <SectionHeading eyebrow={content.urgentEyebrow} title={content.urgentTitle} description={content.urgentDescription} align="left" />
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {(content.urgentCases || []).map((item: string, index: number) => (
              <Reveal key={item} delay={index * 0.04}>
                <Card className="group flex items-start gap-4 p-5 hover:-translate-y-1 hover:border-brand-200 hover:shadow-[0_25px_65px_rgba(8,37,55,0.1)]">
                  <div className="mt-1 rounded-2xl bg-[#eefaf5] p-2.5 text-brand-700 transition group-hover:scale-105 group-hover:bg-[#d9f6eb]">
                    <CheckCircle2 className="h-5 w-5" />
                  </div>
                  <p className="text-base leading-7 text-ink">{item}</p>
                </Card>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="relative bg-white py-20">
          <div className="mx-auto max-w-7xl px-4 md:px-6">
            <SectionHeading eyebrow={content.advantagesEyebrow} title={content.advantagesTitle} description={content.advantagesDescription} />
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {(content.advantages || []).map((item: any, index: number) => (
                <Reveal key={`${item.title}-${index}`} delay={index * 0.05}>
                  <Card className="group relative overflow-hidden p-6 hover:-translate-y-1 hover:border-brand-200">
                    <div className="absolute right-0 top-0 h-24 w-24 bg-[radial-gradient(circle,_rgba(78,195,247,0.18),transparent_70%)] opacity-0 transition group-hover:opacity-100" />
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#06131b] text-white"><ShieldCheck className="h-5 w-5" /></div>
                    <div className="text-xl font-semibold text-ink">{item.title}</div>
                    <p className="mt-3 text-sm leading-7 text-muted">{item.text}</p>
                  </Card>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section id="services" className="relative mx-auto max-w-7xl px-4 py-20 md:px-6">
          <SectionHeading eyebrow={content.servicesEyebrow} title={content.servicesTitle} description={content.servicesDescription} />
          <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
            {services.map((service, index) => {
              const Icon = iconMap[service.icon] || Stethoscope;
              return (
                <Reveal key={service.id} delay={index * 0.05}>
                  <Card className="group flex h-full flex-col overflow-hidden p-0 hover:-translate-y-1 hover:border-brand-200 hover:shadow-[0_28px_70px_rgba(4,19,30,0.12)]">
                    {service.imageUrl ? (
                      <div className="relative aspect-[16/9] overflow-hidden border-b border-slate-100 bg-slate-100">
                        <Image src={service.imageUrl} alt={service.title} fill className="object-cover transition duration-500 group-hover:scale-[1.04]" />
                      </div>
                    ) : null}
                    <div className="relative p-6">
                      <div className="absolute inset-x-0 top-0 h-24 bg-[linear-gradient(180deg,rgba(78,195,247,0.12),transparent)] opacity-0 transition group-hover:opacity-100" />
                      <div className="relative flex items-center justify-between">
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#06131b] text-white shadow-[0_15px_35px_rgba(6,19,27,0.18)]"><Icon className="h-5 w-5" /></div>
                        <div className="rounded-full bg-[#eefaf5] px-4 py-2 text-sm font-semibold text-brand-700">от {formatPrice(service.priceFrom)} ₽</div>
                      </div>
                      <div className="mt-6 text-2xl font-semibold text-ink">{service.title}</div>
                      <p className="mt-3 text-sm leading-7 text-muted">{service.excerpt}</p>
                      <p className="mt-3 text-sm leading-7 text-muted">{service.description}</p>
                      <div className="mt-6 flex items-center justify-between gap-3">
                        <div className="text-sm font-medium text-slate-500">Выезд по Москве и до 15 км от МКАД</div>
                        <a href="#lead"><Button variant="ghost" className="justify-between">Заказать <ArrowRight className="ml-2 h-4 w-4" /></Button></a>
                      </div>
                    </div>
                  </Card>
                </Reveal>
              );
            })}
          </div>
        </section>

        <section className="relative bg-[#08131c] py-20 text-white">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(78,195,247,0.18),transparent_35%),radial-gradient(circle_at_bottom_right,rgba(44,208,154,0.14),transparent_30%)]" />
          <div className="relative mx-auto max-w-7xl px-4 md:px-6">
            <SectionHeading eyebrow={content.stepsEyebrow} title={content.stepsTitle} description={content.stepsDescription} theme="dark" />
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
              {(content.steps || []).map((item: any, index: number) => (
                <Reveal key={`${item.title}-${index}`} delay={index * 0.06}>
                  <div className="rounded-[28px] border border-white/12 bg-white/8 p-6 backdrop-blur-xl">
                    <div className="flex items-center justify-between">
                      <div className="text-sm font-semibold uppercase tracking-[0.18em] text-cyan-200">Шаг {index + 1}</div>
                      <div className="flex h-10 w-10 items-center justify-center rounded-full border border-white/12 bg-white/8 text-white/72">0{index + 1}</div>
                    </div>
                    <div className="mt-4 text-xl font-semibold text-white">{item.title}</div>
                    <p className="mt-3 text-sm leading-7 text-white/72">{item.text}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {doctor ? (
          <section id="doctor" className="mx-auto max-w-7xl px-4 py-20 md:px-6">
            <SectionHeading eyebrow={content.doctorEyebrow} title={content.doctorTitle} description={content.doctorDescription} align="left" />
            <Card className="grid overflow-hidden lg:grid-cols-[380px_1fr]">
              <div className="relative min-h-[380px] bg-[#08131c]">
                <Image src={doctor.photoUrl} alt={doctor.name} fill className="object-cover opacity-95" />
                <div className="absolute inset-x-0 bottom-0 h-28 bg-[linear-gradient(180deg,transparent,rgba(8,19,28,0.78))]" />
                <div className="absolute bottom-5 left-5 rounded-full border border-white/14 bg-white/10 px-4 py-2 text-sm font-medium text-white backdrop-blur-xl">Опыт {doctor.experienceYears}+ лет</div>
              </div>
              <div className="p-8 md:p-10">
                <div className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-700">{doctor.specialization}</div>
                <div className="mt-3 text-4xl font-semibold tracking-tight text-ink">{doctor.name}</div>
                <p className="mt-6 max-w-2xl text-base leading-8 text-muted">{doctor.bio}</p>
                <div className="mt-8 grid gap-4 md:grid-cols-2">
                  <div className="rounded-3xl bg-slate-50 p-5">
                    <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-2xl bg-[#06131b] text-white"><HeartHandshake className="h-4 w-4" /></div>
                    <div className="text-sm font-semibold text-ink">{content.doctorFeatureOneTitle}</div>
                    <p className="mt-2 text-sm leading-7 text-muted">{content.doctorFeatureOneText}</p>
                  </div>
                  <div className="rounded-3xl bg-slate-50 p-5">
                    <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-2xl bg-[#06131b] text-white"><ShieldCheck className="h-4 w-4" /></div>
                    <div className="text-sm font-semibold text-ink">{content.doctorFeatureTwoTitle}</div>
                    <p className="mt-2 text-sm leading-7 text-muted">{content.doctorFeatureTwoText}</p>
                  </div>
                </div>
              </div>
            </Card>
          </section>
        ) : null}

        <section className="bg-white py-20">
          <div className="mx-auto max-w-7xl px-4 md:px-6">
            <SectionHeading eyebrow={content.casesEyebrow} title={content.casesTitle} />
            <div className="grid gap-5 lg:grid-cols-3">
              {(content.caseStudies || []).map((item: any, index: number) => (
                <Reveal key={`${item.title}-${index}`} delay={index * 0.05}>
                  <Card className="h-full p-6 hover:-translate-y-1 hover:border-brand-200">
                    <div className="inline-flex items-center gap-2 rounded-full bg-[#eefaf5] px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-brand-700"><Sparkles className="h-3.5 w-3.5" /> кейс {index + 1}</div>
                    <div className="mt-5 text-xl font-semibold text-ink">{item.title}</div>
                    <div className="mt-5 text-sm font-semibold text-ink">Что было</div>
                    <p className="mt-2 text-sm leading-7 text-muted">{item.problem}</p>
                    <div className="mt-4 text-sm font-semibold text-ink">Что сделали</div>
                    <p className="mt-2 text-sm leading-7 text-muted">{item.solution}</p>
                    <div className="mt-4 text-sm font-semibold text-ink">Результат</div>
                    <p className="mt-2 text-sm leading-7 text-muted">{item.result}</p>
                  </Card>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section id="reviews" className="relative mx-auto max-w-7xl px-4 py-20 md:px-6">
          <SectionHeading eyebrow={content.reviewsEyebrow} title={content.reviewsTitle} />
          <div className="grid gap-5 lg:grid-cols-3">
            {reviews.map((review, index) => (
              <Reveal key={review.id} delay={index * 0.05}>
                <Card className="group h-full p-6 hover:-translate-y-1 hover:border-brand-200">
                  <div className="mb-4 flex items-center justify-between">
                    <div className="rounded-full bg-[#eefaf5] px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-brand-700">{review.serviceName}</div>
                    <div className="text-lg">⭐️⭐️⭐️⭐️⭐️</div>
                  </div>
                  <div className="text-lg font-semibold text-ink">{review.authorName}</div>
                  <div className="mt-1 text-sm text-muted">{review.petType}</div>
                  <p className="mt-4 text-sm leading-7 text-muted">{review.text}</p>
                </Card>
              </Reveal>
            ))}
          </div>
        </section>

        <section id="faq" className="bg-white py-20">
          <div className="mx-auto max-w-5xl px-4 md:px-6">
            <SectionHeading eyebrow={content.faqEyebrow} title={content.faqTitle} />
            <div className="space-y-4">
              {faq.map((item, index) => (
                <Reveal key={item.id} delay={index * 0.04}>
                  <Card className="p-6 hover:border-brand-200">
                    <div className="flex items-start gap-4">
                      <div className="mt-1 flex h-10 w-10 items-center justify-center rounded-2xl bg-[#06131b] text-white"><PawPrint className="h-4 w-4" /></div>
                      <div>
                        <div className="text-lg font-semibold text-ink">{item.question}</div>
                        <p className="mt-3 text-sm leading-7 text-muted">{item.answer}</p>
                      </div>
                    </div>
                  </Card>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-20 md:px-6">
          <Card className="overflow-hidden border-0 bg-[#06131b] text-white shadow-[0_30px_100px_rgba(6,19,27,0.26)]">
            <div className="relative grid gap-8 p-8 md:p-10 lg:grid-cols-[1fr_420px]">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(78,195,247,0.22),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(44,208,154,0.16),transparent_28%)]" />
              <div className="relative">
                <Badge className="border-white/14 bg-white/10 text-white">Финальный CTA</Badge>
                <h2 className="mt-6 text-3xl font-semibold tracking-tight md:text-5xl">{content.finalCtaTitle}</h2>
                <p className="mt-4 max-w-2xl text-base leading-8 text-white/72">{content.finalCtaText}</p>
                <div className="mt-8 grid gap-4 md:grid-cols-3">
                  <div className="rounded-3xl border border-white/12 bg-white/8 p-4 backdrop-blur-xl">
                    <div className="mb-2 text-sm uppercase tracking-[0.18em] text-cyan-200">Телефон</div>
                    <div className="text-lg font-semibold">{contacts.phone}</div>
                  </div>
                  <div className="rounded-3xl border border-white/12 bg-white/8 p-4 backdrop-blur-xl">
                    <div className="mb-2 text-sm uppercase tracking-[0.18em] text-cyan-200">Режим</div>
                    <div className="text-lg font-semibold">{contacts.hours}</div>
                  </div>
                  <div className="rounded-3xl border border-white/12 bg-white/8 p-4 backdrop-blur-xl">
                    <div className="mb-2 text-sm uppercase tracking-[0.18em] text-cyan-200">География</div>
                    <div className="text-lg font-semibold">{content.geoLabel}</div>
                  </div>
                </div>
              </div>
              <div className="relative">
                <div className="mb-4 flex items-center gap-3 text-white/72"><MapPinned className="h-4 w-4 text-cyan-200" /> {content.finalFormHint}</div>
                <ApplicationForm defaultServiceName="Финальная заявка" compact />
              </div>
            </div>
          </Card>
        </section>
      </main>
      <SiteFooter brand={content.brandName} logoLetter={content.logoLetter} footerText={content.footerText} contacts={contacts} />
      <FloatingActions phone={contacts.phone} whatsapp={contacts.whatsapp} telegram={contacts.telegram} />
    </>
  );
}
