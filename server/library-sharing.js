import {shareHash,sharedQuestion,snapshotLimit,inviteDays,validInvite} from './share-question.js';
import {enamRequest,getOwnerEmail,isOwnerEmail} from './enam.js';
import {crimedRequest} from './crimed.js';

const encode=new TextEncoder();
const hex=bytes=>Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
const digest=async value=>hex(new Uint8Array(await crypto.subtle.digest('SHA-256',encode.encode(value))));
const response=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer'}});
const invalid=()=>response({error:'Esta invitación no está disponible. Pídele a quien te la compartió un enlace nuevo.'},404);
export async function librarySharing(req,env,person,{now=Date.now(),loadEnam=enamRequest,loadCrimed=crimedRequest}={}){
 const {uid,email}=person;
 if(!uid)return response({error:'Inicia sesión con tu propia cuenta para continuar.'},401);
 const owner=isOwnerEmail(env,email),db=env.DB,url=new URL(req.url);
 const bind=(sql,...args)=>db.prepare(sql).bind(...args);
 if(req.method==='GET'){
  if(!owner)return response({error:'No disponible.'},404);
  const {results}=await bind('SELECT id,created,expires,count FROM library_shares WHERE owner_uid=? AND revoked=0 AND expires>? ORDER BY created DESC LIMIT 12',uid,now).all();
  return response({links:results});
 }
 if(req.method!=='POST'||req.headers.get('Origin')!==url.origin||!req.headers.get('Content-Type')?.startsWith('application/json'))
  return response({error:'Solicitud no permitida.'},403);
 const incoming=req.body?.getReader();
 let b;
 try{
  const parts=[];let length=0;
  while(incoming){
   const {value,done}=await incoming.read();if(done)break;
   length+=value.byteLength;
   if(length>snapshotLimit){await incoming.cancel();return response({error:'Los capítulos elegidos superan el tamaño permitido para un enlace.'},413);}
   parts.push(value);
  }
  const bytes=new Uint8Array(length);let offset=0;
  for(const part of parts){bytes.set(part,offset);offset+=part.length;}
  b=JSON.parse(new TextDecoder().decode(bytes));
 }catch{return response({error:'Solicitud inválida.'},400);}
 if(b?.action==='create'||b?.action==='revoke'){
  if(!owner)return response({error:'Solo el propietario puede crear o retirar invitaciones.'},403);
  if(b.action==='revoke'){
   if(typeof b.id!=='string'||!/^[-a-f0-9]{36}$/i.test(b.id))return invalid();
   const changed=await bind('UPDATE library_shares SET revoked=1 WHERE id=? AND owner_uid=? AND revoked=0',b.id,uid).run();
   if(!changed.meta.changes)return invalid();
   await bind('DELETE FROM library_share_parts WHERE share_id=?',b.id).run();
   return response({revoked:true});
  }
  if(b.confirm!==true||!Array.isArray(b.questions)||b.questions.length>2000)return response({error:'Confirma el material que quieres incluir.'},400);
  if((await bind('SELECT count(*) n FROM library_shares WHERE owner_uid=? AND revoked=0 AND expires>?',uid,now).first()).n>=10)
   return response({error:'Ya tienes diez invitaciones activas. Retira una antes de crear otra.'},409);
  // Check first: never publish a link whose required banks cannot be read.
  for(const [name,get] of [['ENAM',loadEnam],['CRIMED',loadCrimed]]){
   const check=await get(new Request(url.origin),env,person);
   if(!check.ok)return response({error:'El banco '+name+' no está disponible por ahora.'},503);
   await check.body?.cancel().catch(()=>{});
  }
  let questions;
  try{
   const candidates=b.questions.map(sharedQuestion);
   if(new Set(candidates.map(q=>q.id)).size!==candidates.length)throw Error('Hay identificadores duplicados en los capítulos seleccionados.');
   if(candidates.some(q=>q.book==='ENAM 2025'||q.book==='CRIMED 2026'))throw Error('Los bancos ENAM y CRIMED se incluyen por separado.');
   questions=await Promise.all(candidates.map(async q=>({...q,id:'shared-'+(await digest(uid+'\n'+q.id)).slice(0,32)})));
  }catch(e){return response({error:e.message},400);}
  const content=JSON.stringify(questions);
  if(encode.encode(content).length>snapshotLimit)return response({error:'La selección es demasiado grande para un enlace.'},413);
  const token=hex(crypto.getRandomValues(new Uint8Array(32))),tokenHash=await digest(token),id=crypto.randomUUID(),expires=now+inviteDays*86400000;
  const fragments=[];
  for(let start=0;start<content.length;){
   let end=Math.min(start+60000,content.length);
   if(/[\uD800-\uDBFF]/.test(content.charAt(end-1)))end--;
   fragments.push(bind('INSERT INTO library_share_parts(share_id,part,content) VALUES(?,?,?)',id,fragments.length,content.slice(start,end)));start=end;
  }
  try{
   for(let i=0;i<fragments.length;i+=15)await db.batch(fragments.slice(i,i+15));
   await bind('INSERT INTO library_shares(id,owner_uid,token_hash,created,expires,count) VALUES(?,?,?,?,?,?)',id,uid,tokenHash,now,expires,questions.length).run();
  }catch(e){
   await bind('DELETE FROM library_share_parts WHERE share_id=?',id).run().catch(()=>{});
   return response({error:'No se pudo preparar la invitación. Inténtalo nuevamente.'},503);
  }
  return response({id,expires,count:questions.length,hash:shareHash(token)},201);
 }
 if(!['claim','bank'].includes(b?.action)||!validInvite(b.token))return invalid();
 const link=await bind('SELECT id,owner_uid,count FROM library_shares WHERE token_hash=? AND revoked=0 AND expires>?',await digest(b.token),now).first();
 if(!link)return invalid();
 if(owner&&uid===link.owner_uid)return response({error:'Esta invitación es para tus invitados. Tu biblioteca ya está en tu cuenta.'},409);
 if(b.action==='bank'){
  // Only the verified invitation permits accessing these content-only handlers.
  const get=b.bank==='enam'?loadEnam:b.bank==='crimed'?loadCrimed:null;
  if(!get)return invalid();
  return get(new Request(url.origin),env,{uid,email:getOwnerEmail(env)});
 }
 const {results}=await bind('SELECT content FROM library_share_parts WHERE share_id=? ORDER BY part',link.id).all();
 if(!results.length)return invalid();
 return new Response('{"questions":'+results.map(x=>x.content).join('')+'}',{headers:{'Content-Type':'application/json','Cache-Control':'private, no-store','Referrer-Policy':'no-referrer'}});
}
