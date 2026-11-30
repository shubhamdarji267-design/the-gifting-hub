import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { adminCookieName, verifyAdminToken } from '@/lib/admin-session';
export async function POST(req: NextRequest) {
  if (!verifyAdminToken(cookies().get(adminCookieName)?.value)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { phone, message } = await req.json();
  const token = process.env.WHATSAPP_TOKEN, phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  if (!token || !phoneId) return NextResponse.json({ error: 'WhatsApp Cloud API is not configured' }, { status: 503 });
  if (!/^\d{10,15}$/.test(String(phone || '')) || !message || String(message).length > 1000) return NextResponse.json({ error: 'Valid phone and message required' }, { status: 400 });
  const result = await fetch(`https://graph.facebook.com/v21.0/${phoneId}/messages`, { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ messaging_product: 'whatsapp', recipient_type: 'individual', to: phone, type: 'text', text: { preview_url: false, body: message } }) });
  const body = await result.json();
  return NextResponse.json(body, { status: result.ok ? 200 : 502 });
}
