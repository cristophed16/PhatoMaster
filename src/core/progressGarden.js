import {studyableQuestions} from './studyableQuestions.js';
import {answeredQuestionIds} from './scheduler.js';
import {accountTimeZone} from './accountTime.js';
import {reviewDay} from './errorBank.js';
import {isMissedAttempt} from './errorReasons.js';
import {isEnam} from './enam.js';
import {isCrimed,CRIMED_SPECIALTIES} from './crimed.js';
import {CARE_REVISION_AT,cleanGardenHit,gardenPlotKey,gardenQuestion,gardenWaterRounds} from './gardenCare.js';
import {buildLearningPriorities,gardenWilted,sortLearningPriorities} from './learningPriorities.js';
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
 lavender:['En flor','Lavanda adulta'],
 sunflower:['Con capullos','Girasol adulto'],
 'fleming-mushroom':['Sombreros abriéndose','Colonia madura'],
 'dragon-tree':['Ramificado','Drago adulto'],
 horsetail:['Con verticilos','Con estróbilos'],
 'insulin-plant':['Con conos','En flor'],
 chamomile:['Con botones','En flor'],
 ...Object.fromEntries(['foxglove','lungwort','mimosa','hepatica','calendula','peony','cinchona','st-johns-wort'].map(id=>[id,['Con capullos','En flor']])),
};
export const gardenStageLabel=(stage,species)=>stage>=3&&SPECIES_STAGES[species]?.[stage-3]||GARDEN_STAGES[stage];

// Etapas acumulativas: brote al 5%, crecimiento al 25%, capullos al 50% y adultez al 80%.
// El fruto histórico se lee para conservar plantas maduras de versiones anteriores.
const LEGACY_DAY=86_400_000;
const SPROUT_PROGRESS=.05,GROWING_PROGRESS=.25,FLOWER_PROGRESS=.5,ADULT_PROGRESS=.8;
const progressTarget=(total,fraction)=>Math.min(total,Math.max(1,Math.ceil(total*fraction)));
const crimedTitles=new Map(CRIMED_SPECIALTIES);
const compare=(a,b)=>a.title.localeCompare(b.title,'es');

