import { MessageCircleMore, Phone } from 'lucide-react';

export function FloatingActions({ phone, whatsapp, telegram }: { phone: string; whatsapp: string; telegram: string }) {
  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col gap-3 md:bottom-6 md:right-6">
      <a href={`tel:${phone}`} className="flex h-14 w-14 items-center justify-center rounded-full border border-white/12 bg-[#07131a] text-white shadow-[0_15px_35px_rgba(7,19,26,0.22)] transition hover:-translate-y-0.5" aria-label="Позвонить">
        <Phone className="h-5 w-5" />
      </a>
      <a href={whatsapp} target="_blank" className="flex h-14 w-14 items-center justify-center rounded-full bg-[linear-gradient(135deg,#22c55e,#16a34a)] text-white shadow-[0_15px_35px_rgba(34,197,94,0.28)] transition hover:-translate-y-0.5" aria-label="WhatsApp">
        <MessageCircleMore className="h-5 w-5" />
      </a>
      <a href={telegram} target="_blank" className="flex h-14 w-14 items-center justify-center rounded-full bg-[linear-gradient(135deg,#6ad6ff,#4f80ff)] text-white shadow-[0_15px_35px_rgba(74,131,255,0.28)] transition hover:-translate-y-0.5" aria-label="Telegram">
        <MessageCircleMore className="h-5 w-5" />
      </a>
    </div>
  );
}
