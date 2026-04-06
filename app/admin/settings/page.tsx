import { db } from '@/lib/db';
import { requireAdminPage } from '@/lib/auth';
import { hasPermission } from '@/lib/rbac';
import { getOrCreateCsrfToken } from '@/lib/csrf';
import { AdminShell } from '@/components/admin/admin-shell';
import { JsonSubmitForm } from '@/components/admin/simple-form';
import { DataTable } from '@/components/admin/data-table';
import { mergeHomepageSettings } from '@/lib/site-defaults';

export default async function AdminSettingsPage() {
  const user = await requireAdminPage('settings:manage');
  const csrfToken = await getOrCreateCsrfToken();
  const [settings, seo, users] = await Promise.all([
    db.siteSetting.findUnique({ where: { key: 'homepage' } }),
    db.seoPage.findUnique({ where: { path: '/' } }),
    db.user.findMany({ orderBy: { createdAt: 'asc' } })
  ]);
  const homepage = mergeHomepageSettings(settings?.value as any);

  return (
    <AdminShell role={user.role} title="Контент-студия" subtitle="Здесь можно менять почти весь публичный текст сайта и ключевые фото по URL. Услуги, врачи, отзывы и FAQ по-прежнему редактируются в своих разделах.">
      <div className="grid gap-6">
        <JsonSubmitForm
          title="Весь публичный контент главной страницы"
          description="Одна большая форма для бренда, hero, заголовков секций, SEO и массивов контента. Фото задаются по URL, чтобы сайт оставался лёгким и стабильным."
          action="/api/admin/settings"
          csrfToken={csrfToken}
          resetOnSuccess={false}
          fields={[
            { name: 'brandName', label: 'Название бренда', defaultValue: homepage.brandName },
            { name: 'brandTagline', label: 'Подпись бренда', defaultValue: homepage.brandTagline },
            { name: 'logoLetter', label: 'Буква/символ логотипа', defaultValue: homepage.logoLetter },
            { name: 'headerCta', label: 'Кнопка в шапке', defaultValue: homepage.headerCta },
            { name: 'headerBadge', label: 'Бейдж в шапке', defaultValue: homepage.headerBadge },
            { name: 'heroEyebrow', label: 'Подзаголовок над hero', defaultValue: homepage.heroEyebrow },
            { name: 'heroTitle', label: 'Главная строка hero', defaultValue: homepage.heroTitle },
            { name: 'heroHighlight', label: 'Подсвеченная строка hero', defaultValue: homepage.heroHighlight },
            { name: 'heroSubtitle', label: 'Описание hero', type: 'textarea', defaultValue: homepage.heroSubtitle },
            { name: 'primaryCta', label: 'Главная CTA', defaultValue: homepage.primaryCta },
            { name: 'secondaryCta', label: 'Вторая CTA', defaultValue: homepage.secondaryCta },
            { name: 'badge', label: 'Бейдж hero', defaultValue: homepage.badge },
            { name: 'heroFormLabel', label: 'Лейбл формы', defaultValue: homepage.heroFormLabel },
            { name: 'heroFormTitle', label: 'Заголовок формы', defaultValue: homepage.heroFormTitle },
            { name: 'heroFormText', label: 'Текст под формой', type: 'textarea', defaultValue: homepage.heroFormText },
            { name: 'heroImageUrl', label: 'Hero фото URL', type: 'url', defaultValue: homepage.heroImageUrl },
            { name: 'heroImageAlt', label: 'Alt для hero фото', defaultValue: homepage.heroImageAlt },
            { name: 'urgentEyebrow', label: 'Срочные случаи — eyebrow', defaultValue: homepage.urgentEyebrow },
            { name: 'urgentTitle', label: 'Срочные случаи — заголовок', defaultValue: homepage.urgentTitle },
            { name: 'urgentDescription', label: 'Срочные случаи — описание', type: 'textarea', defaultValue: homepage.urgentDescription },
            { name: 'advantagesEyebrow', label: 'Преимущества — eyebrow', defaultValue: homepage.advantagesEyebrow },
            { name: 'advantagesTitle', label: 'Преимущества — заголовок', defaultValue: homepage.advantagesTitle },
            { name: 'advantagesDescription', label: 'Преимущества — описание', type: 'textarea', defaultValue: homepage.advantagesDescription },
            { name: 'servicesEyebrow', label: 'Услуги — eyebrow', defaultValue: homepage.servicesEyebrow },
            { name: 'servicesTitle', label: 'Услуги — заголовок', defaultValue: homepage.servicesTitle },
            { name: 'servicesDescription', label: 'Услуги — описание', type: 'textarea', defaultValue: homepage.servicesDescription },
            { name: 'stepsEyebrow', label: 'Шаги — eyebrow', defaultValue: homepage.stepsEyebrow },
            { name: 'stepsTitle', label: 'Шаги — заголовок', defaultValue: homepage.stepsTitle },
            { name: 'stepsDescription', label: 'Шаги — описание', type: 'textarea', defaultValue: homepage.stepsDescription },
            { name: 'doctorEyebrow', label: 'Врач — eyebrow', defaultValue: homepage.doctorEyebrow },
            { name: 'doctorTitle', label: 'Врач — заголовок', defaultValue: homepage.doctorTitle },
            { name: 'doctorDescription', label: 'Врач — описание', type: 'textarea', defaultValue: homepage.doctorDescription },
            { name: 'doctorFeatureOneTitle', label: 'Карточка врача 1 — заголовок', defaultValue: homepage.doctorFeatureOneTitle },
            { name: 'doctorFeatureOneText', label: 'Карточка врача 1 — текст', type: 'textarea', defaultValue: homepage.doctorFeatureOneText },
            { name: 'doctorFeatureTwoTitle', label: 'Карточка врача 2 — заголовок', defaultValue: homepage.doctorFeatureTwoTitle },
            { name: 'doctorFeatureTwoText', label: 'Карточка врача 2 — текст', type: 'textarea', defaultValue: homepage.doctorFeatureTwoText },
            { name: 'casesEyebrow', label: 'Кейсы — eyebrow', defaultValue: homepage.casesEyebrow },
            { name: 'casesTitle', label: 'Кейсы — заголовок', defaultValue: homepage.casesTitle },
            { name: 'reviewsEyebrow', label: 'Отзывы — eyebrow', defaultValue: homepage.reviewsEyebrow },
            { name: 'reviewsTitle', label: 'Отзывы — заголовок', defaultValue: homepage.reviewsTitle },
            { name: 'faqEyebrow', label: 'FAQ — eyebrow', defaultValue: homepage.faqEyebrow },
            { name: 'faqTitle', label: 'FAQ — заголовок', defaultValue: homepage.faqTitle },
            { name: 'finalCtaTitle', label: 'Финальный CTA — заголовок', defaultValue: homepage.finalCtaTitle },
            { name: 'finalCtaText', label: 'Финальный CTA — текст', type: 'textarea', defaultValue: homepage.finalCtaText },
            { name: 'finalFormHint', label: 'Подпись над финальной формой', defaultValue: homepage.finalFormHint },
            { name: 'footerText', label: 'Текст в футере', type: 'textarea', defaultValue: homepage.footerText },
            { name: 'geoLabel', label: 'Короткая география', defaultValue: homepage.geoLabel },
            { name: 'phone', label: 'Телефон', defaultValue: homepage.contacts.phone },
            { name: 'email', label: 'Email', type: 'email', defaultValue: homepage.contacts.email },
            { name: 'address', label: 'Адрес / география', defaultValue: homepage.contacts.address },
            { name: 'hours', label: 'График работы', defaultValue: homepage.contacts.hours },
            { name: 'whatsapp', label: 'WhatsApp URL', type: 'url', defaultValue: homepage.contacts.whatsapp },
            { name: 'telegram', label: 'Telegram URL', type: 'url', defaultValue: homepage.contacts.telegram },
            { name: 'seoTitle', label: 'SEO Title', defaultValue: seo?.title || homepage.brandName },
            { name: 'seoDescription', label: 'SEO Description', type: 'textarea', defaultValue: seo?.description || homepage.heroSubtitle },
            { name: 'seoKeywords', label: 'SEO Keywords', defaultValue: seo?.keywords || '' },
            { name: 'heroPillsJson', label: 'Hero пилюли (JSON массив строк)', type: 'textarea', defaultValue: JSON.stringify(homepage.heroPills, null, 2) },
            { name: 'heroSignalCardsJson', label: 'Hero карточки сигналов (JSON)', type: 'textarea', defaultValue: JSON.stringify(homepage.heroSignalCards, null, 2) },
            { name: 'trustBadgesJson', label: 'Бейджи доверия (JSON массив строк)', type: 'textarea', defaultValue: JSON.stringify(homepage.trustBadges, null, 2) },
            { name: 'urgentCasesJson', label: 'Срочные случаи (JSON массив строк)', type: 'textarea', defaultValue: JSON.stringify(homepage.urgentCases, null, 2) },
            { name: 'advantagesJson', label: 'Преимущества (JSON массив объектов)', type: 'textarea', defaultValue: JSON.stringify(homepage.advantages, null, 2) },
            { name: 'stepsJson', label: 'Шаги визита (JSON массив объектов)', type: 'textarea', defaultValue: JSON.stringify(homepage.steps, null, 2) },
            { name: 'caseStudiesJson', label: 'Кейсы (JSON массив объектов)', type: 'textarea', defaultValue: JSON.stringify(homepage.caseStudies, null, 2) }
          ]}
        />

        <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
          <DataTable headers={['Пользователь', 'Email', 'Роль', '2FA', 'Статус']}>
            {users.map((item) => (
              <tr key={item.id}>
                <td className="px-5 py-4 font-medium text-ink">{item.name}</td>
                <td className="px-5 py-4 text-muted">{item.email}</td>
                <td className="px-5 py-4 text-muted">{item.role}</td>
                <td className="px-5 py-4 text-muted">{item.totpEnabled ? 'Включено' : 'Нет'}</td>
                <td className="px-5 py-4 text-muted">{item.isActive ? 'Активен' : 'Отключён'}</td>
              </tr>
            ))}
          </DataTable>
          {hasPermission(user.role, 'users:manage') ? (
            <JsonSubmitForm
              title="Добавить пользователя админки"
              description="Сотрудники получают только те права, которые им нужны по роли."
              action="/api/admin/users"
              csrfToken={csrfToken}
              fields={[
                { name: 'name', label: 'Имя' },
                { name: 'email', label: 'Email', type: 'email' },
                { name: 'role', label: 'Роль (SUPER_ADMIN / ADMIN / MANAGER)' },
                { name: 'password', label: 'Пароль', type: 'password' },
                { name: 'totpEnabled', label: 'Включить 2FA', type: 'checkbox', defaultValue: false }
              ]}
            />
          ) : null}
        </div>
      </div>
    </AdminShell>
  );
}
