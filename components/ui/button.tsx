import * as React from 'react';
import { cn } from '@/lib/utils';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant = 'primary', ...props }, ref) => (
  <button
    ref={ref}
    className={cn(
      'inline-flex items-center justify-center rounded-2xl px-5 py-3 text-sm font-semibold transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 disabled:cursor-not-allowed disabled:opacity-60',
      variant === 'primary' && 'bg-[linear-gradient(135deg,#6ad6ff_0%,#4f80ff_45%,#22c55e_100%)] text-[#06131b] shadow-[0_18px_40px_rgba(79,128,255,0.22)] hover:-translate-y-0.5 hover:shadow-[0_24px_50px_rgba(79,128,255,0.28)]',
      variant === 'secondary' && 'bg-brand-500 text-white shadow-card hover:bg-brand-600',
      variant === 'ghost' && 'bg-white text-ink ring-1 ring-line hover:bg-slate-50',
      variant === 'danger' && 'bg-danger text-white hover:opacity-90',
      className
    )}
    {...props}
  />
));
Button.displayName = 'Button';
