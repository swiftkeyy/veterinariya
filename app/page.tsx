import type { ComponentType } from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import { Activity, Clock3, Flower2, HeartPulse, Scissors, ScanLine, ShieldCheck, Stethoscope, Syringe, ArrowRight, CheckCircle2 } from 'lucide-react';
import { getPublicContent } from '@/lib/content';
import { formatPrice } from '@/lib/utils';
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
  Scissors,
  ScanLine,
  ShieldCheck,
  Stethoscope,
  Syringe
};

export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getPublicContent();
  return {
    title: seo?.title,
    description: seo?.description,
    keywords: seo?.keywords,
    openGraph: {
      title: seo?.ogTitle || seo?.title,
      description: seo?.ogDescription || seo?.description,
      images: seo?.ogImageUrl ? [seo.ogImageUrl] : undefined
    }
  };
}

export default async function HomePage() {
  const { settings, services, doctors, reviews, faq } = await getPublicContent();
  const doctor = doctors[0];
  const contacts = settings.contacts;

  return (
    <>
      <SiteHeader phone={contacts.phone} />
      <main>
        <section className="relative overflow-hidden bg-[radial-gradient(circle_at_top_left,_rgba(74,131,255,0.12),_transparent_32%),radial-gradient(circle_at_top_right,_rgba(35,161,126,0.16),_transparent_26%)]">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 md:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:py-24">
            <div className="max-w-3xl">
              <Badge>{settings.badge}</Badge>
              <h1 className="mt-6 text-4xl font-semibold tracking-tight text-ink md:text-6xl">{settings.heroTitle}</h1>
              <p className="mt-6 max-w-2xl text-lg leading-8 text-muted md:text-xl">{settings.heroSubtitle}</p>
              <div className="mt-8 flex flex-col gap-4 sm:flex-row">
                <a href="#lead"><Button className="h-14 px-7 text-base">{settings.primaryCta}</Button></a>
                <a href={`tel:${contacts.phone}`}><Button variant="ghost" className="h-14 px-7 text-base">Позвонить сейчас</Button></a>
              </div>
              <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {settings.heroAdvantages.map((item: any, index: number) => (
                  <Reveal key={item.title} delay={index * 0.05}>
                    <Card className="h-full p-5">
                      <div className="text-base font-semibold">{item.title}</div>
                      <p className="mt-2 text-sm leading-6 text-muted">{item.text}</p>
                    </Card>
                  </Reveal>
                ))}
              </div>
            </div>
            <div id="lead" className="lg:pl-6">
              <div className="mb-4 flex items-center justify-between rounded-3xl bg-white px-5 py-4 shadow-card">
                <div>
                  <div className="text-sm font-semibold text-ink">Бесплатная консультация</div>
                  <div className="mt-1 text-sm text-muted">Перезвоним за 5 минут</div>
                </div>
                <div className="rounded-full bg-brand-50 px-3 py-2 text-xs font-semibold text-brand-700">24/7</div>
              </div>
              <ApplicationForm defaultServiceName="Срочный выезд" />
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {settings.trustBadges.map((item: string) => (
                  <div key={item} className="rounded-2xl border border-white/70 bg-white/80 px-4 py-3 text-sm text-muted shadow-card">{item}</div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-20 md:px-6">
          <SectionHeading eyebrow="Срочные случаи" title="Когда лучше не ждать и вызвать врача на дом" description="Чем раньше ветеринар оценит состояние животного, тем выше шанс быстро снять острое состояние и избежать осложнений." />
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {settings.urgentCases.map((item: string, index: number) => (
              <Reveal key={item} delay={index * 0.04}>
                <Card className="flex items-start gap-4 p-5">
                  <div className="mt-1 rounded-full bg-brand-50 p-2 text-brand-700"><CheckCircle2 className="h-5 w-5" /></div>
                  <p className="text-base leading-7 text-ink">{item}</p>
                </Card>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="bg-white py-20">
          <div className="mx-auto max-w-7xl px-4 md:px-6">
            <SectionHeading eyebrow="Почему выбирают нас" title="Сервис, которому доверяют в тревожный момент" description="Сайт и сервис выстроены вокруг одного принципа: снять стресс у владельца и помочь питомцу максимально аккуратно." />
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {settings.advantages.map((item: any, index: number) => (
                <Reveal key={item.title} delay={index * 0.05}>
                  <Card className="p-6">
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100"><ShieldCheck className="h-5 w-5 text-brand-700" /></div>
                    <div className="text-xl font-semibold text-ink">{item.title}</div>
                    <p className="mt-3 text-sm leading-7 text-muted">{item.text}</p>
                  </Card>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section id="services" className="mx-auto max-w-7xl px-4 py-20 md:px-6">
          <SectionHeading eyebrow="Услуги и цены" title="Понятные услуги без перегруза и без скрытых сценариев" description="Каждая карточка ведёт к заявке, а стоимость указана от минимального понятного порога." />
          <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
            {services.map((service, index) => {
              const Icon = iconMap[service.icon] || Stethoscope;
              return (
                <Reveal key={service.id} delay={index * 0.05}>
                  <Card className="flex h-full flex-col p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50"><Icon className="h-5 w-5 text-brand-700" /></div>
                      <div className="text-sm font-semibold text-brand-700">от {formatPrice(service.priceFrom)} ₽</div>
                    </div>
                    <div className="mt-6 text-2xl font-semibold text-ink">{service.title}</div>
                    <p className="mt-3 text-sm leading-7 text-muted">{service.excerpt}</p>
                    <p className="mt-3 text-sm leading-7 text-muted">{service.description}</p>
                    <div className="mt-6">
                      <a href="#lead"><Button variant="ghost" className="w-full justify-between">Заказать <ArrowRight className="h-4 w-4" /></Button></a>
                    </div>
                  </Card>
                </Reveal>
              );
            })}
          </div>
        </section>

        <section className="bg-white py-20">
          <div className="mx-auto max-w-7xl px-4 md:px-6">
            <SectionHeading eyebrow="Как проходит визит" title="От заявки до спокойного результата — в четыре понятных шага" />
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
              {settings.steps.map((item: any, index: number) => (
                <Reveal key={item.title} delay={index * 0.06}>
                  <Card className="p-6">
                    <div className="text-sm font-semibold text-brand-600">Шаг {index + 1}</div>
                    <div className="mt-3 text-xl font-semibold text-ink">{item.title}</div>
                    <p className="mt-3 text-sm leading-7 text-muted">{item.text}</p>
                  </Card>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {doctor ? (
          <section id="doctor" className="mx-auto max-w-7xl px-4 py-20 md:px-6">
            <SectionHeading eyebrow="Врач" title="Тот самый формат сервиса, где профессионализм ощущается спокойно" />
            <Card className="grid overflow-hidden lg:grid-cols-[360px_1fr]">
              <div className="relative min-h-[380px]">
                <Image src={doctor.photoUrl} alt={doctor.name} fill className="object-cover" />
              </div>
              <div className="p-8 md:p-10">
                <div className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-700">{doctor.specialization}</div>
                <div className="mt-3 text-4xl font-semibold tracking-tight text-ink">{doctor.name}</div>
                <div className="mt-4 inline-flex rounded-full bg-slate-100 px-4 py-2 text-sm text-ink">Опыт {doctor.experienceYears}+ лет</div>
                <p className="mt-6 max-w-2xl text-base leading-8 text-muted">{doctor.bio}</p>
                <div className="mt-8 grid gap-4 md:grid-cols-2">
                  <div className="rounded-2xl bg-slate-50 p-5">
                    <div className="text-sm font-semibold text-ink">Что видит клиент</div>
                    <p className="mt-2 text-sm leading-7 text-muted">Спокойного врача, который объясняет состояние питомца простыми словами.</p>
                  </div>
                  <div className="rounded-2xl bg-slate-50 p-5">
                    <div className="text-sm font-semibold text-ink">Что важно в сервисе</div>
                    <p className="mt-2 text-sm leading-7 text-muted">Пунктуальность, стерильность, деликатность и чёткий план после визита.</p>
                  </div>
                </div>
              </div>
            </Card>
          </section>
        ) : null}

        <section className="bg-white py-20">
          <div className="mx-auto max-w-7xl px-4 md:px-6">
            <SectionHeading eyebrow="Истории помощи" title="Живые сценарии: что было, что сделали, какой результат" />
            <div className="grid gap-5 lg:grid-cols-3">
              {settings.caseStudies.map((item: any, index: number) => (
                <Reveal key={item.title} delay={index * 0.05}>
                  <Card className="p-6">
                    <div className="text-xl font-semibold text-ink">{item.title}</div>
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

        <section id="reviews" className="mx-auto max-w-7xl px-4 py-20 md:px-6">
          <SectionHeading eyebrow="Отзывы" title="Человечные отзывы, которые снимают тревогу до звонка" />
          <div className="grid gap-5 lg:grid-cols-3">
            {reviews.map((review, index) => (
              <Reveal key={review.id} delay={index * 0.05}>
                <Card className="p-6">
                  <div className="text-sm font-semibold text-brand-700">{review.serviceName}</div>
                  <div className="mt-3 text-lg font-semibold text-ink">{review.authorName}</div>
                  <div className="mt-1 text-sm text-muted">{review.petType}</div>
                  <p className="mt-4 text-sm leading-7 text-muted">{review.text}</p>
                </Card>
              </Reveal>
            ))}
          </div>
        </section>

        <section id="faq" className="bg-white py-20">
          <div className="mx-auto max-w-5xl px-4 md:px-6">
            <SectionHeading eyebrow="FAQ" title="Ответы на частые вопросы до звонка" />
            <div className="space-y-4">
              {faq.map((item, index) => (
                <Reveal key={item.id} delay={index * 0.04}>
                  <Card className="p-6">
                    <div className="text-lg font-semibold text-ink">{item.question}</div>
                    <p className="mt-3 text-sm leading-7 text-muted">{item.answer}</p>
                  </Card>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-20 md:px-6">
          <Card className="overflow-hidden bg-ink text-white">
            <div className="grid gap-8 p-8 md:p-10 lg:grid-cols-[1fr_420px]">
              <div>
                <Badge className="border-white/10 bg-white/10 text-white">Финальный CTA</Badge>
                <h2 className="mt-6 text-3xl font-semibold tracking-tight md:text-5xl">{settings.finalCtaTitle}</h2>
                <p className="mt-4 max-w-2xl text-base leading-8 text-slate-300">{settings.finalCtaText}</p>
                <div className="mt-8 text-lg font-semibold">{contacts.phone}</div>
                <div className="mt-2 text-sm text-slate-300">{contacts.email} · {contacts.hours}</div>
              </div>
              <ApplicationForm defaultServiceName="Финальная заявка" compact />
            </div>
          </Card>
        </section>
      </main>
      <SiteFooter contacts={contacts} />
      <FloatingActions phone={contacts.phone} whatsapp={contacts.whatsapp} telegram={contacts.telegram} />
    </>
  );
}
