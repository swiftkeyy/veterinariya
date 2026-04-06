import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'center',
  theme = 'light'
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  theme?: 'light' | 'dark';
}) {
  return (
    <div className={cn('mb-10 max-w-3xl', align === 'center' ? 'mx-auto text-center' : 'text-left')}>
      {eyebrow ? (
        <Badge className={cn('mb-4', theme === 'dark' && 'border-white/14 bg-white/10 text-white')}>
          {eyebrow}
        </Badge>
      ) : null}
      <h2 className={cn('text-3xl font-semibold tracking-tight md:text-5xl', theme === 'dark' ? 'text-white' : 'text-ink')}>
        {title}
      </h2>
      {description ? (
        <p className={cn('mt-4 text-base leading-7 md:text-lg', theme === 'dark' ? 'text-white/72' : 'text-slate-700')}>
          {description}
        </p>
      ) : null}
    </div>
  );
}
