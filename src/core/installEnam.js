import {downloadEnamCatalog} from './enamDownload.js';
import {appendImported,parseQuestionRows,previewImport,validateQuestion} from './importer.js';
import {isEnam} from './enam.js';
import {loadState,saveState} from './storage.js';

export const ENAM_BANK_REVISION=45;
export const ENAM_PRACTICE_REVISION=1;
// If synchronization wins the IndexedDB transaction, apply the already downloaded bank
// to that newer state. Do not redownload it or replace a newer attempt or setting.
async function installOnLatest(data,persist,revision,target,apply){
 for(let attempt=0;attempt<3;attempt++){
  const base=await loadState()||data;
  if(base[revision]>=target)return base;
  try{return await persist(apply(base));}
  catch(e){if(!e.message?.includes('otra pestaña')||attempt===2)throw e;}
 }
}
let practiceInFlight;
export function withEnamPractice(data,persist=saveState,request=()=>fetch('/api/enam-practice',{cache:'no-store'})){
 if(data.enamPracticeRevision>=ENAM_PRACTICE_REVISION)return Promise.resolve(data);
 return practiceInFlight??=(async()=>{
  const r=await request();
  if(!r.ok)throw Error('No se pudo cargar la práctica ENAM.');
  const payload=await r.json();
  if(payload.format!=='pathomaster-enam-practice'||payload.version!==ENAM_PRACTICE_REVISION)throw Error('Práctica ENAM no disponible.');
  const items=parseQuestionRows(payload.questions,{},8000);
  if(!items.length||items.some(q=>!isEnam(q)||q.provenance?.officialExam!==false||validateQuestion(q).length))throw Error('Práctica ENAM incompleta.');
  return installOnLatest(data,persist,'enamPracticeRevision',ENAM_PRACTICE_REVISION,base=>installEnamPractice(base,items));
 })().finally(()=>{practiceInFlight=undefined;});
}
export function installEnamPractice(base,items){
 // Keep the old ID and progress when a reader imported the same question before.
 const entries=previewImport(items,base.questions.filter(isEnam));
 const add=appendImported(base.questions,entries.filter(p=>!p.duplicate&&!p.errors.length));
 return {...base,enamPracticeRevision:ENAM_PRACTICE_REVISION,questions:[...base.questions,...add]};
}
let inFlight;
export function withOwnerEnam(data,persist=saveState,request=()=>downloadEnamCatalog()){
 if(data.enamBankRevision>=ENAM_BANK_REVISION)return Promise.resolve(data);
 return inFlight??=(async()=>{
  const received=await request();
  const payload=received instanceof Response?await received.json():received;
  if(payload.format!=='pathomaster-enam'||payload.version!==ENAM_BANK_REVISION)throw new Error('Formato del banco ENAM no disponible');
  const items=parseQuestionRows(payload.questions,{},8000);
  if(!items.length||items.some(q=>!isEnam(q)||validateQuestion(q).length))throw new Error('Banco ENAM incompleto');
  return installOnLatest(data,persist,'enamBankRevision',ENAM_BANK_REVISION,base=>reviseOwnerEnam(base,items));
 })().finally(()=>{inFlight=undefined;});
}
export function reviseOwnerEnam(base,items){
 const corrections=new Map(items.map(q=>[q.id,q]));
 const questions=base.questions.map(q=>{
  const fixed=corrections.get(q.id);
  if(!fixed||!isEnam(q))return q;
  corrections.delete(q.id);
  return applyEnamText(q,fixed);
 });
 const entries=previewImport([...corrections.values()],questions);
 const add=appendImported(questions,entries.filter(p=>!p.duplicate&&!p.errors.length));
 return {...base,enamBankRevision:ENAM_BANK_REVISION,questions:[...questions,...add]};
}

export function applyEnamText(current,revised){
 const sameKey=revised.answer===current.answer&&revised.options.length===current.options.length;
 const bibliography={...current.provenance,...revised.provenance};
 // Keep source and notes aligned with their original option order on both devices.
 if(!sameKey){bibliography.optionEvidence=current.provenance?.optionEvidence; bibliography.optionSources=current.provenance?.optionSources; bibliography.optionCitations=current.provenance?.optionCitations; bibliography.keyAssessment=current.provenance?.keyAssessment;}
 const notes=sameKey&&Array.isArray(revised.distractors)&&revised.distractors.length===current.options.length?revised.distractors:current.distractors;
 const repair= sameKey&&revised.provenance?.restoredFigure&&!(current.images?.length)&&Array.isArray(revised.images)&&revised.images.length?revised.images:null;
 return {...current,prompt:revised.prompt,
  ...(repair?{images:repair}:{}),
  options:sameKey?revised.options:current.options, originalExplanation:revised.originalExplanation,
  distractors:notes, provenance:bibliography,
 };
}
