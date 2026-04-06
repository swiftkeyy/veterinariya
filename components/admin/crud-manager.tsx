"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

type FieldType = 'text' | 'number' | 'textarea' | 'checkbox' | 'url' | 'email' | 'password';

type FieldConfig = {
  name: string;
  label: string;
  type?: FieldType;
};

type CrudManagerProps = {
  title: string;
  description?: string;
  resourcePath: string;
  csrfToken: string;
  itemTitleField: string;
  items: Array<Record<string, unknown> & { id: string }>;
  fields: FieldConfig[];
};

export function CrudManager({ title, description, resourcePath, csrfToken, itemTitleField, items, fields }: CrudManagerProps) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState('');

  async function updateItem(event: React.FormEvent<HTMLFormElement>, id: string) {
    event.preventDefault();
    setBusyId(id);
    setMessage('');

    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload: Record<string, FormDataEntryValue | string> = Object.fromEntries(formData.entries());

    fields.filter((field) => field.type === 'checkbox').forEach((field) => {
      payload[field.name] = formData.get(field.name) === 'on' ? 'true' : 'false';
    });

    const response = await fetch(`${resourcePath}/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRF-Token': csrfToken
      },
      body: JSON.stringify(payload)
    });

    const result = await response.json().catch(() => ({ message: 'Ошибка сохранения.' }));
    setBusyId(null);
    setMessage(result.message || (response.ok ? 'Изменения сохранены.' : 'Ошибка сохранения.'));
    if (response.ok) window.location.reload();
  }

  async function deleteItem(id: string, itemTitle: string) {
    const confirmed = window.confirm(`Удалить запись «${itemTitle}»? Действие нельзя отменить.`);
    if (!confirmed) return;

    setBusyId(id);
    setMessage('');

    const response = await fetch(`${resourcePath}/${id}`, {
      method: 'DELETE',
      headers: {
        'X-CSRF-Token': csrfToken
      }
    });

    const result = await response.json().catch(() => ({ message: 'Ошибка удаления.' }));
    setBusyId(null);
    setMessage(result.message || (response.ok ? 'Запись удалена.' : 'Ошибка удаления.'));
    if (response.ok) window.location.reload();
  }

  return (
    <section className="rounded-[28px] border border-line bg-white p-6 shadow-card">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-ink">{title}</h3>
        {description ? <p className="mt-2 text-sm text-muted">{description}</p> : null}
        {message ? <p className="mt-3 text-sm text-muted">{message}</p> : null}
      </div>

      <div className="space-y-4">
        {items.map((item) => {
          const itemTitle = String(item[itemTitleField] ?? item.id);
          return (
            <form key={item.id} onSubmit={(event) => updateItem(event, item.id)} className="rounded-3xl border border-line bg-slate-50 p-5">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-base font-semibold text-ink">{itemTitle}</p>
                  <p className="text-xs text-muted">ID: {item.id}</p>
                </div>
                <div className="flex gap-2">
                  <Button type="submit" disabled={busyId === item.id}>Сохранить</Button>
                  <Button type="button" variant="ghost" disabled={busyId === item.id} onClick={() => deleteItem(item.id, itemTitle)}>
                    Удалить
                  </Button>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {fields.map((field) => (
                  <label key={`${item.id}-${field.name}`} className="text-sm text-muted">
                    <span className="mb-2 block">{field.label}</span>
                    {field.type === 'textarea' ? <Textarea name={field.name} defaultValue={String(item[field.name] ?? '')} /> : null}
                    {field.type === 'checkbox' ? (
                      <input
                        type="checkbox"
                        name={field.name}
                        defaultChecked={Boolean(item[field.name])}
                        className="h-5 w-5 rounded border-line"
                      />
                    ) : null}
                    {!field.type || ['text', 'number', 'url', 'email', 'password'].includes(field.type) ? (
                      <Input type={field.type || 'text'} name={field.name} defaultValue={String(item[field.name] ?? '')} />
                    ) : null}
                  </label>
                ))}
              </div>
            </form>
          );
        })}
      </div>
    </section>
  );
}
