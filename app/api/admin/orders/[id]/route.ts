import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { z } from 'zod';
import { supabaseAdmin } from '@/lib/supabase';
import {
  verifyAdminToken,
  adminCookieName
} from '@/lib/admin-session';

const schema = z.object({
  order_status: z.enum([
    'NEW',
    'ACCEPTED',
    'PROCESSING',
    'SHIPPED',
    'DELIVERED',
    'CANCELLED'
  ])
});

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(adminCookieName)?.value;

    if (!verifyAdminToken(token)) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = schema.parse(await req.json());

    const { data, error } = await supabaseAdmin()
      .from('orders')
      .update({ order_status: body.order_status })
      .eq('id', params.id)
      .select('id,order_status')
      .single();

    if (error) throw error;

    return NextResponse.json({ order: data });
  } catch (e: any) {
    return NextResponse.json(
      { error: e.message || 'Could not update order' },
      { status: 400 }
    );
  }
}