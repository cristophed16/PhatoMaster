import {openDB} from 'idb';
import {sealAtelierCompletions} from './atelier.js';
let databaseName='pathomaster-v1';
export function selectProfile(uid,owner){databaseName=owner?'pathomaster-v1':'pathomaster-user-'+uid;}
export const db=()=>openDB(databaseName,1,{upgrade(d){d.createObjectStore('state');d.createObjectStore('draft');}});
export async function loadState(){return(await db()).get('state','main');}
export function freshState(questions){return{schemaVersion:1,revision:0,questions,cards:{},attempts:[],settings:{retention:.9,sessionSize:10},baseline:{chapter:'4',correct:32,total:50,individualHistory:false,date:null},createdAt:new Date().toISOString()};}
const pendingProgressKey='pending-progress-revision';
const progressListeners=new Set();
function emitProgressPending(pending){for(const listener of progressListeners)listener(pending);}
export function subscribeProgressPending(listener){progressListeners.add(listener);return()=>progressListeners.delete(listener);}
export async function hasPendingProgress(){return Boolean(await (await db()).get('state',pendingProgressKey));}
const changed=(left,right)=>JSON.stringify(left)!==JSON.stringify(right);
function changedProgress(old,next){
 if(!old)return Boolean(next.attempts?.length||next.rapidRuns?.length||Object.keys(next.cards||{}).length);
 return old.attempts?.length!==next.attempts?.length||old.rapidRuns?.length!==next.rapidRuns?.length||
 ['attempts','cards','rapidRuns'].some(key=>changed(old[key],next[key]))||
 ['garden','atelier','nameplates','atelierPracticeMisses','duelMistakes','studyFlags'].some(key=>changed(old.settings?.[key],next.settings?.[key]));
}
export async function acknowledgeProgress(revision){
 const tx=(await db()).transaction('state','readwrite'),store=tx.objectStore('state');
 const pending=await store.get(pendingProgressKey);
 if(pending&&pending<=revision)await store.delete(pendingProgressKey);
 await tx.done;
 if(pending&&pending<=revision)emitProgressPending(false);
}
export async function saveState(s,{fromSync=false,preserveSettingsClock=false,clearDraft=false}={}){const d=await db(),tx=d.transaction(clearDraft?['state','draft']:['state'],'readwrite'),state=tx.objectStore('state'),old=await state.get('main');if(old&&old.revision!==s.revision){tx.abort();await tx.done.catch(()=>{});throw new Error('Los datos cambiaron en otra pestaña. Recarga antes de continuar.');}s=sealAtelierCompletions(old,s);const now=new Date().toISOString();const before=new Map((old?.questions||[]).map(q=>[q.id,q]));const questions=fromSync?s.questions:s.questions.map(q=>JSON.stringify(q)!==JSON.stringify(before.get(q.id))?{...q,updatedAt:old?now:(q.updatedAt||'')}:q);const settingsUpdatedAt=fromSync||preserveSettingsClock?s.settingsUpdatedAt:JSON.stringify(s.settings)!==JSON.stringify(old?.settings)?(old?now:(s.settingsUpdatedAt||'')):s.settingsUpdatedAt;const next={...s,questions,settingsUpdatedAt,revision:s.revision+1};const progressChanged=!fromSync&&changedProgress(old,next);await state.put(next,'main');if(progressChanged)await state.put(next.revision,pendingProgressKey);if(clearDraft)await tx.objectStore('draft').delete('current');await tx.done;if(progressChanged)emitProgressPending(true);return next;}
export async function loadEnamManifest(){return(await db()).get('state','enam-manifest');}
export async function saveEnamManifest(value){return(await db()).put('state',value,'enam-manifest');}
export async function loadDraft(){return(await db()).get('draft','current');}
export async function saveDraft(s){const d=await db();return s?d.put('draft',s,'current'):d.delete('draft','current');}
export function download(name,data,type='application/json'){const url=URL.createObjectURL(new Blob([typeof data==='string'?data:JSON.stringify(data,null,2)],{type}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
