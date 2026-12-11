import {enamMemberKey} from '../../server/enam-membership.js';
import {ENAM_CATEGORIES,isEnam} from './enam.js';
import {studyableQuestions} from './studyableQuestions.js';
import {downloadEnamCatalog} from './enamDownload.js';
import {ENAM_BANK_REVISION,ENAM_PRACTICE_REVISION,withEnamPractice,withOwnerEnam} from './installEnam.js';
import {loadEnamManifest,saveEnamManifest,loadState,saveState} from './storage.js';
const EXPECTED={official:ENAM_BANK_REVISION,practice:ENAM_PRACTICE_REVISION};
const ROUTES={official:'/api/enam-bank',practice:'/api/enam-practice'};
const validate=(m)=>m?.format==='pathomaster-enam-manifest'&&Object.entries(EXPECTED).every(([name,version])=>{
 const part=m[name];
 return Number.isSafeInteger(part?.version)&&part.version>=version&&Array.isArray(part.members)&&part.members.length>0&&part.members.length<=8000&&part.members.every(row=>Array.isArray(row)&&row.length===3&&typeof row[0]==='string'&&/^[a-f0-9]{32}$/.test(row[1])&&typeof row[2]==='string')&&new Set(part.members.map(r=>r[0])).size===part.members.length;
});
const tokens=new WeakMap();
async function token(q){
 let pending=tokens.get(q);
 if(!pending){pending=enamMemberKey(q);tokens.set(q,pending);}
 return pending;
}
export async function enamCoverage(data,manifest,{matched}={}){
 const official=manifest.official.members,practice=manifest.practice.members;
 const expectedIds=new Set([...official,...practice].map(row=>row[0]));
 const present=new Map(),aliases=new Map(),equivalent=new Map();
 for(const q of data.questions){
  if(!isEnam(q))continue;
  if(expectedIds.has(q.id))present.set(q.id,q);
  else aliases.set(q.id,q);
 }
 const exact=(id,chapter)=>present.has(id)&&String(present.get(id).chapter)===chapter;
 const needsAlias=[...official,...practice].filter(([id,,chapter])=>!exact(id,chapter));
 if(needsAlias.length&&aliases.size){
  const targets=new Map();
  for(const [id,key,chapter] of [...official,...practice]){
   const k=chapter+':'+key;
   targets.set(k,targets.has(k)&&targets.get(k)!==id?null:id);
  }
  const local=[...aliases.values()];
  for(let i=0;i<local.length;i+=100)await Promise.all(local.slice(i,i+100).map(async q=>{
   const id=targets.get(String(q.chapter)+':'+await token(q));
   if(id)equivalent.set(id,q);
  }));
 }
 if(matched)for(const [id,,chapter] of [...official,...practice]){
  const row=exact(id,chapter)?present.get(id):equivalent.get(id);
  if(row)matched.set(id,row.id);
 }
 const missing=(part)=>part.members.filter(([id,,chapter])=>!exact(id,chapter)&&!equivalent.has(id));
 return {official:missing(manifest.official),practice:missing(manifest.practice)};
}
export async function createSurgeryAchievementCatalog(data,manifest){
 if(!validate(manifest))return null;
 const chapters=new Set(ENAM_CATEGORIES.find(([id])=>id==='cir')[2].map(String));
 const scope=[...manifest.official.members,...manifest.practice.members].filter(([, ,chapter])=>chapters.has(chapter));
 if(!scope.length)return null;
 const matched=new Map(),localToCanonical=new Map();
 await enamCoverage({questions:studyableQuestions(data.questions)},manifest,{matched});
 for(const [id] of scope){const local=matched.get(id);if(local&&!localToCanonical.has(local))localToCanonical.set(local,id);}
 return {total:new Set(scope.map(([id])=>id)).size,localToCanonical};
}
export function createEnamRefresh({send=fetch,load=loadState,save=saveState,readIndex=loadEnamManifest,writeIndex=saveEnamManifest,now=Date.now}={}){
 let index=null,checkedAt=0,active=null,manifestUnsupported=false;
 return ({force=false,onStatus=()=>{},onSaved=()=>{},onManifest=()=>{}}={})=>active??=(async()=>{
  let state=await load();
  if(!state)return;
  index??=await readIndex().catch(()=>null);
  if(index)onManifest(index.value);
  if(!index&&!checkedAt)onStatus({state:'loading'});
  if(force||!checkedAt||now()-checkedAt>300_000){
   const r=await send('/api/enam-manifest',{cache:'no-store',headers:index?.etag?{'If-None-Match':index.etag}:{},
    signal:typeof AbortSignal.timeout==='function'?AbortSignal.timeout(15_000):undefined});
   if(r.status===404&&!index){manifestUnsupported=true;checkedAt=now();}
   else {
    if(r.status!==304||!index){
     if(!r.ok)throw Error('No se pudo verificar el catálogo del ENAM.');
     const value=await r.json();
     if(!validate(value))throw Error('El catálogo del ENAM necesita una actualización.');
     index={value,etag:r.headers.get('ETag')};onManifest(value);await writeIndex(index).catch(()=>{});
    }
    checkedAt=now();manifestUnsupported=false;
   }
  }
  if(!index&&!manifestUnsupported)throw Error('El catálogo del ENAM no está disponible.');
  let problem;
  for(const kind of ['official','practice']){
   const key=kind==='official'?'enamBankRevision':'enamPracticeRevision';
   state=await load()||state;
   const minimum=index?.value[kind].version??EXPECTED[kind];
   const missing=index&&((await enamCoverage(state,index.value))[kind].length>0);
   if((state[key]||0)>=minimum&&!missing)continue;
   onStatus({state:'loading',kind});
   try{
    const download=()=>downloadEnamCatalog(send,(n,total)=>onStatus({state:'loading',kind,percent:Math.round(n/total*100)}),
     manifestUnsupported&&kind==='practice'?'/api/enam-practice':ROUTES[kind]);
    const receive=manifestUnsupported&&kind==='practice'?()=>send('/api/enam-practice',{cache:'no-store'}):download;
    const verify=index?async data=>(await enamCoverage(data,index.value))[kind].length===0:null;
    state=await (kind==='official'?withOwnerEnam:withEnamPractice)(state,save,receive,{verify,read:load,version:minimum});
    onSaved(state);
   }catch(error){problem??=error;}
  }
  if(problem)throw problem;
  onStatus(null);
  return state;
 })().catch(error=>{onStatus({state:'error'});throw error;}).finally(()=>{active=null;});
}
