import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.0';
const cors={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization, x-client-info, apikey, content-type','Access-Control-Allow-Methods':'POST, OPTIONS'};
const reply=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers:{...cors,'Content-Type':'application/json'}});
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response('ok',{headers:cors});
 if(req.method!=='POST')return reply({error:'POST required'},405);
 try {
 const token=req.headers.get('Authorization')||'';
 const db=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_ANON_KEY')!,{global:{headers:{Authorization:token}}});
 const {data:{user}}=await db.auth.getUser(); if(!user)return reply({error:'Sign in required'},401);
 const {data:staff}=await db.rpc('staff'); if(!staff)return reply({error:'Staff only'},403);
 const {barcode}=await req.json(); if(typeof barcode!=='string'||!/^\d{8,14}$/.test(barcode))return reply({error:'Enter 8–14 digits'},400);
 const {data:cached}=await db.from('inventory').select('title,brand,model,description,category,retail,reference_image,source').eq('barcode',barcode).order('created_at',{ascending:false}).limit(1).maybeSingle();
 if(cached)return reply({product:cached,cached:true});
 const r=await fetch('https://api.upcitemdb.com/prod/trial/lookup?upc='+encodeURIComponent(barcode),{signal:AbortSignal.timeout(10000)});
 if(!r.ok)return reply({error:'Lookup provider unavailable or quota reached. Enter details manually.'},502);
 const j=await r.json(); const p=j.items?.[0]; if(!p)return reply({product:null});
 return reply({product:{title:p.title||'',brand:p.brand||'',model:p.model||'',description:p.description||'',category:p.category||'Other',retail:Number(p.highest_recorded_price)>0?Number(p.highest_recorded_price):null,reference_image:(p.images||[]).find((x:string)=>x.startsWith('https://'))||'',source:'UPCitemdb'}});
 }catch{return reply({error:'Lookup failed. Enter details manually.'},500)}
});
