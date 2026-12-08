import {appendImported,parseInput,previewImport,validateQuestion} from './importer.js';
import {isEnam} from './enam.js';
import {loadState,saveState} from './storage.js';

export const ENAM_BANK_REVISION=45;
let inFlight;
export function withOwnerEnam(data,persist=saveState,request=()=>fetch('/api/enam-bank',{cache:'no-store'})){
 if(data.enamBankRevision>=ENAM_BANK_REVISION)return Promise.resolve(data);
 return inFlight??=(async()=>{
  const r=await request();
  if(!r.ok)throw new Error('No se pudo cargar el banco privado ENAM');
  const text=await r.text(),payload=JSON.parse(text);
  if(payload.format!=='pathomaster-enam'||payload.version!==ENAM_BANK_REVISION)throw new Error('Formato del banco ENAM no disponible');
  const items=parseInput(text,'json');
  if(!items.length||items.some(q=>!isEnam(q)||validateQuestion(q).length))throw new Error('Banco ENAM incompleto');
  // Use the current revision, not the snapshot from the initial network fetch.
  const base=await loadState()||data;
  if(base.enamBankRevision>=ENAM_BANK_REVISION)return base;
  return persist(reviseOwnerEnam(base,items));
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
