import {originalDuelSpecialty} from './duel-bank.js';
import {loadDuelLibrary} from './duel-library.js';
// Private study layer: notes, collections and (when R2 exists) note images.
// Everything here is keyed by the authenticated uid; nothing is ever readable by another account.
// Independent from sync, FSRS and the banks: if this module fails, studying is unaffected.
const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'};
const reply=(body,status=200)=>Response.json(body,{status,headers});
export const NOTE_LIMITS=Object.freeze({body:20000,notes:5000,collections:100,collectionName:60,itemsPerCollection:2000,page:30,
 imageBytes:6_000_000,thumbBytes:250_000,imagesPerUser:300,userImageBytes:150_000_000,orphanGraceMs:3_600_000});
const QID=/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,255}$/;
const COLLECTION=/^[a-f0-9-]{36}$/;
const IMAGE_ID=/^[a-f0-9-]{36}$/;
const IMAGE_TYPES=new Set(['image/webp','image/png','image/jpeg']);
export const validQid=qid=>typeof qid==='string'&&QID.test(qid);
// Plain text with a small markdown subset. Control characters out, length capped.
export function cleanNote(body){
 if(typeof body!=='string')return null;
 const text=body.replace(/\r\n?/g,'\n').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g,'');
 return text.length>NOTE_LIMITS.body?null:text;
}
export function cleanName(name){
 if(typeof name!=='string')return null;
 const text=name.replace(/[\u0000-\u001f\u007f]/g,' ').replace(/\s+/g,' ').trim();
 return text&&Array.from(text).length<=NOTE_LIMITS.collectionName?text:null;
}
export const referencedImages=body=>new Set([...String(body).matchAll(/\(img:([a-f0-9-]{36})\)/g)].map(m=>m[1]));
function cursorOf(value){
 if(typeof value!=='string'||!value)return null;
 const at=value.indexOf(':');const time=Number(value.slice(0,at)),qid=value.slice(at+1);
 return at>0&&Number.isSafeInteger(time)&&validQid(qid)?{time,qid}:null;
}
const nextCursor=(rows,time)=>rows.length===NOTE_LIMITS.page?`${rows.at(-1)[time]}:${rows.at(-1).qid}`:null;

