import {validNameplate} from './nameplate-catalog.js';
import {duelNovelty,noveltyFilter,noFreshDuel,noDuelHistory} from './duel-novelty.js';
import {completedOnly,decodeHistoryCursor,projectHistory,soloListQuery,soloTerminal} from './duel-history.js';
import {advanceGardenStreak,gardenDuelReward,gardenGoldVersion,gardenRewardPageSize,gardenRewardReceipt} from './garden-reward-rules.js';
import {DUEL_WINS_BADGE,FISCHER_BADGE,FISCHER_POINTS_THRESHOLD} from './social-profile-shape.js';
import {bossCases,bossTopics,caseStages,relatedRecovery} from './duel-cases.js';
import {progressiveEntries} from './duel-difficulty.js';
import {duelReviewNotes,loadDuelLibrary} from './duel-library.js';
import {kinds,skipDistance,wildcardEvents,playOrder,activeWildcard,rescueSlots,wildcardStock,clinicalCue,discardedOptions} from './duel-wildcards.js';
import {questions, deckVersion, duelCatalog, questionIndices} from './duel-bank.js';

const bankNames={original:'Preguntas para duelos',enam:'ENAM · Tomos y exámenes',crimed:'Biblioteca · CRIMED'};
const libraryBanks=new Set(['enam','crimed']);
const maxLibrary=40, wildcardStreak=3;
const durations=Array.from({length:10},(_,i)=>(i+1)*60), defaultLives=3, wait=60*60*1000, countdown=5000;
const matchLives=deck=>deck.mode!=='boss'&&deck.v!==3&&deck.lives===5?5:defaultLives;
const correspondence='correspondence', turnSeconds=600, turnWindow=48*60*60*1000;
const turnStart=(deck,side)=>Number.isFinite(deck[side+'TurnStart'])?deck[side+'TurnStart']:null;
const turnEnd=(deck,side)=>turnStart(deck,side)===null?null:turnStart(deck,side)+turnSeconds*1000;
const json=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'private, no-store'}});
const fail=(error,status=400)=>json({error},status);
const parse=(row)=>({deck:JSON.parse(row.round),host:JSON.parse(row.host_answers),guest:JSON.parse(row.guest_answers)});
const rand=n=>{const u=new Uint32Array(1),max=2**32-(2**32%n);do{crypto.getRandomValues(u)}while(u[0]>=max);return u[0]%n};
function shuffled(arr){arr=[...arr];for(let i=arr.length-1;i>0;i--){const j=rand(i+1);[arr[i],arr[j]]=[arr[j],arr[i]]}return arr;}
function newDeck(topic,previousFirst,compare,bank,library,duration,mode,wildcards,eligibility,lives){
 if(mode==='boss'){
  const cases=bossCases.filter(c=>(topic==='mixto'||c.topic===topic)&&!eligibility.seenCases.has(c.id)&&!c.steps.some(q=>!noveltyFilter([0],()=>q,eligibility).length));
  const c=shuffled(cases)[0];
  if(!c)return null;
  return {v:3,mode,topic,novelty:true,bank:'original',topicLabel:c.label,caseId:c.id,compare,
   entries:c.steps.map((q,i)=>({i,opts:shuffled(q.options.map((_,o)=>o))}))};
 }
 const ids=library?library.idsFor(topic):questionIndices(topic);
 const lookup=i=>library?library.byId.get(i):questions[i];
 const limit=Math.min(maxLibrary,Math.max(9,Math.ceil(duration/15)));
 const fresh=noveltyFilter(shuffled(ids),lookup,eligibility);
 if(fresh.length<lives)return null;
 const order=progressiveEntries(fresh,lookup,{limit,previousFirst,shuffle:shuffled});
 return {v:library?2:deckVersion,topic,bank,novelty:true,topicLabel:library?.topics.find(t=>t.id===topic)?.label,compare,progressive:true,...(wildcards?{wildcardRules:2}:{}),
  entries:order.map(({i,level})=>({i,level,opts:shuffled(lookup(i).options.map((_,o)=>o))}))};
}
const questionFor=(entry,library)=>library?library.byId.get(entry.i):questions[entry.i];
const gotRight=(entries,i,option,library)=>{const e=entries[i];return e.opts[option]===questionFor(e,library).answer;};
const pointsPerCorrect=100;
const correctPoints=(assisted,index)=>assisted.has(index)?50:pointsPerCorrect;
function score(entries,answers,library,order,assisted,maxErrors,rescues){
 let correct=0,streak=0,bonus=0,unlocked=false,points=0,rescued=0;
 answers.forEach((x,i)=>{
  const right=gotRight(entries,order[i],x,library);
  if(!right&&rescues.has(i)){rescued++;return;}
  ({streak,bonus}=advanceGardenStreak(streak,bonus,right));
  if(right){correct++;if(assisted)points+=correctPoints(assisted,order[i]);if(streak>=wildcardStreak)unlocked=true;}
 });
 const errors=answers.length-correct,livesLost=errors-rescued;return [{correct,errors,...(rescued?{livesLost}:{}),streak,eliminated:livesLost>=maxErrors,exhausted:answers.length===entries.length,...(assisted?{points}:{})},unlocked,bonus];
}
// Row versions give a stable timeline even when both players answer concurrently.
function matchReplay(row,entries,answers,winner,library,orders,wildcards,assists,maxErrors,rescues){
 const log=[];
 for(const side of ['host','guest']){
  const steps=JSON.parse(row[side+'_moves']||'[]');
  if(steps.length!==answers[side].length)return null;
  steps.forEach((order,slot)=>{
   const index=orders[side][slot];
   const correct=gotRight(entries,index,answers[side][slot],library);
   log.push({order,index,side,correct,rescued:!correct&&rescues[side].has(slot),value:assists?correctPoints(assists[side],index):1});
  });
  for(const w of wildcards[side])log.push({order:w.order,index:w.token,side,kind:'wildcard',wildcard:w.kind});
 }
 const totals={host:0,guest:0},errors={host:0,guest:0},moments=[];
 let lastLoss,leadMove,tieMove,leader;
 for(const {side,index,correct,rescued,kind,wildcard,value} of log.sort((a,b)=>a.order-b.order)){
  function record(kind){const m={index,side,kind,host:totals.host,guest:totals.guest};moments.push(m);return m;}
  if(kind==='wildcard'){record(kind).wildcard=wildcard;continue;}
  if(!correct){if(!rescued&&++errors[side]===maxErrors)lastLoss=record('last-life');continue;}
  totals[side]+=value;
  if(totals.host===totals.guest){tieMove=record('tie');leader=null;continue;}
  if(totals[side]>totals[side==='host'?'guest':'host']){
   if(leader!==side||totals.host+totals.guest===value){const m=record('lead');if(side===winner)leadMove=m;}
   leader=side;
  }
 }
 const move=lastLoss||(winner==='tie'?tieMove:leadMove);
 return {timeline:moments,highlight:move?{index:move.index,side:move.side,kind:move.kind,prompt:questionFor(entries[move.index],library).prompt}:null};
}

