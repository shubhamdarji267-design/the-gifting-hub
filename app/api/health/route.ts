import { NextResponse } from 'next/server';

// Deliberately reports configuration presence only; never returns secret values.
export async function GET() {
  const checks = {
    supabase: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY),
    razorpay: Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET),
    admin: Boolean(process.env.ADMIN_PASSWORD && process.env.ADMIN_SESSION_SECRET),
  };
  const ready = Object.values(checks).every(Boolean);
  return NextResponse.json(
    { status: ready ? 'configured' : 'setup_required', checks, timestamp: new Date().toISOString() },
    { status: ready ? 200 : 503, headers: { 'Cache-Control': 'no-store' } }
  );
}
