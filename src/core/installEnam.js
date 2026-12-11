import {enamMemberKey} from '../../server/enam-membership.js';
import {downloadEnamCatalog} from './enamDownload.js';
import {appendImported,parseQuestionRows,previewImport,validateQuestion} from './importer.js';
import {isEnam} from './enam.js';
import {loadState,saveState} from './storage.js';

export const ENAM_BANK_REVISION=45;
export const ENAM_PRACTICE_REVISION=1;
// If synchronization wins the IndexedDB transaction, apply the already downloaded bank
// to that newer state. Do not redownload it or replace a newer attempt or setting.
async function installOnLatest(data,persist,revision,target,apply,verify,read=loadState){
 for(let attempt=0;attempt<3;attempt++){
  const base=await read()||data;
  if(base[revision]>=target&&(!verify||await verify(base)))return base;
  const next=await apply(base);
  if(verify&&!await verify(next))throw Error('La descarga del ENAM no coincide con el catálogo.');
  try{return await persist(next);}
  catch(e){if(!e.message?.includes('otra pestaña')||attempt===2)throw e;}
 }
}
let practiceInFlight;
export function withEnamPractice(data,persist=saveState,request=()=>fetch('/api/enam-practice',{cache:'no-store'}),{verify,read,version=ENAM_PRACTICE_REVISION}={}){
 if(!verify&&data.enamPracticeRevision>=version)return Promise.resolve(data);
 return practiceInFlight??=(async()=>{
  const r=await request();
  if(r instanceof Response&&!r.ok)throw Error('No se pudo cargar la práctica ENAM.');
  const payload=r instanceof Response?await r.json():r;
  if(payload.format!=='pathomaster-enam-practice'||payload.version!==version)throw Error('Práctica ENAM no disponible.');
  const items=parseQuestionRows(payload.questions,{},8000);
  if(!items.length||items.some(q=>!isEnam(q)||q.provenance?.officialExam!==false||validateQuestion(q).length))throw Error('Práctica ENAM incompleta.');
  return installOnLatest(data,persist,'enamPracticeRevision',version,base=>verify?installVerified(base,items,'enamPracticeRevision',version,false):installEnamPractice(base,items),verify,read);
 })().finally(()=>{practiceInFlight=undefined;});
}
export function installEnamPractice(base,items){
 // Keep the old ID and progress when a reader imported the same question before.
 const entries=previewImport(items,base.questions.filter(isEnam));
 const add=appendImported(base.questions,entries.filter(p=>!p.duplicate&&!p.errors.length));
 return {...base,enamPracticeRevision:ENAM_PRACTICE_REVISION,questions:[...base.questions,...add]};
}
let inFlight;
export function withOwnerEnam(data,persist=saveState,request=()=>downloadEnamCatalog(),{verify,read,version=ENAM_BANK_REVISION}={}){
 if(!verify&&data.enamBankRevision>=version)return Promise.resolve(data);
 return inFlight??=(async()=>{
  const received=await request();
  const payload=received instanceof Response?await received.json():received;
  if(payload.format!=='pathomaster-enam'||payload.version!==version)throw new Error('Formato del banco ENAM no disponible');
  const items=parseQuestionRows(payload.questions,{},8000);
  if(!items.length||items.some(q=>!isEnam(q)||validateQuestion(q).length))throw new Error('Banco ENAM incompleto');
  return installOnLatest(data,persist,'enamBankRevision',version,base=>verify?installVerified(base,items,'enamBankRevision',version,true):reviseOwnerEnam(base,items),verify,read);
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

// Preserve legacy IDs only for a unique same-chapter prompt and option set.
async function installVerified(base,items,revision,version,official){
 const ids=new Map(items.map(q=>[q.id,q]));
 const existing=new Set(base.questions.filter(isEnam).map(q=>q.id));
 const canonical=new Map(),aliases=new Set();
 const unknown=items.filter(q=>!existing.has(q.id));
 if(unknown.length){
  for(let i=0;i<items.length;i+=100)await Promise.all(items.slice(i,i+100).map(async q=>{
   const key=q.chapter+':'+await enamMemberKey(q);
   canonical.set(key,canonical.has(key)?null:q.id);
  }));
  const old=base.questions.filter(q=>isEnam(q)&&!ids.has(q.id));
  for(let i=0;i<old.length;i+=100)await Promise.all(old.slice(i,i+100).map(async q=>{
   const id=canonical.get(q.chapter+':'+await enamMemberKey(q));if(id)aliases.add(id);
  }));
 }
 const questions=base.questions.map(q=>{
  const source=ids.get(q.id);
  if(!source||!isEnam(q))return q;
  const updated=official?applyEnamText(q,source):q;
  return {...updated,chapter:source.chapter,chapterTitle:source.chapterTitle};
 });
 const additions=unknown.filter(q=>!aliases.has(q.id));
 return {...base,[revision]:version,questions:[...questions,...appendImported(questions,additions.map(question=>({question})))]};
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
