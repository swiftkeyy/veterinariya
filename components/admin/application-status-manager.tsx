"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';

type ApplicationItem = {
  id: string;
  name: string;
  status: 'NEW' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELED';
};

export function ApplicationStatusManager({ applications, csrfToken }: { applications: ApplicationItem[]; csrfToken: string }) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState('');

  async function updateStatus(id: string, status: ApplicationItem['status']) {
    setBusyId(id);
    setMessage('');

    const response = await fetch(`/api/admin/applications/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRF-Token': csrfToken
      },
      body: JSON.stringify({ status })
    });

    const result = await response.json().catch(() => ({ message: 'Ошибка обновления статуса.' }));
    setBusyId(null);
    setMessage(result.message || (response.ok ? 'Статус обновлён.' : 'Ошибка обновления статуса.'));
    if (response.ok) window.location.reload();
  }

  return (
    <section className="rounded-[28px] border border-line bg-white p-6 shadow-card">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-ink">Управление статусами</h3>
        <p className="mt-2 text-sm text-muted">Менеджер может быстро перевести заявку в работу, завершить её или отметить отмену.</p>
        {message ? <p className="mt-3 text-sm text-muted">{message}</p> : null}
      </div>
      <div className="space-y-3">
        {applications.map((item) => (
          <div key={item.id} className="flex flex-col gap-3 rounded-3xl border border-line bg-slate-50 p-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="font-medium text-ink">{item.name}</p>
              <p className="text-sm text-muted">Текущий статус: {item.status}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="ghost" disabled={busyId === item.id} onClick={() => updateStatus(item.id, 'NEW')}>Новая</Button>
              <Button type="button" variant="ghost" disabled={busyId === item.id} onClick={() => updateStatus(item.id, 'IN_PROGRESS')}>В работе</Button>
              <Button type="button" variant="ghost" disabled={busyId === item.id} onClick={() => updateStatus(item.id, 'COMPLETED')}>Завершена</Button>
              <Button type="button" variant="ghost" disabled={busyId === item.id} onClick={() => updateStatus(item.id, 'CANCELED')}>Отменена</Button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
