import {isMissedAttempt} from './errorReasons.js';
import {isEnam} from './enam.js';
import {isCrimed,CRIMED_SPECIALTIES} from './crimed.js';

export const WATER_INTERVAL=86_400_000;
export const WATER_URGENT=3*WATER_INTERVAL;
export const WATER_SIZE=5;
export const WATER_PASS=3;
export const CARE_REVISION_AT=Date.parse('2026-12-08T23:20:00Z');
const crimedChapters=new Set(CRIMED_SPECIALTIES.map(([id])=>id));
export const cleanGardenHit=a=>a.correct===true&&!isMissedAttempt(a)&&a.written!=='partial';
export const gardenPlotKey=q=>(isCrimed(q)?'crimed':isEnam(q)?'enam':'library')+'::'+q.book+'::'+q.chapter;
export const gardenQuestion=q=>q.options?.length>=2&&Number.isInteger(q.answer)&&q.answer>=0&&q.answer<q.options.length&&(!isCrimed(q)||crimedChapters.has(q.chapter));

// Record eligibility when saving, so editing or removing a book cannot take back earned gold.
export function stampGardenGrowth(data,attempts){
 const keys=new Map(),totals=new Map(),seen=new Map();
 for(const q of data.questions||[]){
  if(keys.has(q.id)||!gardenQuestion(q))continue;
  const key=gardenPlotKey(q);
  keys.set(q.id,key);totals.set(key,(totals.get(key)||0)+1);seen.set(key,new Set());
 }
 for(const a of [...(data.attempts||[]),...(data.rapidRuns||[]).flatMap(r=>r.answers||[])]){
  if(typeof a.correct==='boolean'||isMissedAttempt(a))seen.get(keys.get(a.questionId))?.add(a.questionId);
 }
 return attempts.map(a=>{
  const key=keys.get(a.questionId),covered=seen.get(key);
  const gardenGrowth=!!covered&&covered.size<totals.get(key);
  covered?.add(a.questionId);
  return {...a,gardenGrowth};
 });
}

// Only five saved, distinct answers from one watering round can reset its 24-hour clock.
// A second device with an already-open round cannot collect the same watering window.
export function gardenWaterRounds(attempts,now=Infinity,{includeBloom=false}={}){
 const groups=new Map();
 for(const a of attempts||[]){
  const w=a.gardenWater,at=Date.parse(a.at);
  if(!w||typeof w.id!=='string'||!w.id||typeof w.key!=='string'||!/^(enam|crimed|library)::/.test(w.key)||
    !Number.isSafeInteger(w.dueAt)||w.dueAt<0||w.dueAt>at||!Number.isInteger(w.index)||w.index<0||w.index>=WATER_SIZE||
    !Number.isFinite(at)||at>now||!a.id||!a.questionId||typeof a.correct!=='boolean')continue;
  const bloom=w.kind==='bloom',size=bloom?w.size:WATER_SIZE;
  if(bloom&&(!includeBloom||!Number.isInteger(size)||size<1||size>WATER_SIZE||w.index>=size))continue;
  const key=JSON.stringify([w.key,w.id,w.dueAt,bloom,size,w.rule===2]);
  if(!groups.has(key))groups.set(key,{id:w.id,key:w.key,dueAt:w.dueAt,bloom,size,rule:w.rule,answers:new Map()});
  const answers=groups.get(key).answers,prior=answers.get(w.index);
  if(!prior||at<prior.at||at===prior.at&&String(a.id)<String(prior.id))answers.set(w.index,{...a,at});
 }
 const candidates=[];
 for(const r of groups.values()){
  const answers=[...r.answers.values()];
  if(answers.length!==r.size||new Set(answers.map(a=>a.questionId)).size!==r.size)continue;
  const hits=answers.filter(cleanGardenHit);
  if(hits.length>=(r.bloom?Math.ceil(3*r.size/5):WATER_PASS))candidates.push({...r,at:Math.max(...answers.map(a=>a.at)),firstAt:Math.min(...answers.map(a=>a.at)),hits});
 }
 const accepted=[],last=new Map();
 for(const r of candidates.sort((a,b)=>a.at-b.at||a.id.localeCompare(b.id))){
  if(r.bloom){accepted.push(r);continue;}
  if(r.dueAt<(last.get(r.key)??-Infinity)+WATER_INTERVAL)continue;
  last.set(r.key,r.at);accepted.push(r);
 }
 return accepted;
}

export function gardenRoundOptions(row,id){
 if(!row)return null;
 if(row.needsWater)return {id,key:row.key,dueAt:row.waterDueAt,rule:2};
 if(row.reassess)return {id,key:row.key,dueAt:row.maturityAt,rule:2,kind:'bloom',size:Math.min(row.total,WATER_SIZE)};
 return null;
}
