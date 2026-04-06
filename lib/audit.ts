import { db } from '@/lib/db';
import { appLog } from '@/lib/logger';

export async function createAuditLog(input: {
  actorUserId?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  diff?: unknown;
  ipHash?: string;
}) {
  try {
    await db.auditLog.create({ data: input });
  } catch (error) {
    appLog('error', 'audit_log_write_failed', { error: String(error) });
  }
}

export async function logSuspiciousActivity(input: { type: string; detail: string; ipHash?: string; userAgent?: string }) {
  try {
    await db.suspiciousActivity.create({ data: input });
  } catch (error) {
    appLog('error', 'suspicious_log_write_failed', { error: String(error) });
  }
}
