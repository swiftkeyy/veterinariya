import { db } from '@/lib/db';
import { requireAdminPage } from '@/lib/auth';
import { getOrCreateCsrfToken } from '@/lib/csrf';
import { AdminShell } from '@/components/admin/admin-shell';
import { DataTable } from '@/components/admin/data-table';
import { JsonSubmitForm } from '@/components/admin/simple-form';
import { CrudManager } from '@/components/admin/crud-manager';

export default async function AdminFaqPage() {
  const user = await requireAdminPage('faq:manage');
  const faq = await db.faq.findMany({ orderBy: { sortOrder: 'asc' } });
  const csrfToken = await getOrCreateCsrfToken();

  return (
    <AdminShell role={user.role} title="FAQ" subtitle="Блок частых вопросов должен закрывать страхи клиента ещё до разговора с оператором.">
      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <DataTable headers={['Вопрос', 'Порядок', 'Публикация']}>
          {faq.map((item) => (
            <tr key={item.id}>
              <td className="px-5 py-4 font-medium text-ink">{item.question}</td>
              <td className="px-5 py-4 text-muted">{item.sortOrder}</td>
              <td className="px-5 py-4 text-muted">{item.isPublished ? 'Опубликован' : 'Скрыт'}</td>
            </tr>
          ))}
        </DataTable>
        <JsonSubmitForm
          title="Добавить вопрос"
          action="/api/admin/faq"
          csrfToken={csrfToken}
          reloadOnSuccess
          fields={[
            { name: 'question', label: 'Вопрос' },
            { name: 'answer', label: 'Ответ', type: 'textarea' },
            { name: 'sortOrder', label: 'Порядок', type: 'number', defaultValue: 99 },
            { name: 'isPublished', label: 'Публиковать', type: 'checkbox', defaultValue: true }
          ]}
        />
      </div>

      <div className="mt-6">
        <CrudManager
          title="Редактировать существующие вопросы"
          resourcePath="/api/admin/faq"
          csrfToken={csrfToken}
          itemTitleField="question"
          items={faq.map((item) => ({ id: item.id, question: item.question, answer: item.answer, sortOrder: item.sortOrder, isPublished: item.isPublished }))}
          fields={[
            { name: 'question', label: 'Вопрос' },
            { name: 'answer', label: 'Ответ', type: 'textarea' },
            { name: 'sortOrder', label: 'Порядок', type: 'number' },
            { name: 'isPublished', label: 'Публиковать', type: 'checkbox' }
          ]}
        />
      </div>
    </AdminShell>
  );
}