function missedItems(entries,answerList,library,order,canRetry){
 return answerList.flatMap((selected,slot)=>{
  const index=order[slot];
  if(gotRight(entries,index,selected,library))return [];
  const e=entries[index],q=questionFor(e,library);
  return [{index,prompt:q.prompt,selected,options:e.opts.map(o=>q.options[o]),canRetry:canRetry(index)}];
 });
}
function recoverySolution(row,library,index){
 const {deck}=parse(row),e=deck.entries[index];
 if(deck.v===3){
  const c=bossCases.find(c=>c.id===deck.caseId);
  library={byId:new Map(c.steps.map((q,i)=>[i,q]))};
 }
 const q=questionFor(e,library), material=q.recovery;
 const transfer=relatedRecovery(q);
 return {summary:q.explanation,source:q.source,examReference:q.examReference,book:material?.book,
  notes:duelReviewNotes(q,e.opts),
  pearl:material?.pearl, ...transfer};
}

// In correspondence, the match deadline belongs to the invitation and each player has
// an independent server clock. Neither player's result is exposed until both finish.
function correspondencePhase(row,deck,now,players,role){
 if(row.cancelled)return 'cancelled';
 const deadline=row.created+turnWindow;
 if(row.starts==null&&!deck.postalAutoStart)return now>=deadline?'expired':'pending';
 const isDone=side=>turnStart(deck,side)!==null&&(now>=turnEnd(deck,side)||players[side].eliminated||players[side].exhausted);
 const sides=['host','guest'];
 if(sides.some(side=>isDone(side)&&players[side].correct+players[side].errors===0))return 'expired';
 if(sides.every(isDone))return 'finished';
 // New invitations give the guest 48 hours to START, not to finish.
 if(deck.postalAutoStart){
  if(row.starts==null)return now>=deadline?'expired':role==='guest'?'pending':isDone(role)?'waiting':'playing';
 }else if(now>=deadline)return 'expired';
 if(turnStart(deck,role)===null)return 'ready';
 return isDone(role)?'waiting':'playing';
}
function phase(row,now,s1,s2){
 if(row.cancelled)return 'cancelled';
 if(row.starts==null)return now>=row.created+wait?'expired':'pending';
 if(now<row.starts)return 'countdown';
 if(now>=row.ends||[s1,s2].every(s=>s.eliminated||s.exhausted))return 'finished';
 return 'playing';
}
function matchWinner(players,newRules){
 const value=k=>newRules?players[k].points:players[k].correct;
 const alive=Object.keys(players).filter(k=>!players[k].eliminated).sort((a,b)=>value(b)-value(a));
 return !alive.length?'none':alive.length===2&&value(alive[0])===value(alive[1])?'tie':alive[0];
}
function view(row,uid,now,detail=false,library=null){
 const {deck,...answers}=parse(row),entries=deck.entries;
 if(deck.v===3){
  const c=bossCases.find(c=>c.id===deck.caseId);
  if(!c)return null;
  library={byId:new Map(c.steps.map((q,i)=>[i,q]))};
 }
 if(deck.v!==deckVersion&&deck.v!==2&&deck.v!==3)return {id:row.id,state:'expired',serverNow:now};
 if(deck.v===2&&(!library||entries.some(e=>!library.byId.has(e.i))))return null;
 const newRules=deck.wildcardRules===2, sides=['host','guest'];
 const wildcards=Object.fromEntries(sides.map(side=>{
  const raw=row[side+'_hint'];
  if(newRules)return [side,wildcardEvents(raw)];
  const hint=JSON.parse(raw||'null');
  return [side,hint&&Number.isInteger(hint.token)?[{...hint,kind:'discard',order:hint.order??0}]:[]];
 }));
 const orders=Object.fromEntries(sides.map(side=>[side,playOrder(entries.length,wildcards[side])]));
 const assists=newRules?Object.fromEntries(sides.map(side=>[side,new Set(wildcards[side].filter(e=>e.kind!=='rescue').map(e=>e.token))])):null;
 const rescues=Object.fromEntries(sides.map(side=>[side,rescueSlots(wildcards[side])]));
 const lives=matchLives(deck);
 const [s1,h1,g1]=score(entries,answers.host,library,orders.host,assists?.host,lives,rescues.host),[s2,h2,g2]=score(entries,answers.guest,library,orders.guest,assists?.guest,lives,rescues.guest);
 const role=uid===row.host?'host':'guest', other=role==='host'?'guest':'host', asyncPlay=deck.timing===correspondence;
 const players={host:{alias:row.host_alias||'Jugador 1',...s1},guest:{alias:row.guest_alias||'Jugador 2',...s2}};
 const state=asyncPlay?correspondencePhase(row,deck,now,players,role):phase(row,now,s1,s2);
 const deadline=asyncPlay?row.created+turnWindow:null;
 const out={id:row.id,state,role,lives,duration:row.duration,serverNow:now,starts:asyncPlay?turnStart(deck,role):row.starts,ends:asyncPlay?turnEnd(deck,role):row.ends,
 ...(asyncPlay?{timing:correspondence,deadline,canStart:state==='ready'&&now+turnSeconds*1000<=deadline,...(deck.postalAutoStart?{startOnAccept:state==='pending'&&role==='guest'}:{})}:{}),
 opponent:players[other].alias,self:players[role],version:row.version,
 topic:deck.topic||'basicas',bank:deck.bank||'original',bankLabel:bankNames[deck.bank||'original'],topicLabel:deck.topicLabel||((!deck.topic||deck.topic==='basicas')?'Fisiología + Epidemiología (anterior)':duelCatalog.find(t=>t.id===deck.topic)?.label),totalQuestions:entries.length,comparison:deck.compare===true,progressive:deck.progressive===true,...(newRules?{wildcardRules:true}:{}),...(deck.mode==='boss'?{mode:'boss'}:{})};
 const winner=state==='finished'?matchWinner(players,newRules):null;
 if(winner)out.result=winner==='none'||winner==='tie'?winner:winner===role?'victory':'defeat';
 if(state==='finished'){
  const {coins,bonus,scoreBonus}=gardenDuelReward(out.self.correct,Number(answers.host.length>0)+Number(answers.guest.length>0),out.result==='victory',deck.gardenGold,role==='host'?g1:g2,out.self.points??0);
  out.gardenCoins=coins;
  if(bonus)out.gardenCoinBonus=bonus;
  if(scoreBonus)out.gardenCoinScoreBonus=scoreBonus;
 }
 if(!detail)return out;
 out.opponentUid=row[other];
 if(!asyncPlay&&(state==='playing'||state==='countdown'))out.rival=players[other];
 const pendingOrderFor=side=>orders[side].slice(answers[side].length);
 const practiceFor=side=>new Map([...((deck.studyPractice?.[side]||[]).map((pick,slot)=>[pendingOrderFor(side)[slot],pick])),
  ...Object.entries(deck.studyPracticeByToken?.[side]||{}).map(([index,pick])=>[Number(index),pick])]);
 const drillFor=side=>deck.studyDrill?.[side]||{};
 const myDrill=drillFor(role),myPractice=practiceFor(role);
 const pendingOrder=pendingOrderFor(role);
 const recovering=(state==='playing'||state==='waiting')&&players[role].eliminated;
 const postgame=state==='finished'&&players[role].errors>0;
 if(recovering||postgame){
  const saved=deck.studyReview?.[role]||{};
  out.recovery=missedItems(entries,answers[role],library,orders[role],index=>state==='finished'&&!Number.isInteger(saved[index]?.right)).map(item=>{
   const state=saved[item.index];
   return {...item,...(state?.wrong?.length?{savedWrong:state.wrong}:{}),...(Number.isInteger(state?.right)?{savedRetry:{right:state.right,solution:recoverySolution(row,library,item.index)}}:{})};
  });
 }
 if(!asyncPlay&&(recovering||state==='finished'&&(out.result==='defeat'||players[role].eliminated))){
  const practiceOrder=pendingOrder.filter(i=>!Object.hasOwn(myDrill,i));
  const practiceQueue=practiceOrder.filter(i=>!myPractice.has(i));
  const index=practiceQueue[0];
  const entry=entries[index],q=entry&&questionFor(entry,library);
  if(q||myPractice.size)out.studyPractice={
   phase:'practice',completed:practiceOrder.length-practiceQueue.length,total:practiceOrder.length,
   question:q?{index,prompt:q.prompt,options:entry.opts.map(o=>q.options[o])}:null,
  };
 }
 if(state==='finished'){
  out.players=players;out.winner=winner;
  if(out.comparison&&!asyncPlay){const replay=matchReplay(row,entries,answers,winner,library,orders,wildcards,assists,lives,rescues);out.highlight=replay?.highlight??null;out.timeline=replay?.timeline??[];}
  const seenSides=out.comparison?sides:[role];
  const choices=Object.fromEntries(seenSides.map(side=>[side,new Map(answers[side].map((pick,slot)=>[orders[side][slot],pick]))]));
  const practiceChoices=Object.fromEntries(seenSides.map(side=>[side,practiceFor(side)]));
  const length=Math.max(-1,...seenSides.flatMap(side=>[...choices[side].keys(),...practiceChoices[side].keys(),...(side===role?Object.keys(drillFor(side)).map(Number):[]),...wildcards[side].map(w=>w.token)]))+1;
  if(asyncPlay&&(out.result==='defeat'||players[role].eliminated)){
   out.practice=pendingOrder.map(index=>{
    const e=entries[index],q=questionFor(e,library);
    return {index,prompt:q.prompt,options:e.opts.map(o=>q.options[o]),answer:e.opts.indexOf(q.answer),
     explanation:q.explanation,source:q.source,examReference:q.examReference,optionNotes:duelReviewNotes(q,e.opts)};
   });
  }
  out.wildcardHistory=seenSides.flatMap(side=>wildcards[side].map(({token,kind,order})=>({side,index:token,kind,order})))
   .sort((a,b)=>a.order-b.order).map(({order,...item})=>item);
  out.review=Array.from({length},(_,i)=>{
   const e=entries[i],q=questionFor(e,library);
   const item={...(q.id?{questionId:q.id}:{}),...(q.specialty?{specialty:q.specialty}:{}),prompt:q.prompt,options:e.opts.map(o=>q.options[o]),selected:choices[role].get(i)??null,answer:e.opts.indexOf(q.answer),explanation:q.explanation,source:q.source,...(q.examReference?{examReference:q.examReference}:{}),...(q.examUrl?{examUrl:q.examUrl}:{})};
   const notes=duelReviewNotes(q,e.opts);
   if(notes&&(item.selected===null||item.selected===item.answer||Number.isInteger(deck.studyReview?.[role]?.[i]?.right)))item.optionNotes=notes;
   if(practiceChoices[role].has(i))item.practiceSelected=practiceChoices[role].get(i);
   if(Object.hasOwn(myDrill,i))item.recoverySelected=myDrill[i];
   const solved=deck.studyReview?.[role]?.[i];
   if(Number.isInteger(solved?.right)){item.recoverySolved=true;item.recoverySelected=solved.right;}
   if(out.comparison){
    item.opponentSelected=choices[other].get(i)??null;
    if(practiceChoices[other].has(i))item.opponentPracticeSelected=practiceChoices[other].get(i);
   }
   if(newRules){
    item.points=item.selected===null?null:item.selected===item.answer?correctPoints(assists[role],i):0;
    if(out.comparison)item.opponentPoints=item.opponentSelected===null?null:item.opponentSelected===item.answer?correctPoints(assists[other],i):0;
   }
   return item;
  });
 }
 if(state==='playing'&&!players[role].eliminated&&!players[role].exhausted){
  const slot=answers[role].length,token=orders[role][slot],e=entries[token],q=questionFor(e,library);
  let hidden=[];
  if(newRules){
   const events=wildcards[role],active=activeWildcard(events,slot);
   const stock=wildcardStock(answers[role],events,(j,x)=>gotRight(entries,orders[role][j],x,library));
   const cue=active?.kind==='clinical'?clinicalCue(q):null;
   if(active?.kind==='discard')hidden=discardedOptions(events.at(-1));
   out.wildcards={stock,active,choices:stock&&!active?kinds.filter(kind=>
    kind==='discard'?q.options.length>=3:slot+skipDistance<entries.length):[],
    ...(active?.kind==='clinical'&&cue?{cue:cue.text,cueType:cue.kind}:{}),...(active?.kind==='skip'&&!active.remaining?{returned:true}:{})};
  }else{
   const hint=wildcards[role][0];
   hidden=hint?.token===token?discardedOptions(hint):[];
   out.hint={unlocked:deck.mode!=='boss'&&(role==='host'?h1:h2),used:Boolean(hint),hidden:hidden[0]??null};
  }
  out.question={token,...(q.id?{questionId:q.id}:{}),prompt:q.prompt,options:e.opts.map((o,i)=>hidden.includes(i)?null:q.options[o]),...(e.level?{level:e.level}:{}),...(deck.mode==='boss'?{stage:caseStages[token]}:{})};
 }
 return out;
}

