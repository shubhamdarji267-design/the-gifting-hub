import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { z } from 'zod';
import { supabaseAdmin } from '@/lib/supabase';
import {
  verifyAdminToken,
  adminCookieName
} from '@/lib/admin-session';

const schema = z.object({
  name: z.string().min(2).max(100),
  slug: z.string().min(2).max(100).regex(/^[a-z0-9-]+$/),
  price: z.number().positive(),
  stock: z.number().int().min(0).default(0),
  image: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  is_active: z.boolean().default(true)
});

async function checkAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get(adminCookieName)?.value;
  return verifyAdminToken(token);
}

export async function GET() {
  try {
    if (!(await checkAdmin())) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { data, error } = await supabaseAdmin()
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    return NextResponse.json({ products: data });
  } catch (e: any) {
    return NextResponse.json(
      { error: e.message || 'Could not load products' },
      { status: 400 }
    );
  }
}

export async function POST(req: Request) {
  try {
    if (!(await checkAdmin())) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = schema.parse(await req.json());

    const { data, error } = await supabaseAdmin()
      .from('products')
      .insert(body)
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ product: data }, { status: 201 });
  } catch (e: any) {
    return NextResponse.json(
      { error: e.message || 'Could not create product' },
      { status: 400 }
    );
  }
}