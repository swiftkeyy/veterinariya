import { cookies } from 'next/headers';
import { sha256 } from '@/lib/crypto';

const cookieName = 'admin_csrf';

export async function getOrCreateCsrfToken() {
  const store = await cookies();
  return store.get(cookieName)?.value || '';
}

export async function validateCsrfToken(requestToken: string | null | undefined) {
  const store = await cookies();
  const cookieToken = store.get(cookieName)?.value;
  if (!cookieToken || !requestToken) return false;
  return sha256(cookieToken) === sha256(requestToken);
}
