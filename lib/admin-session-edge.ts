const COOKIE = 'tgh_admin_session';
function toHex(bytes: ArrayBuffer) { return Array.from(new Uint8Array(bytes)).map(b => b.toString(16).padStart(2, '0')).join(''); }
export async function verifyAdminTokenEdge(token?: string) {
  if (!token) return false;
  const [payload, sig] = token.split('.');
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!payload || !sig || !/^\d+$/.test(payload) || Number(payload) < Date.now() || !secret || secret.length < 32) return false;
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const digest = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload));
  return toHex(digest) === sig;
}
export const adminCookieName = COOKIE;
