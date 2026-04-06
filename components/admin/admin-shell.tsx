import type { ReactNode } from 'react';
import Link from 'next/link';
import { LayoutDashboard, FileText, Stethoscope, Users, MessageSquareQuote, CircleHelp, Settings } from 'lucide-react';
import { Role } from '@prisma/client';
import { hasPermission } from '@/lib/rbac';

const nav = [
  { href: '/admin/dashboard', label: 'Дашборд', icon: LayoutDashboard, permission: 'dashboard:view' },
  { href: '/admin/applications', label: 'Заявки', icon: FileText, permission: 'applications:manage' },
  { href: '/admin/services', label: 'Услуги', icon: Stethoscope, permission: 'services:manage' },
  { href: '/admin/doctors', label: 'Врачи', icon: Users, permission: 'doctors:manage' },
  { href: '/admin/reviews', label: 'Отзывы', icon: MessageSquareQuote, permission: 'reviews:manage' },
  { href: '/admin/faq', label: 'FAQ', icon: CircleHelp, permission: 'faq:manage' },
  { href: '/admin/settings', label: 'Настройки', icon: Settings, permission: 'settings:manage' }
];

export function AdminShell({ role, children, title, subtitle }: { role: Role; children: ReactNode; title: string; subtitle: string }) {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="grid min-h-screen lg:grid-cols-[280px_1fr]">
        <aside className="border-r border-white/10 bg-slate-950 p-6">
          <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
            <div className="text-xs uppercase tracking-[0.2em] text-slate-400">Admin panel</div>
            <div className="mt-2 text-xl font-semibold">Vet Premium Home</div>
            <div className="mt-1 text-sm text-slate-400">Security-first CMS</div>
          </div>
          <nav className="mt-8 space-y-2">
            {nav.filter((item) => hasPermission(role, item.permission)).map((item) => {
              const Icon = item.icon;
              return (
                <Link key={item.href} href={item.href} className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm text-slate-200 transition hover:bg-white/10">
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
            <form action="/api/admin/auth/logout" method="post" className="pt-6">
              <button className="w-full rounded-2xl border border-white/15 px-4 py-3 text-left text-sm text-slate-300 transition hover:bg-white/10">Выйти из системы</button>
            </form>
          </nav>
        </aside>
        <main className="bg-slate-50 text-ink">
          <div className="mx-auto max-w-7xl px-4 py-8 md:px-8">
            <div className="mb-8 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
              <div>
                <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
                <p className="mt-2 text-muted">{subtitle}</p>
              </div>
            </div>
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
