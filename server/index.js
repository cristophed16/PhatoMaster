import {gardenRewardsRequest} from './garden-rewards.js';
import {DUEL_WINS_BADGE,FISCHER_BADGE,privateProfile} from './social-profile-shape.js';
import {friendView,socialProfileAPI} from './social-profile.js';
import {librarySharing} from './library-sharing.js';
import {groupDuelRequest} from './group-duels.js';
import {duelRequest,readFischerProgress,readDuelWinsProgress} from './duels.js';
import {enamRequest,OWNER_EMAIL} from './enam.js';
import {syncRequest} from './sync.js';
import {crimedRequest} from './crimed.js';
import {studyNotesRequest} from './study-notes.js';
import {questionCommentsRequest} from './question-comments.js';
const json=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'private, no-store'}});
export default {async fetch(req,env){
 const url=new URL(req.url);
 if(!url.pathname.startsWith('/api/'))return env.ASSETS.fetch(req);
 const uid=req.headers.get('oai-authenticated-user-id');
 if(!uid)return json({error:'Inicia sesión en PathoMaster.'},401);
 const email=req.headers.get('oai-authenticated-user-email');
 if(url.pathname==='/api/enam-bank')return enamRequest(req,env,{uid,email});
 if(url.pathname==='/api/crimed-bank')return crimedRequest(req,env,{uid,email});
 if(url.pathname==='/api/library-sharing')return librarySharing(req,env,{uid,email});
 if(url.pathname==='/api/garden-rewards')return gardenRewardsRequest(req,env,uid);
 if(url.pathname==='/api/sync')return syncRequest(req,env,uid);
 if(url.pathname==='/api/sync-progress')return syncRequest(req,env,uid,{progress:true});
 if(url.pathname==='/api/notes'||url.pathname==='/api/notes/image')return studyNotesRequest(req,env,uid).catch(()=>json({error:'Las notas no están disponibles ahora. Puedes seguir estudiando.'},503));
 if(url.pathname==='/api/comments')return questionCommentsRequest(req,env,uid,{owner:email?.toLowerCase()===OWNER_EMAIL}).catch(()=>json({error:'Los comentarios no están disponibles ahora. Puedes seguir estudiando.'},503));
 if(url.pathname==='/api/group-duels')return groupDuelRequest(req,env,uid,undefined,{owner:email?.toLowerCase()===OWNER_EMAIL});
 if(url.pathname==='/api/duels')return duelRequest(req,env,uid,undefined,{owner:email?.toLowerCase()===OWNER_EMAIL});
 const db=env.DB, sql=(s,...v)=>db.prepare(s).bind(...v);
 if(url.pathname==='/api/me'){
  let alias='',notifications=0;
  try{alias=(await sql('SELECT alias FROM profiles WHERE uid=?',uid).first())?.alias||'';}catch{}
  // Unread replies to your comments: one indexed count on a request the app already makes.
  if(env.QUESTION_COMMENTS!=='off')try{notifications=(await sql('SELECT count(*) n FROM comment_notifications WHERE uid=? AND read=0',uid).first())?.n||0;}catch{}
  return json({uid,owner:email?.toLowerCase()===OWNER_EMAIL,alias,notifications});
 }
 if(url.pathname==='/api/social-profile')return socialProfileAPI(req,db,uid,()=>readFischerProgress(env,uid),()=>readDuelWinsProgress(env,uid));
 if(url.pathname!=='/api/friends')return json({},404);
 if(req.method==='GET'){
 const me=await sql('SELECT alias,invite,updated FROM profiles WHERE uid=?',uid).first();
 const {results}=await sql('SELECT p.uid,p.alias,p.attempts,p.correct,p.explored,p.updated legacy_updated,s.visible,s.progress_visible,s.achievements_visible,s.presentation,s.metrics,s.updated social_updated,aw.badge fischer_award,win.badge duel_wins_award FROM friendships f JOIN profiles p ON p.uid=CASE WHEN f.a=? THEN f.b ELSE f.a END LEFT JOIN social_profiles s ON s.uid=p.uid LEFT JOIN duel_badge_awards aw ON aw.uid=p.uid AND aw.badge=? LEFT JOIN duel_badge_awards win ON win.uid=p.uid AND win.badge=? WHERE f.a=? OR f.b=? ORDER BY p.alias',uid,FISCHER_BADGE.id,DUEL_WINS_BADGE.id,uid,uid).all();
 return json({me,friends:results.map(row=>friendView(row))});
 }
 if(req.method!=='POST'||req.headers.get('Origin')!==url.origin||!req.headers.get('Content-Type')?.startsWith('application/json'))return json({},403);
 const b=await req.json().catch(()=>({}));
 if(b.action==='setup'){
 const alias=privateProfile({name:b.alias}).name;
 if(!alias||Array.from(alias).length>40)return json({error:'Escribe un alias de hasta 40 caracteres.'},400);
 await sql('INSERT INTO profiles(uid,alias) VALUES(?,?) ON CONFLICT(uid) DO UPDATE SET alias=excluded.alias',uid,alias).run();
 }else if(b.action==='share'){
 const {alias,attempts,correct,explored}=b;
 if(typeof alias!=='string'||!alias.trim()||alias.length>40||![attempts,correct,explored].every(n=>Number.isSafeInteger(n)&&n>=0)||correct>attempts||explored>attempts)return json({error:'Revisa el alias y el resumen.'},400);
 await sql('INSERT INTO profiles(uid,alias,attempts,correct,explored,updated) VALUES(?,?,?,?,?,?) ON CONFLICT(uid) DO UPDATE SET alias=excluded.alias,attempts=excluded.attempts,correct=excluded.correct,explored=excluded.explored,updated=excluded.updated',uid,alias.trim(),attempts,correct,explored,new Date().toISOString()).run();
 }else if(b.action==='invite'){
 const result=await sql('UPDATE profiles SET invite=? WHERE uid=?',crypto.randomUUID(),uid).run();
 if(!result.meta.changes)return json({error:'Elige un alias para empezar.'},400);
 }else if(b.action==='join'){
 if(typeof b.code!=='string')return json({},400);
 const pair=sql('INSERT OR IGNORE INTO friendships(a,b) SELECT min(uid,?),max(uid,?) FROM profiles WHERE invite=? AND uid<>? AND EXISTS(SELECT 1 FROM profiles WHERE uid=?)',uid,uid,b.code,uid,uid);
 const [result]=await db.batch([pair,sql('UPDATE profiles SET invite=NULL WHERE invite=? AND uid<>? AND EXISTS(SELECT 1 FROM profiles WHERE uid=?)',b.code,uid,uid)]);
 if(!result.meta.changes)return json({error:'Código usado, propio o inválido, o amistad existente.'},400);
 }else if(b.action==='remove'&&typeof b.friend==='string'){
 const [a,c]=[uid,b.friend].sort();await sql('DELETE FROM friendships WHERE a=? AND b=?',a,c).run();
 }else return json({},400);
 return json({ok:true});
}};
