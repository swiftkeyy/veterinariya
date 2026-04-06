import { db } from '@/lib/db';
import { requireAdminPage } from '@/lib/auth';
import { hasPermission } from '@/lib/rbac';
import { getOrCreateCsrfToken } from '@/lib/csrf';
import { AdminShell } from '@/components/admin/admin-shell';
import { JsonSubmitForm } from '@/components/admin/simple-form';
import { DataTable } from '@/components/admin/data-table';

export default async function AdminSettingsPage() {
  const user = await requireAdminPage('settings:manage');
  const csrfToken = await getOrCreateCsrfToken();
  const [settings, seo, users] = await Promise.all([
    db.siteSetting.findUnique({ where: { key: 'homepage' } }),
    db.seoPage.findUnique({ where: { path: '/' } }),
    db.user.findMany({ orderBy: { createdAt: 'asc' } })
  ]);
  const homepage = settings?.value as any;

  return (
    <AdminShell role={user.role} title="Настройки" subtitle="Управление главным экраном, контактами, SEO и пользователями админки в одном месте.">
      <div className="grid gap-6">
        <JsonSubmitForm
          title="Главная страница и контакты"
          action="/api/admin/settings"
          csrfToken={csrfToken}
          resetOnSuccess={false}
          fields={[
            { name: 'heroTitle', label: 'Главный заголовок', defaultValue: homepage.heroTitle },
            { name: 'heroSubtitle', label: 'Подзаголовок', type: 'textarea', defaultValue: homepage.heroSubtitle },
            { name: 'primaryCta', label: 'Текст CTA', defaultValue: homepage.primaryCta },
            { name: 'secondaryCta', label: 'Второй CTA', defaultValue: homepage.secondaryCta },
            { name: 'badge', label: 'Бейдж', defaultValue: homepage.badge },
            { name: 'phone', label: 'Телефон', defaultValue: homepage.contacts.phone },
            { name: 'email', label: 'Email', type: 'email', defaultValue: homepage.contacts.email },
            { name: 'address', label: 'Адрес', defaultValue: homepage.contacts.address },
            { name: 'hours', label: 'График', defaultValue: homepage.contacts.hours },
            { name: 'whatsapp', label: 'WhatsApp URL', type: 'url', defaultValue: homepage.contacts.whatsapp },
            { name: 'telegram', label: 'Telegram URL', type: 'url', defaultValue: homepage.contacts.telegram },
            { name: 'advancedJson', label: 'Расширенные блоки главной (JSON)', type: 'textarea', defaultValue: JSON.stringify({ trustBadges: homepage.trustBadges, heroAdvantages: homepage.heroAdvantages, urgentCases: homepage.urgentCases, advantages: homepage.advantages, steps: homepage.steps, caseStudies: homepage.caseStudies, finalCtaTitle: homepage.finalCtaTitle, finalCtaText: homepage.finalCtaText }, null, 2) },
            { name: 'seoTitle', label: 'SEO Title', defaultValue: seo?.title },
            { name: 'seoDescription', label: 'SEO Description', defaultValue: seo?.description },
            { name: 'seoKeywords', label: 'SEO Keywords', defaultValue: seo?.keywords }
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
              description="Пароль проходит strong password policy, а для admin/super admin можно включить 2FA."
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
