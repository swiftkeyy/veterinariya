import { NextResponse } from 'next/server';
import { revokeCurrentSession } from '@/lib/auth';

export async function POST() {
  await revokeCurrentSession();
  const response = NextResponse.redirect(new URL('/admin/login', process.env.APP_URL || 'http://localhost:3000'));
  response.cookies.set('admin_session', '', { httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 0 });
  response.cookies.set('admin_csrf', '', { httpOnly: false, sameSite: 'strict', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 0 });
  return response;
}
