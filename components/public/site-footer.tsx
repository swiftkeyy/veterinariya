import Link from 'next/link';
import { PawPrint } from 'lucide-react';

export function SiteFooter({
  brand,
  logoLetter,
  footerText,
  contacts
}: {
  brand: string;
  logoLetter: string;
  footerText: string;
  contacts: { phone: string; email: string; address: string; hours: string };
}) {
  return (
    <footer className="border-t border-white/10 bg-[#07131a] text-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 md:grid-cols-4 md:px-6">
        <div>
          <div className="flex items-center gap-3 text-lg font-semibold">
            <div className="flex h-11 w-11 items-center justify-center rounded-[18px] bg-[linear-gradient(135deg,#6ad6ff,#22c55e)] text-[#07131a] shadow-[0_10px_35px_rgba(106,214,255,0.24)]">
              {logoLetter ? <span className="font-black">{logoLetter}</span> : <PawPrint className="h-5 w-5" />}
            </div>
            {brand}
          </div>
          <p className="mt-4 text-sm leading-6 text-white/64">{footerText}</p>
        </div>
        <div>
          <div className="text-sm font-semibold text-white">Телефон</div>
          <a href={`tel:${contacts.phone}`} className="mt-2 block text-sm text-white/64 transition hover:text-white">{contacts.phone}</a>
        </div>
        <div>
          <div className="text-sm font-semibold text-white">Email и адрес</div>
          <a href={`mailto:${contacts.email}`} className="mt-2 block text-sm text-white/64 transition hover:text-white">{contacts.email}</a>
          <p className="mt-2 text-sm text-white/64">{contacts.address}</p>
          <p className="mt-2 text-sm text-white/64">{contacts.hours}</p>
        </div>
        <div>
          <div className="text-sm font-semibold text-white">Документы</div>
          <Link href="/policy" className="mt-2 block text-sm text-white/64 transition hover:text-white">Политика конфиденциальности</Link>
        </div>
      </div>
    </footer>
  );
}