export function fischerQualifies(row,uid,now,library=null){
 if((row.host!==uid&&row.guest!==uid)||row.duration!==600||row.cancelled||row.starts==null||row.starts>now)return false;
 if(parse(row).deck.timing===correspondence)return false;
 const result=view(row,uid,now,false,library);
 return result?.state==='finished'&&result.result==='victory'&&result.self.errors===0&&result.self.points>FISCHER_POINTS_THRESHOLD;
}
export async function readFischerProgress(env,uid,now=Date.now(),libraryLoader=loadDuelLibrary){
 const sql=(q,...args)=>env.DB.prepare(q).bind(...args);
 if(await sql('SELECT 1 AS earned FROM duel_badge_awards WHERE uid=? AND badge=?',uid,FISCHER_BADGE.id).first())return {earned:true,count:FISCHER_BADGE.target};
 const libraries=new Map(),limit=64;
 let cursor=null,qualifying=0,incomplete=false;
 // Skip matches where even a perfect unassisted score cannot cross the threshold.
 const minAnswers=Math.floor(FISCHER_POINTS_THRESHOLD/pointsPerCorrect)+1;
 // Use the same winner, errors and wildcard-adjusted scoring as the match screen.
 for(;;){
  const filter=cursor?' AND (created<? OR (created=? AND id<?))':'';
  const tail=cursor?[cursor.created,cursor.created,cursor.id]:[];
  const {results}=await sql('SELECT * FROM duels WHERE duration=600 AND cancelled=0 AND starts IS NOT NULL AND starts<=? AND ((host=? AND json_array_length(host_answers)>=?) OR (guest=? AND json_array_length(guest_answers)>=?))'+filter+' ORDER BY created DESC,id DESC LIMIT ?',now,uid,minAnswers,uid,minAnswers,...tail,limit).all();
  for(const row of results){
   try{
    const deck=JSON.parse(row.round);
    if(deck.wildcardRules!==2||deck.timing===correspondence)continue;
    if(libraryBanks.has(deck.bank)&&!libraries.has(deck.bank))libraries.set(deck.bank,Promise.resolve().then(()=>libraryLoader(env,deck.bank)).catch(()=>null));
    const library=await libraries.get(deck.bank);
    if(deck.v===2&&(!library||deck.entries.some(e=>!library.byId.has(e.i)))){incomplete=true;continue;}
    if(fischerQualifies(row,uid,now,library)&&++qualifying===FISCHER_BADGE.target){
     await sql('INSERT OR IGNORE INTO duel_badge_awards(uid,badge,awarded_at) VALUES(?,?,?)',uid,FISCHER_BADGE.id,new Date(now).toISOString()).run();
     return {earned:true,count:FISCHER_BADGE.target};
    }
   }catch{incomplete=true;}
  }
  if(results.length<limit)return {earned:false,count:incomplete?null:qualifying};
  cursor=results.at(-1);
 }
}

