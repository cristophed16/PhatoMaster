import {mergeNameplates} from './nameplateLedger.js';
import {mergeAtelierPracticeMisses} from './atelierPracticeMisses.js';
import {mergeDuelMistakes} from './duelMistakes.js';
import {mergeStudyFlags,mergeStudyFlagSnapshots} from './studyFlags.js';
import {mergeGardenNursery} from './gardenNursery.js';
import {mergeAtelier} from './atelierLedger.js';
import {mergeReviewZone} from './accountTime.js';
import {mergeErrorReason} from './errorReasons.js';
import {mergeRapidRuns} from './rapid.js';
import {isEnam} from './enam.js';
import {isCrimed} from './crimed.js';
import {applyCrimedText} from './installCrimed.js';
import {applyEnamText} from './installEnam.js';
import {mergeLibrarySessionSnapshots} from './libraryLearning.js';
import {acknowledgeProgress,loadState,saveState} from './storage.js';
import {schedule} from './scheduler.js';
export async function mergeStates(local,remote){
 if(!remote)return local;
 const questions=new Map(remote.questions.map(q=>[q.id,q]));
 for(const q of local.questions){
  const other=questions.get(q.id);
  const current=!other||(q.updatedAt||'')>(other.updatedAt||'')?q:other;
  if(other&&isEnam(q)&&isEnam(other)){
   const a=q.provenance?.textRevision||0,b=other.provenance?.textRevision||0;
   if(a!==b){questions.set(q.id,applyEnamText(current,a>b?q:other));continue;}
  }
  if(other&&isCrimed(q)&&isCrimed(other)){
   const a=q.provenance?.crimedRevision||0,b=other.provenance?.crimedRevision||0;
   if(a!==b){questions.set(q.id,applyCrimedText(current,a>b?q:other));continue;}
  }
  questions.set(q.id,current);
 }
 const enamBankRevision=Math.max(local.enamBankRevision||0,remote.enamBankRevision||0);
 const enamPracticeRevision=Math.max(local.enamPracticeRevision||0,remote.enamPracticeRevision||0);
 const crimedBankRevision=Math.max(local.crimedBankRevision||0,remote.crimedBankRevision||0);
 const progress=await mergeProgress(local,remote);
 const allQuestions=[...questions.values()],crimedBankDisabled=progress.settings.crimedBankDisabled===true;
 const removedCrimedIds=crimedBankDisabled?new Set(allQuestions.filter(isCrimed).map(q=>q.id)):null;
 const mergedQuestions=crimedBankDisabled?allQuestions.filter(q=>!isCrimed(q)):allQuestions;
 if(crimedBankDisabled){
  const isRemovedCrimedId=id=>removedCrimedIds.has(id)||/^crimed-2026-/.test(id||'');
  progress.attempts=progress.attempts.filter(a=>!isRemovedCrimedId(a.questionId));
  progress.cards=Object.fromEntries(Object.entries(progress.cards).filter(([id])=>!isRemovedCrimedId(id)));
  progress.rapidRuns=(progress.rapidRuns||[]).map(run=>{const answers=(run.answers||[]).filter(a=>!isRemovedCrimedId(a.questionId));return answers.length?{...run,answers}:null;}).filter(Boolean);
  progress.settings={...progress.settings,studyFlags:Object.fromEntries(Object.entries(progress.settings.studyFlags||{}).filter(([id])=>!/^crimed-2026-/.test(id))),studyFlagSnapshots:Object.fromEntries(Object.entries(progress.settings.studyFlagSnapshots||{}).filter(([id])=>!/^crimed-2026-/.test(id))),garden:{...(progress.settings.garden||{}),potted:Object.fromEntries(Object.entries(progress.settings.garden?.potted||{}).filter(([key])=>!key.startsWith('crimed::')))}};
 }
 return {...progress,...(enamBankRevision&&{enamBankRevision}),...(enamPracticeRevision&&{enamPracticeRevision}),...(crimedBankRevision&&{crimedBankRevision}),questions:mergedQuestions};
}
async function mergeProgress(local,remote){
 if(!remote)return local;
 const mergeAttempt=(base,other)=>{
  const merged=mergeErrorReason(base,other),result={...merged};
  for(const [valueKey,timeKey] of [['retrospectiveConfidence','retrospectiveConfidenceAt']]){
   const source=(other[timeKey]||'')>(base[timeKey]||'')?other:base;
   if(source[valueKey]!=null){result[valueKey]=source[valueKey];if(source[timeKey])result[timeKey]=source[timeKey];}
  }
  if((other.reevaluatedAt||'')>(base.reevaluatedAt||''))for(const key of ['reevaluationResult','reevaluationConfidence','reevaluatedAt','reevaluationOptionOrder'])if(other[key]!==undefined)result[key]=other[key];
  if(!result.optionOrder&&other.optionOrder)result.optionOrder=other.optionOrder;
  if(base.gardenReinforcement===true||other.gardenReinforcement===true)result.gardenReinforcement=true;
  return result;
 };
 const attempts=new Map(remote.attempts.map(a=>[a.id,a]));for(const a of local.attempts){const existing=attempts.get(a.id);attempts.set(a.id,existing?mergeAttempt(existing,a):a);}
 const history=[...attempts.values()].sort((a,b)=>Date.parse(a.at)-Date.parse(b.at)||a.id.localeCompare(b.id));
 const cards={...remote.cards,...local.cards};
 const replayed=new Set();
 for(const a of history){const result=await schedule(replayed.has(a.questionId)?cards[a.questionId]:null,a.questionId,a.rating,a.retention||.9,new Date(a.at));cards[a.questionId]=result.card;replayed.add(a.questionId);}
 const baseSettings=(local.settingsUpdatedAt||'')>(remote.settingsUpdatedAt||'')?local.settings:remote.settings;
 const libraryStudySession=mergeLibrarySessionSnapshots(local.settings.libraryStudySession,remote.settings.libraryStudySession);
 const garden=mergeGardenNursery(local.settings.garden,remote.settings.garden);
 const atelier=mergeAtelier(local.settings.atelier,remote.settings.atelier);
 const reviewZone=mergeReviewZone(local.settings.reviewZone,remote.settings.reviewZone);
 const studyFlags=mergeStudyFlags(local.settings.studyFlags,remote.settings.studyFlags);
 const studyFlagSnapshots=Object.fromEntries(Object.entries(mergeStudyFlagSnapshots(local.settings.studyFlagSnapshots,remote.settings.studyFlagSnapshots)).filter(([id,entry])=>studyFlags[id]?.active&&studyFlags[id].at===entry.at));
 const settings={...baseSettings,...(libraryStudySession?{libraryStudySession}:{}),...(garden&&{garden}),...(atelier&&{atelier}),...(reviewZone&&{reviewZone}),...(local.settings.crimedBankDisabled||remote.settings.crimedBankDisabled?{crimedBankDisabled:true}:{}),...(Object.keys(studyFlagSnapshots).length?{studyFlagSnapshots}:{})};
 if(Object.keys(studyFlags).length)settings.studyFlags=studyFlags;
 else delete settings.studyFlags;
 const atelierPracticeMisses=mergeAtelierPracticeMisses(local.settings.atelierPracticeMisses,remote.settings.atelierPracticeMisses);
 if(Object.keys(atelierPracticeMisses).length)settings.atelierPracticeMisses=atelierPracticeMisses;
 else delete settings.atelierPracticeMisses;
 const nameplates=mergeNameplates(local.settings.nameplates,remote.settings.nameplates);
 if(nameplates)settings.nameplates=nameplates;else delete settings.nameplates;
 const duelMistakes=mergeDuelMistakes(local.settings.duelMistakes,remote.settings.duelMistakes);
 if(settings.crimedBankDisabled)for(const [id,item] of Object.entries(duelMistakes))if(item.bank==='crimed')delete duelMistakes[id];
 if(Object.keys(duelMistakes).length)settings.duelMistakes=duelMistakes;else delete settings.duelMistakes;
 const rapidRuns=mergeRapidRuns(local.rapidRuns,remote.rapidRuns);
 return {...local,...(rapidRuns.length&&{rapidRuns}),attempts:history,cards,settings,settingsUpdatedAt:[local.settingsUpdatedAt||'',remote.settingsUpdatedAt||''].sort().at(-1)};
}
const PACKED='application/gzip';
const supportsPacked=()=>typeof CompressionStream==='function'&&typeof DecompressionStream==='function';
export async function requestSync(body,send=fetch,route='/api/sync',knownVersion){
 const headers={},options={headers,cache:'no-store'};
 if(supportsPacked())headers.Accept=PACKED;
 if(knownVersion&&!body)headers['If-None-Match']='"'+knownVersion+'"';
 if(body){
  options.method='POST';
  const snapshot=JSON.stringify(body.data);
  if(supportsPacked()&&snapshot.length>=(route==='/api/sync-progress'?64_000:1_000_000)){
   headers['Content-Type']=PACKED;
   headers['X-Pathomaster-Sync-Version']=body.version??'none';
   options.body=await new Response(new Blob([snapshot]).stream().pipeThrough(new CompressionStream('gzip'))).blob();
  }else{
   headers['Content-Type']='application/json';
   options.body='{"version":'+JSON.stringify(body.version)+',"data":'+snapshot+'}';
  }
 }
 // Keep an unreachable private backup from holding future syncs indefinitely.
 if(!body&&route==='/api/sync'&&typeof AbortSignal.timeout==='function')options.signal=AbortSignal.timeout(30_000);
 const r=await send(route,options);
 if(r.status===304&&knownVersion)return {version:knownVersion,unchanged:true};
 if(r.ok&&r.headers.get('Content-Type')===PACKED){
  const version=r.headers.get('X-Pathomaster-Sync-Version');
  if(!version||!r.body)throw Error('No se pudo leer el respaldo de tu cuenta.');
  const data=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).json();
  return {version,data};
 }
 const v=await r.json().catch(()=>null);
 if(!r.ok){const e=new Error(v?.error||(r.status===413?'La biblioteca aún supera el límite de sincronización. Exporta un respaldo completo desde Ajustes y respaldo.':'No se pudo sincronizar'));e.status=r.status;throw e;}
 if(!v)throw Error('No se pudo leer la respuesta de sincronización.');
 return v;
}
const progressSnapshot=s=>({schemaVersion:1,questions:[],attempts:s.attempts,cards:s.cards,settings:s.settings,settingsUpdatedAt:s.settingsUpdatedAt||'',rapidRuns:s.rapidRuns||[]});
const comparable=s=>JSON.stringify({...s,revision:0});
const compareProgress=s=>JSON.stringify(progressSnapshot(s));
const sameProgress=(left,right)=>compareProgress(left)===compareProgress(right);
const compareBooks=s=>s.questions.map(q=>[q.id,q.updatedAt,q.provenance?.textRevision,q.provenance?.crimedRevision]).concat([[s.enamBankRevision,s.enamPracticeRevision,s.crimedBankRevision]]);
// Keep the legacy envelope readable without rewriting megabytes whenever only progress changes.
const sameLibrary=(a,b)=>JSON.stringify(a.questions)===JSON.stringify(b.questions)&&
 ['enamBankRevision','enamPracticeRevision','crimedBankRevision','baseline'].every(key=>JSON.stringify(a[key])===JSON.stringify(b[key]));
