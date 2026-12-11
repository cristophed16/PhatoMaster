import {getErrorBank,reviewDay} from './errorBank.js';
import {isMissedAttempt,reasonFor} from './errorReasons.js';
import {isEnam} from './enam.js';
import {isCrimed,CRIMED_SPECIALTIES} from './crimed.js';
import {CARE_REVISION_AT,WATER_INTERVAL,WATER_SIZE,WATER_URGENT,cleanGardenHit,gardenPlotKey,gardenQuestion,gardenWaterRounds} from './gardenCare.js';
export {gardenPlotKey} from './gardenCare.js';

export const GARDEN_STAGES=['Sin sembrar','Brote','En crecimiento','En flor','Con fruto'];
export function sortGardenMaturity(rows,direction='desc'){
 const multiplier=direction==='asc'?1:-1;
 return [...rows].sort((a,b)=>{
  const stageOrder=(a.stage-b.stage)*multiplier;
  if(stageOrder)return stageOrder;
  const aProgress=a.total>0?a.covered/a.total:0,bProgress=b.total>0?b.covered/b.total:0;
  return (aProgress-bProgress)*multiplier;
 });
}
// Nombres de las fases 3 y 4 cuando la anatomía de la especie no es «flor y fruto».
const SPECIES_STAGES={
 sunflower:['Con capullos','Girasol adulto'],
 'fleming-mushroom':['Sombreros abriéndose','Colonia madura'],
 'dragon-tree':['Ramificado','Drago adulto'],
 horsetail:['Con verticilos','Con estróbilos'],
 'insulin-plant':['Con conos','En flor'],
 chamomile:['Con botones','En flor'],
 ...Object.fromEntries(['foxglove','lungwort','mimosa','hepatica','calendula','peony','cinchona','st-johns-wort'].map(id=>[id,['Con capullos','En flor']])),
};
export const gardenStageLabel=(stage,species)=>stage>=3&&SPECIES_STAGES[species]?.[stage-3]||GARDEN_STAGES[stage];
const DAY=WATER_INTERVAL;
// Fases visuales de crecimiento: brote al 5%, crecimiento al 25%, flor al 50%.
const SPROUT_PROGRESS=.05,GROWING_PROGRESS=.25,FLOWER_PROGRESS=.5;
const progressTarget=(total,fraction)=>Math.min(total,Math.max(1,Math.ceil(total*fraction)));
const crimedTitles=new Map(CRIMED_SPECIALTIES);
const compare=(a,b)=>a.title.localeCompare(b.title,'es');
const normalized=s=>String(s||'').trim().toLocaleLowerCase('es');
const general=/^(general|varios|otros?|sin (tema|clasificar|concepto))$/i;
function topicOf(q,title){
 for(const value of [q.topic,q.concept]){
  const key=normalized(value);
  if(key&&key!==normalized(title)&&!general.test(key))return String(value).trim();
 }
 return null;
}