// Duelos are the source of truth, including wins that predate this reward.
export async function readDuelWinsProgress(env,uid,now=Date.now(),libraryLoader=loadDuelLibrary){
 const sql=(q,...args)=>env.DB.prepare(q).bind(...args);
 const {id,target}=DUEL_WINS_BADGE;
 if(await sql('SELECT 1 AS earned FROM duel_badge_awards WHERE uid=? AND badge=?',uid,id).first())return {earned:true,count:target};
 const libraries=new Map(),limit=64;
 let cursor=null,count=0,incomplete=false;
 for(;;){
  const filter=cursor?' AND (created<? OR (created=? AND id<?))':'';
  const tail=cursor?[cursor.created,cursor.created,cursor.id]:[];
  const {results}=await sql('SELECT * FROM duels WHERE cancelled=0 AND starts IS NOT NULL AND starts<=? AND (host=? OR guest=?) AND (json_array_length(host_answers)>0 OR json_array_length(guest_answers)>0)'+filter+' ORDER BY created DESC,id DESC LIMIT ?',now,uid,uid,...tail,limit).all();
  for(const row of results){
   try{
    const {deck}=parse(row);
    if(libraryBanks.has(deck.bank)&&!libraries.has(deck.bank))libraries.set(deck.bank,Promise.resolve().then(()=>libraryLoader(env,deck.bank)).catch(()=>null));
    const library=await libraries.get(deck.bank);
    if(deck.v===2&&(!library||deck.entries.some(e=>!library.byId.has(e.i)))){incomplete=true;continue;}
    const result=view(row,uid,now,false,library);
    if(result?.state==='finished'&&result.result==='victory'&&++count===target){
     await sql('INSERT OR IGNORE INTO duel_badge_awards(uid,badge,awarded_at) VALUES(?,?,?)',uid,id,new Date(now).toISOString()).run();
     return {earned:true,count:target};
    }
   }catch{incomplete=true;}
  }
  if(results.length<limit)return {earned:false,count:incomplete?null:count};
  cursor=results.at(-1);
 }
}

