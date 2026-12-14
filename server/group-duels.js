import {duelNovelty,noveltyFilter,noFreshDuel,noDuelHistory} from './duel-novelty.js';
import {completedOnly,decodeHistoryCursor,groupListQuery,groupTerminal,projectHistory} from './duel-history.js';
import {advanceGardenStreak,gardenDuelReward,gardenGoldVersion,gardenRewardPageSize,gardenRewardReceipt,hasGardenStreakRewards} from './garden-reward-rules.js';
import {duelCatalog,questionIndices,questions} from './duel-bank.js';
import {duelReviewNotes,loadDuelLibrary} from './duel-library.js';
import {progressiveEntries} from './duel-difficulty.js';

const lobbyTime=60*60*1000, countdown=5000, history=7*86400000;
const maxPlayers=8, minPlayers=3;
const initialized=new WeakMap();
const json=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'private, no-store'}});
const fail=(error,status=400)=>json({error},status);
const absent=()=>fail('Sala no disponible.',404);
const validId=id=>typeof id==='string'&&/^[0-9a-f-]{36}$/i.test(id);
const participant=(row,uid)=>row.players.find(p=>p.uid===uid);
const roster=row=>row.players.filter(p=>p.status==='ready');
const done=(p,row)=>p.errors>=row.lives||p.answers.length>=row.deck.length;
const state=(row,now)=>{
 if(row.cancelled)return 'cancelled';
 if(row.starts===null)return now>=row.created+lobbyTime?'expired':'lobby';
 if(now<row.starts)return 'countdown';
 if(now>=row.ends||roster(row).every(p=>done(p,row)))return 'finished';
 return 'playing';
};
function shuffled(array){
 const a=[...array],u=new Uint32Array(1);
 for(let i=a.length-1;i>0;i--){
  const limit=2**32-(2**32%(i+1));
  do{crypto.getRandomValues(u);}while(u[0]>=limit);
  const j=u[0]%(i+1);[a[i],a[j]]=[a[j],a[i]];
 }
 return a;
}
const parse=r=>r?{...r,players:JSON.parse(r.players),deck:JSON.parse(r.deck)}:null;
const bankLabels={original:'Preguntas para duelos',enam:'ENAM · Tomos y exámenes'};
const summary=(row,uid,now)=>({
 id:row.id,host:participant(row,row.host).alias,state:state(row,now),
 role:row.host===uid?'host':'guest',status:participant(row,uid).status,
 topic:row.topic_label,bank:row.bank,duration:row.duration,lives:row.lives,
});
const order=(a,b)=>Number(a.eliminated)-Number(b.eliminated)||b.points-a.points;
function details(row,uid,now,lookup){
 const out=summary(row,uid,now),me=participant(row,uid);
 const showLobby=row.starts===null;
 const players=showLobby?row.players:roster(row);
 Object.assign(out,{serverNow:now,starts:row.starts,ends:row.ends,version:row.version,totalQuestions:row.deck.length,
  self:{correct:me.correct,errors:me.errors,answered:me.answers.length,eliminated:me.errors>=row.lives},
  players:players.map(({uid:id,alias,status})=>({uid:id,alias,status})),
 });
 if(out.state==='playing'&&me.status==='ready'&&!done(me,row)){
  const token=me.answers.length,q=row.deck[token],source=lookup(q.id);
  if(!source)throw Error('No hay pregunta.');
  out.question={token,...(source.id?{questionId:source.id}:{}),prompt:source.prompt,options:q.opts.map(o=>source.options[o]),level:q.level};
 }
 if(out.state==='finished'&&me.status==='ready'){
  const {coins,bonus,scoreBonus}=groupGardenCoins(row,uid,now);
  out.gardenCoins=coins;
  if(bonus)out.gardenCoinBonus=bonus;
  if(scoreBonus)out.gardenCoinScoreBonus=scoreBonus;
  out.ranking=players.map(p=>({uid:p.uid,alias:p.alias,correct:p.correct,errors:p.errors,points:p.correct*100,eliminated:p.errors>=row.lives})).sort(order);
  for(const [i,p] of out.ranking.entries())p.rank=i&&order(out.ranking[i-1],p)===0?out.ranking[i-1].rank:i+1;
  const used=Math.max(0,...players.map(p=>p.answers.length));
  const questionAt=({id,opts},index)=>{
   const q=lookup(id);
   if(!q)throw Error('No hay pregunta.');
   return {index,...(q.id?{questionId:q.id}:{}),...(q.specialty?{specialty:q.specialty}:{}),prompt:q.prompt,options:opts.map(o=>q.options[o]),answer:opts.indexOf(q.answer),explanation:q.explanation,
    source:q.source||null,optionNotes:duelReviewNotes(q,opts),examReference:q.examReference||null,...(q.examUrl?{examUrl:q.examUrl}:{})};
  };
  out.review=row.deck.slice(0,used).map((item,index)=>({...questionAt(item,index),picks:players.map(p=>p.answers[index]??null)}));
  const placement=out.ranking.find(p=>p.uid===uid);
  if(placement&&(placement.rank>1||placement.eliminated)){
   out.practice=row.deck.slice(me.answers.length).map((item,i)=>questionAt(item,me.answers.length+i));
  }
 }
 return out;
}

