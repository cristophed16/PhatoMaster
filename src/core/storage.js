import {openDB} from 'idb';
import {sealAtelierCompletions} from './atelier.js';
let databaseName='pathomaster-v1';
export function selectProfile(uid,owner){databaseName=owner?'pathomaster-v1':'pathomaster-user-'+uid;}
export const db=()=>openDB(databaseName,2,{upgrade(d,oldVersion){if(oldVersion<1){d.createObjectStore('state');d.createObjectStore('draft');}if(oldVersion<2)d.createObjectStore('clinical-books');}});
export async function loadState(){return(await db()).get('state','main');}
export function freshState(questions){return{schemaVersion:1,revision:0,questions,cards:{},attempts:[],settings:{retention:.9,sessionSize:10},baseline:{chapter:'4',correct:32,total:50,individualHistory:false,date:null},createdAt:new Date().toISOString()};}
export async function saveState(s,{fromSync=false,preserveSettingsClock=false}={}){const d=await db(),tx=d.transaction('state','readwrite'),old=await tx.store.get('main');if(old&&old.revision!==s.revision){tx.abort();await tx.done.catch(()=>{});throw new Error('Los datos cambiaron en otra pestaña. Recarga antes de continuar.');}s=sealAtelierCompletions(old,s);const now=new Date().toISOString();const before=new Map((old?.questions||[]).map(q=>[q.id,q]));const questions=fromSync?s.questions:s.questions.map(q=>JSON.stringify(q)!==JSON.stringify(before.get(q.id))?{...q,updatedAt:old?now:(q.updatedAt||'')}:q);const settingsUpdatedAt=fromSync||preserveSettingsClock?s.settingsUpdatedAt:JSON.stringify(s.settings)!==JSON.stringify(old?.settings)?(old?now:(s.settingsUpdatedAt||'')):s.settingsUpdatedAt;const next={...s,questions,settingsUpdatedAt,revision:s.revision+1};await tx.store.put(next,'main');await tx.done;return next;}
export async function loadDraft(){return(await db()).get('draft','current');}
export async function saveDraft(s){const d=await db();return s?d.put('draft',s,'current'):d.delete('draft','current');}
export function download(name,data,type='application/json'){const url=URL.createObjectURL(new Blob([typeof data==='string'?data:JSON.stringify(data,null,2)],{type}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}

export async function loadClinicalCases(){const d=await db();return(await d.get('clinical-books','cases'))||[];}
export async function saveClinicalCases(cases){const d=await db();const tx=d.transaction('clinical-books','readwrite');await tx.store.put(cases,'cases');await tx.done;return cases;}
