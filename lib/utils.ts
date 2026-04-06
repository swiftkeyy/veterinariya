import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(value: number) {
  return new Intl.NumberFormat('ru-RU').format(value);
}

export function formatPhone(phone: string) {
  return phone.replace(/[^\d+]/g, '');
}

export function maskPhone(phone: string) {
  const clean = phone.replace(/\D/g, '');
  if (clean.length < 4) return '***';
  return `+7 *** *** ${clean.slice(-4, -2)}-${clean.slice(-2)}`;
}
