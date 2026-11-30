import { createHmac, timingSafeEqual } from 'node:crypto';

const COOKIE = 'tgh_admin_session';
const MAX_AGE = 60 * 60 * 8;
function secret() {
  const value = process.env.ADMIN_SESSION_SECRET;
  if (!value || value.length < 32) throw new Error('Set ADMIN_SESSION_SECRET to a random value of at least 32 characters');
  return value;
}
function signature(payload: string) { return createHmac('sha256', secret()).update(payload).digest('hex'); }
export function createAdminToken() {
  const payload = `${Date.now() + MAX_AGE * 1000}`;
  return `${payload}.${signature(payload)}`;
}
export function verifyAdminToken(token?: string) {
  if (!token) return false;
  const [payload, sig] = token.split('.');
  if (!payload || !sig || !/^\d+$/.test(payload) || Number(payload) < Date.now()) return false;
  const expected = Buffer.from(signature(payload));
  const received = Buffer.from(sig);
  return expected.length === received.length && timingSafeEqual(expected, received);
}
export const adminCookieName = COOKIE;
export const adminCookieMaxAge = MAX_AGE;
