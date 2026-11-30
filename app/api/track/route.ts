import {NextResponse} from 'next/server';
import {z} from 'zod';
import {supabaseAdmin} from '@/lib/supabase';
const schema=z.object({orderNumber:z.string().min(5).max(30),phone:z.string().min(10).max(15)});
export async function POST(req:Request){try{const {orderNumber,phone}=schema.parse(await req.json());const {data,error}=await supabaseAdmin().from('orders').select('order_number,customer_name,items,total_amount,payment_method,payment_status,order_status,created_at').eq('order_number',orderNumber.trim().toUpperCase()).eq('customer_phone',phone.trim()).maybeSingle();if(error)throw error;if(!data)return NextResponse.json({error:'Order not found. Check order number and phone.'},{status:404});return NextResponse.json({order:data});}catch(e:any){return NextResponse.json({error:e.message||'Unable to track order'},{status:400});}}
