import {mergeGardenNursery} from './gardenNursery.js';
import {mergeAtelier} from './atelierLedger.js';
import {mergeReviewZone} from './accountTime.js';
import {mergeErrorReason} from './errorReasons.js';
import {mergeRapidRuns} from './rapid.js';
import {isEnam} from './enam.js';
import {isCrimed} from './crimed.js';
import {applyCrimedText} from './installCrimed.js';
import {applyEnamText} from './installEnam.js';
import {loadState,saveState} from './storage.js';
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
 const crimedBankRevision=Math.max(local.crimedBankRevision||0,remote.crimedBankRevision||0);
 return {...await mergeProgress(local,remote),...(enamBankRevision&&{enamBankRevision}),...(crimedBankRevision&&{crimedBankRevision}),questions:[...questions.values()]};
}
async function mergeProgress(local,remote){
 if(!remote)return local;
 const attempts=new Map(remote.attempts.map(a=>[a.id,a]));for(const a of local.attempts){const existing=attempts.get(a.id);attempts.set(a.id,existing?mergeErrorReason(existing,a):a);}
 const history=[...attempts.values()].sort((a,b)=>Date.parse(a.at)-Date.parse(b.at)||a.id.localeCompare(b.id));
 const cards={...remote.cards,...local.cards};
 const replayed=new Set();
 for(const a of history){const result=await schedule(replayed.has(a.questionId)?cards[a.questionId]:null,a.questionId,a.rating,a.retention||.9,new Date(a.at));cards[a.questionId]=result.card;replayed.add(a.questionId);}
 const baseSettings=(local.settingsUpdatedAt||'')>(remote.settingsUpdatedAt||'')?local.settings:remote.settings;
 const garden=mergeGardenNursery(local.settings.garden,remote.settings.garden);
 const atelier=mergeAtelier(local.settings.atelier,remote.settings.atelier);
 const reviewZone=mergeReviewZone(local.settings.reviewZone,remote.settings.reviewZone);
 const settings={...baseSettings,...(garden&&{garden}),...(atelier&&{atelier}),...(reviewZone&&{reviewZone})};
 const rapidRuns=mergeRapidRuns(local.rapidRuns,remote.rapidRuns);
 return {...local,...(rapidRuns.length&&{rapidRuns}),attempts:history,cards,settings,settingsUpdatedAt:[local.settingsUpdatedAt||'',remote.settingsUpdatedAt||''].sort().at(-1)};
}
const PACKED='application/gzip';
const supportsPacked=()=>typeof CompressionStream==='function'&&typeof DecompressionStream==='function';
export async function requestSync(body,send=fetch,route='/api/sync'){
 const headers={},options={headers,cache:'no-store'};
 if(supportsPacked())headers.Accept=PACKED;
 if(body){
  options.method='POST';
  const snapshot=JSON.stringify(body.data);
  if(supportsPacked()&&snapshot.length>=1_000_000){
   headers['Content-Type']=PACKED;
   headers['X-Pathomaster-Sync-Version']=body.version??'none';
   options.body=await new Response(new Blob([snapshot]).stream().pipeThrough(new CompressionStream('gzip'))).blob();
  }else{
   headers['Content-Type']='application/json';
   options.body='{"version":'+JSON.stringify(body.version)+',"data":'+snapshot+'}';
  }
 }
 const r=await send(route,options);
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
const compareBooks=s=>s.questions.map(q=>[q.id,q.updatedAt,q.provenance?.textRevision]).concat([[s.enamBankRevision,s.crimedBankRevision]]);
export function createSyncCoordinator({load=loadState,save=saveState,readWrite=requestSync,now=Date.now}={}){
 let running=null,blocked=null;
 async function segment(progress){
  const route=progress?'/api/sync-progress':'/api/sync';
  const project=progress?progressSnapshot:s=>s;
  const equal=progress?sameProgress:(a,b)=>comparable(a)===comparable(b);
  for(let retry=0;retry<4;retry++){
   try{
    const local=await load(),remote=await readWrite(undefined,undefined,route);
    const merged=!remote.data||equal(local,remote.data)?local:await (progress?mergeProgress:mergeStates)(local,remote.data);
    let uploadError;
    if(!remote.data||!equal(remote.data,merged)){
     try{await readWrite({version:remote.version,data:project(merged)},undefined,route);}
     catch(e){if(progress||e.status!==413)throw e;uploadError=e;}
    }
    const latest=await load();
    if(latest.revision!==local.revision)continue;
    // A library that cannot upload can still receive the last cloud copy.
    const state=equal(local,merged)?latest:await save({...merged,revision:latest.revision},{fromSync:true});
    if(uploadError)throw uploadError;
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
   try{data=await segment(false);blocked=null;}
   catch(e){
    libraryError=e;
    data=await load()||data;
    if(e.status===413)blocked={signature:JSON.stringify(compareBooks(data)),until:now()+120_000,error:e};
   }
  }
  // A successful legacy sync can add previously backed-up history to this device.
  if((!libraryError&&progressError)||!sameProgress(data,local)){
   try{data=await segment(true);progressError=undefined;}catch(e){progressError=e;}
  }
  return {data:await load()||data,progressError,libraryError};
 }
 return options=>{
  if(!running)running=execute(options).finally(()=>{running=null;});
  return running;
 };
}
export const synchronize=createSyncCoordinator();
