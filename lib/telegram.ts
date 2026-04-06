import 'server-only';
import { env } from '@/lib/env';
import { appLog } from '@/lib/logger';

type TelegramApplicationPayload = {
  id: string;
  name: string;
  phone: string;
  address?: string | null;
  serviceName: string;
  comment?: string | null;
  createdAt: Date;
};

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatDate(date: Date) {
  return new Intl.DateTimeFormat('ru-RU', {
    dateStyle: 'short',
    timeStyle: 'short',
    timeZone: 'Europe/Moscow'
  }).format(date);
}

export async function sendTelegramNewApplication(payload: TelegramApplicationPayload) {
  const isEnabled = env.TELEGRAM_NOTIFICATIONS_ENABLED === 'true';

  if (!isEnabled || !env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) {
    return { success: false as const, reason: 'telegram_disabled_or_not_configured' };
  }

  const adminUrl = `${env.APP_URL}/admin/applications`;
  const text = [
    '🐾 <b>Новая заявка с сайта</b>',
    '',
    `<b>Услуга:</b> ${escapeHtml(payload.serviceName)}`,
    `<b>ФИО:</b> ${escapeHtml(payload.name)}`,
    `<b>Телефон:</b> <code>${escapeHtml(payload.phone)}</code>`,
    payload.address ? `<b>Адрес выезда:</b> ${escapeHtml(payload.address)}` : '<b>Адрес выезда:</b> —',
    payload.comment ? `<b>Комментарий:</b> ${escapeHtml(payload.comment)}` : '<b>Комментарий:</b> —',
    `<b>Время:</b> ${escapeHtml(formatDate(payload.createdAt))}`,
    `<b>ID заявки:</b> <code>${escapeHtml(payload.id)}</code>`,
    '',
    `<a href="${escapeHtml(adminUrl)}">Открыть заявки в админке</a>`
  ].join('\n');

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        chat_id: env.TELEGRAM_CHAT_ID,
        text,
        parse_mode: 'HTML',
        disable_web_page_preview: true
      }),
      cache: 'no-store',
      signal: controller.signal
    });

    const result = await response.json().catch(() => null);

    if (!response.ok || !result?.ok) {
      throw new Error(result?.description || `HTTP ${response.status}`);
    }

    appLog('info', 'telegram_notification_sent', {
      applicationId: payload.id
    });

    return { success: true as const };
  } catch (error) {
    appLog('error', 'telegram_notification_failed', {
      applicationId: payload.id,
      error: error instanceof Error ? error.message : String(error)
    });

    return { success: false as const, reason: 'telegram_send_failed' };
  } finally {
    clearTimeout(timeout);
  }
}
