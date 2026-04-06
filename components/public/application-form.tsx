"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { applicationSchema } from '@/lib/validators';

const formSchema = applicationSchema.pick({ name: true, phone: true, address: true, serviceId: true, serviceName: true, comment: true, consent: true, website: true });
type FormValues = z.infer<typeof formSchema>;

export function ApplicationForm({ defaultServiceName = 'Консультация', defaultServiceId, compact = false }: { defaultServiceName?: string; defaultServiceId?: string; compact?: boolean }) {
  const [message, setMessage] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      phone: '',
      address: '',
      serviceId: defaultServiceId,
      serviceName: defaultServiceName,
      comment: '',
      consent: true,
      website: ''
    }
  });

  const onSubmit = handleSubmit(async (values) => {
    setIsLoading(true);
    setMessage('');
    const response = await fetch('/api/applications', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(values)
    });
    const result = await response.json();
    setIsLoading(false);

    if (!response.ok) {
      setMessage(result.message || 'Не удалось отправить заявку. Попробуйте ещё раз.');
      return;
    }

    setMessage('Спасибо! Мы получили заявку и перезвоним в течение 5 минут.');
    reset({ name: '', phone: '', address: '', serviceId: defaultServiceId, serviceName: defaultServiceName, comment: '', consent: true, website: '' });
  });

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-[28px] bg-white p-5 shadow-[0_20px_50px_rgba(6,19,27,0.14)] ring-1 ring-slate-200/80 md:p-6">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-800">ФИО</label>
          <Input placeholder="Фамилия Имя Отчество" aria-label="ФИО" className="h-14 rounded-2xl border-slate-300 bg-white text-slate-900 placeholder:text-slate-500" {...register('name')} />
          {errors.name ? <p className="mt-2 text-xs text-danger">{errors.name.message}</p> : null}
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-800">Телефон</label>
          <Input placeholder="+7 (___) ___-__-__" aria-label="Телефон" className="h-14 rounded-2xl border-slate-300 bg-white text-slate-900 placeholder:text-slate-500" {...register('phone')} />
          {errors.phone ? <p className="mt-2 text-xs text-danger">{errors.phone.message}</p> : null}
        </div>
      </div>
      <div className="space-y-2">
        <label className="text-sm font-semibold text-slate-800">Адрес выезда</label>
        <Input placeholder="Москва, улица, дом, квартира, подъезд" aria-label="Адрес выезда" className="h-14 rounded-2xl border-slate-300 bg-white text-slate-900 placeholder:text-slate-500" {...register('address')} />
        {errors.address ? <p className="mt-2 text-xs text-danger">{errors.address.message}</p> : null}
      </div>
      {!compact ? <Textarea placeholder="Коротко опишите ситуацию" className="rounded-2xl border-slate-300 bg-white text-slate-900 placeholder:text-slate-500" {...register('comment')} /> : null}
      <input type="hidden" {...register('serviceId')} />
      <input type="hidden" {...register('serviceName')} />
      <input type="text" tabIndex={-1} autoComplete="off" className="hidden" {...register('website')} />
      <label className="flex items-start gap-3 text-sm text-slate-700">
        <input type="checkbox" className="mt-1 h-4 w-4 rounded border-line" {...register('consent')} />
        <span>Соглашаюсь на обработку персональных данных и принимаю политику конфиденциальности.</span>
      </label>
      <Button type="submit" className="h-14 w-full" disabled={isLoading}>{isLoading ? 'Отправляем…' : 'Оставить заявку'}</Button>
      {message ? <p className="text-sm font-semibold text-slate-800">{message}</p> : null}
    </form>
  );
}
