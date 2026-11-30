import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { supabaseAdmin } from '@/lib/supabase';
export async function POST(req: NextRequest) {
  const bearer = req.headers.get('authorization') || '';
  if (!bearer.startsWith('Bearer ')) return NextResponse.json({ error: 'Sign in required' }, { status: 401 });
  const auth = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
  const { data: { user }, error: authError } = await auth.auth.getUser(bearer.slice(7));
  if (authError || !user) return NextResponse.json({ error: 'Invalid session' }, { status: 401 });
  const { token, platform } = await req.json();
  if (!token || !['ios','android'].includes(platform) || String(token).length > 4096) return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
  const { error } = await supabaseAdmin().from('customer_push_tokens').upsert({ customer_id: user.id, token, platform, updated_at: new Date().toISOString() }, { onConflict: 'token' });
  if (error) return NextResponse.json({ error: 'Could not save token' }, { status: 500 });
  return NextResponse.json({ saved: true });
}
