import {privateProfile} from './social-profile-shape.js';
import {isPublicQuestion} from './public-question.js';
// Public academic discussion attached to the stable id of a universal question.
// Only ENAM and CRIMED ids are public; imported questions use random ids and never
// become public. Text and https links only. Independent from sync, FSRS and duels.
const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'};
const reply=(body,status=200)=>Response.json(body,{status,headers});
export const COMMENT_LIMITS=Object.freeze({min:2,max:4000,links:5,page:20,perMinute:5,perHour:30,duplicateMs:600_000,hideAfterReports:3,reasonMax:300});
export const COMMENT_KINDS=Object.freeze({doubt:'Duda clínica',reasoning:'Razonamiento diagnóstico',pearl:'Perla clínica',mnemonic:'Mnemotecnia',evidence:'Evidencia científica',error:'Posible error en la pregunta'});
const REPORT_REASONS=new Set(['inappropriate','incorrect','spam']);
const ID=/^[a-f0-9-]{36}$/;
export {isPublicQuestion};
export function cleanComment(body){
 if(typeof body!=='string')return null;
 const text=body.replace(/\r\n?/g,'\n').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f​-‏‪-‮⁦-⁩]/g,'')
  .replace(/!\[[^\]]*\]\([^)]*\)/g,'').replace(/\n{3,}/g,'\n\n').trim();
 if(text.length<COMMENT_LIMITS.min||text.length>COMMENT_LIMITS.max)return null;
 if((text.match(/https?:\/\//g)||[]).length>COMMENT_LIMITS.links)return null;
 return text;
}
const parse=v=>{try{return JSON.parse(v);}catch{return null;}};
// Public face of an author: their visible social profile, else their friends alias.
export function authorOf(row){
 if(row.visible){const p=privateProfile(parse(row.presentation));return {name:p.name||row.alias||'Estudiante',avatar:p.avatar,color:p.color,rewards:p.rewards};}
 return {name:row.alias||'Estudiante',avatar:null,color:null};
}
const COLUMNS=`c.id,c.qid,c.uid,c.parent_id parent,c.kind,c.body,c.created,c.edited,c.deleted,c.hidden,c.helpful,c.replies,
 p.alias,s.visible,s.presentation,
 EXISTS(SELECT 1 FROM comment_votes v WHERE v.comment_id=c.id AND v.uid=?1) voted,
 EXISTS(SELECT 1 FROM comment_saves z WHERE z.comment_id=c.id AND z.uid=?1) saved,
 EXISTS(SELECT 1 FROM comment_reports r WHERE r.comment_id=c.id AND r.uid=?1) reported`;
const FROM='FROM question_comments c LEFT JOIN profiles p ON p.uid=c.uid LEFT JOIN social_profiles s ON s.uid=c.uid';
function view(row,uid,owner){
 const mine=row.uid===uid,removed=!!row.deleted,hidden=!!row.hidden&&!mine&&!owner;
 return {id:row.id,qid:row.qid,parent:row.parent||null,kind:Object.hasOwn(COMMENT_KINDS,row.kind)?row.kind:null,
  body:removed||hidden?'':row.body,removed,hidden:!!row.hidden,created:row.created,edited:row.edited||null,
  helpful:row.helpful,replies:row.replies,voted:!!row.voted,saved:!!row.saved,reported:!!row.reported,mine,
  author:removed?null:{...authorOf(row),key:row.uid}};
}
const pageOf=v=>{const n=Number(v);return Number.isSafeInteger(n)&&n>0&&n<=5000?n:0;};
// While a duel that contains this question is still open for the person, its discussion stays closed.
async function inActiveDuel(sql,uid,qid,now){
 try{
  return !!await sql(`SELECT 1 FROM duels WHERE (host=? OR guest=?) AND cancelled=0 AND (starts IS NULL OR ends>?) AND instr(round,?)>0 LIMIT 1`,uid,uid,now,JSON.stringify(qid)).first();
 }catch{return false;}
}
export async function questionCommentsRequest(req,env,uid,{owner=false,now=Date.now()}={}){
 if(env.QUESTION_COMMENTS==='off')return reply({error:'collab-off'},503);
 const db=env.DB,sql=(q,...v)=>db.prepare(q).bind(...v),url=new URL(req.url),P=COMMENT_LIMITS.page;
 if(req.method==='GET'){
  const qs=url.searchParams,offset=pageOf(qs.get('cursor'));
  const next=rows=>rows.length===P?String(offset+P):null;
  if(qs.has('qid')){
   const qid=qs.get('qid');
   if(!isPublicQuestion(qid))return reply({error:'Los comentarios solo están disponibles en bancos públicos.'},400);
   if(await inActiveDuel(sql,uid,qid,now))return reply({error:'duel-active'},423);
   const order={old:'c.created ASC',new:'c.created DESC'}[qs.get('sort')]||'c.helpful DESC,c.replies DESC,c.created DESC';
   const {results}=await sql(`SELECT ${COLUMNS} ${FROM} WHERE c.qid=?2 AND c.parent_id IS NULL AND NOT (c.deleted=1 AND c.replies=0) ORDER BY ${order} LIMIT ${P} OFFSET ${offset}`,uid,qid).all();
   const following=offset?undefined:!!await sql('SELECT 1 FROM question_follows WHERE uid=? AND qid=?',uid,qid).first();
   return reply({items:results.map(r=>view(r,uid,owner)),cursor:next(results),following,kinds:COMMENT_KINDS});
  }
  if(qs.has('replies')){
   const id=qs.get('replies');
   if(!ID.test(id))return reply({},400);
   const parent=await sql('SELECT qid FROM question_comments WHERE id=?',id).first();
   if(!parent)return reply({error:'Comentario no encontrado.'},404);
   if(await inActiveDuel(sql,uid,parent.qid,now))return reply({error:'duel-active'},423);
   const {results}=await sql(`SELECT ${COLUMNS} ${FROM} WHERE c.parent_id=?2 AND c.deleted=0 ORDER BY c.created ASC LIMIT ${P} OFFSET ${offset}`,uid,id).all();
   return reply({items:results.map(r=>view(r,uid,owner)),cursor:next(results)});
  }
  if(qs.has('author')){
   const key=qs.get('author');
   if(typeof key!=='string'||key.length>150)return reply({},400);
   const row=await sql(`SELECT p.alias,s.visible,s.presentation,(SELECT count(*) FROM question_comments WHERE uid=?1 AND deleted=0) comments,(SELECT coalesce(sum(helpful),0) FROM question_comments WHERE uid=?1 AND deleted=0) helpful FROM (SELECT ?1 uid) u LEFT JOIN profiles p ON p.uid=u.uid LEFT JOIN social_profiles s ON s.uid=u.uid`,key).first();
   let friend=false;
   try{friend=key!==uid&&!!await sql('SELECT 1 FROM friendships WHERE a=? AND b=?',...[uid,key].sort()).first();}catch{}
   return reply({author:authorOf(row||{}),comments:row?.comments||0,helpful:row?.helpful||0,friend});
  }
  const list=qs.get('list');
  if(list==='mine'){
   const {results}=await sql(`SELECT ${COLUMNS} ${FROM} WHERE c.uid=?1 AND c.deleted=0 ORDER BY c.created DESC LIMIT ${P} OFFSET ${offset}`,uid).all();
   return reply({items:results.map(r=>view(r,uid,owner)),cursor:next(results)});
  }
  if(list==='saved'){
   const {results}=await sql(`SELECT ${COLUMNS} ${FROM} JOIN comment_saves sv ON sv.comment_id=c.id AND sv.uid=?1 ORDER BY sv.created DESC LIMIT ${P} OFFSET ${offset}`,uid).all();
   return reply({items:results.map(r=>view(r,uid,owner)),cursor:next(results)});
  }
  if(list==='following'){
   const {results}=await sql(`SELECT f.qid,f.created,(SELECT count(*) FROM question_comments c WHERE c.qid=f.qid AND c.deleted=0) comments,(SELECT max(created) FROM question_comments c WHERE c.qid=f.qid) last FROM question_follows f WHERE f.uid=? ORDER BY coalesce(last,f.created) DESC LIMIT ${P} OFFSET ${offset}`,uid).all();
   return reply({items:results.map(r=>({qid:r.qid,created:r.created,updated:r.last||r.created,comments:r.comments})),cursor:next(results)});
  }
  if(list==='notifications'){
   const {results}=await sql(`SELECT n.id,n.qid,n.comment_id,n.reply_id,n.created,n.read,c.body,p.alias,s.visible,s.presentation FROM comment_notifications n JOIN question_comments c ON c.id=n.reply_id AND c.deleted=0 LEFT JOIN profiles p ON p.uid=c.uid LEFT JOIN social_profiles s ON s.uid=c.uid WHERE n.uid=? ORDER BY n.created DESC LIMIT ${P} OFFSET ${offset}`,uid).all();
   const unread=(await sql('SELECT count(*) n FROM comment_notifications WHERE uid=? AND read=0',uid).first()).n;
   return reply({items:results.map(r=>({id:r.id,qid:r.qid,comment:r.comment_id,reply:r.reply_id,created:r.created,read:!!r.read,excerpt:r.body.slice(0,160),author:authorOf(r)})),cursor:next(results),unread});
  }
  return reply({error:'Consulta no válida.'},400);
 }
 if(req.method!=='POST'||req.headers.get('Origin')!==url.origin||!req.headers.get('Content-Type')?.startsWith('application/json'))return reply({},403);
 const b=await req.json().catch(()=>({}));
 const kind=b.kind==null||b.kind===''?null:Object.hasOwn(COMMENT_KINDS,b.kind)?b.kind:undefined;
 if(b.action==='post'){
  const qid=b.qid,body=cleanComment(b.body);
  if(!isPublicQuestion(qid))return reply({error:'Los comentarios solo están disponibles en bancos públicos.'},400);
  if(body===null)return reply({error:`Escribe entre ${COMMENT_LIMITS.min} y ${COMMENT_LIMITS.max} caracteres, con ${COMMENT_LIMITS.links} enlaces como máximo.`},400);
  if(kind===undefined)return reply({error:'Clasificación no válida.'},400);
  if(await inActiveDuel(sql,uid,qid,now))return reply({error:'duel-active'},423);
  const recent=await sql('SELECT sum(created>?) minute,count(*) hour,sum(qid=? AND body=? AND created>?) twin FROM question_comments WHERE uid=? AND created>?',now-60_000,qid,body,now-COMMENT_LIMITS.duplicateMs,uid,now-3_600_000).first();
  if((recent?.minute||0)>=COMMENT_LIMITS.perMinute||(recent?.hour||0)>=COMMENT_LIMITS.perHour)return reply({error:'Estás publicando muy rápido. Espera un momento.'},429);
  if(recent?.twin)return reply({error:'Ya publicaste ese mismo comentario.'},409);
  let parent=null;
  if(b.parent!=null){
   if(!ID.test(b.parent))return reply({error:'Respuesta no válida.'},400);
   parent=await sql('SELECT id,uid,qid,parent_id,deleted FROM question_comments WHERE id=?',b.parent).first();
   if(!parent||parent.qid!==qid||parent.deleted)return reply({error:'El comentario ya no existe.'},404);
   if(parent.parent_id)parent=await sql('SELECT id,uid,qid,parent_id,deleted FROM question_comments WHERE id=?',parent.parent_id).first();
  }
  const id=crypto.randomUUID();
  const ops=[sql('INSERT INTO question_comments(id,qid,uid,parent_id,kind,body,created) VALUES(?,?,?,?,?,?,?)',id,qid,uid,parent?.id??null,parent?null:kind,body,now),
   sql('INSERT OR IGNORE INTO question_follows(uid,qid,created) VALUES(?,?,?)',uid,qid,now)];
  if(parent){
   ops.push(sql('UPDATE question_comments SET replies=replies+1 WHERE id=?',parent.id));
   if(parent.uid!==uid)ops.push(sql('INSERT INTO comment_notifications(id,uid,qid,comment_id,reply_id,created) VALUES(?,?,?,?,?,?)',crypto.randomUUID(),parent.uid,qid,parent.id,id,now));
  }
  await db.batch(ops);
  const row=await sql(`SELECT ${COLUMNS} ${FROM} WHERE c.id=?2`,uid,id).first();
  return reply({comment:view(row,uid,owner)});
 }
 if(b.action==='follow'||b.action==='unfollow'){
  if(!isPublicQuestion(b.qid))return reply({},400);
  await (b.action==='follow'?sql('INSERT OR IGNORE INTO question_follows(uid,qid,created) VALUES(?,?,?)',uid,b.qid,now):sql('DELETE FROM question_follows WHERE uid=? AND qid=?',uid,b.qid)).run();
  return reply({ok:true});
 }
 if(b.action==='read-notifications'){
  await sql('UPDATE comment_notifications SET read=1 WHERE uid=? AND read=0',uid).run();
  return reply({ok:true});
 }
 if(!ID.test(b.id||''))return reply({error:'Comentario no válido.'},400);
 const target=await sql('SELECT id,uid,qid,parent_id,deleted FROM question_comments WHERE id=?',b.id).first();
 if(!target||target.deleted)return reply({error:'El comentario ya no existe.'},404);
 if(b.action==='edit'){
  if(target.uid!==uid)return reply({error:'Solo puedes editar tus comentarios.'},403);
  const body=cleanComment(b.body);
  if(body===null)return reply({error:`Escribe entre ${COMMENT_LIMITS.min} y ${COMMENT_LIMITS.max} caracteres, con ${COMMENT_LIMITS.links} enlaces como máximo.`},400);
  if(kind===undefined)return reply({error:'Clasificación no válida.'},400);
  await sql('UPDATE question_comments SET body=?,kind=?,edited=? WHERE id=? AND uid=?',body,target.parent_id?null:kind,now,b.id,uid).run();
  const row=await sql(`SELECT ${COLUMNS} ${FROM} WHERE c.id=?2`,uid,b.id).first();
  return reply({comment:view(row,uid,owner)});
 }
 if(b.action==='delete'){
  if(target.uid!==uid&&!owner)return reply({error:'Solo puedes eliminar tus comentarios.'},403);
  const ops=[sql("UPDATE question_comments SET deleted=1,body='' WHERE id=?",b.id),sql('DELETE FROM comment_notifications WHERE reply_id=?',b.id)];
  if(target.parent_id)ops.push(sql('UPDATE question_comments SET replies=max(0,replies-1) WHERE id=?',target.parent_id));
  await db.batch(ops);
  return reply({ok:true});
 }
 if(b.action==='vote'){
  if(target.uid===uid)return reply({error:'No puedes votar tus propios comentarios.'},400);
  // The primary key makes a second vote from the same account a no-op.
  const added=await sql('INSERT OR IGNORE INTO comment_votes(comment_id,uid,created) VALUES(?,?,?)',b.id,uid,now).run();
  if(added.meta.changes)await sql('UPDATE question_comments SET helpful=helpful+1 WHERE id=?',b.id).run();
  else{const gone=await sql('DELETE FROM comment_votes WHERE comment_id=? AND uid=?',b.id,uid).run();if(gone.meta.changes)await sql('UPDATE question_comments SET helpful=max(0,helpful-1) WHERE id=?',b.id).run();}
  const {helpful}=await sql('SELECT helpful FROM question_comments WHERE id=?',b.id).first();
  return reply({voted:!!added.meta.changes,helpful});
 }
 if(b.action==='save'){
  const added=await sql('INSERT OR IGNORE INTO comment_saves(uid,comment_id,created) VALUES(?,?,?)',uid,b.id,now).run();
  if(!added.meta.changes)await sql('DELETE FROM comment_saves WHERE uid=? AND comment_id=?',uid,b.id).run();
  return reply({saved:!!added.meta.changes});
 }
 if(b.action==='report'){
  if(!REPORT_REASONS.has(b.reason))return reply({error:'Elige un motivo.'},400);
  if(target.uid===uid)return reply({error:'No puedes reportar tus comentarios.'},400);
  const note=typeof b.note==='string'?b.note.slice(0,COMMENT_LIMITS.reasonMax):'';
  const added=await sql('INSERT OR IGNORE INTO comment_reports(comment_id,uid,reason,created) VALUES(?,?,?,?)',b.id,uid,note?b.reason+': '+note:b.reason,now).run();
  if(added.meta.changes)await sql(`UPDATE question_comments SET reports=reports+1,hidden=CASE WHEN reports+1>=${COMMENT_LIMITS.hideAfterReports} THEN 1 ELSE hidden END WHERE id=?`,b.id).run();
  return reply({reported:true});
 }
 if(b.action==='moderate'){
  if(!owner)return reply({},403);
  await sql('UPDATE question_comments SET hidden=? WHERE id=?',b.hidden?1:0,b.id).run();
  return reply({ok:true});
 }
 return reply({error:'Acción no válida.'},400);
}