export function createSyncCoordinator({load=loadState,save=saveState,readWrite=requestSync,now=Date.now,onProgressVerified=()=>{}}={}){
 let running=null,blocked=null,progressRequested=false;
 const lastVerified=new Map();
 async function segment(progress,{fallbackProgress=false}={}){
  const route=progress?'/api/sync-progress':'/api/sync';
  const project=progress?progressSnapshot:s=>s;
  const equal=progress?sameProgress:(a,b)=>comparable(a)===comparable(b);
  for(let retry=0;retry<4;retry++){
   try{
    const local=await load(),stamp=state=>progress?compareProgress(state):JSON.stringify(compareBooks(state));
    const verified=lastVerified.get(route),known=!fallbackProgress&&verified?.stamp===stamp(local)?verified.version:undefined;
    const remote=await readWrite(undefined,undefined,route,known);
    if(remote.unchanged){
     if(!known||remote.version!==known)throw Error('No se pudo comprobar la versión sincronizada.');
     const latest=await load();
     if(latest.revision!==local.revision)continue;
     if(progress)await onProgressVerified(local.revision);
     return latest;
    }
    const merged=!remote.data||equal(local,remote.data)?local:await (progress?mergeProgress:mergeStates)(local,remote.data);
    let uploadError,version=remote.version;
    const needsUpload=!remote.data||(progress
     ? !equal(remote.data,merged)
     : !sameLibrary(remote.data,merged)||(fallbackProgress&&!sameProgress(remote.data,merged)));
    if(needsUpload){
     try{version=(await readWrite({version:remote.version,data:project(merged)},undefined,route))?.version;}
     catch(e){if(![413,503].includes(e.status))throw e;uploadError=e;}
    }
    const latest=await load();
    if(latest.revision!==local.revision)continue;
    // A library that cannot upload can still receive the last cloud copy.
    const state=equal(local,merged)?latest:await save({...merged,revision:latest.revision},{fromSync:true});
    if(uploadError)throw uploadError;
    if(version)lastVerified.set(route,{version,stamp:stamp(state)});
    if(progress&&version)await onProgressVerified(local.revision);
    return state;
   }catch(e){if(e.status===409||e.message.includes('otra pestaña'))continue;throw e;}
  }
  throw new Error('Hay cambios simultáneos. Volveremos a sincronizar.');
 }
 async function execute({force=false}={}){
  let progressError,libraryError,before;
  try{before=await segment(true);}catch(e){progressError=e;}
  const local=before||await load();
  let data=local;
  const signature=JSON.stringify(compareBooks(local));
  if(!force&&blocked?.signature===signature&&now()<blocked.until)libraryError=blocked.error;
  else{
   try{data=await segment(false,{fallbackProgress:!!progressError});blocked=null;}
   catch(e){
    libraryError=e;
    data=await load()||data;
    if([413,503].includes(e.status))blocked={signature:JSON.stringify(compareBooks(data)),until:now()+120_000,error:e};
   }
  }
  // A successful legacy sync can add previously backed-up history to this device.
  if((!libraryError&&progressError)||!sameProgress(data,local)){
   try{data=await segment(true);progressError=undefined;}catch(e){progressError=e;}
  }
  return {data:await load()||data,progressError,libraryError};
 }
 return options=>{
  if(running){
   if(options?.afterGardenSave)progressRequested=true;
   return running;
  }
  running=(async()=>{
   let result=await execute(options);
   while(progressRequested){
    progressRequested=false;
    let progressError;
    try{await segment(true);}catch(e){progressError=e;}
    result={...result,progressError,data:await load()||result.data};
   }
   return result;
  })().finally(()=>{running=null;});
  return running;
 };
}
export const synchronize=createSyncCoordinator({onProgressVerified:revision=>acknowledgeProgress(revision).catch(()=>{})});
