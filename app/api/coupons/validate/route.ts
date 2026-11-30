import { NextResponse } from 'next/server';
import { z } from 'zod';
import { supabaseAdmin } from '@/lib/supabase';
const bodySchema = z.object({ code: z.string().trim().min(3).max(40), subtotal: z.number().finite().nonnegative() });
export async function POST(req: Request) {
 try {
  const parsed = bodySchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: 'Invalid coupon request' }, { status: 400 });
  const db = supabaseAdmin();
  const { data: coupon, error } = await db.from('coupons').select('*').eq('code', parsed.data.code.toUpperCase()).eq('active', true).maybeSingle();
  if (error) throw error;
  if (!coupon) return NextResponse.json({ error: 'Coupon not found or inactive' }, { status: 404 });
  const now = Date.now();
  if (new Date(coupon.starts_at).getTime() > now || (coupon.expires_at && new Date(coupon.expires_at).getTime() < now)) return NextResponse.json({ error: 'Coupon is not currently valid' }, { status: 400 });
  if (coupon.usage_limit !== null && coupon.used_count >= coupon.usage_limit) return NextResponse.json({ error: 'Coupon usage limit reached' }, { status: 400 });
  if (parsed.data.subtotal < Number(coupon.min_order_amount)) return NextResponse.json({ error: `Minimum order amount is ₹${coupon.min_order_amount}` }, { status: 400 });
  let discount = coupon.discount_type === 'PERCENT' ? parsed.data.subtotal * Number(coupon.discount_value) / 100 : Number(coupon.discount_value);
  if (coupon.max_discount !== null) discount = Math.min(discount, Number(coupon.max_discount));
  discount = Math.min(parsed.data.subtotal, Math.max(0, Math.round(discount * 100) / 100));
  return NextResponse.json({ valid: true, code: coupon.code, discount, payable: Math.max(0, Math.round((parsed.data.subtotal - discount) * 100) / 100) });
 } catch (e) {
  console.error('Coupon validation failed', e);
  return NextResponse.json({ error: 'Unable to validate coupon' }, { status: 500 });
 }
}
