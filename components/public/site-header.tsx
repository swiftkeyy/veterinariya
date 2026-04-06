import Link from 'next/link';
import { PhoneCall, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function SiteHeader({ phone }: { phone: string }) {
  return (
    <header className="sticky top-0 z-40 border-b border-white/60 bg-background/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 md:px-6">
        <Link href="/" className="flex items-center gap-3 text-sm font-semibold text-ink">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-ink text-white">V</div>
          <div>
            <div>Vet Premium Home</div>
            <div className="text-xs font-normal text-muted">Ветеринарная служба 24/7</div>
          </div>
        </Link>
        <nav className="hidden items-center gap-6 text-sm text-muted lg:flex">
          <a href="#services">Услуги</a>
          <a href="#doctor">Врач</a>
          <a href="#reviews">Отзывы</a>
          <a href="#faq">FAQ</a>
        </nav>
        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 rounded-full bg-white px-4 py-2 text-sm text-ink shadow-card md:flex">
            <ShieldCheck className="h-4 w-4 text-brand-600" />
            24/7 · до 60 минут
          </div>
          <a href={`tel:${phone}`} className="hidden items-center gap-2 text-sm font-semibold text-ink md:flex">
            <PhoneCall className="h-4 w-4 text-brand-600" /> {phone}
          </a>
          <a href="#lead"><Button>Вызвать врача</Button></a>
        </div>
      </div>
    </header>
  );
}
