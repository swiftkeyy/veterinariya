import Link from 'next/link';

export function SiteFooter({ contacts }: { contacts: { phone: string; email: string; address: string; hours: string } }) {
  return (
    <footer className="border-t border-line bg-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:grid-cols-4 md:px-6">
        <div>
          <h3 className="text-lg font-semibold text-ink">Vet Premium Home</h3>
          <p className="mt-3 text-sm leading-6 text-muted">Современная выездная ветеринарная служба для кошек и собак. Москва и до 15 км от МКАД.</p>
        </div>
        <div>
          <div className="text-sm font-semibold text-ink">Телефон</div>
          <a href={`tel:${contacts.phone}`} className="mt-2 block text-sm text-muted">{contacts.phone}</a>
        </div>
        <div>
          <div className="text-sm font-semibold text-ink">Email и адрес</div>
          <a href={`mailto:${contacts.email}`} className="mt-2 block text-sm text-muted">{contacts.email}</a>
          <p className="mt-2 text-sm text-muted">{contacts.address}</p>
          <p className="mt-2 text-sm text-muted">{contacts.hours}</p>
        </div>
        <div>
          <div className="text-sm font-semibold text-ink">Документы</div>
          <Link href="/policy" className="mt-2 block text-sm text-muted">Политика конфиденциальности</Link>
        </div>
      </div>
    </footer>
  );
}
