import {gardenProtectedQuestions} from './gardenReviewTiming.js';
import {studyableQuestions} from './studyableQuestions.js';
import {optionOrderForReevaluation} from './libraryLearning.js';
import {studyAnswer} from './studyAnswer.js';
import {categoryOf,isEnam} from './enam.js';
import {gardenPlotKey,gardenQuestion} from './gardenCare.js';
import {answeredQuestionIds} from './scheduler.js';
import {isMissedAttempt} from './errorReasons.js';

export const GARDEN_ENAM_ROUND_SIZE=5;
export const GARDEN_ENAM_LONG_ROUND=10;
export const gardenEnamLimit=limit=>limit===GARDEN_ENAM_LONG_ROUND?limit:GARDEN_ENAM_ROUND_SIZE;
const crimedToEnam={mi:['med'],ped:['ped'],cir:['cir'],go:['gob'],ps:['psi','eti'],tr:['sal']};
const label=value=>String(value||'').normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const add=(map,key,items)=>{
 if(!key)return;
 if(!map.has(key))map.set(key,[]);
 map.get(key).push(items);
};

function gardenHistory(data){
 const counts=new Map(),last=new Map(),attemptIds=new Set(),rapidAnswers=new Set();
 let order=0;
 function read(a,at){
  if(!a.questionId||!(isMissedAttempt(a)||typeof a.correct==='boolean'))return;
  const id=a.questionId,ms=Date.parse(at),key=Number.isFinite(ms)?ms:0;
  if(isMissedAttempt(a))counts.set(id,(counts.get(id)||0)+1);
  const prior=last.get(id);
  if(!prior||key>=prior.at)last.set(id,{at:key,order:++order,missed:isMissedAttempt(a),correct:a.correct===true&&!isMissedAttempt(a)&&a.written!=='partial'});
  const recoveredAt=Date.parse(a.reevaluatedAt);
  if(a.reevaluationResult==='recovered'&&(!last.has(id)||(Number.isFinite(recoveredAt)?recoveredAt:key)>=last.get(id).at))
   last.set(id,{at:Number.isFinite(recoveredAt)?recoveredAt:key,order:++order,missed:false,correct:true});
 }
 for(const run of data.rapidRuns||[])for(const a of run.answers||[]){
  const key=JSON.stringify([run.id,a.questionId]);if(rapidAnswers.has(key))continue;
  rapidAnswers.add(key);read(a,run.at);
 }
 for(const a of data.attempts||[]){
  if(a.id&&attemptIds.has(a.id))continue;
  if(a.id)attemptIds.add(a.id);
  if(a.rapidRunId&&rapidAnswers.has(JSON.stringify([a.rapidRunId,a.questionId])))continue;
  read(a,a.at);
 }
 return {counts,last};
}

export function gardenEnamRoundInfo(review,limit){
 const fresh=review?.fresh.length||0,errors=review?.errors.length||0;
 return {count:Math.min(gardenEnamLimit(limit),fresh+errors),label:fresh&&errors&&fresh<GARDEN_ENAM_ROUND_SIZE?'Estudiar':fresh?'Preguntas nuevas':'Repasar errores'};
}

export function gardenEnamReviews(data,rows,{now=Date.now()}={}){
 const plots=new Map(),titles=new Map(),categories=new Map(),seen=answeredQuestionIds(data);
 const {counts:misses,last}=gardenHistory(data),protectedUntil=gardenProtectedQuestions(data,now);
 for(const q of studyableQuestions(data.questions)){
  if(!isEnam(q)||!gardenQuestion(q))continue;
  add(plots,gardenPlotKey(q),q);
  add(titles,label(q.chapterTitle),q);
  add(categories,categoryOf(q),q);
 }
 const out=new Map();
 for(const row of rows){
  const alias=row.bank==='crimed'?crimedToEnam[row.key.split('::').at(-1)]:null;
  // ENAM chapters must stay in their own specialty. Other books can link
  // to ENAM only via a matching title or a known CRIMED area.
  const pool=row.bank==='enam'?plots.get(row.key)||[]:
   alias?alias.flatMap(category=>categories.get(category)||[]):titles.get(label(row.title))||[];
  const fresh=[],errors=[];
  for(const q of pool){
   if(!seen.has(q.id))fresh.push(q);
   else if(!protectedUntil.has(q.id)&&misses.has(q.id)&&!last.get(q.id)?.correct)errors.push({q,misses:misses.get(q.id)});
  }
  out.set(row.key,{fresh,errors});
 }
 return out;
}

function shuffled(pool,random){
 const list=[...pool];
 for(let i=list.length-1;i>0;i--){
  const j=Math.floor(random()*(i+1));
  [list[i],list[j]]=[list[j],list[i]];
 }
 return list;
}
export function gardenEnamQueue(review,{previous=[],random=Math.random,limit}={}){
 const count=gardenEnamLimit(limit);
 const recent=new Set(previous),queue=[],topics=new Set(),ids=new Set();
 const topic=q=>label(q.concept)||label(q.topic)||q.id;
 const pick=(list,diverse)=>{
  for(const q of list){
   if(queue.length>=count)return;
   const key=topic(q);
   if(ids.has(q.id)||(diverse&&topics.has(key)))continue;
   queue.push(q.id);ids.add(q.id);topics.add(key);
  }
 };
 const fresh=shuffled(review?.fresh||[],random);
 const pickVaried=list=>{
  const alternate=list.filter(q=>!recent.has(q.id)),repeated=list.filter(q=>recent.has(q.id));
  pick(alternate,true);pick(alternate,false);pick(repeated,true);pick(repeated,false);
 };
 // Never let a repeated answer displace an unanswered question.
 pickVaried(fresh);
 if(queue.length<count){
  // A different pending error is preferable to cycling the same short round.
  for(const repeated of [false,true]){
   const tiers=new Map();
   for(const {q,misses} of review?.errors||[])if(recent.has(q.id)===repeated)add(tiers,misses,q);
   for(const misses of [...tiers.keys()].sort((a,b)=>b-a)){
    pickVaried(shuffled(tiers.get(misses),random));
    if(queue.length>=count)break;
   }
   if(queue.length>=count)break;
  }
 }
 return queue;
}

export function gardenReviewOptionOrders(review,queue,attempts,sessionId){
 const allowed=new Set(queue),errors=new Map((review?.errors||[]).filter(({q})=>allowed.has(q.id)).map(({q})=>[q.id,q]));
 if(!errors.size)return {};
 const latest=new Map();
 for(const attempt of attempts||[]){
  if(!errors.has(attempt.questionId))continue;
  const at=attempt.reevaluatedAt||attempt.at||'';
  const prior=latest.get(attempt.questionId);
  if(!prior||at>=prior.at)latest.set(attempt.questionId,{at,order:attempt.reevaluationOptionOrder||attempt.optionOrder});
 }
 return Object.fromEntries([...errors].map(([id,q])=>[id,optionOrderForReevaluation(q,sessionId,studyAnswer(q),latest.get(id)?.order)]));
}
