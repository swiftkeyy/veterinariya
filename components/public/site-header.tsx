import Link from 'next/link';
import { PhoneCall, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function SiteHeader({
  phone,
  brand,
  tagline,
  ctaLabel,
  badge,
  logoLetter
}: {
  phone: string;
  brand: string;
  tagline: string;
  ctaLabel: string;
  badge: string;
  logoLetter: string;
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#06131b]/96 shadow-[0_16px_40px_rgba(6,16,24,0.24)] backdrop-blur-xl supports-[backdrop-filter]:bg-[#06131b]/90">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 md:px-6">
        <Link href="/" className="flex items-center gap-3 text-sm font-semibold text-white text-shadow-soft">
          <div className="flex h-11 w-11 items-center justify-center rounded-[18px] bg-[linear-gradient(135deg,#6ad6ff,#22c55e)] text-sm font-black text-[#07131a] shadow-[0_10px_35px_rgba(106,214,255,0.32)]">
            {logoLetter}
          </div>
          <div>
            <div className="text-[15px] font-semibold tracking-[0.01em] text-white">{brand}</div>
            <div className="text-xs font-normal leading-5 text-white/92">{tagline}</div>
          </div>
        </Link>
        <nav className="hidden items-center gap-6 text-sm font-medium text-white/92 lg:flex">
          <a href="#services" className="transition hover:text-cyan-200">Услуги</a>
          <a href="#doctor" className="transition hover:text-cyan-200">Врач</a>
          <a href="#reviews" className="transition hover:text-cyan-200">Отзывы</a>
          <a href="#faq" className="transition hover:text-cyan-200">FAQ</a>
        </nav>
        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 rounded-full border border-white/14 bg-white/12 px-4 py-2 text-sm font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] backdrop-blur-xl md:flex">
            <ShieldCheck className="h-4 w-4 text-cyan-300" />
            {badge}
          </div>
          <a href={`tel:${phone}`} className="hidden items-center gap-2 text-sm font-semibold text-white text-shadow-soft md:flex">
            <PhoneCall className="h-4 w-4 text-cyan-300" /> {phone}
          </a>
          <a href="#lead"><Button className="font-bold">{ctaLabel}</Button></a>
        </div>
      </div>
    </header>
  );
}