function groupGardenCoins(row,uid,now){
 const me=participant(row,uid),players=roster(row);
 if(me?.status!=='ready'||state(row,now)!=='finished')return {coins:0,bonus:0};
 const ranked=players.map(p=>({uid:p.uid,points:p.correct*100,eliminated:p.errors>=row.lives})).sort(order);
 const soleWinner=ranked[0]?.uid===uid&&!ranked[0].eliminated&&ranked.length>1&&order(ranked[0],ranked[1])!==0;
 return gardenDuelReward(me.correct,players.filter(p=>p.answers.length>0).length,soleWinner,me.gardenGold?.v,me.gardenGold?.bonus,me.correct*100);
}

export async function readGardenGroupPage(env,uid,now,cursor){
 const sql=(q,...args)=>env.DB.prepare(q).bind(...args);
 if(!await sql("SELECT 1 AS existing FROM sqlite_master WHERE type='table' AND name='group_duels'").first())return {rows:[],rewards:[]};
 const seek=cursor?' AND (created<? OR (created=? AND id<?))':'';
 const args=cursor?[cursor.at,cursor.at,cursor.id]:[];
 const {results:rows}=await sql(`SELECT * FROM group_duels WHERE cancelled=0 AND starts<=? AND EXISTS(
  SELECT 1 FROM json_each(group_duels.players) p WHERE json_extract(p.value,'$.uid')=? AND json_extract(p.value,'$.status')='ready' AND json_extract(p.value,'$.correct')>0
 )`+seek+' ORDER BY created DESC,id DESC LIMIT ?',now,uid,...args,gardenRewardPageSize).all();
 const rewards=[];let partial=false;
 for(const r of rows)try{
  const row=parse(r),receipt=gardenRewardReceipt('group',row,groupGardenCoins(row,uid,now).coins,participant(row,uid)?.gardenGold?.v);
  if(receipt)rewards.push(receipt);
 }catch{partial=true;}
 return {rows,rewards,partial};
}

