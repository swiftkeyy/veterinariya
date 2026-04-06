import { NextResponse } from 'next/server';
import { sendTelegramNewApplication } from '@/lib/telegram';

export async function GET() {
  if (process.env.NODE_ENV !== 'development') {
    return NextResponse.json(
      { success: false, message: 'Not available outside development' },
      { status: 403 }
    );
  }

  const result = await sendTelegramNewApplication({
    id: 'test-id-001',
    name: 'Тестовая заявка',
    phone: '+7 999 123-45-67',
    serviceName: 'Тест Telegram',
    comment: 'Проверка отправки уведомления',
    createdAt: new Date()
  });

  return NextResponse.json(result);
}
