import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { z } from 'zod';

const schema = z.object({
  order_number: z.string().min(5).max(30),
  phone: z.string().min(10).max(15),
});

export async function POST(req: Request) {
  try {
    const body = schema.parse(await req.json());

    const phone = body.phone.replace(/\D/g, '');

    const { data, error } = await supabaseAdmin()
      .from('orders')
      .select(
        'order_number, customer_name, customer_phone, items, total_amount, payment_status, order_status, created_at'
      )
      .eq('order_number', body.order_number.trim())
      .eq('customer_phone', body.phone.trim())
      .maybeSingle();

    if (error) throw error;

    if (!data || data.customer_phone.replace(/\D/g, '') !== phone) {
      return NextResponse.json(
        { error: 'Order not found. Please check Order ID and Mobile Number.' },
        { status: 404 }
      );
    }

    return NextResponse.json({ order: data });
  } catch (e: any) {
    return NextResponse.json(
      { error: e.message || 'Unable to track order' },
      { status: 400 }
    );
  }
}