export async function groupDuelRequest(req,env,uid,fixedNow,{loadLibrary=loadDuelLibrary}={}){
 const clock=()=>fixedNow??Date.now(), url=new URL(req.url),sql=(q,...args)=>env.DB.prepare(q).bind(...args);
 if(!['GET','POST'].includes(req.method))return fail('Solicitud no permitida.',405);
 let b;
 if(req.method==='POST'){
  if(req.headers.get('Origin')!==url.origin||!req.headers.get('Content-Type')?.startsWith('application/json'))return fail('Solicitud no permitida.',403);
  const body=await req.text();if(body.length>2200)return fail('Solicitud demasiado larga.',413);
  try{b=JSON.parse(body);}catch{return fail('Solicitud inválida.');}
  if(!b||typeof b!=='object'||Array.isArray(b))return fail('Solicitud inválida.');
 }
 if(url.searchParams.get('catalog')==='1'&&req.method==='GET'){
  const banks=[{id:'original',label:bankLabels.original,topics:duelCatalog.filter(t=>t.count>=3)}];
  try{
   const lib=await loadLibrary(env,'enam');
   const topics=lib.topics.filter(t=>t.count>=3);
   if(topics.length)banks.push({id:'enam',label:bankLabels.enam,topics});
  }catch{}
  return json({banks});
 }
 if(req.method==='GET'&&!url.searchParams.has('id')&&url.searchParams.has('scope')){
  const scope=url.searchParams.get('scope'),cursor=decodeHistoryCursor(url.searchParams.get('cursor')),now=clock();
  if(!['active','history','invites'].includes(scope)||cursor===false||cursor&&scope!=='history')return fail('Vista de salas inválida.');
  let results;
  try{({results}=await sql(...groupListQuery(scope,uid,now,lobbyTime,cursor)).all());}
  catch(e){if(/no such table: group_duels/.test(String(e)))return fail('El historial grupal no está disponible todavía.',503);throw e;}
  if(scope==='invites')return json({rooms:results.map(r=>({id:r.id,host:r.host_alias||'Anfitrión',state:'lobby',role:'guest',status:'invited',
   topic:r.topic_label,bank:r.bank,duration:r.duration,lives:r.lives}))});
  const project=r=>{
   if(scope==='history'&&!r.visible)return null;
   try{return summary({...r,players:JSON.parse(r.players),deck:{length:r.deck_count}},uid,now);}catch{return null;}
  };
  if(scope==='active')return json({rooms:results.map(project).filter(r=>r&&!groupTerminal.has(r.state))});
  const {items,nextCursor}=await projectHistory(results,project,completedOnly);
  return json({rooms:items,nextCursor});
 }
 // Legacy installations initialized these lazily; never reissue DDL for every poll in a warm isolate.
 if(!initialized.has(env.DB)){
  const ready=(async()=>{
   await sql(`CREATE TABLE IF NOT EXISTS group_duels (
  id TEXT PRIMARY KEY, host TEXT NOT NULL, created INTEGER NOT NULL, duration INTEGER NOT NULL,
  lives INTEGER NOT NULL, bank TEXT NOT NULL, topic_label TEXT NOT NULL, players TEXT NOT NULL,
  deck TEXT NOT NULL, starts INTEGER, ends INTEGER, cancelled INTEGER NOT NULL DEFAULT 0, version INTEGER NOT NULL DEFAULT 0
 )`).run();
 await sql('CREATE INDEX IF NOT EXISTS group_duels_created ON group_duels(created)').run();
  })().catch(e=>{initialized.delete(env.DB);throw e;});
  initialized.set(env.DB,ready);
 }
 await initialized.get(env.DB);
 const find=async id=>parse(await sql('SELECT * FROM group_duels WHERE id=?',id).first());
 const friendsOf=async id=>{
  const {results}=await sql('SELECT CASE WHEN a=? THEN b ELSE a END uid FROM friendships WHERE a=? OR b=?',id,id,id).all();
  return new Set(results.map(x=>x.uid));
 };
 async function lookupFor(row){
  if(row.bank!=='enam')return id=>questions[id];
  const lib=await loadLibrary(env,'enam');
  return id=>lib.byId.get(id);
 }
 const detail=async(row,now)=>details(row,uid,now,state(row,now)==='playing'||state(row,now)==='finished'?await lookupFor(row):null);
 async function freshDeck(ids,bank,library,topic,duration,lives,now,current){
  const lookup=i=>library?library.byId.get(i):questions[i];
  const pool=library?library.idsFor(topic):questionIndices(topic);
  const filter=await duelNovelty(env,ids,now,loadLibrary,bank,library);
  if(current&&noveltyFilter(current.map(q=>q.id),lookup,filter).length===current.length)return current;
  const eligible=noveltyFilter(shuffled(pool),lookup,filter);
  if(eligible.length<lives)return null;
  return progressiveEntries(eligible,lookup,{limit:Math.min(40,Math.max(9,Math.ceil(duration/15))),shuffle:shuffled})
   .map(({i,level})=>({id:i,level,opts:shuffled(lookup(i).options.map((_,idx)=>idx)),topicId:topic}));
 }
 const unavailable=()=>fail('El banco de la sala no está disponible por ahora.',503);
 if(req.method==='GET'){
  const id=url.searchParams.get('id'),now=clock();
  if(id!==null){
   if(!validId(id))return absent();
   const row=await find(id),me=row&&participant(row,uid);
   if(!me||row.starts!==null&&me.status!=='ready')return absent();
   if(row.host!==uid&&!await sql('SELECT 1 FROM friendships WHERE a=? AND b=?',...[uid,row.host].sort()).first())return absent();
   try{return json(await detail(row,now));}catch{return unavailable();}
  }
  const friendships=await friendsOf(uid);
  const {results}=await sql(`SELECT * FROM group_duels WHERE created>? AND EXISTS(
   SELECT 1 FROM json_each(group_duels.players) p WHERE json_extract(p.value,'$.uid')=?
  ) ORDER BY created DESC LIMIT 35`,now-history,uid).all();
  return json({rooms:results.map(parse).filter(row=>(row.host===uid||friendships.has(row.host))
    &&(row.starts===null||participant(row,uid).status==='ready')).map(row=>summary(row,uid,now))});
 }
 if(b.action==='create'){
  const {friends,duration,lives,topic='mixto',bank='original'}=b;
  if(!Array.isArray(friends)||friends.length<minPlayers-1||friends.length>=maxPlayers
    ||friends.some(id=>typeof id!=='string'||!id||id.length>150||uid===id)||new Set(friends).size!==friends.length)
   return fail('Elige de 2 a 7 amigos distintos.');
  if(!Number.isInteger(duration)||duration<60||duration>600||duration%60!==0||![3,5].includes(lives))
   return fail('Elige de 1 a 10 minutos y 3 o 5 vidas.');
  if(!Object.hasOwn(bankLabels,bank))return fail('Elige un banco disponible.',403);
  const ids=[uid,...friends];
  const inList=ids.map(()=>'?').join(',');
  const {results:profiles}=await sql('SELECT uid,alias FROM profiles WHERE uid IN ('+inList+')',...ids).all();
  const names=new Map(profiles.map(p=>[p.uid,p.alias]));
  if(ids.some(id=>!names.has(id)))return fail('Los participantes deben tener un perfil.',409);
  const active=await friendsOf(uid);
  if(friends.some(id=>!active.has(id)))return fail('Solo puedes invitar a amigos con la amistad aceptada.',409);
  let library;
  if(bank==='enam')try{library=await loadLibrary(env,bank);}catch{return unavailable();}
  const topicName=(library?.topics||duelCatalog).find(t=>t.id===topic&&t.count>=3);
  if(!topicName)return fail('Elige un tema disponible para la sala.');
  const now=clock();
  let deck;
  try{deck=await freshDeck(ids,bank,library,topic,duration,lives,now);}catch{return fail(noDuelHistory,503);}
  if(!deck)return fail(noFreshDuel,409);
  const id=crypto.randomUUID();
  const players=ids.map(id=>({uid:id,alias:names.get(id),status:id===uid?'ready':'invited',answers:[],correct:0,errors:0,gardenGold:{v:gardenGoldVersion,streak:0,bonus:0}}));
  const checks=friends.map(()=>'(a=? AND b=?)').join(' OR ');
  const row=await sql(`INSERT INTO group_duels(id,host,created,duration,lives,bank,topic_label,players,deck)
   SELECT ?,?,?,?,?,?,?,?,? WHERE (SELECT count(*) FROM friendships WHERE ${checks})=?
   AND (SELECT count(*) FROM group_duels WHERE host=? AND created>? AND cancelled=0 AND coalesce(ends,created+?)>?)<3`,
   id,uid,now,duration,lives,bank,topicName.label,JSON.stringify(players),JSON.stringify(deck),
   ...friends.flatMap(f=>[uid,f].sort()),friends.length,uid,now-lobbyTime,lobbyTime,now).run();
  if(!row.meta.changes)return fail('No se pudo abrir la sala. Revisa tus amistades y salas activas.',409);
  return json(await detail(await find(id),now),201);
 }
 if(!validId(b.id))return absent();
 for(let retry=0;retry<10;retry++){
  const row=await find(b.id),me=row&&participant(row,uid);
  if(!me||row.starts!==null&&me.status!=='ready')return absent();
  const friendship=row.host===uid?[]:[uid,row.host].sort();
  if(friendship.length&&!await sql('SELECT 1 FROM friendships WHERE a=? AND b=?',...friendship).first())return absent();
  const now=clock(),phase=state(row,now),host=row.host===uid;
  let {starts,ends,cancelled}=row;
  let readyCheck='';
  let readyArgs=[],answerLookup,refreshDeck=false;
  if(['accept','decline'].includes(b.action)){
   if(host)return fail('Solo los invitados pueden responder al reto.',403);
   if(phase!=='lobby')return fail('La sala ya no admite cambios.',409);
   me.status=b.action==='accept'?'ready':'declined';
  }else if(['start','cancel'].includes(b.action)){
   if(!host)return fail('Solo el anfitrión puede hacerlo.',403);
   if(phase!=='lobby')return fail('La sala ya no admite cambios.',409);
   if(b.action==='cancel')cancelled=1;
   else{
    const accepted=await friendsOf(uid);
    for(const p of row.players)if(p.uid!==uid&&p.status==='ready'&&!accepted.has(p.uid))p.status='declined';
    const selected=roster(row).filter(p=>p.uid!==uid);
    if(selected.length<minPlayers-1)return fail('Necesitas que al menos 2 amigos estén listos.',409);
    readyCheck=' AND (SELECT count(*) FROM friendships WHERE '+selected.map(()=>'(a=? AND b=?)').join(' OR ')+')=?';
    readyArgs=[...selected.flatMap(p=>[uid,p.uid].sort()),selected.length];
    const topic=row.deck[0]?.topicId;
    if(topic){
     try{
      const library=row.bank==='enam'?await loadLibrary(env,'enam'):null;
      const next=await freshDeck([uid,...selected.map(p=>p.uid)],row.bank,library,topic,row.duration,row.lives,now,row.deck);
      if(!next)return fail(noFreshDuel,409);
      refreshDeck=row.deck!==next;row.deck=next;
     }catch{return fail(noDuelHistory,503);}
    }
    starts=now+countdown;ends=starts+row.duration*1000;
   }
  }else if(b.action==='answer'){
   if(phase!=='playing'||me.status!=='ready'||done(me,row)||b.token!==me.answers.length||!Number.isInteger(b.choice))
    return fail('Esta pregunta ya no se puede responder.',409);
   const entry=row.deck[b.token];
   if(b.choice<0||b.choice>=entry.opts.length)return fail('Elige una alternativa válida.');
   let source;try{answerLookup=await lookupFor(row);source=answerLookup(entry.id);}catch{return unavailable();}
   if(!source)return unavailable();
   if(clock()>=row.ends)return fail('Se acabó el tiempo.',409);
   me.answers.push(b.choice);
   const right=entry.opts[b.choice]===source.answer;
   if(right)me.correct++;
   else me.errors++;
   if(hasGardenStreakRewards(me.gardenGold?.v))Object.assign(me.gardenGold,advanceGardenStreak(me.gardenGold.streak,me.gardenGold.bonus,right));
  }else return fail('Acción no disponible.');
  const memberCheck=friendship.length?' AND EXISTS(SELECT 1 FROM friendships WHERE a=? AND b=?)':'';
  const statement='UPDATE group_duels SET players=?,starts=?,ends=?,cancelled=?'+(refreshDeck?',deck=?':'')+',version=version+1 WHERE id=? AND version=?'+memberCheck+readyCheck;
  const values=[JSON.stringify(row.players),starts,ends,cancelled,...(refreshDeck?[JSON.stringify(row.deck)]:[]),row.id,row.version,...friendship,...readyArgs];
  if(answerLookup){
   const answered=parse(await sql(statement+' RETURNING *',...values).first());
   if(!answered)continue;
   try{return json(details(answered,uid,clock(),answerLookup));}catch{return unavailable();}
  }
  const updated=await sql(statement,...values).run();
  if(updated.meta.changes){
   try{return json(await detail(await find(row.id),clock()));}catch{return unavailable();}
  }
 }
 return fail('Hubo cambios al mismo tiempo. Intenta otra vez.',409);
}
