import {isCrimed} from './crimed.js';
import {validateQuestion} from './importer.js';
import {loadState,saveState} from './storage.js';

export const CRIMED_BANK_REVISION=3;
export const CRIMED_COUNT=301;
export function hasCrimedBank(data){
 return (data.crimedBankRevision||0)>=CRIMED_BANK_REVISION&&data.questions.filter(isCrimed).length===CRIMED_COUNT;
}
export function applyCrimedText(current,revised){
 const editorial=revised.provenance?.crimedRevision||0;
 if(!isCrimed(current)||!isCrimed(revised)||current.id!==revised.id||editorial<2||
    editorial<=(current.provenance?.crimedRevision||0)||current.answer!==revised.answer||
    current.options.length!==revised.options.length)return current;
 return {...current,prompt:revised.prompt,options:revised.options,distractors:revised.distractors,
  provenance:{...current.provenance,...Object.fromEntries(['crimedRevision','textRevision','optionSources','optionCitations','keyAssessment']
   .filter(key=>Object.hasOwn(revised.provenance,key)).map(key=>[key,revised.provenance[key]]))}};
}
export function installCrimedBank(base,payload){
 if(payload?.format!=='pathomaster-crimed'||![1,2,3].includes(payload.version)||
    !Array.isArray(payload.questions)||payload.questions.length!==CRIMED_COUNT||
    new Set(payload.questions.map(q=>q?.id)).size!==CRIMED_COUNT||
    payload.questions.some(q=>!isCrimed(q)||validateQuestion(q).length||q.distractors.length!==q.options.length||q.distractors.some(n=>!n.trim())))
   throw new Error('No se pudo verificar el banco CRIMED.');
 if((base.crimedBankRevision||0)>=payload.version&&base.questions.filter(isCrimed).length===CRIMED_COUNT)return base;
 const reviewed=new Map(payload.questions.map(q=>[q.id,q]));
 const questions=base.questions.map(q=>{
  const fresh=reviewed.get(q.id);if(!fresh)return q;
  reviewed.delete(q.id);return payload.version>=2?applyCrimedText(q,fresh):q;
 });
 const next={...base,crimedBankRevision:Math.max(base.crimedBankRevision||0,payload.version),questions:[...questions,...reviewed.values()]};
 if(next.questions.filter(isCrimed).length!==CRIMED_COUNT)throw new Error('No se pudo separar CRIMED de los demás bancos.');
 return next;
}
let inFlight;
export function withOwnerCrimed(data,persist=saveState,request=()=>fetch('/api/crimed-bank?revision='+CRIMED_BANK_REVISION,{cache:'no-store'}),load=loadState){
 if(hasCrimedBank(data))return Promise.resolve(data);
 return inFlight??=(async()=>{
  const response=await request();
  if(!response.ok)throw new Error('No se pudo cargar el banco privado CRIMED.');
  const payload=await response.json();
  if(payload.version!==CRIMED_BANK_REVISION)throw new Error('No se pudo verificar la revisión privada CRIMED.');
  const base=await load()||data,next=installCrimedBank(base,payload);
  return next===base?base:persist(next);
 })().finally(()=>{inFlight=undefined;});
}
