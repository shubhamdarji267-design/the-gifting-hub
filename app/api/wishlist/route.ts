import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@supabase/supabase-js';
const schema = z.object({ accessToken: z.string().min(20), productSlug: z.string().min(1).max(100).optional(), action: z.enum(['list','add','remove']) });
function userClient(token: string) {
 const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
 const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
 return createClient(url, key, { global: { headers: { Authorization: `Bearer ${token}` } }, auth: { persistSession: false } });
}
export async function POST(req: Request) {
 try {
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  const db = userClient(parsed.data.accessToken);
  const { data: auth, error: authError } = await db.auth.getUser(parsed.data.accessToken);
  if (authError || !auth.user) return NextResponse.json({ error: 'Please sign in' }, { status: 401 });
  const userId = auth.user.id;
  if (parsed.data.action === 'list') {
   const { data, error } = await db.from('wishlist_items').select('id,product_slug,created_at').eq('user_id', userId).order('created_at', { ascending: false });
   if (error) throw error;
   return NextResponse.json({ items: data });
  }
  if (!parsed.data.productSlug) return NextResponse.json({ error: 'Product is required' }, { status: 400 });
  if (parsed.data.action === 'add') {
   const { error } = await db.from('wishlist_items').upsert({ user_id: userId, product_slug: parsed.data.productSlug }, { onConflict: 'user_id,product_slug' });
   if (error) throw error;
  } else {
   const { error } = await db.from('wishlist_items').delete().eq('user_id', userId).eq('product_slug', parsed.data.productSlug);
   if (error) throw error;
  }
  return NextResponse.json({ success: true });
 } catch (e) {
  console.error('Wishlist request failed', e);
  return NextResponse.json({ error: 'Unable to update wishlist' }, { status: 500 });
 }
}