export function buildProgressGarden(data,{now=new Date(),timeZone,reviewBanks}={}){
 const timestamp=+new Date(now), patches=new Map(), questions=new Map();
 for(const q of data.questions||[]){
  if(questions.has(q.id)||!gardenQuestion(q))continue;
  const crimed=isCrimed(q);
  if(crimed&&!crimedTitles.has(q.chapter))continue;
  const bank=crimed?'crimed':isEnam(q)?'enam':'library';
  const key=gardenPlotKey(q);
  if(!patches.has(key))patches.set(key,{key,bank,title:(crimed?crimedTitles.get(q.chapter):q.chapterTitle)||'Sin clasificar',book:q.book,questions:[],attempts:[],due:[]});
  const patch=patches.get(key);
  patch.questions.push(q);questions.set(q.id,patch);
 }
 const attempts=new Map(),rapidMirrors=new Set();
 for(const a of data.attempts||[]){
  const at=Date.parse(a.at);
  if(!questions.has(a.questionId)||!Number.isFinite(at)||at>timestamp||!(typeof a.correct==='boolean'||isMissedAttempt(a)))continue;
  const k=a.id||a.questionId+'::'+at;
  const previous=attempts.get(k);
  if(!previous||isMissedAttempt(a))attempts.set(k,{...a,ts:at});
  if(a.rapidRunId)rapidMirrors.add(a.rapidRunId+'::'+a.questionId);
 }
 for(const run of data.rapidRuns||[]){
  const ts=Date.parse(run.at);
  if(!Number.isFinite(ts)||ts>timestamp)continue;
  for(const a of run.answers||[]){
   const identity=run.id+'::'+a.questionId, k='rapid::'+identity;
   if(questions.has(a.questionId)&&typeof a.correct==='boolean'&&!rapidMirrors.has(identity)&&!attempts.has(k))attempts.set(k,{...a,id:k,at:run.at,ts});
  }
 }
 for(const a of [...attempts.values()].sort((a,b)=>a.ts-b.ts||Number(isMissedAttempt(a))-Number(isMissedAttempt(b))))questions.get(a.questionId).attempts.push(a);
 const overdue=reviewBanks?reviewBanks.flatMap(bank=>bank.due):getErrorBank(data,{now,timeZone}).due;
 for(const row of overdue)questions.get(row.id)?.due.push(row.id);
 const watered=new Map();
 for(const r of gardenWaterRounds(data.attempts,timestamp,{includeBloom:true})){
  if(!watered.has(r.key))watered.set(r.key,[]);
  watered.get(r.key).push(r);
 }
 const rows=[];
 for(const patch of patches.values()){
  const byId=new Map(patch.questions.map(q=>[q.id,q]));
  const latest=new Map(), days=new Map(), total=patch.questions.length, needed=Math.min(3,total);
  const sproutTarget=progressTarget(total,SPROUT_PROGRESS),growingTarget=progressTarget(total,GROWING_PROGRESS),flowerTarget=progressTarget(total,FLOWER_PROGRESS);
  let coveredAt=null,flowerAt=null,fruit=false;
  for(const a of patch.attempts){
   latest.set(a.questionId,a);
   if(flowerAt===null&&latest.size>=flowerTarget)flowerAt=a.ts;
   if(!fruit&&a.ts<CARE_REVISION_AT&&coveredAt!==null&&a.ts-coveredAt>=DAY){
    const day=reviewDay(a.ts,timeZone);
    const dayAnswers=days.get(day)||new Set();
    if(cleanGardenHit(a))dayAnswers.add(a.questionId);else dayAnswers.delete(a.questionId);
    days.set(day,dayAnswers);fruit=dayAnswers.size>=needed;
   }
   if(latest.size===total&&coveredAt===null)coveredAt=a.ts;
  }
  const waterings=watered.get(patch.key)||[];
  const lastWatered=waterings.findLast(r=>!r.bloom)?.at??null;
  const firstAt=patch.attempts[0]?.ts;
  const waterDueAt=total>=WATER_SIZE&&firstAt!=null?(Math.max(firstAt,lastWatered??firstAt)+DAY):null;
  const needsWater=waterDueAt!==null&&timestamp>=waterDueAt;
  const maturityAt=flowerAt===null?null:flowerAt+DAY;
  fruit=fruit||maturityAt!==null&&waterings.some(r=>r.firstAt>=maturityAt);
  // Fruit is a permanent milestone; the watering cue never revokes it.
  const covered=latest.size;
  const stage=covered===0?0:fruit?4:covered>=flowerTarget?3:covered>=growingTarget?2:covered>=sproutTarget?1:0;
  const recent=[...latest.values()].sort((a,b)=>b.ts-a.ts).filter(a=>timestamp-a.ts<=30*DAY).slice(0,20);
  const errors=recent.filter(isMissedAttempt).length, sample=recent.length;
  const topics=new Map();
  for(const a of recent){
   const title=topicOf(byId.get(a.questionId),patch.title);
   if(!title)continue;
   const key=normalized(title),t=topics.get(key)||{key,title,errors:0,sample:0,reasons:new Map()};
   t.sample++;
   if(isMissedAttempt(a)){
    t.errors++;
    const reason=reasonFor(a);
    if(reason)t.reasons.set(reason,(t.reasons.get(reason)||0)+1);
   }
   topics.set(key,t);
  }
  const topic=[...topics.values()].filter(t=>t.errors>0).sort((a,b)=>b.errors-a.errors||b.errors/b.sample-a.errors/a.sample||compare(a,b))[0]||null;
  const commonReason=topic?[...topic.reasons].sort((a,b)=>b[1]-a[1])[0]?.[0]:null;
  const lastAt=patch.attempts.at(-1)?.ts;
  const recency=lastAt==null?null:timestamp-lastAt;
  const stale=recency!==null&&recency>=14*DAY;
  const wilted=needsWater&&timestamp>=(waterDueAt-DAY)+WATER_URGENT;
  const reassess=maturityAt!==null&&!fruit&&timestamp>=maturityAt;
  const weak=sample>=3&&errors>0;
  const priority=wilted?5:needsWater?4:patch.due.length?3:weak?2:reassess||stale?1:0;
  const fresh=patch.questions.filter(q=>!latest.has(q.id));
  rows.push({...patch,attempts:undefined,total,covered,stage,coveredAt,flowerAt,fruit,wilted,needsWater,lastWatered,waterDueAt,maturityAt,stale,reassess,fresh,latest,topic,commonReason,errors,sample,priority,
   score:errors/(sample+3),overdue:patch.due.length});
 }
 return rows.sort(compare);
}

export function gardenPriorities(rows,limit=3){
 return rows.filter(row=>row.priority>0).sort((a,b)=>b.priority-a.priority||b.score-a.score||b.overdue-a.overdue||compare(a,b)).slice(0,limit);
}

export function gardenStudyQueue(row,limit=5,random=Math.random){
 if(!row||limit<1)return [];
 const topicMatch=q=>normalized(topicOf(q,row.title))===row.topic?.key;
 const shuffle=values=>{
  const out=[...values];for(let i=out.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}
  return out;
 };
 const topical=row.fresh.filter(topicMatch);
 const due=row.due.filter(id=>row.latest.has(id));
 const misses=[...row.latest.values()].filter(isMissedAttempt).sort((a,b)=>b.ts-a.ts).map(a=>a.questionId);
 const oldest=[...row.latest.values()].sort((a,b)=>a.ts-b.ts).map(a=>a.questionId);
 return [...new Set([
  ...due,...shuffle(topical).map(q=>q.id),...misses,
  ...shuffle(row.fresh.filter(q=>!topicMatch(q))).map(q=>q.id),...oldest,
 ])].slice(0,limit);
}
