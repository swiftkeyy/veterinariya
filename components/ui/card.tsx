import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('relative rounded-[30px] border border-slate-200/80 bg-white shadow-[0_18px_60px_rgba(6,19,27,0.07)] transition-all duration-300', className)} {...props} />;
}