export async function studyNotesRequest(req,env,uid,now=Date.now(),loadLibrary=loadDuelLibrary){
 if(env.STUDY_NOTES==='off')return reply({error:'collab-off'},503);
 const db=env.DB,sql=(q,...v)=>db.prepare(q).bind(...v),url=new URL(req.url);
 const images=env.NOTE_IMAGES&&env.NOTE_IMAGES_ENABLED==='on'?env.NOTE_IMAGES:null;
 if(url.pathname==='/api/notes/image')return imageRequest(req,url,sql,images,uid,now);
 if(req.method==='GET'){
  const qid=url.searchParams.get('qid'),list=url.searchParams.get('list'),cursor=cursorOf(url.searchParams.get('cursor'));
  // A tab left open before switching accounts must not read another user's note.
  const expected=req.headers.get('X-PM-Notes-Account');
  if(expected&&expected!==uid)return reply({error:'Tu sesión cambió. Vuelve a abrir PathoMaster.'},409);
  if(qid!==null){
   if(!validQid(qid))return reply({error:'Pregunta no válida.'},400);
   const [note,inside,all]=await db.batch([
    sql('SELECT body,updated FROM question_notes WHERE uid=? AND qid=?',uid,qid),
    sql('SELECT i.collection_id id FROM study_collection_items i JOIN study_collections c ON c.id=i.collection_id WHERE c.uid=? AND i.qid=?',uid,qid),
    sql('SELECT id,name FROM study_collections WHERE uid=? ORDER BY created',uid)]);
   return reply({note:note.results[0]||null,in:inside.results.map(r=>r.id),collections:all.results,images:!!images});
  }
  if(list==='notes'){
   const {results}=await (cursor?sql('SELECT qid,substr(body,1,640) excerpt,length(body)>640 truncated,updated FROM question_notes WHERE uid=? AND (updated<? OR (updated=? AND qid>?)) ORDER BY updated DESC,qid LIMIT ?',uid,cursor.time,cursor.time,cursor.qid,NOTE_LIMITS.page)
    :sql('SELECT qid,substr(body,1,640) excerpt,length(body)>640 truncated,updated FROM question_notes WHERE uid=? ORDER BY updated DESC,qid LIMIT ?',uid,NOTE_LIMITS.page)).all();
   return reply({items:results.map(row=>{
    const specialty=originalDuelSpecialty(row.qid);
    return {...row,truncated:!!row.truncated,...(specialty&&{specialty})};
   }),cursor:nextCursor(results,'updated')});
  }
  if(list==='note-specialties'){
   // For bank questions missing from this device only. Return metadata for the
   // signed-in user's own notes; never expose prompts, answers or note bodies.
   const ids=[...new Set((url.searchParams.get('ids')||'').split(','))];
   if(ids.length>NOTE_LIMITS.page||ids.some(id=>!(/^(?:enam-[a-f0-9]{32}|crimed-2026-(?:mi|pe|ci|go|pb|tr)-[0-9]{2})$/u.test(id))))return reply({error:'Preguntas no válidas.'},400);
   const {results}=await sql('SELECT qid FROM question_notes WHERE uid=? AND qid IN ('+ids.map(()=>'?').join(',')+')',uid,...ids).all();
   const books=new Map(),items=[];
   for(const {qid} of results){
    const bank=qid.startsWith('enam-')?'enam':'crimed';
    if(!books.has(bank))books.set(bank,await loadLibrary(env,bank).catch(()=>null));
    const specialty=books.get(bank)?.byId.get(qid)?.specialty;
    if(specialty)items.push({qid,specialty});
   }
   return reply({items});
  }
  if(list==='collections'){
   const {results}=await sql('SELECT c.id,c.name,c.created,(SELECT count(*) FROM study_collection_items i WHERE i.collection_id=c.id) count FROM study_collections c WHERE c.uid=? ORDER BY c.created',uid).all();
   return reply({items:results});
  }
  if(list==='collection'){
   const id=url.searchParams.get('id');
   if(!COLLECTION.test(id||''))return reply({error:'Colección no válida.'},400);
   const owner=await sql('SELECT 1 FROM study_collections WHERE id=? AND uid=?',id,uid).first();
   if(!owner)return reply({error:'Colección no encontrada.'},404);
   const {results}=await (cursor?sql('SELECT qid,added created FROM study_collection_items WHERE collection_id=? AND (added<? OR (added=? AND qid>?)) ORDER BY added DESC,qid LIMIT ?',id,cursor.time,cursor.time,cursor.qid,NOTE_LIMITS.page)
    :sql('SELECT qid,added created FROM study_collection_items WHERE collection_id=? ORDER BY added DESC,qid LIMIT ?',id,NOTE_LIMITS.page)).all();
   return reply({items:results,cursor:nextCursor(results,'created')});
  }
  return reply({error:'Consulta no válida.'},400);
 }
 if(req.method!=='POST'||req.headers.get('Origin')!==url.origin||!req.headers.get('Content-Type')?.startsWith('application/json'))return reply({},403);
 const b=await req.json().catch(()=>({}));
 const qid=b.qid;
 if(['save-note','delete-note','add-item','remove-item'].includes(b.action)&&!validQid(qid))return reply({error:'Pregunta no válida.'},400);
 if(b.action==='save-note'){
  const body=cleanNote(b.body);
  if(body===null)return reply({error:`La nota supera ${NOTE_LIMITS.body.toLocaleString('es-PE')} caracteres.`},400);
  if(!body.trim())return deleteNote(sql,images,uid,qid);
  const base=Number.isSafeInteger(b.base)?b.base:0;
  const current=await sql('SELECT body,updated FROM question_notes WHERE uid=? AND qid=?',uid,qid).first();
  // Another device saved since this editor loaded: keep both, let the person choose.
  if(current&&current.updated!==base&&current.body!==body&&b.force!==true)return reply({conflict:current},409);
  if(!current){
   const {count}=await sql('SELECT count(*) count FROM question_notes WHERE uid=?',uid).first();
   if(count>=NOTE_LIMITS.notes)return reply({error:'Llegaste al máximo de notas. Elimina alguna para continuar.'},400);
  }
  const updated=Math.max(now,(current?.updated||0)+1);
  await sql('INSERT INTO question_notes(uid,qid,body,updated) VALUES(?,?,?,?) ON CONFLICT(uid,qid) DO UPDATE SET body=excluded.body,updated=excluded.updated',uid,qid,body,updated).run();
  await removeOrphans(sql,images,uid,qid,referencedImages(body),now).catch(()=>{});
  return reply({updated});
 }
 if(b.action==='delete-note')return deleteNote(sql,images,uid,qid);
 if(b.action==='create-collection'){
  const name=cleanName(b.name);
  if(!name)return reply({error:`Escribe un nombre de hasta ${NOTE_LIMITS.collectionName} caracteres.`},400);
  const {count}=await sql('SELECT count(*) count FROM study_collections WHERE uid=?',uid).first();
  if(count>=NOTE_LIMITS.collections)return reply({error:'Llegaste al máximo de colecciones.'},400);
  const id=crypto.randomUUID();
  await sql('INSERT INTO study_collections(id,uid,name,created) VALUES(?,?,?,?)',id,uid,name,now).run();
  return reply({id,name,created:now});
 }
 const id=b.id;
 if(['rename-collection','delete-collection','add-item','remove-item'].includes(b.action)){
  if(!COLLECTION.test(id||''))return reply({error:'Colección no válida.'},400);
  if(!await sql('SELECT 1 FROM study_collections WHERE id=? AND uid=?',id,uid).first())return reply({error:'Colección no encontrada.'},404);
 }
 if(b.action==='rename-collection'){
  const name=cleanName(b.name);
  if(!name)return reply({error:`Escribe un nombre de hasta ${NOTE_LIMITS.collectionName} caracteres.`},400);
  await sql('UPDATE study_collections SET name=? WHERE id=? AND uid=?',name,id,uid).run();
  return reply({ok:true});
 }
 // Deleting a collection removes only the grouping: questions, notes and progress stay.
 if(b.action==='delete-collection'){
  await db.batch([sql('DELETE FROM study_collection_items WHERE collection_id=?',id),sql('DELETE FROM study_collections WHERE id=? AND uid=?',id,uid)]);
  return reply({ok:true});
 }
 if(b.action==='add-item'){
  const {count}=await sql('SELECT count(*) count FROM study_collection_items WHERE collection_id=?',id).first();
  if(count>=NOTE_LIMITS.itemsPerCollection)return reply({error:'La colección está completa.'},400);
  await sql('INSERT OR IGNORE INTO study_collection_items(collection_id,qid,added) VALUES(?,?,?)',id,qid,now).run();
  return reply({ok:true});
 }
 if(b.action==='remove-item'){await sql('DELETE FROM study_collection_items WHERE collection_id=? AND qid=?',id,qid).run();return reply({ok:true});}
 return reply({error:'Acción no válida.'},400);
}
async function deleteNote(sql,images,uid,qid){
 await sql('DELETE FROM question_notes WHERE uid=? AND qid=?',uid,qid).run();
 await removeOrphans(sql,images,uid,qid,new Set(),Infinity).catch(()=>{});
 return reply({updated:0});
}
// Images not referenced by the saved note are deleted after a grace period
// (an upload can finish a moment before the note that references it is saved).
async function removeOrphans(sql,images,uid,qid,keep,now){
 const {results}=await sql('SELECT id,created FROM note_images WHERE uid=? AND qid=?',uid,qid).all();
 const gone=results.filter(r=>!keep.has(r.id)&&(now===Infinity||now-r.created>NOTE_LIMITS.orphanGraceMs)).map(r=>r.id);
 if(!gone.length)return;
 if(images)await images.delete(gone.flatMap(id=>[`notes/${uid}/${id}/full`,`notes/${uid}/${id}/thumb`]));
 for(const id of gone)await sql('DELETE FROM note_images WHERE id=? AND uid=?',id,uid).run();
}
async function readBody(req,max){
 const reader=req.body?.getReader();if(!reader)return null;
 const chunks=[];let size=0;
 for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>max){await reader.cancel().catch(()=>{});return null;}chunks.push(value);}
 const out=new Uint8Array(size);let at=0;for(const c of chunks){out.set(c,at);at+=c.byteLength;}
 return out;
}
// R2 stays off until the deployment binds NOTE_IMAGES and sets NOTE_IMAGES_ENABLED=on.
async function imageRequest(req,url,sql,images,uid,now){
 if(!images)return reply({error:'images-off'},503);
 const id=url.searchParams.get('id');
 if(req.method==='GET'){
  const size=url.searchParams.get('size')==='full'?'full':'thumb';
  if(!IMAGE_ID.test(id||''))return reply({},400);
  const row=await sql('SELECT mime FROM note_images WHERE id=? AND uid=?',id,uid).first();
  if(!row)return reply({},404);
  // A missing thumbnail falls back to the full image.
  let object=await images.get(`notes/${uid}/${id}/${size}`),served=size;
  if(!object&&size==='thumb'){object=await images.get(`notes/${uid}/${id}/full`);served='full';}
  if(!object)return reply({},404);
  return new Response(object.body,{headers:{'Content-Type':served==='thumb'?'image/webp':row.mime,'Cache-Control':'private, max-age=31536000, immutable','X-Content-Type-Options':'nosniff'}});
 }
 if(req.method!=='PUT'||req.headers.get('Origin')!==url.origin)return reply({},403);
 const type=req.headers.get('Content-Type')||'',role=url.searchParams.get('role'),qid=url.searchParams.get('qid');
 if(!IMAGE_TYPES.has(type)||!validQid(qid))return reply({error:'Imagen no válida.'},400);
 if(role==='full'){
  const used=await sql('SELECT count(*) count,coalesce(sum(bytes),0) bytes FROM note_images WHERE uid=?',uid).first();
  if(used.count>=NOTE_LIMITS.imagesPerUser||used.bytes>=NOTE_LIMITS.userImageBytes)return reply({error:'Llegaste al espacio máximo para imágenes.'},400);
  const bytes=await readBody(req,NOTE_LIMITS.imageBytes);
  if(!bytes)return reply({error:'La imagen es demasiado grande incluso tras comprimirla.'},413);
  const image=crypto.randomUUID();
  await images.put(`notes/${uid}/${image}/full`,bytes,{httpMetadata:{contentType:type}});
  await sql('INSERT INTO note_images(id,uid,qid,bytes,mime,created) VALUES(?,?,?,?,?,?)',image,uid,qid,bytes.byteLength,type,now).run();
  return reply({id:image});
 }
 if(role==='thumb'&&IMAGE_ID.test(id||'')&&type==='image/webp'){
  if(!await sql('SELECT 1 FROM note_images WHERE id=? AND uid=? AND qid=?',id,uid,qid).first())return reply({},404);
  const bytes=await readBody(req,NOTE_LIMITS.thumbBytes);
  if(!bytes)return reply({error:'Miniatura demasiado grande.'},413);
  await images.put(`notes/${uid}/${id}/thumb`,bytes,{httpMetadata:{contentType:'image/webp'}});
  await sql('UPDATE note_images SET bytes=bytes+? WHERE id=? AND uid=?',bytes.byteLength,id,uid).run();
  return reply({ok:true});
 }
 return reply({},400);
}
