import { MessageCircleMore, Phone } from 'lucide-react';

export function FloatingActions({ phone, whatsapp, telegram }: { phone: string; whatsapp: string; telegram: string }) {
  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col gap-3 md:bottom-6 md:right-6">
      <a href={`tel:${phone}`} className="flex h-14 w-14 items-center justify-center rounded-full bg-ink text-white shadow-soft transition hover:-translate-y-0.5" aria-label="Позвонить">
        <Phone className="h-5 w-5" />
      </a>
      <a href={whatsapp} target="_blank" className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-500 text-white shadow-soft transition hover:-translate-y-0.5" aria-label="WhatsApp">
        <MessageCircleMore className="h-5 w-5" />
      </a>
      <a href={telegram} target="_blank" className="flex h-14 w-14 items-center justify-center rounded-full bg-trust-500 text-white shadow-soft transition hover:-translate-y-0.5" aria-label="Telegram">
        <MessageCircleMore className="h-5 w-5" />
      </a>
    </div>
  );
}