export function buildProgressGarden(data,{now=new Date(),timeZone,retentionEstimates={},errorBanks=[],targetRetention=data?.settings?.retention??.9,wiltConfig=data?.settings?.gardenSignals}={}){
 timeZone??=accountTimeZone(data);
 const timestamp=+new Date(now),patches=new Map(),questions=new Map();
 const learningNeeds=buildLearningPriorities(data,{now,retentionEstimates,errorBanks,targetRetention});
 for(const q of studyableQuestions(data.questions)){
  if(questions.has(q.id)||!gardenQuestion(q))continue;
  const crimed=isCrimed(q);
  if(crimed&&!crimedTitles.has(q.chapter))continue;
  const bank=crimed?'crimed':isEnam(q)?'enam':'library';
  const key=gardenPlotKey(q);
  if(!patches.has(key))patches.set(key,{key,bank,title:(crimed?crimedTitles.get(q.chapter):q.chapterTitle)||'Sin clasificar',book:q.book,questions:[],attempts:[]});
  const patch=patches.get(key);
  patch.questions.push(q);questions.set(q.id,patch);
 }
 const attempts=new Map(),rapidMirrors=new Set();
 for(const a of data.attempts||[]){
  const at=Date.parse(a.at);
  if(!questions.has(a.questionId)||!Number.isFinite(at)||at>timestamp||!(typeof a.correct==='boolean'||isMissedAttempt(a)))continue;
  const k=a.id||a.questionId+'::'+at,previous=attempts.get(k);
  if(!previous||isMissedAttempt(a))attempts.set(k,{...a,ts:at});
  if(a.rapidRunId)rapidMirrors.add(a.rapidRunId+'::'+a.questionId);
 }
 for(const run of data.rapidRuns||[]){
  const ts=Date.parse(run.at);
  if(!Number.isFinite(ts)||ts>timestamp)continue;
  for(const a of run.answers||[]){
   const identity=run.id+'::'+a.questionId,k='rapid::'+identity;
   if(questions.has(a.questionId)&&typeof a.correct==='boolean'&&!rapidMirrors.has(identity)&&!attempts.has(k))attempts.set(k,{...a,id:k,at:run.at,ts});
  }
 }
 for(const a of [...attempts.values()].sort((a,b)=>a.ts-b.ts||Number(isMissedAttempt(a))-Number(isMissedAttempt(b))))questions.get(a.questionId).attempts.push(a);

 // Fruto y adultez ya obtenidos en versiones antiguas se reconstruyen desde el
 // historial inmutable. Esos registros no crean nuevas obligaciones de estudio.
 const legacyBlooms=(data.attempts||[]).length?gardenWaterRounds(data.attempts,timestamp,{includeBloom:true}).filter(round=>round.bloom):[];
 const rows=[],answered=answeredQuestionIds(data);
 for(const patch of patches.values()){
  const latest=new Map(),days=new Map(),total=patch.questions.length,needed=Math.min(3,total);
  const sproutTarget=progressTarget(total,SPROUT_PROGRESS),growingTarget=progressTarget(total,GROWING_PROGRESS),flowerTarget=progressTarget(total,FLOWER_PROGRESS),adultTarget=progressTarget(total,ADULT_PROGRESS);
  let coveredAt=null,flowerAt=null,legacyFruit=false;
  for(const a of patch.attempts){
   latest.set(a.questionId,a);
   if(flowerAt===null&&latest.size>=flowerTarget)flowerAt=a.ts;
   if(!legacyFruit&&a.ts<CARE_REVISION_AT&&coveredAt!==null&&a.ts-coveredAt>=LEGACY_DAY){
    const day=reviewDay(a.ts,timeZone),dayAnswers=days.get(day)||new Set();
    if(cleanGardenHit(a))dayAnswers.add(a.questionId);else dayAnswers.delete(a.questionId);
    days.set(day,dayAnswers);legacyFruit=dayAnswers.size>=needed;
   }
   if(latest.size===total&&coveredAt===null)coveredAt=a.ts;
  }
  const maturityAt=flowerAt===null?null:flowerAt+LEGACY_DAY;
  const fruit=legacyFruit||maturityAt!==null&&legacyBlooms.some(round=>round.key===patch.key&&round.firstAt>=maturityAt);
  const growth=latest.size;
  const covered=patch.questions.reduce((n,q)=>n+Number(answered.has(q.id)),0);
  const stage=growth===0?0:fruit||growth>=adultTarget?4:growth>=flowerTarget?3:growth>=growingTarget?2:growth>=sproutTarget?1:0;
  const plotNeeds=sortLearningPriorities(patch.questions.map(q=>learningNeeds.get(q.id)).filter(Boolean));
  const needsReinforcement=plotNeeds.length>0,wilted=needsReinforcement&&gardenWilted(plotNeeds,{targetRetention,config:wiltConfig});
  rows.push({key:patch.key,bank:patch.bank,title:patch.title,book:patch.book,total,covered,stage,fruit,needsReinforcement,wilted,
   priorityCount:plotNeeds.length,priorityQuestionIds:plotNeeds.map(item=>item.id),priorityReasons:[...new Set(plotNeeds.flatMap(item=>item.reasons))],
   highConfidenceErrors:plotNeeds.filter(item=>item.highConfidenceError).length,recurrentErrors:plotNeeds.filter(item=>item.recurrentError).length,
   lowRetentionCount:plotNeeds.filter(item=>item.lowRetention).length,fsrsDueCount:plotNeeds.filter(item=>item.due).length,
   lowConfidenceCorrect:plotNeeds.filter(item=>item.fragileCorrect).length});
 }
 return rows.sort(compare);
}
