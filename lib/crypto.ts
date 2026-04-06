import crypto from 'node:crypto';
import { env } from '@/lib/env';

const encryptionKey = Buffer.from(env.DATA_ENCRYPTION_KEY, 'hex');

export function sha256(value: string) {
  return crypto.createHash('sha256').update(value).digest('hex');
}

export function hashIp(ip: string) {
  return sha256(`${env.ADMIN_IP_SALT}:${ip}`);
}

export function randomToken(size = 32) {
  return crypto.randomBytes(size).toString('hex');
}

export function encrypt(text: string) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', encryptionKey, iv);
  const encrypted = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString('hex')}:${tag.toString('hex')}:${encrypted.toString('hex')}`;
}

export function decrypt(payload: string) {
  const [ivHex, tagHex, encryptedHex] = payload.split(':');
  const decipher = crypto.createDecipheriv('aes-256-gcm', encryptionKey, Buffer.from(ivHex, 'hex'));
  decipher.setAuthTag(Buffer.from(tagHex, 'hex'));
  const decrypted = Buffer.concat([decipher.update(Buffer.from(encryptedHex, 'hex')), decipher.final()]);
  return decrypted.toString('utf8');
}
