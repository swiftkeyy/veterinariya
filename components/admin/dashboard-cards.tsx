import { formatPrice } from '@/lib/utils';

export function DashboardCards({ stats }: { stats: { totalApplications: number; newApplications: number; activeServices: number; publishedReviews: number; averageTicketFrom: number } }) {
  const cards = [
    { label: 'Всего заявок', value: stats.totalApplications.toString() },
    { label: 'Новые заявки', value: stats.newApplications.toString() },
    { label: 'Активные услуги', value: stats.activeServices.toString() },
    { label: 'Опубликованные отзывы', value: stats.publishedReviews.toString() },
    { label: 'Средний чек “от”', value: `${formatPrice(stats.averageTicketFrom)} ₽` }
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
      {cards.map((card) => (
        <div key={card.label} className="rounded-[28px] border border-line bg-white p-5 shadow-card">
          <div className="text-sm text-muted">{card.label}</div>
          <div className="mt-3 text-3xl font-semibold tracking-tight text-ink">{card.value}</div>
        </div>
      ))}
    </div>
  );
}
