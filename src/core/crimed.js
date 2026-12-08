import {hasClinicalMedia} from './clinicalMedia.js';
export const CRIMED_BANK='CRIMED 2026';
export const CRIMED_ALL='crimed:all';
export const CRIMED_PRIORITY='crimed:priority';
export const CRIMED_CASES='crimed:pares';
export const CRIMED_VISUAL='crimed:visual';
export const CRIMED_SPECIALTIES=[
 ['mi','Medicina interna'],['ped','Pediatría'],['cir','Cirugía'],
 ['go','Ginecología y obstetricia'],['ps','Psiquiatría y bioética'],['tr','Transversales'],
];
const knownChapters=new Set([...CRIMED_SPECIALTIES.map(([key])=>key),'pares']);
export const isCrimed=q=>q?.book===CRIMED_BANK&&q.provenance?.bank===CRIMED_BANK&&knownChapters.has(q.chapter)&&/^crimed-2026-(?:mi|pe|ci|go|pb|tr|px)-\d{2}$/.test(q.id);
export const isCrimedScope=key=>typeof key==='string'&&key.startsWith('crimed:');
export function matchesCrimedFilter(q,key){
 if(!isCrimed(q)||!isCrimedScope(key))return false;
 if(key===CRIMED_VISUAL)return q.chapter!=='pares'&&hasClinicalMedia(q);
 if(key===CRIMED_ALL)return q.chapter!=='pares';
 if(key===CRIMED_PRIORITY)return q.provenance.studyRoute===true;
 return key==='crimed:'+q.chapter;
}
export function crimedSpecialties(data){
 const counts=new Map();
 for(const q of data.questions||[])if(isCrimed(q))counts.set(q.chapter,(counts.get(q.chapter)||0)+1);
 return CRIMED_SPECIALTIES.filter(([id])=>counts.has(id)).map(([id,title])=>({key:'crimed:'+id,title,count:counts.get(id)}));
}
export function crimedScopeLabel(data,key){
 const label=key===CRIMED_VISUAL?'casos con imágenes':key===CRIMED_ALL?'preguntas individuales':key===CRIMED_PRIORITY?'ruta prioritaria':key===CRIMED_CASES?'casos encadenados':crimedSpecialties(data).find(s=>s.key===key)?.title;
 return label?'CRIMED · '+label:null;
}
export function withQuestionScope(data,accept){
 const questions=data.questions.filter(accept),ids=new Set(questions.map(q=>q.id));
 return {...data,questions,attempts:data.attempts.filter(a=>ids.has(a.questionId)),cards:Object.fromEntries(Object.entries(data.cards).filter(([id])=>ids.has(id)))};
}
