import {NextResponse} from 'next/server';
import {cookies} from 'next/headers';
import {z} from 'zod';
import {supabaseAdmin} from '@/lib/supabase';
import {adminCookieName,verifyAdminToken} from '@/lib/admin-session';
function authorized(){return verifyAdminToken(cookies().get(adminCookieName)?.value)}
export async function GET(){if(!authorized())return NextResponse.json({error:'Unauthorized'},{status:401});try{const {data,error}=await supabaseAdmin().from('products').select('id,slug,name,price,stock,active').order('name');if(error)throw error;return NextResponse.json({products:data})}catch(e:any){return NextResponse.json({error:e.message},{status:500})}}
const schema=z.object({productId:z.string().uuid(),stock:z.number().int().min(0).max(100000),reason:z.string().min(3).max(120)});
export async function PATCH(req:Request){if(!authorized())return NextResponse.json({error:'Unauthorized'},{status:401});try{const b=schema.parse(await req.json());const db=supabaseAdmin();const {data:old,error:e}=await db.from('products').select('stock').eq('id',b.productId).single();if(e)throw e;const delta=b.stock-old.stock;const {data,error}=await db.from('products').update({stock:b.stock,updated_at:new Date().toISOString()}).eq('id',b.productId).select('id,slug,name,price,stock,active').single();if(error)throw error;if(delta!==0){const {error:logError}=await db.from('inventory_movements').insert({product_id:b.productId,quantity_change:delta,reason:b.reason});if(logError)throw logError}return NextResponse.json({product:data})}catch(e:any){return NextResponse.json({error:e.message||'Inventory update failed'},{status:400})}}
