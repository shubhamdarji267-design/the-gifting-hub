import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { razorpayClient } from '@/lib/razorpay';
import { sendOrderEmail, sendWhatsAppAdmin } from '@/lib/notifications';
import { catalog, ProductSlug } from '@/lib/catalog';
import { z } from 'zod';
const schema = z.object({
  items: z.array(z.object({ slug: z.string(), name: z.string().max(40), message: z.string().max(80), image: z.string().optional() })).min(1).max(10),
  customer: z.object({ name: z.string().min(2).max(100), email: z.string().email(), phone: z.string().min(10).max(15), address: z.string().min(5).max(300), city: z.string().min(2).max(80), pincode: z.string().regex(/^\d{6}$/), payment: z.enum(['COD','RAZORPAY']) })
});
export async function POST(req: Request) {
  try {
    const body = schema.parse(await req.json());
    const items = body.items.map(item => { const product = catalog[item.slug as ProductSlug]; if (!product) throw new Error(`Product unavailable: ${item.slug}`); return { ...item, name: item.name || product.name, price: product.price }; });
    const total = items.reduce((s, x) => s + x.price, 0);
    const db = supabaseAdmin(); const orderNumber = 'TGH-' + Date.now().toString().slice(-8);
    const { data, error } = await db.from('orders').insert({ order_number: orderNumber, customer_name: body.customer.name, customer_email: body.customer.email, customer_phone: body.customer.phone, shipping_address: body.customer.address, city: body.customer.city, pincode: body.customer.pincode, items, total_amount: total, payment_method: body.customer.payment, payment_status: 'PENDING', order_status: 'NEW' }).select().single();
    if (error) throw error;
    let razorpay_order = null;
    if (body.customer.payment === 'RAZORPAY') { razorpay_order = await razorpayClient().orders.create({ amount: Math.round(total * 100), currency: 'INR', receipt: orderNumber, notes: { internal_order_id: data.id } }); await db.from('orders').update({ razorpay_order_id: razorpay_order.id }).eq('id', data.id); }
    else await db.from('orders').update({ payment_status: 'COD_PENDING' }).eq('id', data.id);
    const notify = { ...data, order_number: orderNumber, total_amount: total, payment_method: body.customer.payment };
    await Promise.allSettled([sendOrderEmail(notify), sendWhatsAppAdmin(notify)]);
    return NextResponse.json({ id: data.id, order_number: orderNumber, razorpay_order });
  } catch (e: any) { return NextResponse.json({ error: e.message || 'Order failed' }, { status: 400 }); }
}