export async function readGardenDuelPage(env,uid,now,cursor,loadLibrary=loadDuelLibrary){
 const sql=(q,...args)=>env.DB.prepare(q).bind(...args);
 const seek=cursor?' AND (created<? OR (created=? AND id<?))':'';
 const args=cursor?[cursor.at,cursor.at,cursor.id]:[];
 const {results:rows}=await sql("SELECT * FROM duels WHERE cancelled=0 AND starts<=? AND (host=? OR guest=?) AND json_array_length(host_answers)>0 AND json_array_length(guest_answers)>0"+seek+" ORDER BY created DESC,id DESC LIMIT ?",now,uid,uid,...args,gardenRewardPageSize).all();
 const libraries=new Map(),rewards=[];
 let partial=false;
 for(const row of rows){
  try{
   const {deck}=parse(row);
   if(libraryBanks.has(deck.bank)&&!libraries.has(deck.bank))libraries.set(deck.bank,Promise.resolve().then(()=>loadLibrary(env,deck.bank)).catch(()=>null));
   const lib=await libraries.get(deck.bank);
   const match=view(row,uid,now,false,lib);
   if(!match&&deck.v===2){partial=true;continue;}
   const receipt=gardenRewardReceipt('solo',row,match?.gardenCoins,deck.gardenGold);
   if(receipt)rewards.push(receipt);
  }catch{partial=true;}
 }
 return {rows,rewards,partial};
}

export async function ensureFischerAward(...args){
 return (await readFischerProgress(...args)).earned;
}

