"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

export function JsonSubmitForm({ title, description, action, csrfToken, fields, resetOnSuccess = true, reloadOnSuccess = false }: { title: string; description?: string; action: string; csrfToken: string; resetOnSuccess?: boolean; reloadOnSuccess?: boolean; fields: Array<{ name: string; label: string; type?: 'text' | 'number' | 'textarea' | 'checkbox' | 'url' | 'email' | 'password'; defaultValue?: string | number | boolean }>; }) {
  const [message, setMessage] = useState('');

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload = Object.fromEntries(formData.entries());
    fields.filter((field) => field.type === 'checkbox').forEach((field) => {
      payload[field.name] = formData.get(field.name) === 'on' ? 'true' : 'false';
    });

    const response = await fetch(action, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrfToken },
      body: JSON.stringify(payload)
    });
    const result = await response.json();
    setMessage(result.message || (response.ok ? 'Сохранено.' : 'Ошибка сохранения.'));
    if (response.ok && resetOnSuccess) form.reset();
    if (response.ok && reloadOnSuccess) window.location.reload();
  }

  return (
    <form onSubmit={onSubmit} className="rounded-[28px] border border-line bg-white p-6 shadow-card">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-ink">{title}</h3>
        {description ? <p className="mt-2 text-sm text-muted">{description}</p> : null}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {fields.map((field) => (
          <label key={field.name} className="text-sm text-muted">
            <span className="mb-2 block">{field.label}</span>
            {field.type === 'textarea' ? <Textarea name={field.name} defaultValue={String(field.defaultValue || '')} /> : null}
            {field.type === 'checkbox' ? <input type="checkbox" name={field.name} defaultChecked={Boolean(field.defaultValue)} className="h-5 w-5 rounded border-line" /> : null}
            {!field.type || ['text', 'number', 'url', 'email', 'password'].includes(field.type) ? <Input type={field.type || 'text'} name={field.name} defaultValue={field.defaultValue as string | number | undefined} /> : null}
          </label>
        ))}
      </div>
      <div className="mt-6 flex items-center gap-3">
        <Button type="submit">Сохранить</Button>
        {message ? <p className="text-sm text-muted">{message}</p> : null}
      </div>
    </form>
  );
}
