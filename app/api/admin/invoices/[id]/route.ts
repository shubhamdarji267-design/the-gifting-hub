import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { adminCookieName, verifyAdminToken } from '@/lib/admin-session';
import { supabaseAdmin } from '@/lib/supabase';
export async function GET(_: Request, { params }: { params: { id: string } }) {
 if (!verifyAdminToken(cookies().get(adminCookieName)?.value)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
 try {
  const { data, error } = await supabaseAdmin().from('orders').select('*').eq('id', params.id).single();
  if (error || !data) return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });
  const rows = (data.items || []).map((i: any) => `<tr><td>${esc(i.name || i.slug)}</td><td>${Number(i.quantity || 1)}</td><td>₹${Number(i.price || 0).toFixed(2)}</td></tr>`).join('');
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>Invoice ${esc(data.order_number)}</title><style>body{font:15px Arial;margin:40px;color:#222}header{display:flex;justify-content:space-between;border-bottom:2px solid #b58b3b;padding-bottom:18px}h1{color:#987126}table{width:100%;border-collapse:collapse;margin-top:28px}td,th{padding:12px;border-bottom:1px solid #ddd;text-align:left}.total{text-align:right;font-size:20px;margin-top:24px}@media print{button{display:none}}</style></head><body><header><div><h1>THE GIFTING HUB</h1><p>Personalised gifts, made special</p></div><div><h2>INVOICE</h2><p>${esc(data.invoice_number || data.order_number)}</p><p>${new Date(data.created_at).toLocaleDateString('en-IN')}</p></div></header><h3>Bill to</h3><p>${esc(data.customer_name)}<br>${esc(data.shipping_address)}, ${esc(data.city)} - ${esc(data.pincode)}<br>${esc(data.customer_phone)}<br>${esc(data.customer_email)}</p><table><thead><tr><th>Product</th><th>Qty</th><th>Price</th></tr></thead><tbody>${rows}</tbody></table><p class="total">Total: <b>₹${Number(data.total_amount).toFixed(2)}</b></p><p>Payment: ${esc(data.payment_method)} / ${esc(data.payment_status)}</p><button onclick="window.print()">Print / Save PDF</button></body></html>`;
  return new NextResponse(html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Content-Disposition': `inline; filename="${data.order_number}-invoice.html"` } });
 } catch { return NextResponse.json({ error: 'Could not generate invoice' }, { status: 500 }); }
}
function esc(v: unknown) { return String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!)); }