export async function duelRequest(req,env,uid,fixedNow,{owner=false,loadLibrary=loadDuelLibrary}={}){
 const clock=()=>fixedNow??Date.now();
 let now=clock();
 const db=env.DB, url=new URL(req.url), sql=(q,...args)=>db.prepare(q).bind(...args);
 const query='SELECT d.*,p.alias host_alias,f.alias guest_alias FROM duels d LEFT JOIN profiles p ON p.uid=d.host LEFT JOIN profiles f ON f.uid=d.guest';
 const find=id=>sql(query+' WHERE d.id=? AND (d.host=? OR d.guest=?)',id,uid,uid).first();
 async function libraryFor(row){
  const {deck}=parse(row);
  if(!libraryBanks.has(deck.bank))return null;
  if(uid===row.guest||deck.enamDelegated===true){
   const [a,c]=[row.host,row.guest].sort();
   if(!await sql('SELECT 1 AS active FROM friendships WHERE a=? AND b=?',a,c).first())return null;
  }
  return await loadLibrary(env,deck.bank);
 }
 function unavailable(){return fail('El banco de esta partida no está disponible por ahora.',503);}
 if(req.method==='GET'){
  if(url.searchParams.get('catalog')==='1'){
   const banks=[{id:'original',label:bankNames.original,topics:duelCatalog}];
   const available=owner?['enam','crimed']:['enam'];
   await Promise.all(available.map(async bank=>{try{
    const lib=await loadLibrary(env,bank);
    if(lib?.topics?.length)banks.push({id:bank,label:bankNames[bank],topics:lib.topics});
   }catch{}}));
   banks.sort((a,b)=>['original','enam','crimed'].indexOf(a.id)-['original','enam','crimed'].indexOf(b.id));
   return json({topics:duelCatalog,banks,bossTopics});
  }
  const id=url.searchParams.get('id');
  if(id!=null){if(id.length>64)return fail('Partida no disponible.',404);const row=await find(id);
   if(!row)return fail('Partida no disponible.',404);
   try{const detail=view(row,uid,now,true,await libraryFor(row));return detail?json(detail):uid===row.guest?fail('Partida no disponible.',404):unavailable();}catch{return unavailable();}}
  const scope=url.searchParams.get('scope');
  if(scope!==null){
   if(!['active','invites','history'].includes(scope))return fail('Vista de partidas no disponible.');
   const cursor=decodeHistoryCursor(url.searchParams.get('cursor'));
   if(cursor===false||cursor&&scope!=='history')return fail('Página de partidas inválida.');
   const {results}=await sql(...soloListQuery(scope,uid,now,turnWindow,cursor,url.searchParams.get('badges')==='1')).all();
   if(scope==='invites')return json({duels:results.flatMap(r=>{
    if(r.v!==deckVersion&&r.v!==2&&r.v!==3)return [];
    const postal=r.timing===correspondence;
    if(now>=r.created+(postal?turnWindow:wait)||libraryBanks.has(r.bank)&&!r.friendship_active||postal&&r.postal_auto_start&&r.host_empty&&now>=r.host_start+turnSeconds*1000)return [];
    return [{id:r.id,state:'pending',role:'guest',opponent:r.host_alias||'Jugador 1',duration:r.duration,
      lives:r.v!==3&&r.lives===5?5:defaultLives,...(postal?{timing:correspondence}:{}),...(r.mode==='boss'?{mode:'boss'}:{})}];
   })});
   const libs=new Map();
   async function project(row){
    try{
     const {bank,enamDelegated}=JSON.parse(row.round);
     let library=null;
     if(libraryBanks.has(bank)){
      if((uid===row.guest||enamDelegated===true)&&!row.friendship_active)return null;
      if(!libs.has(bank))libs.set(bank,loadLibrary(env,bank));
      library=await libs.get(bank);
     }
     const d=view(row,uid,now,false,library);
     if(!d)return null;
     // Only fields displayed in this list; details and raw answers stay on the server.
     const {id,state,role,lives,duration,opponent,topicLabel,timing,mode,result}=d;
     const opponentBadge=validNameplate(role==='host'?row.guest_badge:row.host_badge);
     return {id,state,role,lives,duration,opponent,...(opponentBadge?{opponentBadge}:{}),topicLabel,timing,mode,result};
    }catch{return null;}
   }
   if(scope==='active')return json({duels:(await Promise.all(results.map(project))).filter(d=>d&&!soloTerminal.has(d.state))});
   const {items,nextCursor}=await projectHistory(results,project,completedOnly);
   return json({duels:items,nextCursor});
  }
  const {results}=await sql(query+' WHERE (d.host=? OR d.guest=?) AND d.created>? ORDER BY d.created DESC LIMIT 20',uid,uid,now-7*86400000).all();
  return json({duels:(await Promise.all(results.map(async row=>{try{return view(row,uid,now,false,await libraryFor(row));}catch{return null;}}))).filter(Boolean)});
 }
 if(req.method!=='POST'||req.headers.get('Origin')!==url.origin||!req.headers.get('Content-Type')?.startsWith('application/json'))return fail('Solicitud no permitida.',403);
 const raw=await req.text();if(raw.length>1024)return fail('Solicitud demasiado larga.',413);
 let b;try{b=JSON.parse(raw)}catch{return fail('Solicitud inválida.')}
 now=clock();
 if(!b||typeof b!=='object')return fail('Solicitud inválida.');
 async function invite(friend,duration,topic,previousFirst,legacyRematch=false,bank='original',mode='classic',timing='live',lives=defaultLives){
  if(![3,5].includes(lives)||mode==='boss'&&lives!==defaultLives)return fail('Elige 3 o 5 vidas. Caso jefe tiene 3 vidas.');
  if(!['live',correspondence].includes(timing)||timing===correspondence&&(duration!==turnSeconds||mode!=='classic'))return fail('Por correspondencia se juegan preguntas del banco y cada turno dura 10 minutos.');
  if(typeof friend!=='string'||friend.length>150||uid===friend||!durations.includes(duration))return fail('Elige un amigo y una duración.');
  if(!['classic','boss'].includes(mode)||mode==='boss'&&bank!=='original')return fail('Elige un modo disponible. Caso jefe no usa tus bancos.');
  if(!['original','enam','crimed'].includes(bank))return fail('Elige un banco disponible.');
  let library=null;
  if(bank!=='original'){
   if(bank==='crimed'&&!owner)return fail('Banco no disponible.',403);
   if(bank==='crimed'&&b.shareBank!==true)return fail('Confirma que compartirás solo las preguntas de esta partida.');
   try{library=await loadLibrary(env,bank);}catch{return unavailable();}
   if(!library)return unavailable();
  }
  if(!(mode==='boss'?bossTopics:(library?.topics||duelCatalog)).some(t=>t.id===topic)&&!(legacyRematch&&mode==='classic'&&bank==='original'&&topic==='basicas'))return fail('Elige un tema disponible.');
  const id=crypto.randomUUID(),[a,c]=[uid,friend].sort();
  if(!await sql('SELECT 1 AS active FROM friendships WHERE a=? AND b=?',a,c).first())return fail('Ese jugador no está en Amigos.',409);
  let deck;
  try{
   const eligibility=await duelNovelty(env,[uid,friend],now,loadLibrary,bank,library);
   deck=newDeck(topic,previousFirst,b.shareComparison===true,bank,library,duration,mode,b.wildcards===true,eligibility,lives);
  }catch{return fail(noDuelHistory,503);}
  if(!deck)return fail(noFreshDuel,409);
  deck.lives=lives;
  deck.gardenGold=gardenGoldVersion;
  const asyncPlay=timing===correspondence;
  if(asyncPlay){
   deck.timing=correspondence;
   // A finished match no longer blocks inviting the same opponent, even before the original deadline.
   const prior=await sql(query+` WHERE ((d.host=? AND d.guest=?) OR (d.host=? AND d.guest=?)) AND d.cancelled=0
    AND json_extract(d.round,'$.timing')=? AND d.ends>? ORDER BY d.created DESC LIMIT 1`,uid,friend,friend,uid,correspondence,now).first();
   if(prior){
    try{const result=view(prior,uid,now,false,await libraryFor(prior));if(result?.state==='finished'||result?.state==='expired')await sql('UPDATE duels SET ends=?,version=version+1 WHERE id=? AND version=?',now,prior.id,prior.version).run();}catch{/* inaccessible banks stay closed to review */}
   }
  }
  const sentAt=clock();
  if(asyncPlay){deck.postalAutoStart=true;deck.hostTurnStart=sentAt;}
  const insert=closed=>sql(`INSERT INTO duels(id,host,guest,created,duration,round)
   SELECT ?,?,?,?,?,? WHERE EXISTS(SELECT 1 FROM friendships WHERE a=? AND b=?)
   AND NOT EXISTS(SELECT 1 FROM duels WHERE ((host=? AND guest=?) OR (host=? AND guest=?)) AND cancelled=0
   AND COALESCE(json_extract(round,'$.timing'),'live')=?
   AND ((starts IS NULL AND created>? AND NOT COALESCE(json_extract(round,'$.postalAutoStart')=1
       AND json_extract(round,'$.hostTurnStart')+${turnSeconds*1000}<=? AND host_answers='[]',0)) OR ends>?)
   ${closed.length?'AND NOT ('+closed.map(()=>'(id=? AND version=?)').join(' OR ')+')':''})
   AND (SELECT COUNT(*) FROM duels WHERE host=? AND created>?)<10`,
   id,uid,friend,sentAt,duration,JSON.stringify(deck),a,c,uid,friend,friend,uid,timing,sentAt-(asyncPlay?turnWindow:wait),sentAt,sentAt,
   ...closed.flatMap(row=>[row.id,row.version]),uid,now-wait).run();
  let result=await insert([]);
  if(!result.meta.changes&&!asyncPlay){
   // A clinical case can finish when both players run out of steps, before
   // its original deadline. Recheck that state, never rewrite past results.
   const {results}=await sql(query+` WHERE ((d.host=? AND d.guest=?) OR (d.host=? AND d.guest=?))
    AND d.cancelled=0 AND d.starts<=? AND d.ends>? AND COALESCE(json_extract(d.round,'$.timing'),'live')='live'
    ORDER BY d.created DESC,d.id DESC LIMIT 20`,uid,friend,friend,uid,now,now).all();
   const closed=[];
   for(const prior of results){
    try{
     if(view(prior,uid,now,false,await libraryFor(prior))?.state==='finished')closed.push(prior);
    }catch{/* Unknown matches keep blocking until their original deadline. */}
   }
   // Reuse only rows whose version has not changed. A new pending reto,
   // revoked friendship, or reaching the rate limit still blocks atomically.
   if(closed.length)result=await insert(closed);
  }
  if(!result.meta.changes)return fail('Ya hay un reto abierto con esa persona, no está en Amigos o alcanzaste el límite temporal.',409);
  return json(view(await find(id),uid,clock(),true,library),201);
 }
 if(b.action==='create')return invite(b.friend,b.duration,b.topic??'mixto',undefined,false,b.bank??'original',b.mode??'classic',b.timing??'live',b.lives===undefined?defaultLives:b.lives);
 if(typeof b.id!=='string'||b.id.length>64)return fail('Partida no disponible.',404);
 const row=await find(b.id);
 if(!row)return fail('Partida no disponible.',404);
 now=clock();
 let library;
 try{library=await libraryFor(row);}catch{return unavailable();}
 const before=view(row,uid,now,true,library);
 if(!before)return uid===row.guest&&!library?fail('Partida no disponible.',404):unavailable();
 const read=async()=>json(view(await find(row.id),uid,clock(),true,library));
 if(['practiceAnswer','drillAnswer'].includes(b.action)){
  const drill=b.action==='drillAnswer';
  if(before.studyPractice?.phase!==(drill?'recovery':'practice'))return fail('El repaso avanzó. Continúa con la pregunta actual.',409);
  const item=before.studyPractice?.question;
  if(!item||item.index!==b.token)return fail('Este repaso ya avanzó o no está disponible.',409);
  if(!Number.isInteger(b.choice)||b.choice<0||b.choice>=item.options.length)return fail('Elige una alternativa válida.');
  const {deck}=parse(row);
  const field=drill?'studyDrill':'studyPracticeByToken';
  deck[field]={...deck[field],[before.role]:{...deck[field]?.[before.role],[b.token]:b.choice}};
  const changed=await sql('UPDATE duels SET round=?,version=version+1 WHERE id=? AND version=?',JSON.stringify(deck),row.id,row.version).run();
  if(!changed.meta.changes)return fail('El duelo se actualizó. Inténtalo de nuevo.',409);
  return read();
 }
 if(b.action==='recover'){
  const item=before.recovery?.find(q=>q.index===b.token);
  if(!item?.canRetry)return fail('Todavía no se puede corregir esta pregunta.',409);
  if(!Number.isInteger(b.choice)||b.choice<0||b.choice>=item.options.length)return fail('Elige una alternativa válida.');
  const {deck}=parse(row),entry=deck.entries[b.token];
  const progressByQuestion=deck.studyReview?.[before.role]||{},progress=progressByQuestion[b.token]||{wrong:[]};
  if(Number.isInteger(progress.right))return fail('Esta pregunta ya fue recuperada.',409);
  if(progress.wrong?.includes(b.choice))return fail('Ya intentaste esta alternativa.',409);
  const bankQuestion=deck.v===3?bossCases.find(c=>c.id===deck.caseId).steps[entry.i]:questionFor(entry,library);
  const correct=entry.opts[b.choice]===bankQuestion.answer;
  deck.studyReview={...deck.studyReview,[before.role]:{...progressByQuestion,[b.token]:correct?{...progress,right:b.choice}:{...progress,wrong:[...(progress.wrong||[]),b.choice]}}};
  const updated=await sql('UPDATE duels SET round=?,version=version+1 WHERE id=? AND version=?',JSON.stringify(deck),row.id,row.version).run();
  if(!updated.meta.changes)return fail('El duelo cambió. Vuelve a intentarlo.',409);
  return json(correct?{correct:true,solution:recoverySolution(row,library,b.token)}:{correct:false});
 }
 if(b.action==='rematch'){
  if(before.state!=='finished'&&!(before.timing===correspondence&&before.state==='expired'))return fail('La revancha está disponible al terminar la partida.',409);
  if(row.ends>now)await sql('UPDATE duels SET ends=?,version=version+1 WHERE id=? AND ends>?',now,row.id,now).run();
  const {deck}=parse(row);
  return invite(uid===row.host?row.guest:row.host,row.duration,deck.topic||'basicas',deck.caseId??deck.entries[0]?.i,true,deck.bank||'original',deck.mode||(deck.v===3?'boss':'classic'),deck.timing||'live',matchLives(deck));
 }
 if(b.action==='accept'||b.action==='cancel'){
  if(before.state!=='pending')return fail('El reto ya no está pendiente.',409);
  if(b.action==='accept'&&uid!==row.guest)return fail('Solo el invitado puede aceptar.',403);
  if(b.action==='accept'&&before.timing===correspondence&&!before.startOnAccept&&clock()+turnSeconds*1000>before.deadline)return fail('Ya no quedan 10 minutos completos para aceptar este reto.',409);
  if(b.action==='accept'&&before.comparison&&b.shareComparison!==true)return fail('Actualiza PathoMaster para aceptar un reto con comparación de respuestas.',409);
  if(b.action==='accept'&&before.wildcardRules&&b.wildcards!==true)return fail('Actualiza PathoMaster para jugar con los comodines nuevos.',409);
  const [a,c]=[row.host,row.guest].sort();
  if(b.action==='accept'&&before.startOnAccept){
   const guestStart=clock();
   // The sender may already have answered. Keep the original deck and both players' writes.
   const r=await sql(`UPDATE duels SET starts=?,ends=?,round=json_set(round,'$.guestTurnStart',?),version=version+1
    WHERE id=? AND starts IS NULL AND cancelled=0 AND created>?
    AND (host_answers<>'[]' OR json_extract(round,'$.hostTurnStart')+${turnSeconds*1000}>?)
    AND EXISTS(SELECT 1 FROM friendships WHERE a=? AND b=?)`,
    guestStart,before.deadline+turnSeconds*1000,guestStart,row.id,guestStart-turnWindow,guestStart,a,c).run();
   if(!r.meta.changes)return fail('El reto ya comenzó, venció o no hay una amistad activa.',409);
   return read();
  }
  let updatedRound=row.round;
  if(b.action==='accept'){
   const {deck}=parse(row);
   if(deck.novelty){
    const bank=deck.bank||'original',mode=deck.mode||'classic';
    try{
     const eligibility=await duelNovelty(env,[row.host,row.guest],now,loadLibrary,bank,library);
     const known=mode==='boss'?(eligibility.seenCases.has(deck.caseId)||bossCases.find(c=>c.id===deck.caseId)?.steps.some(q=>!noveltyFilter([0],()=>q,eligibility).length)):
      noveltyFilter(deck.entries.map(e=>e.i),i=>library?library.byId.get(i):questions[i],eligibility).length!==deck.entries.length;
     if(known){
      const next=newDeck(deck.topic,undefined,deck.compare,bank,library,row.duration,mode,deck.wildcardRules===2,eligibility,matchLives(deck));
      if(!next)return fail(noFreshDuel,409);
      updatedRound=JSON.stringify({...deck,...next});
     }
    }catch{return fail(noDuelHistory,503);}
   }
  }
  const r=b.action==='accept'
   ?await sql('UPDATE duels SET starts=?,ends=?,round=?,version=version+1 WHERE id=? AND version=? AND EXISTS(SELECT 1 FROM friendships WHERE a=? AND b=?)',before.timing===correspondence?now:now+countdown,before.timing===correspondence?before.deadline:now+countdown+1000*row.duration,updatedRound,row.id,row.version,a,c).run()
   :await sql('UPDATE duels SET cancelled=1,version=version+1 WHERE id=? AND version=?',row.id,row.version).run();
  if(!r.meta.changes)return fail('El reto cambió o ya no tienen una amistad activa.',409);
  return read();
 }
 if(b.action==='start'){
  if(before.timing!==correspondence||!before.canStart)return fail('Este turno ya comenzó o no quedan 10 minutos completos.',409);
  const start=clock(),[a,c]=[row.host,row.guest].sort(),path='$.'+before.role+'TurnStart';
  const r=await sql('UPDATE duels SET round=json_set(round,?,?),version=version+1 WHERE id=? AND cancelled=0 AND starts IS NOT NULL AND ends>=? AND json_extract(round,?) IS NULL AND EXISTS(SELECT 1 FROM friendships WHERE a=? AND b=?)',path,start,row.id,start+turnSeconds*1000,path,a,c).run();
  if(!r.meta.changes)return fail('El turno ya comenzó, venció o no hay una amistad activa.',409);
  return read();
 }
 if(!['answer','hint','wildcard'].includes(b.action))return fail('Solicitud inválida.');
 if(!before.question||b.token!==before.question.token)return fail('La pregunta ya fue respondida o la ronda terminó.',409);
 const column=before.role==='host'?'host_answers':'guest_answers', old=row[column];
 const hintColumn=before.role==='host'?'host_hint':'guest_hint';
 const endCondition=before.timing===correspondence?`json_extract(round,'$.${before.role}TurnStart')+${turnSeconds*1000}>?`:'ends>?';
 if(b.action==='wildcard'){
  if(!before.wildcards?.choices.includes(b.kind))return fail('Este comodín no está disponible ahora.',409);
  const event={kind:b.kind,token:b.token,slot:JSON.parse(old).length};
  if(b.kind==='discard'){
   const e=parse(row).deck.entries[b.token],key=e.opts.indexOf(questionFor(e,library).answer);
   const wrong=e.opts.map((_,i)=>i).filter(i=>i!==key);
   event.options=shuffled(wrong).slice(0,2);
  }
  // Compute global order in the atomic write. The per-player CAS excludes double activation.
  const r=await sql('UPDATE duels SET '+hintColumn+"=json_insert(COALESCE("+hintColumn+",'[]'), '$[#]', json_set(?, '$.order', version+1)),version=version+1 WHERE id=? AND "+hintColumn+" IS ? AND "+column+"=? AND cancelled=0 AND "+endCondition,JSON.stringify(event),row.id,row[hintColumn]??null,old,clock()).run();
  if(!r.meta.changes)return fail('La pregunta cambió o ya hay un comodín activo.',409);
  return read();
 }
 if(b.action==='hint'){
  if(!before.hint?.unlocked||before.hint.used)return fail('El comodín no está disponible.',409);
  const e=parse(row).deck.entries[b.token],answer=e.opts.indexOf(questionFor(e,library).answer);
  const wrong=e.opts.map((_,i)=>i).filter(i=>i!==answer);
  if(wrong.length<2)return fail('No hay opciones suficientes para descartar dos.',409);
  const hint=JSON.stringify({token:b.token,options:shuffled(wrong).slice(0,2)});
  const r=await sql('UPDATE duels SET '+hintColumn+"=json_set(?, '$.order', version+1),version=version+1 WHERE id=? AND "+hintColumn+' IS NULL AND '+column+'=? AND cancelled=0 AND '+endCondition,hint,row.id,old,clock()).run();
  if(!r.meta.changes)return fail('La pregunta cambió o el comodín ya se usó.',409);
  return read();
 }
 if(!Number.isInteger(b.choice)||b.choice<0||b.choice>=before.question.options.length||before.question.options[b.choice]===null)return fail('Elige una alternativa disponible.');
 const moves=before.role==='host'?'host_moves':'guest_moves';
 // Return the committed row in the same D1 call. The aliases were already
 // authorized/read above; no extra profile read blocks the next question.
 const updated=await sql("UPDATE duels SET "+column+"=?,"+moves+"=json_insert("+moves+",'$[#]',version+1),version=version+1 WHERE id=? AND "+column+"=? AND "+hintColumn+" IS ? AND cancelled=0 AND "+endCondition+" RETURNING *",JSON.stringify([...JSON.parse(old),b.choice]),row.id,old,row[hintColumn]??null,clock()).first();
 if(!updated)return fail('La pregunta ya fue respondida o la ronda terminó.',409);
 return json(view({...updated,host_alias:row.host_alias,guest_alias:row.guest_alias},uid,clock(),true,library));
}
