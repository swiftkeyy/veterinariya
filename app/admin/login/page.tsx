"use client";

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { ShieldCheck, Sparkles } from 'lucide-react';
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
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#06131b] px-4 py-8 text-white">
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(78,195,247,0.24),transparent_30%),radial-gradient(circle_at_bottom_right,rgba(44,208,154,0.18),transparent_28%)]" />
      <div className="relative grid w-full max-w-5xl overflow-hidden rounded-[38px] border border-white/10 bg-white/6 shadow-[0_40px_120px_rgba(0,0,0,0.28)] backdrop-blur-2xl lg:grid-cols-[1fr_440px]">
        <div className="hidden p-10 lg:block">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/10 px-4 py-2 text-xs uppercase tracking-[0.22em] text-cyan-200">
            <Sparkles className="h-3.5 w-3.5" /> Provet Evseev
          </div>
          <h1 className="mt-8 max-w-md text-5xl font-semibold leading-tight tracking-[-0.04em]">Admin Studio для контента, заявок и бренда</h1>
          <p className="mt-5 max-w-md text-base leading-8 text-white/72">Одна защищённая панель для управления всем сайтом: текстами, фото по URL, услугами, врачами, отзывами и SEO.</p>
          <div className="mt-8 rounded-[28px] border border-white/12 bg-white/8 p-5">
            <div className="flex items-center gap-3 text-white">
              <ShieldCheck className="h-5 w-5 text-emerald-300" />
              Security-first доступ
            </div>
            <p className="mt-3 text-sm leading-7 text-white/70">Rate limiting, защищённые cookie, серверная авторизация, CSRF-check и аудит изменений.</p>
          </div>
        </div>
        <div className="bg-white p-8 text-ink md:p-10">
          <div className="text-sm uppercase tracking-[0.18em] text-slate-500">Protected admin</div>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight">Вход в админ-панель</h2>
          <p className="mt-3 text-sm leading-7 text-slate-500">Для ролей admin и super admin требуется двухфакторный код. Для manager поле можно оставить пустым.</p>
          <form onSubmit={onSubmit} className="mt-8 space-y-4">
            <Input name="email" type="email" placeholder="Email" className="h-12 rounded-2xl border-slate-200 bg-white" />
            <Input name="password" type="password" placeholder="Пароль" className="h-12 rounded-2xl border-slate-200 bg-white" />
            <Input name="totp" placeholder="6-значный код 2FA" className="h-12 rounded-2xl border-slate-200 bg-white" />
            <Button type="submit" className="h-12 w-full" disabled={loading}>{loading ? 'Проверяем…' : 'Войти'}</Button>
            {message ? <p className="text-sm text-rose-500">{message}</p> : null}
          </form>
        </div>
      </div>
    </main>
  );
}
