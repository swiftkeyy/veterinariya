import * as React from 'react';
import { cn } from '@/lib/utils';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant = 'primary', ...props }, ref) => (
  <button
    ref={ref}
    className={cn(
      'inline-flex items-center justify-center rounded-2xl px-5 py-3 text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 disabled:cursor-not-allowed disabled:opacity-60',
      variant === 'primary' && 'bg-ink text-white shadow-card hover:-translate-y-0.5 hover:bg-slate-900',
      variant === 'secondary' && 'bg-brand-500 text-white shadow-card hover:bg-brand-600',
      variant === 'ghost' && 'bg-white text-ink ring-1 ring-line hover:bg-slate-50',
      variant === 'danger' && 'bg-danger text-white hover:opacity-90',
      className
    )}
    {...props}
  />
));
Button.displayName = 'Button';
