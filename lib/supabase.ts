import { createClient } from '@supabase/supabase-js';

export function supabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  if (!url || !url.startsWith('https://')) {
  throw new Error('Supabase Project URL is missing or invalid');
}
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error('Supabase server environment variables are missing');
  return createClient(url, key, { auth: { persistSession: false } });
}

export function isAdminEmail(email?: string | null) {
  const allowed = (process.env.ADMIN_EMAILS || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean);
  return !!email && allowed.includes(email.toLowerCase());
}
