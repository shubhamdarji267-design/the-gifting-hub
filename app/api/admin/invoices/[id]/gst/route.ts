import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { supabaseAdmin } from '@/lib/supabase';
import { adminCookieName, verifyAdminToken } from '@/lib/admin-session';
export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  if (!verifyAdminToken(cookies().get(adminCookieName)?.value)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (!process.env.BUSINESS_GSTIN) return NextResponse.json({ error: 'Configure BUSINESS_GSTIN first' }, { status: 409 });
  const { data, error } = await supabaseAdmin().from('orders').select('*').eq('id', params.id).single();
  if (error || !data) return NextResponse.json({ error: 'Order not found' }, { status: 404 });
  return NextResponse.json({ invoice: { invoiceNumber: data.invoice_number || data.order_number, date: data.created_at,
    seller: { legalName: process.env.BUSINESS_LEGAL_NAME || 'The Gifting Hub', gstin: process.env.BUSINESS_GSTIN, address: process.env.BUSINESS_ADDRESS || '' },
    buyer: { name: data.customer_name, email: data.customer_email, phone: data.customer_phone, address: data.shipping_address, city: data.city, pincode: data.pincode },
    items: data.items, subtotal: data.subtotal ?? data.total_amount, taxAmount: data.tax_amount ?? null, total: data.total_amount,
    placeOfSupply: data.place_of_supply || null, note: 'Have your CA verify HSN/SAC, taxable value, CGST/SGST or IGST and invoice particulars before issuing.' } });
}
