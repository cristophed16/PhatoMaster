import {validNameplate} from './nameplate-catalog.js';
import {DUEL_WINS_BADGE,FISCHER_BADGE,achievementsFor,eligibleRewards,privateProfile,preserveSocialMilestones,rewardFor,validSocialMetrics} from './social-profile-shape.js';
const json=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'private, no-store'}});
const today=()=>Math.floor((Date.now()-5*3600000)/86400000);
const parse=s=>{try{return JSON.parse(s);}catch{return null;}};
export function friendView(row,{day=today()}={}){
 const publicInfo=parse(row.presentation),nameplateBadge=validNameplate(publicInfo?.nameplateBadge);
 const base={uid:row.uid,alias:row.alias,...(nameplateBadge?{nameplateBadge}:{}),attempts:null,correct:null,explored:null,updated:null,social:null,progress:null,achievements:null};
 if(row.visible==null||publicInfo?.nameplateOnly===true){
  // Preserve summaries users explicitly shared before profiles were introduced.
  if(!row.legacy_updated)return base;
  return {...base,attempts:row.attempts,correct:row.correct,explored:row.explored,updated:row.legacy_updated,progress:{attempts:row.attempts,correct:row.correct,explored:row.explored,streak:null}};
 }
 if(!row.visible)return base;
 const p=privateProfile(parse(row.presentation)),m=validSocialMetrics(parse(row.metrics));
 const earned=row.achievements_visible?[...achievementsFor(m).filter(a=>a.unlocked),...(row.fischer_award?[FISCHER_BADGE]:[]),...(row.duel_wins_award?[DUEL_WINS_BADGE]:[])].map(({id,label,tier,level,series,seriesLabel})=>({id,label,tier,level,series,seriesLabel})):null;
 const {name,avatar,color,banner,bio,focus,featured}=p;
 const {library:unused,...rewards}=eligibleRewards(p.rewards,(earned||[]).map(a=>a.id));
 const progress=row.progress_visible&&m?{attempts:m.attempts,correct:m.correct,explored:m.explored,streak:m.asOf>=day?m.streak:null}:null;
 return {...base,social:{name,avatar,color,banner,bio,focus,...(Object.keys(rewards).length?{rewards}:{}),featured:featured.filter(id=>earned?.some(a=>a.id===id))},achievements:earned,progress,...(progress&&{attempts:progress.attempts,correct:progress.correct,explored:progress.explored,updated:row.social_updated})};
}
const flags=row=>({showProfile:row?.visible===1,showProgress:row?.progress_visible===1,showAchievements:row?.achievements_visible===1});
export async function socialProfileAPI(req,db,uid,checkDuelAward,checkWinsAward){
 const sql=(statement,...args)=>db.prepare(statement).bind(...args);
 const find=()=>sql('SELECT version,visible,progress_visible,achievements_visible,presentation,metrics FROM social_profiles WHERE uid=?',uid).first();
 const read=async()=>{
  const row=await find();const legacy=row&&parse(row.presentation)?.nameplateOnly!==true?null:await sql('SELECT updated FROM profiles WHERE uid=?',uid).first();
  return {version:row?.version??null,...flags(row),legacy:Boolean(legacy?.updated)};
 };
 if(req.method==='GET'){
  const access=await read();
  if(new URL(req.url).searchParams.get('logros')==='1'){
   const [fischer,wins]=await Promise.allSettled([checkDuelAward?.(),checkWinsAward?.()]);
   return json({...access,
    ...(fischer.value?{fischer:fischer.value.earned,fischerProgress:fischer.value.count}:{}),
    ...(wins.value?{duelWins:wins.value.earned,duelWinsProgress:wins.value.count}:{})});
  }
  return json(access);
 }
 if(req.method!=='POST'||req.headers.get('Origin')!==new URL(req.url).origin||!req.headers.get('Content-Type')?.startsWith('application/json'))return json({error:'Solicitud no autorizada.'},403);
 if(Number(req.headers.get('Content-Length'))>8192)return json({error:'El perfil excede el tamaño permitido.'},413);
 const decoder=new TextDecoder(),reader=req.body?.getReader();
 let raw='',size=0;
 if(reader){try{
  for(;;){
   const {done,value}=await reader.read();if(done)break;
   size+=value.byteLength;
   if(size>8192){await reader.cancel();return json({error:'El perfil excede el tamaño permitido.'},413);}
   raw+=decoder.decode(value,{stream:true});
  }
  raw+=decoder.decode();
 }finally{reader.releaseLock();}}
 const b=parse(raw),maybe=validSocialMetrics(b?.metrics),m=maybe?.asOf<=today()+1?maybe:null;
 if(b?.action==='progress'){
  // A study update may never publish or re-enable a profile. Its guard is enforced at the write.
  if(!m)return json({error:'Resumen no válido.'},400);
  const row=await find();
  if(!row?.visible||(!row.progress_visible&&!row.achievements_visible))return json({ok:true,shared:false});
  const before=validSocialMetrics(parse(row.metrics)),next=JSON.stringify(preserveSocialMilestones(before,m));
  if((before&&m.attempts<before.attempts)||next===row.metrics)return json({ok:true,shared:true});
  const result=await sql('UPDATE social_profiles SET metrics=?,updated=? WHERE uid=? AND version=? AND metrics IS ? AND visible=1 AND (progress_visible=1 OR achievements_visible=1)',next,new Date().toISOString(),uid,row.version,row.metrics).run();
  return json({ok:true,shared:!!result.meta.changes,retry:!result.meta.changes});
 }
 if(b?.action==='nameplate'){
  if(!(b.id===null||validNameplate(b.id))||!(b.version===null||typeof b.version==='string'))return json({error:'Insignia no válida.'},400);
  const row=await find();
  if((row?.version??null)!==b.version)return json({error:'El perfil cambió. Vuelve a intentarlo.'},409);
  if(!row&&b.id===null)return json(await read());
  const current=parse(row?.presentation)||{nameplateOnly:true};
  if(b.id)current.nameplateBadge=b.id;else delete current.nameplateBadge;
  const version=crypto.randomUUID(),updated=new Date().toISOString();
  const result=await sql('INSERT INTO social_profiles(uid,version,visible,progress_visible,achievements_visible,presentation,metrics,updated) VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(uid) DO UPDATE SET version=excluded.version,presentation=excluded.presentation,updated=excluded.updated WHERE social_profiles.version=?',
   uid,version,0,0,0,JSON.stringify(current),null,updated,b.version).run();
  if(!result.meta.changes)return json({error:'El perfil cambió. Vuelve a intentarlo.'},409);
  return json(await read());
 }
 if(b?.action!=='profile'||!b.profile||!(b.version===null||typeof b.version==='string'))return json({error:'Perfil no válido.'},400);
 const p=privateProfile(b.profile),row=await find();
 if((row?.version??null)!==b.version)return json({error:'El perfil cambió en otro dispositivo. Abre Mi perfil de nuevo y revisa tus cambios.'},409);
 const visible=Number(p.showProfile),progress=Number(p.showProfile&&p.showProgress),achievements=Number(p.showProfile&&p.showAchievements);
 if((progress||achievements)&&!m)return json({error:'No se pudo verificar el resumen de estudio.'},400);

 const before=validSocialMetrics(parse(row?.metrics));
 const chosen=preserveSocialMilestones(before,m);
 const owned=achievements&&p.rewards?achievementsFor(chosen).filter(a=>a.unlocked).map(a=>a.id):[];
 if(achievements){
  for(const badge of [FISCHER_BADGE,DUEL_WINS_BADGE]){
   if((p.featured.includes(badge.id)||Object.entries(p.rewards||{}).some(([kind,id])=>rewardFor(kind,id)?.badge===badge.id))&&
    await sql('SELECT 1 AS earned FROM duel_badge_awards WHERE uid=? AND badge=?',uid,badge.id).first())owned.push(badge.id);
  }
 }
 const {library:unused,...rewards}=eligibleRewards(p.rewards,owned);
 const nameplateBadge=validNameplate(parse(row?.presentation)?.nameplateBadge);
 const stored=visible?{name:p.name,avatar:p.avatar,color:p.color,banner:p.banner,bio:p.bio,focus:p.focus,featured:achievements?p.featured:[],...(Object.keys(rewards).length?{rewards}:{})}:{};
 if(nameplateBadge)stored.nameplateBadge=nameplateBadge;
 const metrics=(progress||achievements)&&chosen?JSON.stringify(chosen):null;
 if(visible)await sql('INSERT OR IGNORE INTO profiles(uid,alias) VALUES(?,?)',uid,'Estudiante').run();
 const version=crypto.randomUUID();
 const result=await sql('INSERT INTO social_profiles(uid,version,visible,progress_visible,achievements_visible,presentation,metrics,updated) VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(uid) DO UPDATE SET version=excluded.version,visible=excluded.visible,progress_visible=excluded.progress_visible,achievements_visible=excluded.achievements_visible,presentation=excluded.presentation,metrics=excluded.metrics,updated=excluded.updated WHERE social_profiles.version=?',
  uid,version,visible,progress,achievements,JSON.stringify(stored),metrics,new Date().toISOString(),b.version).run();
 if(!result.meta.changes)return json({error:'El perfil cambió en otro dispositivo. Vuelve a intentarlo.'},409);
 return json({version,showProfile:!!visible,showProgress:!!progress,showAchievements:!!achievements,legacy:false});
}
