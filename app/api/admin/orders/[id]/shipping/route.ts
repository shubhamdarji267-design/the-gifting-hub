import { NextResponse } from 'next/server';
import { z } from 'zod';
import { supabaseAdmin } from '@/lib/supabase';
const schema = z.object({ provider: z.string().min(2).max(80), tracking_number: z.string().min(3).max(100), tracking_url: z.string().url().optional() });
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
 try {
  const body = schema.parse(await req.json());
  const { data, error } = await supabaseAdmin().from('orders').update({ shipping_provider: body.provider, tracking_number: body.tracking_number, tracking_url: body.tracking_url || null, order_status: 'SHIPPED', shipped_at: new Date().toISOString() }).eq('id', params.id).select('id,order_number,order_status,shipping_provider,tracking_number,tracking_url').single();
  if (error) throw error; return NextResponse.json({ order: data });
 } catch (e: any) { return NextResponse.json({ error: e.message || 'Shipping update failed' }, { status: 400 }); }
}
