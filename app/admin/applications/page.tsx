import { db } from '@/lib/db';
import { canViewFullPhone, requireAdminPage } from '@/lib/auth';
import { getOrCreateCsrfToken } from '@/lib/csrf';
import { AdminShell } from '@/components/admin/admin-shell';
import { DataTable } from '@/components/admin/data-table';
import { ApplicationStatusManager } from '@/components/admin/application-status-manager';
import { maskPhone } from '@/lib/utils';

export default async function AdminApplicationsPage() {
  const user = await requireAdminPage('applications:manage');
  const applications = await db.application.findMany({ orderBy: { createdAt: 'desc' }, take: 50 });
  const csrfToken = await getOrCreateCsrfToken();

  return (
    <AdminShell role={user.role} title="Заявки" subtitle="Новые заявки попадают сюда сразу после отправки формы. Менеджеру доступна только необходимая информация.">
      <div className="grid gap-6">
        <DataTable headers={['ФИО', 'Телефон', 'Адрес выезда', 'Услуга', 'Комментарий', 'Дата и время', 'Статус']}>
          {applications.map((item) => (
            <tr key={item.id}>
              <td className="px-5 py-4 font-medium text-ink">{item.name}</td>
              <td className="px-5 py-4 text-muted">{canViewFullPhone(user) ? item.phone : maskPhone(item.phone)}</td>
              <td className="max-w-xs px-5 py-4 text-muted">{item.address || '—'}</td>
              <td className="px-5 py-4 text-muted">{item.serviceNameSnapshot}</td>
              <td className="max-w-xs px-5 py-4 text-muted">{item.comment || '—'}</td>
              <td className="px-5 py-4 text-muted">{new Date(item.createdAt).toLocaleString('ru-RU')}</td>
              <td className="px-5 py-4 text-muted">{item.status}</td>
            </tr>
          ))}
        </DataTable>

        <ApplicationStatusManager
          applications={applications.map((item) => ({ id: item.id, name: item.name, status: item.status }))}
          csrfToken={csrfToken}
        />
      </div>
    </AdminShell>
  );
}
