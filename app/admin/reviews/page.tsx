import { db } from '@/lib/db';
import { requireAdminPage } from '@/lib/auth';
import { getOrCreateCsrfToken } from '@/lib/csrf';
import { AdminShell } from '@/components/admin/admin-shell';
import { DataTable } from '@/components/admin/data-table';
import { JsonSubmitForm } from '@/components/admin/simple-form';
import { CrudManager } from '@/components/admin/crud-manager';

export default async function AdminReviewsPage() {
  const user = await requireAdminPage('reviews:manage');
  const reviews = await db.review.findMany({ orderBy: { sortOrder: 'asc' } });
  const csrfToken = await getOrCreateCsrfToken();

  return (
    <AdminShell role={user.role} title="Отзывы" subtitle="Публикуйте только подтверждённые отзывы: это повышает доверие и сохраняет ощущение премиального сервиса.">
      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <DataTable headers={['Автор', 'Услуга', 'Оценка', 'Публикация']}>
          {reviews.map((item) => (
            <tr key={item.id}>
              <td className="px-5 py-4 font-medium text-ink">{item.authorName}</td>
              <td className="px-5 py-4 text-muted">{item.serviceName}</td>
              <td className="px-5 py-4 text-muted">{item.rating}/5</td>
              <td className="px-5 py-4 text-muted">{item.isPublished ? 'Опубликован' : 'Скрыт'}</td>
            </tr>
          ))}
        </DataTable>
        <JsonSubmitForm
          title="Добавить отзыв"
          action="/api/admin/reviews"
          csrfToken={csrfToken}
          reloadOnSuccess
          fields={[
            { name: 'authorName', label: 'Автор' },
            { name: 'petType', label: 'Тип питомца' },
            { name: 'rating', label: 'Оценка', type: 'number', defaultValue: 5 },
            { name: 'serviceName', label: 'Услуга' },
            { name: 'text', label: 'Текст', type: 'textarea' },
            { name: 'sortOrder', label: 'Порядок', type: 'number', defaultValue: 99 },
            { name: 'isPublished', label: 'Публиковать', type: 'checkbox', defaultValue: true }
          ]}
        />
      </div>

      <div className="mt-6">
        <CrudManager
          title="Редактировать существующие отзывы"
          resourcePath="/api/admin/reviews"
          csrfToken={csrfToken}
          itemTitleField="authorName"
          items={reviews.map((item) => ({ id: item.id, authorName: item.authorName, petType: item.petType, rating: item.rating, serviceName: item.serviceName, text: item.text, sortOrder: item.sortOrder, isPublished: item.isPublished }))}
          fields={[
            { name: 'authorName', label: 'Автор' },
            { name: 'petType', label: 'Тип питомца' },
            { name: 'rating', label: 'Оценка', type: 'number' },
            { name: 'serviceName', label: 'Услуга' },
            { name: 'text', label: 'Текст', type: 'textarea' },
            { name: 'sortOrder', label: 'Порядок', type: 'number' },
            { name: 'isPublished', label: 'Публиковать', type: 'checkbox' }
          ]}
        />
      </div>
    </AdminShell>
  );
}
