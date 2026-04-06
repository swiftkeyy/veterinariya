import { db } from '@/lib/db';
import { requireAdminPage } from '@/lib/auth';
import { getOrCreateCsrfToken } from '@/lib/csrf';
import { AdminShell } from '@/components/admin/admin-shell';
import { DataTable } from '@/components/admin/data-table';
import { JsonSubmitForm } from '@/components/admin/simple-form';
import { CrudManager } from '@/components/admin/crud-manager';

export default async function AdminDoctorsPage() {
  const user = await requireAdminPage('doctors:manage');
  const doctors = await db.doctor.findMany({ orderBy: { sortOrder: 'asc' } });
  const csrfToken = await getOrCreateCsrfToken();

  return (
    <AdminShell role={user.role} title="Врачи" subtitle="Показывайте лица, опыт и специализации — это один из сильнейших блоков доверия на сайте.">
      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <DataTable headers={['Порядок', 'Имя', 'Опыт', 'Специализация', 'Активен']}>
          {doctors.map((item) => (
            <tr key={item.id}>
              <td className="px-5 py-4 text-muted">{item.sortOrder}</td>
              <td className="px-5 py-4 font-medium text-ink">{item.name}</td>
              <td className="px-5 py-4 text-muted">{item.experienceYears} лет</td>
              <td className="px-5 py-4 text-muted">{item.specialization}</td>
              <td className="px-5 py-4 text-muted">{item.isActive ? 'Да' : 'Нет'}</td>
            </tr>
          ))}
        </DataTable>
        <JsonSubmitForm
          title="Добавить врача"
          action="/api/admin/doctors"
          csrfToken={csrfToken}
          reloadOnSuccess
          fields={[
            { name: 'name', label: 'Имя' },
            { name: 'slug', label: 'Slug' },
            { name: 'photoUrl', label: 'Фото (URL)', type: 'url' },
            { name: 'experienceYears', label: 'Опыт, лет', type: 'number' },
            { name: 'specialization', label: 'Специализация' },
            { name: 'bio', label: 'Описание', type: 'textarea' },
            { name: 'sortOrder', label: 'Порядок', type: 'number', defaultValue: 99 },
            { name: 'isActive', label: 'Активен', type: 'checkbox', defaultValue: true }
          ]}
        />
      </div>

      <div className="mt-6">
        <CrudManager
          title="Редактировать существующих врачей"
          resourcePath="/api/admin/doctors"
          csrfToken={csrfToken}
          itemTitleField="name"
          items={doctors.map((item) => ({ id: item.id, name: item.name, slug: item.slug, photoUrl: item.photoUrl, experienceYears: item.experienceYears, specialization: item.specialization, bio: item.bio, sortOrder: item.sortOrder, isActive: item.isActive }))}
          fields={[
            { name: 'name', label: 'Имя' },
            { name: 'slug', label: 'Slug' },
            { name: 'photoUrl', label: 'Фото (URL)', type: 'url' },
            { name: 'experienceYears', label: 'Опыт, лет', type: 'number' },
            { name: 'specialization', label: 'Специализация' },
            { name: 'bio', label: 'Описание', type: 'textarea' },
            { name: 'sortOrder', label: 'Порядок', type: 'number' },
            { name: 'isActive', label: 'Активен', type: 'checkbox' }
          ]}
        />
      </div>
    </AdminShell>
  );
}
