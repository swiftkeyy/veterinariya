import { db } from '@/lib/db';
import { requireAdminPage } from '@/lib/auth';
import { AdminShell } from '@/components/admin/admin-shell';
import { DashboardCards } from '@/components/admin/dashboard-cards';
import { DataTable } from '@/components/admin/data-table';

export default async function AdminDashboardPage() {
  const user = await requireAdminPage('dashboard:view');
  const [totalApplications, newApplications, activeServices, publishedReviews, services, recentApplications] = await Promise.all([
    db.application.count(),
    db.application.count({ where: { status: 'NEW' } }),
    db.service.count({ where: { isActive: true } }),
    db.review.count({ where: { isPublished: true } }),
    db.service.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' }, take: 5 }),
    db.application.findMany({ orderBy: { createdAt: 'desc' }, take: 8 })
  ]);

  const averageTicketFrom = services.length ? Math.round(services.reduce((sum, item) => sum + item.priceFrom, 0) / services.length) : 0;

  return (
    <AdminShell role={user.role} title="Дашборд" subtitle="Здесь менеджер быстро понимает текущую загрузку, поток заявок и состояние контента.">
      <DashboardCards stats={{ totalApplications, newApplications, activeServices, publishedReviews, averageTicketFrom }} />
      <div className="mt-8 grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <DataTable headers={['Имя', 'Услуга', 'Статус', 'Дата']}>
          {recentApplications.map((item) => (
            <tr key={item.id}>
              <td className="px-5 py-4 font-medium text-ink">{item.name}</td>
              <td className="px-5 py-4 text-muted">{item.serviceNameSnapshot}</td>
              <td className="px-5 py-4 text-muted">{item.status}</td>
              <td className="px-5 py-4 text-muted">{new Date(item.createdAt).toLocaleString('ru-RU')}</td>
            </tr>
          ))}
        </DataTable>
        <div className="rounded-[28px] border border-line bg-white p-6 shadow-card">
          <h2 className="text-lg font-semibold text-ink">Популярные услуги</h2>
          <div className="mt-5 space-y-4">
            {services.map((item) => (
              <div key={item.id} className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3">
                <div>
                  <div className="font-medium text-ink">{item.title}</div>
                  <div className="text-sm text-muted">от {item.priceFrom} ₽</div>
                </div>
                <div className="text-sm text-brand-700">Активно</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
