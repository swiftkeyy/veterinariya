import { db } from '@/lib/db';
import { requireAdminPage } from '@/lib/auth';
import { getOrCreateCsrfToken } from '@/lib/csrf';
import { AdminShell } from '@/components/admin/admin-shell';
import { DataTable } from '@/components/admin/data-table';
import { JsonSubmitForm } from '@/components/admin/simple-form';
import { CrudManager } from '@/components/admin/crud-manager';

export default async function AdminServicesPage() {
  const user = await requireAdminPage('services:manage');
  const services = await db.service.findMany({ orderBy: { sortOrder: 'asc' } });
  const csrfToken = await getOrCreateCsrfToken();

  return (
    <AdminShell role={user.role} title="Услуги" subtitle="Добавляйте, редактируйте, отключайте и удаляйте услуги без участия разработчика.">
      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <DataTable headers={['Порядок', 'Название', 'Цена от', 'Slug', 'Активна']}>
          {services.map((item) => (
            <tr key={item.id}>
              <td className="px-5 py-4 text-muted">{item.sortOrder}</td>
              <td className="px-5 py-4 font-medium text-ink">{item.title}</td>
              <td className="px-5 py-4 text-muted">{item.priceFrom} ₽</td>
              <td className="px-5 py-4 text-muted">{item.slug}</td>
              <td className="px-5 py-4 text-muted">{item.isActive ? 'Да' : 'Нет'}</td>
            </tr>
          ))}
        </DataTable>
        <JsonSubmitForm
          title="Добавить услугу"
          description="Админка умышленно работает только с whitelisted-полями: это защищает от mass assignment и случайных повреждений контента."
          action="/api/admin/services"
          csrfToken={csrfToken}
          reloadOnSuccess
          fields={[
            { name: 'title', label: 'Название' },
            { name: 'slug', label: 'Slug' },
            { name: 'excerpt', label: 'Краткое описание', type: 'textarea' },
            { name: 'description', label: 'Полное описание', type: 'textarea' },
            { name: 'priceFrom', label: 'Цена от', type: 'number' },
            { name: 'icon', label: 'Иконка (Lucide key)' },
            { name: 'imageUrl', label: 'URL изображения', type: 'url' },
            { name: 'sortOrder', label: 'Порядок', type: 'number', defaultValue: 99 },
            { name: 'isActive', label: 'Активна', type: 'checkbox', defaultValue: true }
          ]}
        />
      </div>

      <div className="mt-6">
        <CrudManager
          title="Редактировать существующие услуги"
          description="Каждую карточку можно изменить или удалить. После сохранения страница обновится и публичный сайт подтянет новые данные из базы."
          resourcePath="/api/admin/services"
          csrfToken={csrfToken}
          itemTitleField="title"
          items={services.map((item) => ({ id: item.id, title: item.title, slug: item.slug, excerpt: item.excerpt, description: item.description, priceFrom: item.priceFrom, icon: item.icon, imageUrl: item.imageUrl ?? '', sortOrder: item.sortOrder, isActive: item.isActive }))}
          fields={[
            { name: 'title', label: 'Название' },
            { name: 'slug', label: 'Slug' },
            { name: 'excerpt', label: 'Краткое описание', type: 'textarea' },
            { name: 'description', label: 'Полное описание', type: 'textarea' },
            { name: 'priceFrom', label: 'Цена от', type: 'number' },
            { name: 'icon', label: 'Иконка' },
            { name: 'imageUrl', label: 'URL изображения', type: 'url' },
            { name: 'sortOrder', label: 'Порядок', type: 'number' },
            { name: 'isActive', label: 'Активна', type: 'checkbox' }
          ]}
        />
      </div>
    </AdminShell>
  );
}
