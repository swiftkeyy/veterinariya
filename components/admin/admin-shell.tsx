import type { ReactNode } from 'react';
import Link from 'next/link';
import { LayoutDashboard, FileText, Stethoscope, Users, MessageSquareQuote, CircleHelp, Settings, Sparkles, ShieldCheck } from 'lucide-react';
import { Role } from '@prisma/client';
import { hasPermission } from '@/lib/rbac';

const nav = [
  { href: '/admin/dashboard', label: 'Дашборд', icon: LayoutDashboard, permission: 'dashboard:view' },
  { href: '/admin/applications', label: 'Заявки', icon: FileText, permission: 'applications:manage' },
  { href: '/admin/services', label: 'Услуги', icon: Stethoscope, permission: 'services:manage' },
  { href: '/admin/doctors', label: 'Врачи', icon: Users, permission: 'doctors:manage' },
  { href: '/admin/reviews', label: 'Отзывы', icon: MessageSquareQuote, permission: 'reviews:manage' },
  { href: '/admin/faq', label: 'FAQ', icon: CircleHelp, permission: 'faq:manage' },
  { href: '/admin/settings', label: 'Контент-студия', icon: Settings, permission: 'settings:manage' }
];

export function AdminShell({ role, children, title, subtitle }: { role: Role; children: ReactNode; title: string; subtitle: string }) {
  return (
    <div className="min-h-screen bg-[#07131a] text-white">
      <div className="grid min-h-screen lg:grid-cols-[310px_1fr]">
        <aside className="border-r border-white/10 bg-[radial-gradient(circle_at_top,rgba(78,195,247,0.14),transparent_22%),#07131a] p-6">
          <div className="rounded-[30px] border border-white/12 bg-white/8 p-5 shadow-[0_20px_60px_rgba(0,0,0,0.24)] backdrop-blur-xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/10 px-3 py-1 text-[11px] uppercase tracking-[0.22em] text-cyan-200">
              <Sparkles className="h-3.5 w-3.5" /> Provet Evseev
            </div>
            <div className="mt-4 text-2xl font-semibold tracking-tight">Admin Studio</div>
            <div className="mt-2 text-sm leading-6 text-white/72">Меняйте тексты, фото по URL, услуги, врачей и SEO без программиста — с безопасной серверной проверкой.</div>
            <div className="mt-5 flex items-center gap-2 rounded-2xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-100">
              <ShieldCheck className="h-4 w-4" /> Security-first CMS
            </div>
          </div>

          <nav className="mt-8 space-y-2">
            {nav.filter((item) => hasPermission(role, item.permission)).map((item) => {
              const Icon = item.icon;
              return (
                <Link key={item.href} href={item.href} className="flex items-center gap-3 rounded-2xl border border-transparent bg-white/5 px-4 py-3 text-sm text-slate-100 transition hover:border-white/10 hover:bg-white/10">
                  <Icon className="h-4 w-4 text-cyan-200" />
                  {item.label}
                </Link>
              );
            })}
            <form action="/api/admin/auth/logout" method="post" className="pt-6">
              <button className="w-full rounded-2xl border border-white/15 px-4 py-3 text-left text-sm text-slate-200 transition hover:bg-white/10">Выйти из системы</button>
            </form>
          </nav>
        </aside>
        <main className="bg-[linear-gradient(180deg,#f6fbfd_0%,#f7fafc_100%)] text-ink">
          <div className="mx-auto max-w-7xl px-4 py-8 md:px-8">
            <div className="mb-8 rounded-[32px] border border-slate-200 bg-white/85 p-6 shadow-[0_20px_60px_rgba(6,19,27,0.06)] backdrop-blur-xl md:p-8">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-500">
                Provet Evseev · Admin
              </div>
              <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">{title}</h1>
              <p className="mt-3 max-w-3xl text-muted">{subtitle}</p>
            </div>
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
