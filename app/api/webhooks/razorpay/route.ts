import { NextRequest, NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { supabaseAdmin } from '@/lib/supabase';

export async function POST(req: NextRequest) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  const signature = req.headers.get('x-razorpay-signature');
  if (!secret || !signature) return NextResponse.json({ error: 'Webhook not configured' }, { status: 503 });
  const raw = await req.text();
  const expected = crypto.createHmac('sha256', secret).update(raw).digest('hex');
  const actual = Buffer.from(signature, 'hex'); const wanted = Buffer.from(expected, 'hex');
  if (actual.length !== wanted.length || !crypto.timingSafeEqual(actual, wanted)) return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  let event: any; try { event = JSON.parse(raw); } catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }); }
  const payment = event?.payload?.payment?.entity;
  const razorpayOrderId = payment?.order_id;
  if (!razorpayOrderId) return NextResponse.json({ received: true });
  const db = supabaseAdmin();
  const eventId = req.headers.get('x-razorpay-event-id') || `${event.event}:${payment?.id || razorpayOrderId}`;
  const { error: logError } = await db.from('payment_webhook_events').insert({ provider_event_id: eventId, event_type: event.event, payload: event });
  if (logError?.code === '23505') return NextResponse.json({ received: true, duplicate: true });
  if (logError) return NextResponse.json({ error: 'Event log failed' }, { status: 500 });
  if (event.event === 'payment.captured' && payment?.status === 'captured') {
    const { error } = await db.from('orders').update({ payment_status: 'PAID', razorpay_payment_id: payment.id }).eq('razorpay_order_id', razorpayOrderId);
    if (error) return NextResponse.json({ error: 'Order update failed' }, { status: 500 });
  } else if (event.event === 'payment.failed') {
    await db.from('orders').update({ payment_status: 'FAILED' }).eq('razorpay_order_id', razorpayOrderId);
  }
  return NextResponse.json({ received: true });
}
