"use client";

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function AdminLoginPage() {
  const searchParams = useSearchParams();
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage('');
    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload = Object.fromEntries(formData.entries());

    const response = await fetch('/api/admin/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const result = await response.json();
    setLoading(false);

    if (!response.ok) {
      setMessage(result.message || 'Не удалось войти в систему.');
      return;
    }

    window.location.href = searchParams.get('next') || '/admin/dashboard';
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4">
      <div className="w-full max-w-md rounded-[32px] border border-white/10 bg-white/5 p-8 text-white shadow-soft backdrop-blur-xl">
        <div className="text-sm uppercase tracking-[0.18em] text-slate-400">Protected admin</div>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight">Вход в админ-панель</h1>
        <p className="mt-3 text-sm leading-7 text-slate-300">Доступ только для авторизованных сотрудников. Для ролей admin и super admin требуется двухфакторный код.</p>
        <form onSubmit={onSubmit} className="mt-8 space-y-4">
          <Input name="email" type="email" placeholder="Email" className="border-white/10 bg-white/95" />
          <Input name="password" type="password" placeholder="Пароль" className="border-white/10 bg-white/95" />
          <Input name="totp" placeholder="6-значный код 2FA" className="border-white/10 bg-white/95" />
          <Button type="submit" className="w-full" disabled={loading}>{loading ? 'Проверяем…' : 'Войти'}</Button>
          {message ? <p className="text-sm text-rose-300">{message}</p> : null}
        </form>
      </div>
    </main>
  );
}
